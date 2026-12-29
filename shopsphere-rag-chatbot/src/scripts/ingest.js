
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

// Resolve project paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "../..");

const documentsDir = path.join(rootDir, "data", "documents");
const outputPath = path.join(rootDir, "data", "chunks.json");

// Configure our text splitter
const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 700,
    chunkOverlap: 100,
    separators: ["\n\n", "\n", ". ", " ", ""]
});

// Clean extracted PDF text
function cleanText(text) {
    return text
        .replace(/\r/g, "")
        .replace(/[ \t]+/g, " ")
        .replace(/●\s*\n/g, "• ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

// Main ingestion function
async function ingestDocuments() {

    try {

        const files = fs.readdirSync(documentsDir)
            .filter(file => file.toLowerCase().endsWith(".pdf"))
            .sort();

        if (files.length === 0) {
            throw new Error("No PDF files found in data/documents/");
        }

        const allChunks = [];

        for (const file of files) {

            console.log(`\nProcessing: ${file}`);

            const filePath = path.join(documentsDir, file);

            // Step 1: Read PDF
            const buffer = fs.readFileSync(filePath);

            // Step 2: Extract text
            const parser = new PDFParse({
                data: buffer
            });

            let pdfData;

            try {
                pdfData = await parser.getText();
            } finally {
                await parser.destroy();
            }

            const extractedText = cleanText(pdfData.text);

            console.log(
                `Extracted ${extractedText.length} characters`
            );

            // Step 3: Split text into chunks
            const splitTexts = await splitter.splitText(extractedText);

            console.log(`Generated ${splitTexts.length} chunks`);

            // Step 4: Attach metadata to every chunk
            splitTexts.forEach((chunk, index) => {

                const id = crypto
                    .createHash("sha256")
                    .update(`${file}:${index}:${chunk}`)
                    .digest("hex")
                    .slice(0, 24);

                allChunks.push({
                    id,
                    text: chunk,
                    metadata: {
                        source: file,
                        chunkIndex: index
                    }
                });

            });

        }

        // Step 5: Save chunks as JSON
        fs.writeFileSync(
            outputPath,
            JSON.stringify(allChunks, null, 2)
        );

        console.log("\n-------------------------------");
        console.log("DOCUMENT INGESTION COMPLETED");
        console.log("-------------------------------");

        console.log(`Total documents: ${files.length}`);
        console.log(`Total chunks: ${allChunks.length}`);
        console.log(`Saved to: ${outputPath}`);

    } catch (error) {

        console.error("Ingestion failed:", error.message);
        process.exitCode = 1;

    }

}

ingestDocuments();

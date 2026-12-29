
import { answerCustomerQuery } from "../services/rag.js";

async function testRAG() {

    try {

        // Read query from terminal
        const query = process.argv.slice(2).join(" ")
            || "How many days do I have to return a product?";

        console.log("\n================================");
        console.log("SHOPSPHERE AI CUSTOMER SUPPORT");
        console.log("================================");

        console.log("\nCustomer:", query);

        // Run complete RAG pipeline
        const result = await answerCustomerQuery(query);

        // Display final response
        console.log("\n================================");
        console.log("AI RESPONSE");
        console.log("================================");

        console.log(result.answer);

        // Display source documents
        console.log("\n================================");
        console.log("SOURCE DOCUMENTS");
        console.log("================================");

        console.log(result.sources);

        console.log("\nRAG pipeline completed successfully!");

    } catch (error) {

        console.error("\nRAG pipeline failed:", error.message);

        if (error.status) {
            console.error("API status:", error.status);
        }

    }

}

testRAG();

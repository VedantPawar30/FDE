const OpenAi = require("openai");
const dotenv = require("dotenv");

dotenv.config();

const client = new OpenAi({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

// Demo-only conversation history.
const history = [];

const SYSTEM_PROMPT = `You are a customer-support executive for our
Food ordering app named Tomato.

Your job is to identify the customer's main
problem and urgency. Answer them related to their query.

Use professional language. If user has an issue,
use words like I understand your frustration,
I am really sorry for your trouble etc.

Do not answer any other question which is not
related to Ordering Food query, refund query,
order tracking status query or company policy query.`;

exports.chatAssistant = async (req, res) => {
    const text = req.body?.text?.trim();

    if (!text) {
        return res.status(400).json({
            success: false,
            message: "Give a text to assistant."
        });
    }

    // Don't modify shared history until generation succeeds.
    const requestHistory = [
        ...history,
        {
            role: "user",
            content: text
        }
    ];

    let assistantText = "";

    try {
        // 1. Ask Groq to stream the model response.
        const stream = await client.responses.create({
            instructions: SYSTEM_PROMPT,
            model: "openai/gpt-oss-120b",
            input: requestHistory,
            stream: true
        });

        // 2. Tell the browser that the response is plain text.
        res.status(200);

        res.setHeader(
            "Content-Type",
            "text/plain; charset=utf-8"
        );

        res.setHeader(
            "Cache-Control",
            "no-cache, no-transform"
        );

        // Helps prevent buffering by compatible reverse proxies.
        res.setHeader("X-Accel-Buffering", "no");

        // Send the headers before the whole answer is generated.
        res.flushHeaders();

        // 3. Forward each generated text piece to the browser.
        for await (const event of stream) {
            if (event.type === "response.output_text.delta") {
                assistantText += event.delta;

                res.write(event.delta);
            }
        }

        // 4. Save this exchange after successful generation.
        history.push(
            {
                role: "user",
                content: text
            },
            {
                role: "assistant",
                content: assistantText
            }
        );

        // 5. Signal that the HTTP response has finished.
        res.end();

    } catch (error) {
        console.error("Chat streaming error:", error);

        // Before streaming starts, a normal HTTP error is possible.
        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "An error occurred while processing your request."
            });
        }

        // Headers/body have already started; don't send JSON now.
        res.end();
    }
};
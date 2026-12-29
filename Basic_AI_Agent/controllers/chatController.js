const OpenAi = require("openai");
const dotenv = require("dotenv");
const {calculate} = require("../aitools/calculatorTool")
const {currentWeather} = require("../aitools/weatherTool")
const {convertCurrency} = require("../aitools/currencyExchangeTool")
dotenv.config();

const client = new OpenAi({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});



// Tools
const tools = [
    {
        type: "function",
        name: "calculate",
        description: "Perform arithmetic calculations.",
        parameters: {
            type: "object",
            properties: {
                operation: {
                    type: "string",
                    enum: [
                        "add",
                        "subtract",
                        "multiply",
                        "divide",
                        "mod",
                        "power"
                    ],
                    description: "The arithmetic operation to perform."
                },
                a: {
                    type: "number",
                    description: "First number."
                },
                b: {
                    type: "number",
                    description: "Second number."
                }
            },
            required: ["operation", "a", "b"]
        }
    },

    {
        type: "function",
        name: "currentWeather",
        description: "Get the current weather for a city.",
        parameters: {
            type: "object",
            properties: {
                city: {
                    type: "string",
                    description: "Name of the city."
                }
            },
            required: ["city"]
        }
    },

    {
        type: "function",
        name: "convertCurrency",
        description: "Convert an amount from one currency to another.",
        parameters: {
            type: "object",
            properties: {
                from: {
                    type: "string",
                    description: "Source currency code, for example USD."
                },
                to: {
                    type: "string",
                    description: "Target currency code, for example INR."
                },
                amount: {
                    type: "number",
                    description: "Amount to convert."
                }
            },
            required: ["from", "to", "amount"]
        }
    }
];

const history = [];
const chatSystemPrompt = `You are a helpful AI assistant with access to external tools.

Follow these rules:
1. For arithmetic calculations, ALWAYS use the calculator tool.
2. Always use calculator tool for even trivial calculation
3. For current weather, ALWAYS use the currentWeather tool.
4. For currency conversion or exchange rates, ALWAYS use the convertCurrency tool.
5. You may call multiple tools when solving a multi-step request.
6. After receiving tool results, explain the answer naturally.
7. Never invent current weather or exchange-rate information.`;

//Tool functions
const toolFunctions = {
    calculate,
    currentWeather,
    convertCurrency
};

exports.chat = async (req, res) => {

    try {

        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                success: false,
                message: "Give a text to assistant."
            });
        }

        // 1. Add user message
        history.push({
            role: "user",
            content: text
        });

        // 2. First LLM call
        let response = await client.responses.create({
            instructions: chatSystemPrompt,
            model: "openai/gpt-oss-120b",
            input: history,
            tools: tools
        });


        // 3. Agent loop
        while (true) {

            const toolCalls = response.output.filter(
                item => item.type === "function_call"
            );

            // No tool call = final answer
            if (toolCalls.length === 0) {
                break;
            }

            // Preserve complete LLM response
            history.push(...response.output);


            // 4. Execute requested tools
            for (const toolCall of toolCalls) {

                const args = JSON.parse(toolCall.arguments);

                const toolFunction =
                    toolFunctions[toolCall.name];

                if (!toolFunction) {
                    throw new Error(
                        `Tool function ${toolCall.name} not found`
                    );
                }

                const result = await toolFunction(args);

                console.log(
                    `Tool ${toolCall.name} called with args:`,
                    args,
                    "Result:",
                    result
                );


                // 5. Send result back to LLM
                history.push({
                    type: "function_call_output",
                    call_id: toolCall.call_id,
                    output: JSON.stringify(result)
                });
            }


            // 6. Ask LLM again
            response = await client.responses.create({
                instructions: chatSystemPrompt,
                model: "openai/gpt-oss-120b",
                input: history,
                tools: tools
            });
        }


        // 7. Final answer
        history.push({
            role: "assistant",
            content: response.output_text
        });


        return res.status(200).json({
            success: true,
            ai_response: response.output_text
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "An error occurred while processing your request.",
            error: error.message
        });
    }
};


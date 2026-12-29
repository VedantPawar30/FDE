const OpenAi = require("openai");
const dotenv = require("dotenv");
dotenv.config();

const client = new OpenAi({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});


const history = [];
const SYSTEM_PROMPT = `You are a customer-support executive for our
            Food ordering app named Tomato.
            
            Your job is to identify the customer's main
            problem and urgency. Answer them related to there query.
            
            Use professional language. If user has an issue,
            use words like I understand your frustration,
            I am really sorry for your trouble etc.
            
            Do not answer any other question which is not
            related to Ordering Food query, refund query,
            order tracking status query or company policy query.`

exports.summarizeText = async (req,res) => {
    try{
        const { text } = req.body;
        if(!text){
            return res.status(400).json({
                success: false,
                message: "Give a text to assistant."
            })
        }
        history.push({
            role: "user",
            content: text
        })
        const response = await client.responses.create({
            instructions: SYSTEM_PROMPT,
            model: "openai/gpt-oss-120b",
            input: history
        });

        history.push({
            role: "assistant",
            content: response.output_text
        })
        return res.status(200).json({
            success: true,
            ai_response: response.output_text
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "An error occurred while processing your request.",
            error: error.message
        })
    }
}


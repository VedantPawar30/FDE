import express from "express";
import Groq from "groq-sdk";
import { z } from "zod";
import dotenv from "dotenv";

import { MeetingJsonSchema } from "./schema.js";

dotenv.config();

const app = express();
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Server-side validation
const MeetingSchema = z.object({
  title: z.string().nullable(),
  attendee: z.string().nullable(),
  date: z.string().nullable(),
  time: z.string().nullable(),
  durationMinutes: z.number().int().nullable()
});

app.post("/parse-meeting", async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: process.env.APP_TIME_ZONE || "UTC"
    }).format(new Date());

    const completion = await groq.chat.completions.create({

      model: process.env.GROQ_MODEL,

      messages: [
        {
          role: "system",
          content: `
            You are a meeting information extraction assistant.

            Today's date is ${today}.
            Timezone: ${process.env.APP_TIME_ZONE || "UTC"}.

            Rules:
            1. Extract meeting information from user input.
            2. Missing information must be null.
            3. Convert relative dates into actual dates.
            4. Date format must be YYYY-MM-DD.
            5. Time format must be 24-hour HH:mm.
            6. Duration must be an integer in minutes.
            7. If title is missing, generate a descriptive title.
            8. Never invent missing information.
          `
        },
        {
          role: "user",
          content: message
        }
      ],

      // This is where we provide the predefined schema
      response_format: {
        type: "json_schema",

        json_schema: {
          name: "meeting_details",
          strict: true,
          schema: MeetingJsonSchema
        }
      }
    });

    const content = completion.choices[0].message.content;

    // Parse the JSON returned by Groq
    const parsed = JSON.parse(content);

    // Validate the result on our server
    const meeting = MeetingSchema.parse(parsed);

    return res.json({
      success: true,
      data: meeting
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Failed to process meeting details"
    });
  }
});

app.listen(process.env.PORT, () => {
  console.log("Server running on port 3000");
});
export const MeetingJsonSchema = {
  type: "object",

  properties: {
    title: {
      type: ["string", "null"]
    },

    attendee: {
      type: ["string", "null"]
    },

    date: {
      type: ["string", "null"]
    },

    time: {
      type: ["string", "null"]
    },

    durationMinutes: {
      type: ["integer", "null"]
    }
  },

  required: [
    "title",
    "attendee",
    "date",
    "time",
    "durationMinutes"
  ],

  additionalProperties: false
};
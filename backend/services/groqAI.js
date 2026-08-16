const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const CATEGORY_LIST = [
    "Pothole",
    "Road Damage",
    "Garbage",
    "Street Light",
    "Water Leak",
    "Drainage",
    "Sewage",
    "Tree Fall",
    "Traffic Signal",
    "Illegal Dumping",
    "General Complaint"
];

const CATEGORY_TO_DEPARTMENT = {
    "Pothole": "Roads",
    "Road Damage": "Roads",

    "Garbage": "Sanitation",
    "Illegal Dumping": "Sanitation",

    "Street Light": "Electricity",
    "Traffic Signal": "Electricity",

    "Water Leak": "Water Supply",

    "Drainage": "Drainage",
    "Sewage": "Drainage",

    "Tree Fall": "Parks",

    "General Complaint": "Others"
};

async function processComplaintWithGroq(
    complaintText,
    language = "English"
) {

    const prompt = `
You are an intelligent civic complaint processing engine.

The complaint is written in ${language}.

Complaint:

"${complaintText}"

Tasks:

1. Translate it into English.
2. Classify it into EXACTLY ONE category from:

${CATEGORY_LIST.join(", ")}

Return ONLY JSON.

Example:

{
"translatedComplaint":"There is a huge pothole near Gandhipuram Bus Stand.",
"category":"Pothole"
}
`;

    const response = await groq.chat.completions.create({

        model: "llama-3.3-70b-versatile",

        temperature: 0,

        messages: [

            {
                role: "system",
                content: "Return only valid JSON."
            },

            {
                role: "user",
                content: prompt
            }

        ]

    });

    let output =
        response.choices[0].message.content;

    output = output
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    const parsed = JSON.parse(output);

    const complaintType =

    CATEGORY_LIST.includes(parsed.category)

        ? parsed.category

        : "General Complaint";

return {

    complaintType,

    department:

        CATEGORY_TO_DEPARTMENT[complaintType]

        || "Others",

    description:

        parsed.translatedComplaint ||

        complaintText

};

}

module.exports = {

    processComplaintWithGroq

};
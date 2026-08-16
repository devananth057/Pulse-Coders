require("dotenv").config();

const { processComplaintWithGroq } = require("./services/groqAI");

async function test() {
    const result = await processComplaintWithGroq(
        "There is a huge pothole near Gandhipuram Bus Stand.",
        "English"
    );

    console.log(result);
}

test();
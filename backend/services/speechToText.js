const fs = require("fs");

const Groq = require("groq-sdk");

const groq = new Groq({

    apiKey: process.env.GROQ_API_KEY

});

async function speechToText(audioPath) {

    const transcription =
        await groq.audio.transcriptions.create({

            file: fs.createReadStream(audioPath),

            model: "whisper-large-v3-turbo"

        });

    return transcription.text;

}

module.exports = {

    speechToText

};
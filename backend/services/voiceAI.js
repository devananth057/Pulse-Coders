const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const processVoiceComplaint = async (complaint) => {

    try {

        const formData = new FormData();

        formData.append(
            "audio",
            fs.createReadStream(complaint.audioPath)
        );

        formData.append(
            "image",
            fs.createReadStream(complaint.imagePath)
        );

        formData.append(
            "latitude",
            complaint.latitude
        );

        formData.append(
            "longitude",
            complaint.longitude
        );

        const response = await axios.post(

            `${process.env.VOICE_AI_URL}/processVoiceComplaint`,

            formData,

            {
                headers: formData.getHeaders()
            }

        );

        return response.data;

    }

    catch (error) {

        console.error("Voice AI Error");

        if (error.response) {

            console.error(error.response.data);

        } else {

            console.error(error.message);

        }

        throw error;

    }

};

module.exports = {

    processVoiceComplaint

};
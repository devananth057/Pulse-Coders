const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const checkDuplicate = async (complaint) => {

    try {

        const formData = new FormData();

        // New Complaint
        formData.append(
            "complaintType",
            complaint.complaintType
        );

        formData.append(
            "description",
            complaint.description
        );

        formData.append(
            "latitude",
            complaint.latitude
        );

        formData.append(
            "longitude",
            complaint.longitude
        );

        // Existing MongoDB Complaints
        formData.append(
            "existingComplaints",
            JSON.stringify(
                complaint.existingComplaints
            )
        );

        // Image
        formData.append(
            "image",
            fs.createReadStream(
                complaint.imagePath
            )
        );

        const response = await axios.post(

            `${process.env.DUPLICATE_AI_URL}/check-duplicate`,

            formData,

            {
                headers: formData.getHeaders()
            }

        );

        return response.data;

    }

    catch (error) {

        console.error("Duplicate AI Error");

        if (error.response) {

            console.error(error.response.data);

        }
        else {

            console.error(error.message);

        }

        throw error;

    }

};

module.exports = {

    checkDuplicate

};
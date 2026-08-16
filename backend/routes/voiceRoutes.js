const express = require("express");

const router = express.Router();

const upload = require("../middleware/upload");

const {

    submitVoiceComplaint

} = require("../controllers/voiceController");

router.post(

    "/",

    upload.fields([

        {

            name: "audio",

            maxCount: 1

        },

        {

            name: "image",

            maxCount: 1

        }

    ]),

    submitVoiceComplaint

);

module.exports = router;
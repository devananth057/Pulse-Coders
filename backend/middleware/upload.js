const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create uploads folder if it doesn't exist
if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

// Multer Storage Configuration
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {

        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }

});

// Allow images and audio files
const fileFilter = (req, file, cb) => {

    console.log("================================");
    console.log("Field Name :", file.fieldname);
    console.log("File Name  :", file.originalname);
    console.log("Mime Type  :", file.mimetype);
    console.log("================================");

    const allowedTypes = [

        "image/jpeg",
        "image/png",
        "image/jpg",

        "audio/mpeg",
        "audio/wav",
        "audio/x-wav",
        "audio/mp4",
        "audio/webm",
        "audio/ogg",
        "video/mp4" 

    ];

    if (allowedTypes.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(new Error("Only image and audio files are allowed."), false);

    }

};

const upload = multer({

    storage,

    fileFilter,

    limits: {

        fileSize: 20 * 1024 * 1024 // 20 MB

    }

});

module.exports = upload;
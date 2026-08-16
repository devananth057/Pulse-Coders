const express = require("express");

const router = express.Router();

const upload = require("../middleware/upload");

const {

    manualPreview,
    voicePreview,
    submitComplaint,
    getAllComplaints,
    getComplaintById,
    startWork,
    uploadResolution,
    approveComplaint,
    reopenComplaint

} = require("../controllers/complaintController");


// ----------------------------
// Manual Preview
// ----------------------------

router.post(

    "/manual/preview",

    upload.fields([

        {
            name: "image",
            maxCount: 1
        }

    ]),

    manualPreview

);

// ----------------------------
// Voice Preview
// ----------------------------

router.post(

    "/voice/preview",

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

    voicePreview

);



// ----------------------------
// Final Submit
// ----------------------------

router.post(

    "/submit",

    upload.single("image"),

    submitComplaint

);
// ----------------------------
// Get All Complaints
// ----------------------------

router.get(

    "/",

    getAllComplaints

);

// ----------------------------
// Get Complaint By ID
// ----------------------------

router.get(

    "/:id",

    getComplaintById

);

// ----------------------------
// Department Head Starts Work
// ----------------------------

router.put(
    "/:id/start",
    startWork
);

// ----------------------------
// Upload Resolution Image
// ----------------------------

router.put(
    "/:id/verification",
    upload.single("image"),
    uploadResolution
);

// ----------------------------
// Citizen Approves
// ----------------------------

router.put(
    "/:id/approve",
    approveComplaint
);

// ----------------------------
// Citizen Reopens Complaint
// ----------------------------

router.put(
    "/:id/reopen",
    reopenComplaint
);
module.exports = router;
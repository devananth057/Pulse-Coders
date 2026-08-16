const Complaint = require("../models/Complaint");
const fs = require("fs");
const { processComplaintWithGroq } = require("../services/groqAI");

const { checkDuplicate } = require("../services/duplicateAI");

const calculatePriority = require("../utils/priority");

const { speechToText } =
require("../services/speechToText");

const manualPreview = async (req, res) => {

    try {

        if (!req.files?.image || !req.body.description) {

            return res.status(400).json({

                success: false,

                message: "Description and image are required."

            });

        }

        const {

            description,

            language,

            latitude,

            longitude

        } = req.body;

        const imagePath = req.files.image[0].path;

        const aiResult = await processComplaintWithGroq(

            description,

            language || "English"

        );

        return res.json({

            success: true,

            preview: {

                description: aiResult.description,

                complaintType: aiResult.complaintType,

                department: aiResult.department,

                latitude,

                longitude,

                imagePath

            }

        });

    }

    catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};
const voicePreview = async (req, res) => {

    try {

        if (!req.files?.audio || !req.files?.image) {

            return res.status(400).json({

                success: false,

                message: "Audio and image are required."

            });

        }

        const {

            latitude,

            longitude,

            language

        } = req.body;

        const audioPath =
            req.files.audio[0].path;

        const imagePath =
            req.files.image[0].path;

        //-----------------------------------
        // Speech → Text
        //-----------------------------------

        const description =
            await speechToText(audioPath);

        //-----------------------------------
        // Groq AI
        //-----------------------------------

        const aiResult =
            await processComplaintWithGroq(

                description,

                language || "English"

            );

        return res.json({

            success: true,

            preview: {

                description:
                    aiResult.description,

                complaintType:
                    aiResult.complaintType,

                department:
                    aiResult.department,

                latitude,

                longitude,

                imagePath

            }

        });

    }

    catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};
const submitComplaint = async (req, res) => {

    try {

        if (!req.file) {

            return res.status(400).json({

                success: false,
                message: "Image is required."

            });

        }

        const {

            complaintType,
            department,
            description,
            latitude,
            longitude

        } = req.body;
        const VALID_TYPES = [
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



if (!VALID_TYPES.includes(complaintType)) {

    return res.status(400).json({
        success: false,
        message: "Invalid complaint type."
    });

}

const VALID_DEPARTMENTS = [
    "Roads",
    "Sanitation",
    "Electricity",
    "Water Supply",
    "Drainage",
    "Parks",
    "Others"
];

if (!VALID_DEPARTMENTS.includes(department)) {

    return res.status(400).json({
        success: false,
        message: "Invalid department."
    });

}

const lat = Number(latitude);
const lng = Number(longitude);

if (
    Number.isNaN(lat) ||
    Number.isNaN(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
) {

    return res.status(400).json({
        success: false,
        message: "Invalid GPS coordinates."
    });

}

        const imagePath = req.file.path;

        //-----------------------------------------
        // Fetch Existing Complaints From MongoDB
        //-----------------------------------------

        const complaints = await Complaint.find({});

       const existingComplaints = complaints.map(c => ({

    mongoId: c._id.toString(),

    datasetComplaintId: c.datasetComplaintId,

    complaintType: c.complaintType,

    description: c.description,

    latitude: c.latitude,

    longitude: c.longitude,

    imagePath: c.imagePath

}));

        //-----------------------------------------
        // Duplicate AI
        //-----------------------------------------

        const aiResult = await checkDuplicate({

            complaintType,

            description,

            latitude,

            longitude,

            imagePath,

            existingComplaints

        });

        //-----------------------------------------
        // DUPLICATE FOUND
        //-----------------------------------------

        if (aiResult.duplicate) {

            const existingComplaint = await Complaint.findById(

    aiResult.matchedMongoId

);

            if (existingComplaint) {

                existingComplaint.duplicate = true;

                existingComplaint.duplicateCount += 1;

                const priorityData = calculatePriority(

                    existingComplaint.complaintType,

                    existingComplaint.duplicateCount

                );

                existingComplaint.priority =
                    priorityData.priority;

                existingComplaint.priorityScore =
                    priorityData.priorityScore;

                existingComplaint.departmentWeight =
                    priorityData.departmentWeight;

                existingComplaint.duplicateScore =
                    priorityData.duplicateScore;

                await existingComplaint.save();

                return res.json({

                    success: true,

                    duplicate: true,

                    message:
                        "Duplicate complaint found.",

                    complaint: existingComplaint,

                    aiResult

                });

            }

        }

        //-----------------------------------------
        // NEW COMPLAINT
        //-----------------------------------------

        const priorityData = calculatePriority(

            complaintType,

            1

        );

        const complaint = await Complaint.create({

            complaintType,

            department,

            description,

            latitude,

            longitude,

            imagePath,

            duplicate: false,

            datasetComplaintId:
                Date.now(),

            duplicateCount: 1,

            priority:
                priorityData.priority,

            priorityScore:
                priorityData.priorityScore,

            departmentWeight:
                priorityData.departmentWeight,

            duplicateScore:
                priorityData.duplicateScore,

            confidence:
                aiResult.confidence || 0,

            textSimilarity:
                aiResult.textSimilarity || 0,

            imageSimilarity:
                aiResult.imageSimilarity || 0,

            distance:
                aiResult.distance || 0

        });

        return res.status(201).json({

            success: true,

            duplicate: false,

            message:
                "Complaint submitted successfully.",

            complaint,

            aiResult

        });

    }

    catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

const getAllComplaints = async (req, res) => {

    try {

        const complaints = await Complaint.find()

            .sort({ createdAt: -1 });

        return res.json({

            success: true,

            complaints

        });

    }

    catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};
const getComplaintById = async (req, res) => {

    try {

        const complaint = await Complaint.findById(

            req.params.id

        );

        if (!complaint) {

            return res.status(404).json({

                success: false,

                message: "Complaint not found."

            });

        }

        return res.json({

            success: true,

            complaint

        });

    }

    catch (error) {

        console.error(error);

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

const startWork = async (req, res) => {

    try {

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {

            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });

        }

        complaint.status = "in_progress";
        complaint.reopenReason = "";
        complaint.verifiedAt = null;
        complaint.resolutionImage = "";
       complaint.resolutionRemarks = "";

        await complaint.save();

        return res.json({
            success: true,
            message: "Complaint moved to In Progress.",
            complaint
        });

    }

    catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

const uploadResolution = async (req, res) => {

    try {

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {

            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });

        }

        if (!req.file) {

            return res.status(400).json({
                success: false,
                message: "Resolution image is required."
            });

        }

        complaint.status = "verification";
        complaint.resolutionImage = req.file.path;
        complaint.resolutionRemarks = req.body.remarks || "";

        await complaint.save();

        return res.json({
            success: true,
            message: "Complaint sent for citizen verification.",
            complaint
        });

    }

    catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

const approveComplaint = async (req, res) => {

    try {

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {

            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });

        }

        complaint.status = "resolved";
        complaint.verifiedAt = new Date();

        await complaint.save();

        return res.json({
            success: true,
            message: "Complaint resolved successfully.",
            complaint
        });

    }

    catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

const reopenComplaint = async (req, res) => {

    try {

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {

            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });

        }

        complaint.status = "reopened";
        complaint.reopenReason = req.body.reason || "";

        await complaint.save();

        return res.json({
            success: true,
            message: "Complaint reopened.",
            complaint
        });

    }

    catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

};
module.exports = {

    manualPreview,

    voicePreview,

    submitComplaint,

    getAllComplaints,

    getComplaintById,
    
    startWork,

    uploadResolution,

    approveComplaint,

    reopenComplaint

};
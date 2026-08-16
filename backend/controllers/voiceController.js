const Complaint = require("../models/Complaint");

const { processComplaintWithGroq } = require("../services/groqAI");

const { checkDuplicate } = require("../services/duplicateAI");

const calculatePriority = require("../utils/priority");

const submitVoiceComplaint = async (req, res) => {

    try {

        if (!req.files?.image || !req.body.complaintText) {

    return res.status(400).json({

        success: false,

        message: "Complaint text and image are required."

    });

}

        const {

    complaintText,

    language,

    latitude,

    longitude

} = req.body;

const imagePath = req.files.image[0].path;

       //-----------------------------------
// STEP 1 : Groq AI
//-----------------------------------

const voiceResult = await processComplaintWithGroq(

    complaintText,

    language || "English"

);

        //-----------------------------------
        // STEP 2 : Duplicate AI
        //-----------------------------------
         // Get all existing complaints from MongoDB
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
      const aiResult = await checkDuplicate({

    complaintType:
        voiceResult.complaintType,

    description:
        voiceResult.description,

    latitude,

    longitude,

    imagePath,

    existingComplaints

});

        //-----------------------------------
        // STEP 3 : Duplicate Found
        //-----------------------------------

        if (aiResult.duplicate) {

           const complaint = await Complaint.findById(
    aiResult.matchedMongoId
);

            if (complaint) {

                complaint.duplicateCount++;

                const priorityData =
                    calculatePriority(

                        complaint.complaintType,

                        complaint.duplicateCount

                    );

                complaint.priority =
                    priorityData.priority;

                complaint.priorityScore =
                    priorityData.priorityScore;

                complaint.departmentWeight =
                    priorityData.departmentWeight;

                complaint.duplicateScore =
                    priorityData.duplicateScore;

                await complaint.save();

                return res.json({

                    success: true,

                    duplicate: true,

                    complaint,

                    aiResult,

                    voiceResult

                });

            }

        }

        //-----------------------------------
        // STEP 4 : New Complaint
        //-----------------------------------

        const priorityData = calculatePriority(

            voiceResult.complaintType,

            1

        );

        const complaint = await Complaint.create({

            complaintType:
                voiceResult.complaintType,

            department:
                voiceResult.department,

            description:
                voiceResult.description,

            latitude,

            longitude,

            imagePath,

            audioPath:"",

            duplicate: false,

            datasetComplaintId:
                aiResult.datasetComplaintId || null,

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

            complaint,

            voiceResult,

            aiResult

        });

    }

    catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

module.exports = {

    submitVoiceComplaint

};
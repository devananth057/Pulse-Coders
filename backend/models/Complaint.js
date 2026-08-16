const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
{
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    complaintType: {
        type: String,
        required: true,
        trim: true
    },

    department: {
        type: String,
        default: ""
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    latitude: {
        type: Number,
        required: true
    },

    longitude: {
        type: Number,
        required: true
    },

    imagePath: {
        type: String,
        default: ""
    },

    audioPath: {
        type: String,
        default: ""
    },

    duplicate: {
        type: Boolean,
        default: false
    },

    datasetComplaintId: {
        type: Number,
        default: null
    },

    duplicateCount: {
        type: Number,
        default: 1
    },

    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Low"
    },
    priorityScore: {
    type: Number,
    default: 0
},

departmentWeight: {
    type: Number,
    default: 0
},

duplicateScore: {
    type: Number,
    default: 0
},

    confidence: {
        type: Number,
        default: 0
    },

    textSimilarity: {
        type: Number,
        default: 0
    },
    

    imageSimilarity: {
        type: Number,
        default: 0
    },

    distance: {
        type: Number,
        default: 0
    },

    status: {
    type: String,
    enum: [
        "submitted",
        "in_progress",
        "verification",
        "resolved",
        "reopened"
    ],
    default: "submitted"
},

resolutionImage: {
    type: String,
    default: ""
},

resolutionRemarks: {
    type: String,
    default: ""
},

verifiedAt: {
    type: Date,
    default: null
},

reopenReason: {
    type: String,
    default: ""
}

},
{
    timestamps: true
});

module.exports = mongoose.model(
    "Complaint",
    complaintSchema
);
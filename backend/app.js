const express = require("express");
const cors = require("cors");

const complaintRoutes = require("./routes/complaintRoutes");
const voiceRoutes = require("./routes/voiceRoutes");

const app = express();

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// Uploads Folder
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/complaints", complaintRoutes);
app.use("/api/voice", voiceRoutes);

// Home Route
app.get("/", (req, res) => {

    res.json({

        success: true,

        message: "CivicPulse Backend Running"

    });

});

module.exports = app;
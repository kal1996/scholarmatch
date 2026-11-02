const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const scholarshipRoutes = require("./routes/scholarshipRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const savedScholarshipRoutes = require("./routes/savedScholarshipRoutes");
const studentProfileRoutes = require("./routes/studentProfileRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const organizerRoutes = require("./routes/organizerRoutes");
const organizerScholarshipRoutes = require("./routes/organizerScholarshipRoutes");
const organizerApplicationRoutes = require("./routes/organizerApplicationRoutes");

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "ScholarMatch API is running",
    version: "1.0.0",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "ScholarMatch API",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/scholarships", scholarshipRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/saved-scholarships", savedScholarshipRoutes);
app.use("/api/profile", studentProfileRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/organizer", organizerRoutes);
app.use("/api/organizer/scholarships", organizerScholarshipRoutes);
app.use("/api/organizer/applications", organizerApplicationRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

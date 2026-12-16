const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const scholarshipRoutes = require("./routes/scholarshipRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const savedScholarshipRoutes = require("./routes/savedScholarshipRoutes");
const studentProfileRoutes = require("./routes/studentProfileRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const recommendationRequestRoutes = require("./routes/recommendationRequestRoutes");
const organizerRoutes = require("./routes/organizerRoutes");
const organizerScholarshipRoutes = require("./routes/organizerScholarshipRoutes");
const organizerApplicationRoutes = require("./routes/organizerApplicationRoutes");
const providerRoutes = require("./routes/providerRoutes");
const studentCvRoutes = require("./routes/studentCvRoutes");
const adminProviderRoutes = require("./routes/adminProviderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const documentRoutes = require("./routes/documentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const recommenderRoutes = require("./routes/recommenderRoutes");
const reportRoutes = require("./routes/reportRoutes");

const {
  notFound,
  errorHandler,
} = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "ScholarMatch API is running",
    version: "2.0.0",
    modules: [
      "Authentication & RBAC",
      "Student Portfolio & Documents",
      "Scholarships & Applications",
      "Recommender (Lecturer) Management",
      "Provider Evaluation & Decisions",
      "Administrator Verification & Auditing",
      "Real-time Notifications & Reporting",
    ],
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
app.use("/api/student/profile", studentProfileRoutes);
app.use("/api/student", studentCvRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/recommendation-requests", recommendationRequestRoutes);
app.use("/api/organizer", organizerRoutes);
app.use("/api/organizer/scholarships", organizerScholarshipRoutes);
app.use("/api/organizer/applications", organizerApplicationRoutes);
app.use("/api/provider", providerRoutes);
app.use("/api/admin/providers", adminProviderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/recommenders", recommenderRoutes);
app.use("/api/reports", reportRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

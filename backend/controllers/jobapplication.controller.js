import Application from "../models/jobapplication.model.js";
import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";
import Job from "../models/job.model.js";
import fs from "fs";
import path from "path";

export const createApplication = async (req, res) => {
  try {
    const { userId, fullName, email, phone, jobId } = req.body;

    // Validate required fields
    if (!userId || !fullName || !email || !phone || !jobId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if job exists and get recruiter info
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({ userId, jobId });
    if (existingApplication) {
      return res
        .status(400)
        .json({ message: "You have already applied for this job" });
    }

    // Create new application with recruiterId
    const newApplication = new Application({
      userId,
      fullName,
      email,
      phone,
      pdf: `/uploads/applications/${req.file.filename}`,
      isApplied: true,
      jobId,
      recruiterId: job.recruiter, // Add recruiterId from the job
    });

    await newApplication.save();

    // Create notification for recruiter
    const jobseeker = await User.findById(userId);
    const notification = await Notification.create({
      recipient: job.recruiter,
      sender: userId,
      job: jobId,
      message: `${jobseeker.name} has applied for your job "${job.title}"`,
      type: "application",
    });

    // Update job's application count
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });

    res.status(201).json({
      message: "Application submitted successfully",
      application: newApplication,
    });
  } catch (error) {
    console.error("Error creating application:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getApplicationsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const applications = await Application.find({ userId })
      .populate("jobId", "title companyAddress workType jobType")
      .populate("recruiterId", "name email") // Added recruiter info
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching user applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllApplications = async (req, res) => {
  try {
    const { userId, jobId, recruiterId } = req.query; // Added recruiterId filter
    let query = {};

    if (userId) query.userId = userId;
    if (jobId) query.jobId = jobId;
    if (recruiterId) query.recruiterId = recruiterId; // Added recruiter filter

    const applications = await Application.find(query)
      .populate("jobId", "title companyAddress")
      .populate("recruiterId", "name email") // Added recruiter info
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Delete associated PDF file
    if (application.pdf) {
      const filePath = path.join(
        path.resolve(),
        application.pdf.replace(
          "/uploads/applications/",
          "uploads/applications/"
        )
      );
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Update job's application count
    await Job.findByIdAndUpdate(application.jobId, {
      $inc: { applicationsCount: -1 },
    });

    await Application.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error("Error deleting application:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getApplicationsByRecruiterId = async (req, res) => {
  try {
    const { recruiterId } = req.params;

    if (!recruiterId) {
      return res.status(400).json({ message: "Recruiter ID is required" });
    }

    const applications = await Application.find({ recruiterId })
      .populate("jobId", "title companyAddress workType jobType")
      .populate("userId", "name email profilePicture skills") // Add jobseeker info
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching recruiter applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      minlength: [2, "Company name must be at least 2 characters"],
      maxlength: [100, "Company name cannot exceed 100 characters"]
    },
    role: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      minlength: [2, "Job role must be at least 2 characters"],
      maxlength: [100, "Job role cannot exceed 100 characters"]
    },
    location: {
      type: String,
      trim: true,
      default: "Not specified",
      maxlength: [100, "Location cannot exceed 100 characters"]
    },
    status: {
      type: String,
      enum: ["Applied", "Interview", "Selected", "Rejected"],
      default: "Applied"
    },
    applicationDate: {
      type: Date,
      default: Date.now,
      validate: [
        {
          validator: (value) =>
            value instanceof Date && !Number.isNaN(value.getTime()),
          message: "Application date is invalid"
        },
        {
          validator: (value) =>
            value instanceof Date && value.getTime() <= Date.now(),
          message: "Application date cannot be in the future"
        }
      ]
    },
    jobType: {
      type: String,
      enum: ["Full-time", "Internship", "Part-time"],
      default: "Full-time"
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Notes cannot exceed 1000 characters"]
    }
  },
  { timestamps: true }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;

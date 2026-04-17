import mongoose, { Schema, model, models } from "mongoose";

const ProjectSchema = new Schema({
  creator: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Description is required"],
  },
  category: {
    type: String,
    required: true,
    enum: ["Art", "Technology", "Games", "Music", "Film", "Publishing", "Other"],
  },
  goal: {
    type: Number,
    required: [true, "Goal amount is required"],
  },
  raisedAmount: {
    type: Number,
    default: 0,
  },
  image: {
    type: String,
    required: [true, "Image URL is required"],
  },
  deadline: {
    type: Date,
    required: [true, "Deadline is required"],
  },
  status: {
    type: String,
    enum: ["active", "funded", "failed", "draft"],
    default: "active",
  },
}, {
  timestamps: true,
});

const Project = models.Project || model("Project", ProjectSchema);

export default Project;

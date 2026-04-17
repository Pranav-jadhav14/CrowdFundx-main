import mongoose, { Schema, model, models } from "mongoose";

const ContributionSchema = new Schema({
  supporterId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  creatorId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  contentId: {
    type: String, // ID of the specific upcoming content item
  },
  status: {
    type: String,
    enum: ["pending", "completed", "failed"],
    default: "completed",
  },
}, {
  timestamps: true,
});

const Contribution = models.Contribution || model("Contribution", ContributionSchema);

export default Contribution;

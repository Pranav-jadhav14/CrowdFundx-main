import mongoose, { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
  },
  email: {
    type: String,
    unique: true,
    required: [true, "Email is required"],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please fill a valid email address",
    ],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    select: false,
  },
  passwordResetTokenHash: {
    type: String,
    select: false,
  },
  passwordResetExpires: {
    type: Date,
    select: false,
  },
  image: {
    type: String,
  },
  role: {
    type: String,
    enum: ["creator", "supporter", "admin"],
    default: "supporter",
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: ["active", "flagged", "banned"],
    default: "active",
  },
  bio: {
    type: String,
    maxLength: [500, "Bio cannot be more than 500 characters"],
  },
  // Creator specific fields
  channelName: String,
  channelLink: String,
  contentType: String,
  whySupportMe: {
    type: String,
    maxLength: [500, "Pitch cannot be more than 500 characters"],
  },
  upcomingContent: [
    {
      title: String,
      description: String,
      category: {
        type: String,
        enum: ["Video", "Hardware", "Software", "Art", "Writing", "Event", "Tutorials", "Vlogging", "Gaming", "Tech", "Music", "Other"],
        default: "Other"
      },
      fundingGoal: { type: Number, default: 0 },
      raised: { type: Number, default: 0 },
      targetDate: String,
      status: {
        type: String,
        enum: ["Planning", "In Progress", "Coming Soon", "Launched"],
        default: "Planning"
      }
    }
  ],
  portfolio: [
    {
      title: String,
      description: String,
      mediaUrl: String,
      category: String,
      completedDate: String,
    }
  ],
  // Supporter specific fields
  interests: {
    type: [String],
    default: [],
  },
  socials: {
    twitter: String,
    instagram: String,
    youtube: String,
    linkedin: String,
    website: String,
  },
  favorites: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    }
  ],
}, {
  timestamps: true,
});

const User = models.User || model("User", UserSchema);

export default User;

import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

export async function PUT(req: Request) {
  try {
    const token = (await cookies()).get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string, role: string };
    const updateData = await req.json();

    await connectToDatabase();
    
    // Only allow specific updates to avoid security issues
    const allowedUpdates: any = {
      name: updateData.name,
      image: updateData.image,
      bio: updateData.bio,
      interests: updateData.interests,
    };

    // If the user is a creator, append creator-specific properties
    if (decoded.role === "creator") {
      if (updateData.channelName !== undefined) allowedUpdates.channelName = updateData.channelName;
      if (updateData.channelLink !== undefined) allowedUpdates.channelLink = updateData.channelLink;
      if (updateData.contentType !== undefined) allowedUpdates.contentType = updateData.contentType;
      if (updateData.whySupportMe !== undefined) allowedUpdates.whySupportMe = updateData.whySupportMe;
      if (updateData.upcomingContent !== undefined) allowedUpdates.upcomingContent = updateData.upcomingContent;
      if (updateData.socials !== undefined) allowedUpdates.socials = updateData.socials;
      if (updateData.portfolio !== undefined) allowedUpdates.portfolio = updateData.portfolio;
    }

    const updatedUser = await User.findByIdAndUpdate(
      decoded.userId,
      { $set: allowedUpdates },
      { new: true, runValidators: true }
    ).select("-password -__v");

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Profile updated successfully", user: updatedUser }, { status: 200 });

  } catch (error: any) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

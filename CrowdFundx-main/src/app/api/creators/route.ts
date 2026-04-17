import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

export async function GET() {
  try {
    await connectToDatabase();
    
    // Fetch all creators and select only public fields
    const creators = await User.find({ role: "creator" })
      .select("name image contentType channelName channelLink bio socials upcomingContent")
      .sort({ createdAt: -1 });

    return NextResponse.json({ creators }, { status: 200 });
  } catch (error: any) {
    console.error("Fetch creators error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

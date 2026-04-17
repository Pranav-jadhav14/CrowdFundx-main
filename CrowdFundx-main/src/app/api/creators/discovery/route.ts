import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Contribution from "@/models/Contribution";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

export async function GET(req: Request) {
  try {
    await connectToDatabase();
    const token = (await cookies()).get("token")?.value;
    let currentUser: any = null;

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
        currentUser = await User.findById(decoded.userId);
      } catch (e) {
        // Token invalid, treat as guest
      }
    }

    // 1. Trending Creators (Most total funding from contributions)
    const trendingAggregation = await Contribution.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: "$creatorId", totalVolume: { $sum: "$amount" } } },
      { $sort: { totalVolume: -1 } },
      { $limit: 6 }
    ]);

    const trendingIds = trendingAggregation.map(item => item._id);
    const trendingCreators = await User.find({ 
      _id: { $in: trendingIds },
      role: "creator"
    }).select("name image contentType channelName channelLink bio totalVolume isVerified socials");

    // 2. Recommended Creators (Based on interests)
    let recommendedCreators = [];
    if (currentUser && currentUser.interests && currentUser.interests.length > 0) {
      recommendedCreators = await User.find({
        role: "creator",
        contentType: { $in: currentUser.interests },
        _id: { $ne: currentUser._id }
      }).limit(6).select("name image contentType channelName channelLink bio isVerified socials");
    } else {
      // Fallback for guests or users with no interests: Newest creators
      recommendedCreators = await User.find({ role: "creator" })
        .sort({ createdAt: -1 })
        .limit(6)
        .select("name image contentType channelName channelLink bio isVerified socials");
    }

    return NextResponse.json({
      trending: trendingCreators,
      recommended: recommendedCreators
    }, { status: 200 });

  } catch (error: any) {
    console.error("Discovery API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

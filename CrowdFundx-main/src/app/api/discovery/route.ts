import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Contribution from "@/models/Contribution";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

/**
 * Creator discovery (trending + recommended).
 * Lives at /api/discovery so it is never shadowed by /api/creators/[id].
 */
export async function GET() {
  try {
    await connectToDatabase();
    const token = (await cookies()).get("token")?.value;
    let currentUser: unknown = null;

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
        currentUser = await User.findById(decoded.userId);
      } catch {
        // Token invalid, treat as guest
      }
    }

    const trendingAggregation = await Contribution.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: "$creatorId", totalVolume: { $sum: "$amount" } } },
      { $sort: { totalVolume: -1 } },
      { $limit: 6 },
    ]);

    const trendingIds = trendingAggregation.map((item) => item._id);
    const trendingCreators = await User.find({
      _id: { $in: trendingIds },
      role: "creator",
    }).select(
      "name image contentType channelName channelLink bio isVerified socials"
    );

    let recommendedCreators;
    const u = currentUser as {
      interests?: string[];
      _id: unknown;
    } | null;
    if (u?.interests && u.interests.length > 0) {
      recommendedCreators = await User.find({
        role: "creator",
        contentType: { $in: u.interests },
        _id: { $ne: u._id },
      })
        .limit(6)
        .select(
          "name image contentType channelName channelLink bio isVerified socials"
        );
    } else {
      recommendedCreators = await User.find({ role: "creator" })
        .sort({ createdAt: -1 })
        .limit(6)
        .select(
          "name image contentType channelName channelLink bio isVerified socials"
        );
    }

    return NextResponse.json(
      {
        trending: trendingCreators,
        recommended: recommendedCreators,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Discovery API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

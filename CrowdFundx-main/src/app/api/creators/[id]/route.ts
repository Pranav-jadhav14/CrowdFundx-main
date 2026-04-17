import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Contribution from "@/models/Contribution";
import mongoose from "mongoose";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid creator ID" }, { status: 400 });
    }

    const creatorId = new mongoose.Types.ObjectId(id);

    // 1. Fetch Creator Basic Info
    const creator = await User.findOne({ _id: creatorId, role: "creator" })
      .select("name image contentType channelName channelLink bio whySupportMe socials upcomingContent portfolio isVerified createdAt");

    if (!creator) {
      return NextResponse.json({ error: "Creator not found" }, { status: 404 });
    }

    // 2. Fetch Top Supporters (Angels)
    const topSupporters = await Contribution.aggregate([
      { $match: { creatorId: creatorId, status: "completed" } },
      {
        $group: {
          _id: "$supporterId",
          totalContributed: { $sum: "$amount" }
        }
      },
      { $sort: { totalContributed: -1 } },
      { $limit: 100 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" },
      {
        $project: {
          _id: 1,
          name: "$userDetails.name",
          image: "$userDetails.image",
          totalContributed: 1
        }
      }
    ]);

    // 3. Fetch Overall Stats
    const stats = await Contribution.aggregate([
      { $match: { creatorId: creatorId, status: "completed" } },
      {
        $group: {
          _id: null,
          totalRaised: { $sum: "$amount" },
          supporterCount: { $addToSet: "$supporterId" }
        }
      },
      {
        $project: {
          totalRaised: 1,
          supporterCount: { $size: "$supporterCount" }
        }
      }
    ]);

    return NextResponse.json({
      creator,
      topSupporters: topSupporters || [],
      stats: stats[0] || { totalRaised: 0, supporterCount: 0 }
    }, { status: 200 });

  } catch (error: any) {
    console.error("Fetch creator details error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

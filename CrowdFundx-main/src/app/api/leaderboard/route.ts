import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Contribution from "@/models/Contribution";

export const dynamic = "force-dynamic";

/**
 * Global leaderboard: creators ranked by total completed contributions (sum of amount).
 */
export async function GET() {
  try {
    await connectToDatabase();

    const ranked = await Contribution.aggregate([
      { $match: { status: "completed" } },
      {
        $group: {
          _id: "$creatorId",
          totalDonated: { $sum: "$amount" },
          supporterIds: { $addToSet: "$supporterId" },
        },
      },
      { $sort: { totalDonated: -1 } },
      { $limit: 50 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "creator",
        },
      },
      { $unwind: "$creator" },
      { $match: { "creator.role": "creator" } },
      {
        $project: {
          _id: "$creator._id",
          name: "$creator.name",
          image: "$creator.image",
          contentType: "$creator.contentType",
          channelName: "$creator.channelName",
          isVerified: "$creator.isVerified",
          totalDonated: 1,
          supporterCount: { $size: "$supporterIds" },
        },
      },
    ]);

    return NextResponse.json({ leaderboard: ranked }, { status: 200 });
  } catch (error: unknown) {
    console.error("Leaderboard API error:", error);
    return NextResponse.json(
      { error: "Failed to load leaderboard" },
      { status: 500 }
    );
  }
}

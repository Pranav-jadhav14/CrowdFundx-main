import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import Contribution from "@/models/Contribution";
import User from "@/models/User";
import { cookies } from "next/headers";
import mongoose from "mongoose";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

export async function GET(req: Request) {
  try {
    const token = (await cookies()).get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: string, role: string };
    } catch (err) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    await connectToDatabase();
    const user = await User.findById(decoded.userId).select("role");
    
    if (!user || (user.role !== "creator" && user.role !== "admin")) {
      return NextResponse.json({ 
        error: "Forbidden", 
        debug: { 
          tokenRole: decoded.role, 
          dbRole: user?.role,
          id: decoded.userId
        } 
      }, { status: 403 });
    }
    const creatorObjectId = new mongoose.Types.ObjectId(decoded.userId);

    // 1. Total Funding & Supporter Count
    const stats = await Contribution.aggregate([
      { $match: { creatorId: creatorObjectId } },
      {
        $group: {
          _id: null,
          totalRaised: { $sum: "$amount" },
          supporterCount: { $addToSet: "$supporterId" },
        }
      },
      {
         $project: {
            totalRaised: 1,
            supporterCount: { $size: "$supporterCount" }
         }
      }
    ]);

    // 2. Funding by Roadmap Item (Title + Category)
    const categoryBreakdown = await Contribution.aggregate([
      { $match: { creatorId: creatorObjectId } },
      {
        $group: {
          _id: "$contentId",
          amount: { $sum: "$amount" },
          category: { $first: "$category" }
        }
      },
      {
        $lookup: {
          from: "users",
          let: { content_id: "$_id" },
          pipeline: [
            { $match: { _id: creatorObjectId } },
            { $unwind: "$upcomingContent" },
            { 
              $match: { 
                $expr: { 
                  $eq: [{ $toString: "$upcomingContent._id" }, "$$content_id"] 
                } 
              } 
            },
            { $project: { _id: 0, title: "$upcomingContent.title" } }
          ],
          as: "contentDetails"
        }
      },
      {
        $project: {
          amount: 1,
          category: 1,
          title: { $ifNull: [{ $arrayElemAt: ["$contentDetails.title", 0] }, "General Support"] }
        }
      },
      { $sort: { amount: -1 } }
    ]);

    // 3. Top Supporters
    const topSupporters = await Contribution.aggregate([
      { $match: { creatorId: creatorObjectId } },
      {
        $group: {
          _id: "$supporterId",
          totalContributed: { $sum: "$amount" }
        }
      },
      { $sort: { totalContributed: -1 } },
      { $limit: 5 },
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
          name: "$userDetails.name",
          image: "$userDetails.image",
          totalContributed: 1
        }
      }
    ]);

    // 4. Recent Contributions
    const recentContributions = await Contribution.find({ creatorId: decoded.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("supporterId", "name image");

    return NextResponse.json({
      summary: stats[0] || { totalRaised: 0, supporterCount: 0 },
      categoryBreakdown,
      topSupporters,
      recentContributions
    }, { status: 200 });

  } catch (error: any) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

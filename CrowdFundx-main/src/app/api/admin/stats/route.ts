import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Contribution from "@/models/Contribution";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

export async function GET() {
  try {
    const token = (await cookies()).get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string, role: string };
    
    await connectToDatabase();
    const user = await User.findById(decoded.userId).select("role");
    
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 1. Total platform revenue
    const revenueAggregation = await Contribution.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // 2. User Stats
    const totalUsers = await User.countDocuments();
    const totalCreators = await User.countDocuments({ role: "creator" });
    const totalSupporters = await User.countDocuments({ role: "supporter" });

    // 3. Recent Users for moderation list
    const recentUsers = await User.find()
      .select("name email role createdAt image isVerified status socials")
      .sort({ createdAt: -1 })
      .limit(10);

    return NextResponse.json({
      revenue: revenueAggregation[0]?.total || 0,
      users: {
        total: totalUsers,
        creators: totalCreators,
        supporters: totalSupporters
      },
      recentUsers
    }, { status: 200 });

  } catch (error: any) {
    console.error("Admin Stats API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

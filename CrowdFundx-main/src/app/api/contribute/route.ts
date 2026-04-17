import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Contribution from "@/models/Contribution";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

export async function POST(req: Request) {
  try {
    const token = (await cookies()).get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    } catch (err) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { creatorId, amount, category, contentId } = await req.json();

    if (!creatorId || !amount || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    // 1. Create the contribution record
    const contribution = await Contribution.create({
      supporterId: decoded.userId,
      creatorId,
      amount,
      category,
      contentId,
      status: "completed"
    });

    // 2. Update the creator's upcoming content raised amount
    if (contentId) {
      await User.updateOne(
        { _id: creatorId, "upcomingContent._id": contentId },
        { $inc: { "upcomingContent.$.raised": amount } }
      );
    }

    return NextResponse.json({ message: "Contribution successful", contribution }, { status: 201 });

  } catch (error: any) {
    console.error("Contribution error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

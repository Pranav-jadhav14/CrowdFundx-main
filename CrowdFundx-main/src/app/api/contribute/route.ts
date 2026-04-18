import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Contribution from "@/models/Contribution";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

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

    if (!creatorId || amount === undefined || amount === null || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    await connectToDatabase();

    let payAmount = roundMoney(numAmount);

    if (contentId) {
      const creator = await User.findById(creatorId).select("upcomingContent").lean();
      if (!creator || !Array.isArray(creator.upcomingContent)) {
        return NextResponse.json({ error: "Creator or roadmap item not found" }, { status: 404 });
      }

      const item = creator.upcomingContent.find(
        (c: { _id?: { toString: () => string } }) => String(c._id) === String(contentId)
      );
      if (!item) {
        return NextResponse.json({ error: "Roadmap item not found" }, { status: 404 });
      }

      const goal = Number(item.fundingGoal) || 0;
      const raised = Number(item.raised) || 0;
      const remaining = roundMoney(Math.max(0, goal - raised));

      if (remaining <= 0) {
        return NextResponse.json(
          {
            error: "This funding goal is already complete. No further payments are accepted.",
            maxAllowed: 0,
          },
          { status: 400 }
        );
      }

      if (payAmount > remaining) {
        return NextResponse.json(
          {
            error: `Only $${remaining.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} is still needed to reach this goal. Enter that amount or less.`,
            maxAllowed: remaining,
          },
          { status: 400 }
        );
      }
    }

    // 1. Create the contribution record
    const contribution = await Contribution.create({
      supporterId: decoded.userId,
      creatorId,
      amount: payAmount,
      category,
      contentId,
      status: "completed"
    });

    // 2. Update the creator's upcoming content raised amount
    if (contentId) {
      await User.updateOne(
        { _id: creatorId, "upcomingContent._id": contentId },
        { $inc: { "upcomingContent.$.raised": payAmount } }
      );
    }

    return NextResponse.json({ message: "Contribution successful", contribution }, { status: 201 });

  } catch (error: any) {
    console.error("Contribution error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

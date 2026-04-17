import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { cookies } from "next/headers";
import mongoose from "mongoose";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_for_development";

// GET favorites list
export async function GET() {
  try {
    const token = (await cookies()).get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    await connectToDatabase();

    const user = await User.findById(decoded.userId).populate({
        path: 'favorites',
        select: 'name image contentType channelName channelLink bio socials'
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({ favorites: user.favorites || [] }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

// POST toggle favorite
export async function POST(req: Request) {
  try {
    const token = (await cookies()).get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { creatorId } = await req.json();

    if (!creatorId) return NextResponse.json({ error: "Creator ID required" }, { status: 400 });

    if (!mongoose.Types.ObjectId.isValid(creatorId)) {
      return NextResponse.json({ error: "Invalid creator ID" }, { status: 400 });
    }

    await connectToDatabase();
    const user = await User.findById(decoded.userId);

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const index = user.favorites.findIndex(
      (fid: unknown) => String(fid) === String(creatorId)
    );

    if (index > -1) {
      user.favorites.splice(index, 1);
    } else {
      if (String(decoded.userId) === String(creatorId)) {
        return NextResponse.json(
          { error: "You cannot add your own profile to favorites" },
          { status: 400 }
        );
      }

      const target = await User.findOne({
        _id: creatorId,
        role: "creator",
      }).select("_id");

      if (!target) {
        return NextResponse.json({ error: "Creator not found" }, { status: 404 });
      }

      user.favorites.push(new mongoose.Types.ObjectId(creatorId));
    }

    await user.save();

    return NextResponse.json({ 
        favorites: user.favorites,
        message: index > -1 ? "Removed from favorites" : "Added to favorites" 
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

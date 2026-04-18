import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { getAppBaseUrl, isSmtpConfigured, sendPasswordResetEmail } from "@/lib/mail";
import {
  generatePasswordResetToken,
  hashPasswordResetToken,
} from "@/lib/passwordReset";

const GENERIC_MESSAGE =
  "If an account exists with that email, you will receive password reset instructions shortly.";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function POST(req: Request) {
  try {
    const { email: rawEmail } = await req.json();

    if (!rawEmail || typeof rawEmail !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const email = normalizeEmail(rawEmail);

    await connectToDatabase();

    const user = await User.findOne({ email }).select("_id email status");

    if (user && user.status !== "banned") {
      const token = generatePasswordResetToken();
      const tokenHash = hashPasswordResetToken(token);
      const passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);

      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            passwordResetTokenHash: tokenHash,
            passwordResetExpires,
          },
        }
      );

      const resetUrl = `${getAppBaseUrl()}/reset-password?token=${encodeURIComponent(token)}`;

      if (isSmtpConfigured()) {
        try {
          await sendPasswordResetEmail(user.email, resetUrl);
        } catch (err) {
          console.error("[forgot-password] SMTP send failed:", err);
        }
      } else {
        console.info("[forgot-password] SMTP not configured — reset link (dev):", resetUrl);
      }
    }

    return NextResponse.json({ message: GENERIC_MESSAGE }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

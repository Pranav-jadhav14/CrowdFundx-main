import { NextResponse } from "next/server";
import { getCrowdfundxDb } from "@/db/connectDb";

/**
 * GET /api/test
 * Verifies Atlas connectivity and returns all documents from `crowdfundx.test`.
 */
export async function GET() {
  try {
    const db = await getCrowdfundxDb();
    const collection = db.collection("test");

    const documents = await collection.find({}).toArray();

    return NextResponse.json(
      {
        ok: true,
        count: documents.length,
        data: documents,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/test]", error);

    const message =
      error instanceof Error ? error.message : "Unknown database error";

    return NextResponse.json(
      {
        ok: false,
        error: message,
      },
      { status: 500 }
    );
  }
}

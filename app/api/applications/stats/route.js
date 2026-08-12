import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Computed live from the data source on every request — never hard-coded.
    const [total, pending, approved, rejected] = await Promise.all([
      prisma.application.count(),
      prisma.application.count({ where: { status: "Pending" } }),
      prisma.application.count({ where: { status: "Approved" } }),
      prisma.application.count({ where: { status: "Rejected" } }),
    ]);

    return NextResponse.json({ data: { total, pending, approved, rejected } });
  } catch (error) {
    console.error("GET /api/applications/stats failed:", error);
    return NextResponse.json(
      { error: "Unable to load statistics. Please try again." },
      { status: 500 }
    );
  }
}

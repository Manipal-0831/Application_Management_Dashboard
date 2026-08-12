import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Invalid application id." }, { status: 400 });
    }

    // Allow lookup by either the internal cuid or the human-friendly
    // application code (e.g. APP-1001) so links built from either work.
    const application = await prisma.application.findFirst({
      where: { OR: [{ id }, { applicationCode: id }] },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    return NextResponse.json({ data: application });
  } catch (error) {
    console.error("GET /api/applications/[id] failed:", error);
    return NextResponse.json(
      { error: "Unable to load application. Please try again." },
      { status: 500 }
    );
  }
}

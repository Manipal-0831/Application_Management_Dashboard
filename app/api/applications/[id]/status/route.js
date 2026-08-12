import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { statusUpdateSchema, formatZodError } from "@/lib/validation";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Invalid application id." }, { status: 400 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const parsed = statusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid status value.", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const existing = await prisma.application.findFirst({
      where: { OR: [{ id }, { applicationCode: id }] },
    });

    if (!existing) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const updated = await prisma.application.update({
      where: { id: existing.id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("PATCH /api/applications/[id]/status failed:", error);
    return NextResponse.json(
      { error: "Unable to update status. Please try again." },
      { status: 500 }
    );
  }
}

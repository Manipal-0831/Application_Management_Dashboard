import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { listQuerySchema, formatZodError } from "@/lib/validation";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const parsed = listQuerySchema.safeParse({
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || undefined,
      sort: searchParams.get("sort") || undefined,
      page: searchParams.get("page") || undefined,
      pageSize: searchParams.get("pageSize") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { search, status, sort, page, pageSize } = parsed.data;

    // Build the WHERE clause: search matches name / email / institution,
    // status filter is applied only when it's not "All".
    const where = {
      AND: [
        status !== "All" ? { status } : {},
        search
          ? {
              OR: [
                { applicantName: { contains: search } },
                { email: { contains: search } },
                { institution: { contains: search } },
              ],
            }
          : {},
      ],
    };

    const orderBy = { appliedAt: sort === "oldest" ? "asc" : "desc" };

    const [total, applications] = await Promise.all([
      prisma.application.count({ where }),
      prisma.application.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({
      data: applications,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    console.error("GET /api/applications failed:", error);
    return NextResponse.json(
      { error: "Unable to load applications. Please try again." },
      { status: 500 }
    );
  }
}

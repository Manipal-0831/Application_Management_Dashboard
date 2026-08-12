import { z } from "zod";

export const STATUS_VALUES = ["Pending", "Approved", "Rejected"];

// Used when validating an incoming PATCH /api/applications/:id/status request.
export const statusUpdateSchema = z.object({
  status: z.enum(STATUS_VALUES, {
    errorMap: () => ({
      message: `Status must be one of: ${STATUS_VALUES.join(", ")}`,
    }),
  }),
});

// Used when validating query params for GET /api/applications.
export const listQuerySchema = z.object({
  search: z.string().trim().max(200).optional().default(""),
  status: z.enum(["All", ...STATUS_VALUES]).optional().default("All"),
  sort: z.enum(["newest", "oldest"]).optional().default("newest"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(10),
});

// Full validation for creating an application (bonus "create" feature and seed data).
export const applicationSchema = z.object({
  applicantName: z.string().trim().min(1, "Name cannot be empty"),
  email: z.string().trim().email("Email must be valid"),
  phone: z.string().trim().min(6, "Phone number looks too short"),
  city: z.string().trim().min(1, "City cannot be empty"),
  institution: z.string().trim().min(1, "Institution cannot be empty"),
  course: z.string().trim().min(1, "Course cannot be empty"),
  graduationYear: z.coerce
    .number()
    .int()
    .min(2000, "Graduation year looks invalid")
    .max(2100, "Graduation year looks invalid"),
  requestedAmount: z.coerce
    .number()
    .positive("Requested amount must be greater than zero"),
  status: z.enum(STATUS_VALUES).optional().default("Pending"),
  appliedAt: z.coerce.date().optional().default(() => new Date()),
});

// Small helper so every API route returns errors in the same shape.
export function formatZodError(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || undefined,
    message: issue.message,
  }));
}

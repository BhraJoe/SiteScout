import { NextResponse, type NextRequest } from "next/server"
import { ZodError, type ZodType } from "zod"
import { applyCorsHeaders } from "@/middleware/cors"

export async function validateRequest<T>(
  schema: ZodType<T>,
  request: NextRequest,
): Promise<
  | { success: true; data: T }
  | { success: false; error: NextResponse }
> {
  try {
    const body = await request.json()
    const data = schema.parse(body)
    return { success: true, data }
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      const issues = error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
      const res = NextResponse.json(
        {
          success: false,
          error: {
            message: "Validation failed",
            code: "VALIDATION_ERROR",
            issues,
          },
        },
        { status: 400 },
      )
      return {
        success: false,
        error: applyCorsHeaders(res, request),
      }
    }

    const res = NextResponse.json(
      {
        success: false,
        error: { message: "Invalid JSON request body", code: "INVALID_REQUEST" },
      },
      { status: 400 },
    )
    return {
      success: false,
      error: applyCorsHeaders(res, request),
    }
  }
}

export function createErrorResponse(
  message: string,
  status: number,
  code?: string,
  request?: NextRequest,
) {
  const res = NextResponse.json(
    { success: false, error: { message, code } },
    { status },
  )
  return request ? applyCorsHeaders(res, request) : res
}

export function createSuccessResponse<T>(
  data: T,
  status: number = 200,
  request?: NextRequest,
  cookieSource?: NextResponse,
) {
  const result = NextResponse.json({ success: true, data }, { status })
  if (cookieSource) {
    for (const cookie of cookieSource.cookies.getAll()) {
      result.cookies.set({ name: cookie.name, value: cookie.value })
    }
  }
  return request ? applyCorsHeaders(result, request) : result
}

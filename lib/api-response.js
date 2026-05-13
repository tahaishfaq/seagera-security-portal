import { NextResponse } from "next/server";

/**
 * @param {unknown} data
 * @param {number} [status]
 */
export function successResponse(data, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

/**
 * @param {string} message
 * @param {number} [status]
 * @param {string} [code]
 */
export function errorResponse(message, status = 400, code) {
  return NextResponse.json(
    {
      success: false,
      error: {
        message,
        ...(code ? { code } : {}),
      },
    },
    { status },
  );
}

/**
 * Map thrown permission/auth errors to JSON responses.
 * @param {unknown} err
 * @returns {ReturnType<typeof errorResponse> | null}
 */
export function errorResponseFromUnknown(err) {
  const statusCode =
    err &&
    typeof err === "object" &&
    "statusCode" in err &&
    typeof err.statusCode === "number"
      ? err.statusCode
      : NaN;
  const message = err instanceof Error ? err.message : "Request failed";
  if (statusCode === 401) {
    return errorResponse(message, 401, "UNAUTHORIZED");
  }
  if (statusCode === 403) {
    return errorResponse(message, 403, "FORBIDDEN");
  }
  return null;
}

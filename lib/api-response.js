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

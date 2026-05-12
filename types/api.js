/** @typedef {{ success: true; data?: unknown }} ApiSuccess */
/** @typedef {{ success: false; error: { message: string; code?: string } }} ApiError */
/** @typedef {ApiSuccess | ApiError} ApiResult */

export {};

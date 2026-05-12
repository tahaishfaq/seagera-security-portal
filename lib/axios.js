"use client";

import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "X-Requested-With": "XMLHttpRequest",
  },
});

api.interceptors.request.use((config) => {
  config.headers = config.headers ?? {};
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : String(Date.now());
  config.headers["X-Request-Id"] = id;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.error?.message ||
      error.message ||
      "Something went wrong";

    if (typeof window !== "undefined") {
      if (status === 401) {
        window.location.assign("/login");
      }
      if (status === 403) {
        console.warn("Permission denied:", message);
      }
    }

    return Promise.reject(
      error.response?.data?.error
        ? { ...error, normalizedMessage: message }
        : { ...error, normalizedMessage: message },
    );
  },
);

export { api };

/** @type {typeof api.get} */
export const get = (...args) => api.get(...args);
/** @type {typeof api.post} */
export const post = (...args) => api.post(...args);
/** @type {typeof api.patch} */
export const patch = (...args) => api.patch(...args);
/** @type {typeof api.delete} */
export const del = (...args) => api.delete(...args);

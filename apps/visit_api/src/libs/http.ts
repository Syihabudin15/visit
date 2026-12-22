import type { Response } from "express";
import type { IApiResponse } from "@visitapp/shared-types";

export function ok<T>(
  res: Response,
  data: T,
  message = "OK",
  status = 200,
): Response {
  const body: IApiResponse<T> = {
    success: true,
    status_code: status,
    message,
    data,
  };
  return res.status(status).json(body);
}

export function fail(
  res: Response,
  status: number,
  message: string,
  code?: string,
): Response {
  return res.status(status).json({
    success: false,
    status_code: status,
    message,
    data: null,
    ...(code ? { code } : {}),
  });
}

export function parsePagination(query: Record<string, unknown>): {
  page: number;
  limit: number;
  skip: number;
} {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(query.limit) || 50));
  return { page, limit, skip: (page - 1) * limit };
}

export function queryString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

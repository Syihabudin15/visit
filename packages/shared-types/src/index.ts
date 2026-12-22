export interface IApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  status_code: number;
}

export * from "./model.js";
export * from "./auth.js";
export * from "./menu.js";


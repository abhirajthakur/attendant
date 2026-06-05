import { ApiError } from "@google/genai";

import type { NextFunction, Request, Response } from "express";

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[error]", err);
  if (err instanceof ApiError) {
    const status = err.status;

    if (status === 401) {
      return res
        .status(502)
        .json({ error: "AI service authentication failed. Please contact support." });
    }
    if (status === 429) {
      return res
        .status(429)
        .json({ error: "Too many requests to the AI service. Please slow down and try again." });
    }
    if (status >= 500) {
      return res
        .status(status)
        .json({ error: "AI service is currently unavailable. Please try again later." });
    }
  }

  if (err.message.toLowerCase().includes("timeout")) {
    return res
      .status(504)
      .json({ error: "The request to the AI service timed out. Please try again." });
  }

  res.status(500).json({ error: "Something went wrong. Please try again." });
};

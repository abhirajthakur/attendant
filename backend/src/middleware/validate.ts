import { z } from "zod";

import type { NextFunction, Request, Response } from "express";

type RequestPart = "body" | "query" | "params";

export const validate = (schema: z.ZodType, part: RequestPart = "body") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      const errors = z.flattenError(result.error);
      return res.status(400).json({
        error: "Invalid request",
        details: errors.fieldErrors,
      });
    }

    const parsed = result.data;

    if (part !== "body") {
      Object.defineProperty(req, part, {
        value: parsed,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    } else {
      req.body = parsed;
    }

    next();
  };
};

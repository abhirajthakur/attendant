import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { sendMessageSchema, sessionIdParamSchema } from "../schemas/chat.schemas.js";
import { getConversationHistory, sendMessage } from "../services/chat.service.js";

import type { NextFunction, Request, Response } from "express";
import type { SendMessageBody } from "../schemas/chat.schemas.js";

const router: Router = Router();

router.post(
  "/message",
  validate(sendMessageSchema),
  async (req: Request<{}, {}, SendMessageBody>, res: Response, next: NextFunction) => {
    try {
      const { message, sessionId } = req.body;
      const result = await sendMessage(message, sessionId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/history/:sessionId",
  validate(sessionIdParamSchema, "params"),
  async (req: Request<{ sessionId: string }>, res: Response, next: NextFunction) => {
    try {
      const { sessionId } = req.params;
      const messages = await getConversationHistory(sessionId);
      res.json({ messages });
    } catch (err) {
      next(err);
    }
  },
);

export default router;

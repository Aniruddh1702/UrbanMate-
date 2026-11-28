import { Request, Response, NextFunction } from 'express';
import { AIChatResponseDTO, ApiResponseSuccess } from '@urbanmate/shared';
import { aiBuddyService, AIBuddyService } from '../services/ai/aiBuddyService.js';

export class AIController {
  constructor(private readonly service: AIBuddyService = aiBuddyService) {}

  chat = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const result = await this.service.processChat(userId, req.body);

      const response: ApiResponseSuccess<AIChatResponseDTO> = {
        success: true,
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  chatStream = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      if (res.flushHeaders) {
        res.flushHeaders();
      }

      await this.service.processChatStream(userId, req.body, (chunk) => {
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      });

      res.end();
    } catch (error) {
      next(error);
    }
  };

  getConfig = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const config = this.service.getActiveProvider();
      res.status(200).json({ success: true, data: config });
    } catch (error) {
      next(error);
    }
  };

  configureKey = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { apiKey, provider } = req.body;
      if (!apiKey || typeof apiKey !== 'string') {
        res.status(400).json({ success: false, error: { message: 'apiKey is required' } });
        return;
      }
      this.service.setApiKey(apiKey.trim(), provider || 'gemini');
      res.status(200).json({
        success: true,
        data: { message: 'API key successfully activated', provider: provider || 'gemini' },
      });
    } catch (error) {
      next(error);
    }
  };
}

export const aiController = new AIController();

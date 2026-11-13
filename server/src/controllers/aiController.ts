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
}

export const aiController = new AIController();


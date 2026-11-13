import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

export const getOpenApiSpec = (_req: Request, res: Response): void => {
  // Check both relative workspace root and server working directory
  const possiblePaths = [
    path.resolve(process.cwd(), 'docs/openapi.yaml'),
    path.resolve(process.cwd(), '../docs/openapi.yaml'),
  ];

  let specPath: string | null = null;
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      specPath = p;
      break;
    }
  }

  if (!specPath) {
    res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'OpenAPI specification not found on server',
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  res.setHeader('Content-Type', 'text/yaml');
  fs.createReadStream(specPath).pipe(res);
};


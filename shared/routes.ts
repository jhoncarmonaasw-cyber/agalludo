import { z } from 'zod';
import { createGameSchema, joinGameSchema, gameActionSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  gameError: z.object({
    message: z.string(),
  }),
};

export const api = {
  games: {
    create: {
      method: 'POST' as const,
      path: '/api/games',
      input: createGameSchema,
      responses: {
        201: z.object({ gameId: z.string(), playerId: z.string() }),
        400: errorSchemas.validation,
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/games/:code/join',
      input: joinGameSchema,
      responses: {
        200: z.object({ gameId: z.string(), playerId: z.string() }),
        404: errorSchemas.notFound,
        400: errorSchemas.gameError,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/games/:code',
      responses: {
        200: z.any(), // Returns GameState
        404: errorSchemas.notFound,
      },
    },
    action: {
      method: 'POST' as const,
      path: '/api/games/:code/action',
      input: gameActionSchema,
      responses: {
        200: z.object({ success: z.boolean(), rolled: z.number().optional() }),
        400: errorSchemas.gameError,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

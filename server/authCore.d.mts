import type { IncomingMessage, ServerResponse } from 'node:http';

export function loadDotEnv(forceReload?: boolean): void;
export function verifyAccessToken(token: string): Record<string, unknown> | null;
export function handleApiRequest(req: IncomingMessage, res: ServerResponse, forcedPath?: string): Promise<boolean>;

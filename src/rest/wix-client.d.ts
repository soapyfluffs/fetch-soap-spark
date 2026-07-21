export const WIX_CLIENT_ID: string;
export const WIX_API_BASE: string;
export function setSessionTokens(tokens: { accessToken: string; refreshToken: string; expiresIn: number }): void;
export function clearSession(): void;
export function isMember(): boolean;
export function wixApiRequest(path: string, options?: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown; query?: Record<string, string | undefined> }): Promise<any>;
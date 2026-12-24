/**
 * @vitest-environment node
 *
 * POST /api/hirn/chat — the public Hirn chat, with or without an account.
 * The money rule needs the caller's id so a paying member can be told
 * apart from a signed-in non-payer.
 */

const mockAuth = vi.fn();
const mockGetChatResponse = vi.fn();
const mockVisitorAllowed = vi.fn();

vi.mock('@/auth', () => ({
  auth: (...args: unknown[]) => mockAuth(...args),
}));

vi.mock('@/lib/hirn/providers', () => ({
  getChatResponse: (...args: unknown[]) => mockGetChatResponse(...args),
}));

vi.mock('@/lib/hirn/public-prompt', () => ({
  buildPublicSystemPrompt: () => 'public prompt',
}));

vi.mock('@/lib/hirn/replies', () => ({
  withSuggestedReplies: (text: string) => text,
  splitSuggestedReplies: (text: string) => ({ text, replies: [] }),
}));

vi.mock('@/config/hirn/page-contexts', () => ({
  resolveHirnContext: () => ({ area: 'home' }),
}));

vi.mock('@/lib/security/rate-limit', () => ({
  rateLimiters: { hirnChatUser: () => true, hirnChatVisitor: () => mockVisitorAllowed() },
  getClientIdentifier: () => '127.0.0.1',
}));

vi.mock('@/lib/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

vi.mock('@/lib/api/helpers', () => ({
  apiSuccess: (data: unknown) => NextResponse.json({ success: true, data }),
  apiError: (_err: unknown, msg: string, status = 500) =>
    NextResponse.json({ success: false, error: msg }, { status }),
  apiRateLimited: (msg: string) =>
    NextResponse.json({ success: false, error: msg }, { status: 429 }),
}));

vi.mock('@/lib/schemas', () => ({
  PublicHirnChatSchema: {},
  validateBody: (_schema: unknown, body: { message?: string; pathname?: string }) => ({
    success: true,
    data: { message: body.message ?? 'Hallo', pathname: body.pathname ?? '/', history: [] },
  }),
}));

import { NextRequest, NextResponse } from 'next/server';
import { POST } from '../route';

describe('POST /api/hirn/chat', () => {
  beforeEach(() => {
    mockGetChatResponse.mockReset();
    mockVisitorAllowed.mockReturnValue(true);
    mockAuth.mockResolvedValue({ user: { id: 'user-42' } });
    mockGetChatResponse.mockResolvedValue({
      content: 'Antwort',
      provider: 'openrouter',
      model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    });
  });

  it('passes the signed-in user id into the provider layer', async () => {
    const request = new NextRequest('http://localhost/api/hirn/chat', {
      method: 'POST',
      body: JSON.stringify({ message: 'Hallo', pathname: '/' }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(mockGetChatResponse).toHaveBeenCalledWith(expect.any(Object), 'user-42');
  });

  const ask = () =>
    POST(
      new NextRequest('http://localhost/api/hirn/chat', {
        method: 'POST',
        body: JSON.stringify({ message: 'Hallo', pathname: '/' }),
      }),
    );

  it('answers a visitor without a user id, which means free models only', async () => {
    mockAuth.mockResolvedValue(null);
    expect((await ask()).status).toBe(200);
    expect(mockGetChatResponse).toHaveBeenCalledWith(expect.any(Object), undefined);
  });

  it('stops a visitor who has used up the hour, before any model is asked', async () => {
    mockAuth.mockResolvedValue(null);
    mockVisitorAllowed.mockReturnValue(false);
    expect((await ask()).status).toBe(429);
    expect(mockGetChatResponse).not.toHaveBeenCalled();
  });
});

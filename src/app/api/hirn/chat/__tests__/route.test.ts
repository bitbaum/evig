/**
 * @vitest-environment node
 *
 * POST /api/hirn/chat — public signed-in Hirn chat.
 * The money rule needs the caller's id so a paying member can be told
 * apart from a signed-in non-payer.
 */

const mockAuth = vi.fn();
const mockGetChatResponse = vi.fn();

vi.mock('@/auth', () => ({
  auth: (...args: unknown[]) => mockAuth(...args),
}));

vi.mock('@/lib/api/middleware', () => ({
  withAuth: (handler: (req: Request, session: unknown) => unknown) => (req: Request) =>
    mockAuth().then((session: unknown) => {
      if (!session || !(session as { user?: { id?: string } }).user?.id) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }
      return handler(req, session);
    }),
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
  rateLimiters: { hirnChatUser: () => true },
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
});

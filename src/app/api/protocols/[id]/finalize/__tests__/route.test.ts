/**
 * @vitest-environment node
 *
 * Tests for POST /api/protocols/[id]/finalize
 *
 * Mission-relevant: finalizing a protocol publishes it to all staff and triggers
 * a notification. Auth guard, not-found guard (protocol must be in "review"
 * status), and notification dispatch are the core correctness targets.
 *
 * Behaviors locked:
 *   POST /api/protocols/[id]/finalize
 *   - returns 401 when not authenticated
 *   - returns 404 when finalizeProtocol returns false (not found / wrong status)
 *   - returns 200 with { finalized: true } on success
 *   - route does NOT notify (service owns the attendee notification)
 */

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockAuth = vi.fn();

vi.mock('@/auth', () => ({
  auth: (...args: unknown[]) => mockAuth(...args),
}));

vi.mock('@/lib/api/middleware', async () => ({
  withAdmin:
    (handler: (req: Request, session: unknown, ctx: unknown) => unknown) =>
    (req: Request, context?: { params?: Promise<{ id: string }> }) =>
      mockAuth().then(async (session: unknown) => {
        if (!session || !(session as { user?: { id?: string } }).user?.id) {
          return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }
        const resolvedContext = context?.params ? { params: await context.params } : undefined;
        return handler(req, session, resolvedContext);
      }),
}));

const mockGetProtocolById = vi.fn();
const mockFinalizeProtocol = vi.fn();

vi.mock('@/lib/api/task-helpers', () => ({
  getDbUserId: async () => ({ dbUserId: 'db-user-1' }),
}));

vi.mock('@/lib/services/protocols', () => ({
  getProtocolById: (...args: unknown[]) => mockGetProtocolById(...args),
  finalizeProtocol: (...args: unknown[]) => mockFinalizeProtocol(...args),
}));

const mockNotifyAllStaff = vi.fn();

vi.mock('@/lib/services/notifications', () => ({
  notifyAllStaff: (...args: unknown[]) => mockNotifyAllStaff(...args),
}));

vi.mock('@/config/notifications', () => ({
  RELATED_TYPES: { PROTOCOL: 'protocol' },
}));

vi.mock('@/lib/api/helpers', async () => {
  return {
    apiSuccess: (data: unknown, status = 200) =>
      NextResponse.json({ success: true, data }, { status }),
    apiError: (_err: unknown, msg: string, status = 500) =>
      NextResponse.json({ success: false, error: msg }, { status }),
    apiBadRequest: (msg: string) =>
      NextResponse.json({ success: false, error: msg }, { status: 400 }),
    apiNotFound: (resource: string) =>
      NextResponse.json({ success: false, error: `${resource} nicht gefunden` }, { status: 404 }),
  };
});

vi.mock('@/lib/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------

import { NextRequest, NextResponse } from 'next/server';
import { POST } from '../route';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeSession() {
  return {
    user: {
      id: 'user-1',
      email: 'admin@revamp-it.ch',
      name: 'Admin',
      isStaff: true,
      staffPermissions: ['*'] as string[],
      isSuperAdmin: true,
    },
    expires: '2027-01-01',
  };
}

function makeRequest(id = 'proto-1') {
  return new NextRequest(`http://localhost/api/protocols/${id}/finalize`, {
    method: 'POST',
  });
}

function makeContext(id = 'proto-1') {
  return { params: Promise.resolve({ id }) };
}

beforeEach(() => {
  vi.resetAllMocks();
  mockAuth.mockResolvedValue(makeSession());
  mockGetProtocolById.mockResolvedValue({ id: 'proto-1', status: 'review' });
  mockFinalizeProtocol.mockResolvedValue(true);
  mockNotifyAllStaff.mockResolvedValue(undefined);
});

// ============================================================================
// POST /api/protocols/[id]/finalize
// ============================================================================

describe('POST /api/protocols/[id]/finalize — unauthenticated', () => {
  it('returns 401 when session is null', async () => {
    mockAuth.mockResolvedValueOnce(null);
    const response = await POST(makeRequest(), makeContext());
    expect(response.status).toBe(401);
  });
});

describe('POST /api/protocols/[id]/finalize — not found', () => {
  it('returns 404 when finalizeProtocol returns false', async () => {
    mockFinalizeProtocol.mockResolvedValueOnce(false);
    const response = await POST(makeRequest(), makeContext());
    expect(response.status).toBe(404);
  });

  it('returns error message referencing review status', async () => {
    mockFinalizeProtocol.mockResolvedValueOnce(false);
    const response = await POST(makeRequest(), makeContext());
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.error).toContain('Protokoll');
  });
});

describe('POST /api/protocols/[id]/finalize — success', () => {
  it('returns 200 with finalized: true', async () => {
    const response = await POST(makeRequest(), makeContext());
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data).toEqual({ finalized: true });
  });

  it('calls finalizeProtocol with the protocol id from params', async () => {
    await POST(makeRequest('proto-42'), makeContext('proto-42'));
    expect(mockFinalizeProtocol).toHaveBeenCalledWith('proto-42');
  });

  it('does NOT notify from the route — the attendee notification fires inside finalizeProtocol (a route-level notifyAllStaff double-notified every staff member)', async () => {
    await POST(makeRequest(), makeContext());
    expect(mockNotifyAllStaff).not.toHaveBeenCalled();
  });

  it('does not call notifyAllStaff when finalizeProtocol returns false', async () => {
    mockFinalizeProtocol.mockResolvedValueOnce(false);
    await POST(makeRequest(), makeContext());
    expect(mockNotifyAllStaff).not.toHaveBeenCalled();
  });
});

describe('POST /api/protocols/[id]/finalize — a private protocol of someone else', () => {
  it('returns 404 and leaves it open', async () => {
    mockGetProtocolById.mockResolvedValueOnce(null);
    const response = await POST(makeRequest(), makeContext());
    expect(response.status).toBe(404);
    expect(mockFinalizeProtocol).not.toHaveBeenCalled();
  });
});

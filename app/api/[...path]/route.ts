import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
async function forward(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const base = (process.env.NUDGE_API_URL || 'http://localhost:8080/api').replace(/\/$/, '');
  const target = base + '/' + path.map(encodeURIComponent).join('/') + request.nextUrl.search;
  try {
    const response = await fetch(target, {
      method: request.method,
      headers: { 'Content-Type': 'application/json' },
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.text(),
      cache: 'no-store'
    });
    return new NextResponse(response.status === 204 ? null : await response.text(), {
      status: response.status, headers: { 'Content-Type': response.headers.get('Content-Type') || 'application/json' }
    });
  } catch {
    return NextResponse.json({ message: 'Cannot reach the Nudge API. Check that the backend is running.' }, { status: 503 });
  }
}
export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };

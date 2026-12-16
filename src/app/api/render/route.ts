import { NextRequest, NextResponse } from 'next/server';
import { renderEmail, renderPlain } from '@/lib/blocks';
import { DEFAULT_THEME } from '@/lib/theme';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { blocks = [], theme = {}, plain = false } = await req.json();
  const t = { ...DEFAULT_THEME, ...theme };
  return NextResponse.json({ html: plain ? renderPlain(blocks, t) : renderEmail(blocks, t) });
}

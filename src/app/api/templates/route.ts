import { NextResponse } from 'next/server';
import { DESIGN_TEMPLATES } from '@/data/designTemplates';
import { COPY_TEMPLATES, COPY_RULES } from '@/data/copyTemplates';
import { MERGE_TAGS } from '@/lib/personalize';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    design: DESIGN_TEMPLATES,
    copy: COPY_TEMPLATES,
    rules: COPY_RULES,
    tags: MERGE_TAGS,
  });
}

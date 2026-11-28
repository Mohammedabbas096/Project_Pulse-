import { NextRequest, NextResponse } from 'next/server';
import { getMilestoneForOwner, updateMilestone, deleteMilestone } from '@/lib/services/milestoneService';
import { getAuthUser } from '@/lib/auth';
import { isValidId, parseOptionalDate, safeErrorResponse, sanitizeString } from '@/lib/validation';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid milestone ID' }, { status: 400 });
    }

    const existing = await getMilestoneForOwner(id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
    }

    const body = await req.json();
    const title = sanitizeString(body.title, 'Milestone title', { maxLength: 200 });
    const description = body.description !== undefined
      ? (sanitizeString(body.description, 'Description', { maxLength: 2000 }) ?? '')
      : undefined;
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 });
    const targetDate = body.targetDate !== undefined ? parseOptionalDate(body.targetDate, 'Target date') : undefined;

    const updated = await updateMilestone(id, {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(targetDate !== undefined && { targetDate }),
      ...(status && { status }),
    });

    return NextResponse.json(updated);
  } catch (err) {
    return safeErrorResponse(err, 'PATCH_MILESTONE');
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid milestone ID' }, { status: 400 });
    }

    const existing = await getMilestoneForOwner(id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Milestone not found' }, { status: 404 });
    }

    await deleteMilestone(id);
    return NextResponse.json({ success: true, message: 'Milestone deleted' });
  } catch (err) {
    return safeErrorResponse(err, 'DELETE_MILESTONE');
  }
}

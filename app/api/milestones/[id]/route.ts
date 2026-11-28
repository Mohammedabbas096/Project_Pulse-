import { NextRequest, NextResponse } from 'next/server';
import { updateMilestone, deleteMilestone } from '@/lib/services/milestoneService';
import { getAuthUser } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const updated = await updateMilestone(params.id, {
      ...(body.title && { title: body.title.trim() }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.targetDate !== undefined && { targetDate: new Date(body.targetDate) }),
      ...(body.status && { status: body.status }),
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update milestone' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await deleteMilestone(params.id);
    return NextResponse.json({ success: true, message: 'Milestone deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete milestone' }, { status: 500 });
  }
}

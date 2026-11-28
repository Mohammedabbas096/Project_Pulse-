import { NextRequest, NextResponse } from 'next/server';
import { getRiskById, updateRisk, deleteRisk } from '@/lib/services/riskService';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const risk = await getRiskById(id);
    if (!risk) {
      return NextResponse.json({ error: 'Risk record not found' }, { status: 404 });
    }

    return NextResponse.json(risk);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch risk record' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const updated = await updateRisk(id, {
      ...(body.title && { title: body.title.trim() }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.category && { category: body.category }),
      ...(body.probability !== undefined && { probability: Number(body.probability) }),
      ...(body.impact !== undefined && { impact: Number(body.impact) }),
      ...(body.owner && { owner: body.owner }),
      ...(body.status && { status: body.status }),
      ...(body.mitigationStrategy !== undefined && { mitigationStrategy: body.mitigationStrategy }),
      ...(body.contingencyPlan !== undefined && { contingencyPlan: body.contingencyPlan }),
      ...(body.taskId !== undefined && { taskId: body.taskId }),
      ...(body.milestoneId !== undefined && { milestoneId: body.milestoneId }),
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update risk' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deleteRisk(id);
    return NextResponse.json({ success: true, message: 'Risk record deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete risk record' }, { status: 500 });
  }
}

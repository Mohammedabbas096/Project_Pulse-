import { NextRequest, NextResponse } from 'next/server';
import { getRiskById, updateRisk, deleteRisk } from '@/lib/services/riskService';
import { getTaskForOwner } from '@/lib/services/taskService';
import { getMilestoneForOwner } from '@/lib/services/milestoneService';
import { getAuthUser } from '@/lib/auth';
import { isValidId, safeErrorResponse, sanitizeString } from '@/lib/validation';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid risk ID' }, { status: 400 });
    }

    const risk = await getRiskById(id, user.id);
    if (!risk) {
      return NextResponse.json({ error: 'Risk record not found' }, { status: 404 });
    }

    return NextResponse.json(risk);
  } catch (err) {
    return safeErrorResponse(err, 'GET_RISK_BY_ID');
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid risk ID' }, { status: 400 });
    }

    const existing = await getRiskById(id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Risk record not found' }, { status: 404 });
    }

    const body = await req.json();
    const title = sanitizeString(body.title, 'Risk title', { maxLength: 200 });
    const description = body.description !== undefined
      ? (sanitizeString(body.description, 'Description', { maxLength: 2000 }) ?? '')
      : undefined;
    const category = sanitizeString(body.category, 'Category', { maxLength: 40 });
    const owner = sanitizeString(body.owner, 'Owner', { maxLength: 120 });
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 });
    const mitigationStrategy = body.mitigationStrategy !== undefined
      ? (sanitizeString(body.mitigationStrategy, 'Mitigation strategy', { maxLength: 2000 }) ?? '')
      : undefined;
    const contingencyPlan = body.contingencyPlan !== undefined
      ? (sanitizeString(body.contingencyPlan, 'Contingency plan', { maxLength: 2000 }) ?? '')
      : undefined;

    let verifiedTaskId: string | undefined;
    if (body.taskId !== undefined && isValidId(body.taskId)) {
      const ownedTask = await getTaskForOwner(body.taskId, user.id);
      if (!ownedTask) {
        return NextResponse.json({ error: 'Target task not found' }, { status: 404 });
      }
      verifiedTaskId = ownedTask.id;
    }

    let verifiedMilestoneId: string | undefined;
    if (body.milestoneId !== undefined && isValidId(body.milestoneId)) {
      const ownedMilestone = await getMilestoneForOwner(body.milestoneId, user.id);
      if (!ownedMilestone) {
        return NextResponse.json({ error: 'Target milestone not found' }, { status: 404 });
      }
      verifiedMilestoneId = ownedMilestone.id;
    }

    const updated = await updateRisk(id, {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(category && { category }),
      ...(body.probability !== undefined && { probability: Number(body.probability) }),
      ...(body.impact !== undefined && { impact: Number(body.impact) }),
      ...(owner && { owner }),
      ...(status && { status }),
      ...(mitigationStrategy !== undefined && { mitigationStrategy }),
      ...(contingencyPlan !== undefined && { contingencyPlan }),
      ...(body.taskId !== undefined && { taskId: verifiedTaskId }),
      ...(body.milestoneId !== undefined && { milestoneId: verifiedMilestoneId }),
    });

    return NextResponse.json(updated);
  } catch (err) {
    return safeErrorResponse(err, 'PATCH_RISK');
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
      return NextResponse.json({ error: 'Invalid risk ID' }, { status: 400 });
    }

    const existing = await getRiskById(id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Risk record not found' }, { status: 404 });
    }

    await deleteRisk(id);
    return NextResponse.json({ success: true, message: 'Risk record deleted' });
  } catch (err) {
    return safeErrorResponse(err, 'DELETE_RISK');
  }
}

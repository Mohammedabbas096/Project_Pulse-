import { NextRequest, NextResponse } from 'next/server';
import { getRiskById, updateRisk, deleteRisk } from '@/lib/services/riskService';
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
      ...(body.taskId !== undefined && { taskId: isValidId(body.taskId) ? body.taskId : undefined }),
      ...(body.milestoneId !== undefined && { milestoneId: isValidId(body.milestoneId) ? body.milestoneId : undefined }),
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

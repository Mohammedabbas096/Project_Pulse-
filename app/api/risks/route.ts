import { NextRequest, NextResponse } from 'next/server';
import { getRisks, createRisk } from '@/lib/services/riskService';
import { getProjectById } from '@/lib/services/projectService';
import { getTaskForOwner } from '@/lib/services/taskService';
import { getMilestoneForOwner } from '@/lib/services/milestoneService';
import { getAuthUser } from '@/lib/auth';
import { isValidId, safeErrorResponse, sanitizeString } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId') || undefined;
    const category = searchParams.get('category') || undefined;
    const status = searchParams.get('status') || undefined;
    const minSeverity = searchParams.get('minSeverity') ? Number(searchParams.get('minSeverity')) : undefined;

    const risks = await getRisks({ ownerId: user.id, projectId, category, status, minSeverity });
    return NextResponse.json(risks);
  } catch (err) {
    return safeErrorResponse(err, 'GET_RISKS');
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const title = sanitizeString(body.title, 'Risk title', { required: true, maxLength: 200 })!;
    const category = sanitizeString(body.category, 'Risk category', { required: true, maxLength: 40 })!;
    if (!isValidId(body.projectId) || body.probability === undefined || body.impact === undefined) {
      return NextResponse.json({ error: 'Valid projectId, category, probability, and impact are required' }, { status: 400 });
    }

    const project = await getProjectById(body.projectId, user.id);
    if (!project) {
      return NextResponse.json({ error: 'Target project not found' }, { status: 404 });
    }

    const description = sanitizeString(body.description, 'Description', { maxLength: 2000 }) || '';
    const owner = sanitizeString(body.owner, 'Owner', { maxLength: 120 }) || user.name;
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 }) || 'Open';
    const mitigationStrategy = sanitizeString(body.mitigationStrategy, 'Mitigation strategy', { maxLength: 2000 }) || '';
    const contingencyPlan = sanitizeString(body.contingencyPlan, 'Contingency plan', { maxLength: 2000 }) || '';

    let verifiedTaskId: string | undefined;
    if (isValidId(body.taskId)) {
      const ownedTask = await getTaskForOwner(body.taskId, user.id);
      if (!ownedTask) {
        return NextResponse.json({ error: 'Target task not found' }, { status: 404 });
      }
      verifiedTaskId = ownedTask.id;
    }

    let verifiedMilestoneId: string | undefined;
    if (isValidId(body.milestoneId)) {
      const ownedMilestone = await getMilestoneForOwner(body.milestoneId, user.id);
      if (!ownedMilestone) {
        return NextResponse.json({ error: 'Target milestone not found' }, { status: 404 });
      }
      verifiedMilestoneId = ownedMilestone.id;
    }

    const newRisk = await createRisk({
      projectId: body.projectId,
      title,
      description,
      category,
      probability: body.probability,
      impact: body.impact,
      owner,
      status,
      mitigationStrategy,
      contingencyPlan,
      taskId: verifiedTaskId,
      milestoneId: verifiedMilestoneId,
    });

    return NextResponse.json(newRisk, { status: 201 });
  } catch (err) {
    return safeErrorResponse(err, 'POST_RISK');
  }
}

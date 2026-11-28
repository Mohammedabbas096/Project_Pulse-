import { NextRequest, NextResponse } from 'next/server';
import { getMilestones, createMilestone } from '@/lib/services/milestoneService';
import { getProjectById } from '@/lib/services/projectService';
import { getAuthUser } from '@/lib/auth';
import { isValidId, parseOptionalDate, safeErrorResponse, sanitizeString } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId') || undefined;

    const milestones = await getMilestones({ ownerId: user.id, projectId });
    return NextResponse.json(milestones);
  } catch (err) {
    return safeErrorResponse(err, 'GET_MILESTONES');
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const title = sanitizeString(body.title, 'Milestone title', { required: true, maxLength: 200 })!;
    if (!isValidId(body.projectId)) {
      return NextResponse.json({ error: 'Valid projectId is required' }, { status: 400 });
    }

    const targetDate = parseOptionalDate(body.targetDate, 'Target date');
    if (!targetDate) {
      return NextResponse.json({ error: 'Milestone targetDate is required' }, { status: 400 });
    }

    const project = await getProjectById(body.projectId, user.id);
    if (!project) {
      return NextResponse.json({ error: 'Target project not found' }, { status: 404 });
    }

    const description = sanitizeString(body.description, 'Description', { maxLength: 2000 }) || '';
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 }) || 'Upcoming';

    const newMilestone = await createMilestone({
      projectId: body.projectId,
      title,
      description,
      targetDate,
      status,
    });

    return NextResponse.json(newMilestone, { status: 201 });
  } catch (err) {
    return safeErrorResponse(err, 'POST_MILESTONE');
  }
}

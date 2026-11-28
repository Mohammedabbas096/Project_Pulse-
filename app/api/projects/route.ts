import { NextRequest, NextResponse } from 'next/server';
import { getProjects, createProject } from '@/lib/services/projectService';
import { getAuthUser } from '@/lib/auth';
import { parseOptionalDate, safeErrorResponse, sanitizeString } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;

    const projects = await getProjects({ status, ownerId: user.id });
    return NextResponse.json(projects);
  } catch (err) {
    return safeErrorResponse(err, 'GET_PROJECTS');
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const name = sanitizeString(body.name, 'Project name', { required: true, maxLength: 160 })!;
    const description = sanitizeString(body.description, 'Description', { maxLength: 2000 }) || '';
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 }) || 'Active';
    const owner = sanitizeString(body.owner, 'Owner', { maxLength: 120 }) || user.name;
    const startDate = parseOptionalDate(body.startDate, 'Start date');
    const targetDate = parseOptionalDate(body.targetDate, 'Target date');

    const newProject = await createProject({
      name,
      description,
      status,
      startDate,
      targetDate,
      owner,
      ownerId: user.id,
    });

    return NextResponse.json(newProject, { status: 201 });
  } catch (err) {
    return safeErrorResponse(err, 'POST_PROJECT');
  }
}

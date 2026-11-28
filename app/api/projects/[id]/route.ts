import { NextRequest, NextResponse } from 'next/server';
import { getProjectById, updateProject, deleteProject, getProjectHealthDashboard } from '@/lib/services/projectService';
import { getAuthUser } from '@/lib/auth';
import { isValidId, parseOptionalDate, safeErrorResponse, sanitizeString } from '@/lib/validation';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    const project = await getProjectById(id, user.id);
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const health = await getProjectHealthDashboard(id, user.id);

    return NextResponse.json({ ...project, health });
  } catch (err) {
    return safeErrorResponse(err, 'GET_PROJECT_BY_ID');
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    const existingProject = await getProjectById(id, user.id);
    if (!existingProject) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await req.json();
    const name = sanitizeString(body.name, 'Project name', { maxLength: 160 });
    const description = body.description !== undefined
      ? (sanitizeString(body.description, 'Description', { maxLength: 2000 }) ?? '')
      : undefined;
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 });
    const owner = sanitizeString(body.owner, 'Owner', { maxLength: 120 });
    const startDate = body.startDate !== undefined ? parseOptionalDate(body.startDate, 'Start date') : undefined;
    const targetDate = body.targetDate !== undefined ? parseOptionalDate(body.targetDate, 'Target date') : undefined;

    const updated = await updateProject(id, {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(status && { status }),
      ...(startDate !== undefined && { startDate }),
      ...(targetDate !== undefined && { targetDate }),
      ...(owner && { owner }),
    });

    return NextResponse.json(updated);
  } catch (err) {
    return safeErrorResponse(err, 'PATCH_PROJECT');
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    const existingProject = await getProjectById(id, user.id);
    if (!existingProject) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await deleteProject(id);
    return NextResponse.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    return safeErrorResponse(err, 'DELETE_PROJECT');
  }
}

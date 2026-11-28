import { NextRequest, NextResponse } from 'next/server';
import { getProjectById, updateProject, deleteProject, getProjectHealthDashboard } from '@/lib/services/projectService';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    const project = await getProjectById(id);
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const health = await getProjectHealthDashboard(id);

    return NextResponse.json({ ...project, health });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch project detail' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    const existingProject = await getProjectById(id);
    if (!existingProject) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Server-side Authorization Check
    if (existingProject.ownerId && user.id && existingProject.ownerId !== user.id && !user.isDevUser) {
      return NextResponse.json({ error: 'Forbidden: You are not authorized to modify this project.' }, { status: 403 });
    }

    const body = await req.json();
    const updated = await updateProject(id, {
      ...(body.name && { name: body.name.trim() }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.status && { status: body.status }),
      ...(body.startDate !== undefined && { startDate: body.startDate ? new Date(body.startDate) : undefined }),
      ...(body.targetDate !== undefined && { targetDate: body.targetDate ? new Date(body.targetDate) : undefined }),
      ...(body.owner && { owner: body.owner }),
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update project' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { id } = await params;
    const existingProject = await getProjectById(id);
    if (!existingProject) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Server-side Authorization Check
    if (existingProject.ownerId && user.id && existingProject.ownerId !== user.id && !user.isDevUser) {
      return NextResponse.json({ error: 'Forbidden: You are not authorized to delete this project.' }, { status: 403 });
    }

    await deleteProject(id);
    return NextResponse.json({ success: true, message: 'Project deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete project' }, { status: 500 });
  }
}

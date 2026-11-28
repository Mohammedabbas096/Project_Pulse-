import { NextRequest, NextResponse } from 'next/server';
import { getTasks, createTask } from '@/lib/services/taskService';
import { getProjectById } from '@/lib/services/projectService';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId') || undefined;
    const status = searchParams.get('status') || undefined;
    const priority = searchParams.get('priority') || undefined;

    const tasks = await getTasks({ projectId, status, priority });
    return NextResponse.json(tasks);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.title || !body.projectId) {
      return NextResponse.json({ error: 'Task title and projectId are required' }, { status: 400 });
    }

    const project = await getProjectById(body.projectId);
    if (!project) {
      return NextResponse.json({ error: 'Target project not found' }, { status: 404 });
    }

    // Server-side Authorization Check
    if (project.ownerId && user.id && project.ownerId !== user.id && !user.isDevUser) {
      return NextResponse.json({ error: 'Forbidden: You are not authorized to add tasks to this project.' }, { status: 403 });
    }

    const newTask = await createTask({
      projectId: body.projectId,
      title: body.title.trim(),
      description: body.description || '',
      status: body.status || 'To Do',
      priority: body.priority || 'Medium',
      assignee: body.assignee || user.name,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
    });

    return NextResponse.json(newTask, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create task' }, { status: 500 });
  }
}

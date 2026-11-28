import { NextRequest, NextResponse } from 'next/server';
import { getTasks, createTask } from '@/lib/services/taskService';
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
    const status = searchParams.get('status') || undefined;
    const priority = searchParams.get('priority') || undefined;

    const tasks = await getTasks({ ownerId: user.id, projectId, status, priority });
    return NextResponse.json(tasks);
  } catch (err) {
    return safeErrorResponse(err, 'GET_TASKS');
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const body = await req.json();
    const title = sanitizeString(body.title, 'Task title', { required: true, maxLength: 200 })!;
    if (!isValidId(body.projectId)) {
      return NextResponse.json({ error: 'Valid projectId is required' }, { status: 400 });
    }

    const project = await getProjectById(body.projectId, user.id);
    if (!project) {
      return NextResponse.json({ error: 'Target project not found' }, { status: 404 });
    }

    const description = sanitizeString(body.description, 'Description', { maxLength: 2000 }) || '';
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 }) || 'To Do';
    const priority = sanitizeString(body.priority, 'Priority', { maxLength: 40 }) || 'Medium';
    const assignee = sanitizeString(body.assignee, 'Assignee', { maxLength: 120 }) || user.name;
    const dueDate = parseOptionalDate(body.dueDate, 'Due date');

    const newTask = await createTask({
      projectId: body.projectId,
      title,
      description,
      status,
      priority,
      assignee,
      dueDate,
    });

    return NextResponse.json(newTask, { status: 201 });
  } catch (err) {
    return safeErrorResponse(err, 'POST_TASK');
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getTaskForOwner, updateTask, deleteTask } from '@/lib/services/taskService';
import { getAuthUser } from '@/lib/auth';
import { isValidId, parseOptionalDate, safeErrorResponse, sanitizeString } from '@/lib/validation';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: 'Invalid task ID' }, { status: 400 });
    }

    const existing = await getTaskForOwner(id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const body = await req.json();
    const title = sanitizeString(body.title, 'Task title', { maxLength: 200 });
    const description = body.description !== undefined
      ? (sanitizeString(body.description, 'Description', { maxLength: 2000 }) ?? '')
      : undefined;
    const status = sanitizeString(body.status, 'Status', { maxLength: 40 });
    const priority = sanitizeString(body.priority, 'Priority', { maxLength: 40 });
    const assignee = body.assignee !== undefined
      ? (sanitizeString(body.assignee, 'Assignee', { maxLength: 120 }) ?? '')
      : undefined;
    const dueDate = body.dueDate !== undefined ? parseOptionalDate(body.dueDate, 'Due date') : undefined;

    const updated = await updateTask(id, {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(assignee !== undefined && { assignee }),
      ...(dueDate !== undefined && { dueDate }),
    });

    return NextResponse.json(updated);
  } catch (err) {
    return safeErrorResponse(err, 'PATCH_TASK');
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
      return NextResponse.json({ error: 'Invalid task ID' }, { status: 400 });
    }

    const existing = await getTaskForOwner(id, user.id);
    if (!existing) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    await deleteTask(id);
    return NextResponse.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    return safeErrorResponse(err, 'DELETE_TASK');
  }
}

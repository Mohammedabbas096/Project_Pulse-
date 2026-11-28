import { prisma } from '@/lib/prisma';

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  assignee?: string;
  dueDate?: string | Date;
}

export async function getTasks(filters: { ownerId: string; projectId?: string; status?: string; priority?: string }) {
  const where: any = {
    project: { ownerId: filters.ownerId },
  };
  if (filters.projectId) where.projectId = filters.projectId;
  if (filters.status) where.status = filters.status;
  if (filters.priority) where.priority = filters.priority;

  return await prisma.task.findMany({
    where,
    include: {
      project: { select: { id: true, name: true } },
      risks: true,
    },
    orderBy: { dueDate: 'asc' },
  });
}

export async function getTaskForOwner(id: string, ownerId: string) {
  return await prisma.task.findFirst({
    where: {
      id,
      project: { ownerId },
    },
  });
}

export async function createTask(input: CreateTaskInput) {
  const task = await prisma.task.create({
    data: {
      projectId: input.projectId,
      title: input.title,
      description: input.description,
      status: input.status || 'To Do',
      priority: input.priority || 'Medium',
      assignee: input.assignee || 'Unassigned',
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
    },
  });

  await prisma.activityLog.create({
    data: {
      projectId: input.projectId,
      action: 'TASK_CREATED',
      details: `Task "${task.title}" created.`,
    },
  });

  return task;
}

export async function updateTask(id: string, input: Partial<CreateTaskInput>) {
  const dataToUpdate: any = {};
  if (input.title) dataToUpdate.title = input.title;
  if (input.description !== undefined) dataToUpdate.description = input.description;
  if (input.status) dataToUpdate.status = input.status;
  if (input.priority) dataToUpdate.priority = input.priority;
  if (input.assignee) dataToUpdate.assignee = input.assignee;
  if (input.dueDate) dataToUpdate.dueDate = new Date(input.dueDate);

  const task = await prisma.task.update({
    where: { id },
    data: dataToUpdate,
  });

  await prisma.activityLog.create({
    data: {
      projectId: task.projectId,
      action: 'TASK_UPDATED',
      details: `Task "${task.title}" updated (${task.status}).`,
    },
  });

  return task;
}

export async function deleteTask(id: string) {
  return await prisma.task.delete({
    where: { id },
  });
}

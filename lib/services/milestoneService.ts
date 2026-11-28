import { prisma } from '@/lib/prisma';

export interface CreateMilestoneInput {
  projectId: string;
  title: string;
  description?: string;
  targetDate: string | Date;
  status?: string;
}

export async function getMilestones(filters: { ownerId: string; projectId?: string }) {
  const where: any = {
    project: { ownerId: filters.ownerId },
  };
  if (filters.projectId) where.projectId = filters.projectId;

  return await prisma.milestone.findMany({
    where,
    include: {
      project: { select: { id: true, name: true } },
      risks: true,
    },
    orderBy: { targetDate: 'asc' },
  });
}

export async function getMilestoneForOwner(id: string, ownerId: string) {
  return await prisma.milestone.findFirst({
    where: {
      id,
      project: { ownerId },
    },
  });
}

export async function createMilestone(input: CreateMilestoneInput) {
  const milestone = await prisma.milestone.create({
    data: {
      projectId: input.projectId,
      title: input.title,
      description: input.description,
      targetDate: new Date(input.targetDate),
      status: input.status || 'Upcoming',
    },
  });

  await prisma.activityLog.create({
    data: {
      projectId: input.projectId,
      action: 'MILESTONE_CREATED',
      details: `Milestone "${milestone.title}" target set for ${milestone.targetDate.toISOString().split('T')[0]}.`,
    },
  });

  return milestone;
}

export async function updateMilestone(id: string, input: Partial<CreateMilestoneInput>) {
  const dataToUpdate: any = {};
  if (input.title) dataToUpdate.title = input.title;
  if (input.description !== undefined) dataToUpdate.description = input.description;
  if (input.targetDate) dataToUpdate.targetDate = new Date(input.targetDate);
  if (input.status) dataToUpdate.status = input.status;

  const milestone = await prisma.milestone.update({
    where: { id },
    data: dataToUpdate,
  });

  await prisma.activityLog.create({
    data: {
      projectId: milestone.projectId,
      action: 'MILESTONE_UPDATED',
      details: `Milestone "${milestone.title}" updated (${milestone.status}).`,
    },
  });

  return milestone;
}

export async function deleteMilestone(id: string) {
  return await prisma.milestone.delete({
    where: { id },
  });
}

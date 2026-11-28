import { prisma } from '@/lib/prisma';

export interface CreateProjectInput {
  name: string;
  description: string;
  status?: string;
  startDate?: string | Date;
  targetDate?: string | Date;
  owner?: string;
  ownerId?: string;
}

export async function getProjects(filter: { status?: string; ownerId: string }) {
  const where: any = {
    ownerId: filter.ownerId,
  };
  if (filter.status) where.status = filter.status;

  return await prisma.project.findMany({
    where,
    include: {
      tasks: true,
      milestones: true,
      risks: true,
      _count: {
        select: {
          tasks: true,
          milestones: true,
          risks: true,
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getProjectById(id: string, ownerId?: string) {
  return await prisma.project.findFirst({
    where: ownerId ? { id, ownerId } : { id },
    include: {
      tasks: { orderBy: { dueDate: 'asc' } },
      milestones: { orderBy: { targetDate: 'asc' } },
      risks: { orderBy: { severityScore: 'desc' } },
      activities: { orderBy: { timestamp: 'desc' }, take: 10 },
    },
  });
}

export async function getProjectHealthDashboard(projectId: string, ownerId?: string) {
  const project = await prisma.project.findFirst({
    where: ownerId ? { id: projectId, ownerId } : { id: projectId },
    include: {
      tasks: true,
      milestones: true,
      risks: true,
    },
  });

  if (!project) {
    throw new Error(`Project with ID ${projectId} not found`);
  }

  const now = new Date();
  const totalTasks = project.tasks.length;
  const completedTasks = project.tasks.filter(t => t.status === 'Completed').length;
  const blockedTasksCount = project.tasks.filter(t => t.status === 'Blocked').length;
  const overdueTasksCount = project.tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed').length;

  const totalRisks = project.risks.length;
  const openRisks = project.risks.filter(r => r.status === 'Open' || r.status === 'Mitigating');
  const criticalRisksCount = openRisks.filter(r => (r.severityTier || 'Medium') === 'Critical').length;
  const highRisksCount = openRisks.filter(r => (r.severityTier || 'Medium') === 'High').length;

  // Calculate dynamic health score formula (0 - 100)
  let healthScore = 100;
  healthScore -= criticalRisksCount * 15;
  healthScore -= highRisksCount * 8;
  healthScore -= blockedTasksCount * 10;
  healthScore -= overdueTasksCount * 5;

  if (totalTasks > 0) {
    const taskCompletionRatio = completedTasks / totalTasks;
    if (taskCompletionRatio < 0.3) healthScore -= 10;
  }

  healthScore = Math.max(0, Math.min(100, healthScore));

  let healthStatus = 'Optimal';
  if (healthScore < 50) healthStatus = 'Critical Attention Required';
  else if (healthScore < 75) healthStatus = 'At Risk';

  return {
    projectId: project.id,
    projectName: project.name,
    healthScore,
    healthStatus,
    totalTasks,
    completedTasks,
    blockedTasksCount,
    overdueTasksCount,
    totalRisks,
    openRisksCount: openRisks.length,
    criticalRisksCount,
    highRisksCount,
  };
}

export async function createProject(input: CreateProjectInput) {
  const project = await prisma.project.create({
    data: {
      name: input.name,
      description: input.description,
      status: input.status || 'Active',
      startDate: input.startDate ? new Date(input.startDate) : new Date(),
      targetDate: input.targetDate ? new Date(input.targetDate) : undefined,
      owner: input.owner || 'Project Lead',
      ownerId: input.ownerId || 'user_ghouse_mohiuddin',
      healthScore: 85,
    },
  });

  await prisma.activityLog.create({
    data: {
      projectId: project.id,
      action: 'PROJECT_CREATED',
      details: `Project "${project.name}" created.`,
    },
  });

  return project;
}

export async function updateProject(id: string, input: Partial<CreateProjectInput> & { healthScore?: number }) {
  const dataToUpdate: any = {};
  if (input.name) dataToUpdate.name = input.name;
  if (input.description !== undefined) dataToUpdate.description = input.description;
  if (input.status) dataToUpdate.status = input.status;
  if (input.owner) dataToUpdate.owner = input.owner;
  if (input.ownerId) dataToUpdate.ownerId = input.ownerId;
  if (input.startDate) dataToUpdate.startDate = new Date(input.startDate);
  if (input.targetDate) dataToUpdate.targetDate = new Date(input.targetDate);
  if (typeof input.healthScore === 'number') dataToUpdate.healthScore = input.healthScore;

  const project = await prisma.project.update({
    where: { id },
    data: dataToUpdate,
  });

  await prisma.activityLog.create({
    data: {
      projectId: project.id,
      action: 'PROJECT_UPDATED',
      details: `Project "${project.name}" details updated.`,
    },
  });

  return project;
}

export async function deleteProject(id: string) {
  return await prisma.project.delete({
    where: { id },
  });
}

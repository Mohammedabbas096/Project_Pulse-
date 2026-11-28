import { prisma } from '@/lib/prisma';
import { calculateSeverityScore } from './riskCalculation';

export interface CreateRiskInput {
  projectId: string;
  taskId?: string;
  milestoneId?: string;
  title: string;
  description?: string;
  category: string;
  probability: string | number;
  impact: string | number;
  owner?: string;
  status?: string;
  mitigationStrategy?: string;
  contingencyPlan?: string;
}

export async function getRisks(filters: {
  ownerId: string;
  projectId?: string;
  category?: string;
  status?: string;
  minSeverity?: number;
}) {
  const where: any = {
    project: { ownerId: filters.ownerId },
  };
  if (filters.projectId) where.projectId = filters.projectId;
  if (filters.category && filters.category !== 'All') where.category = filters.category;
  if (filters.status) where.status = filters.status;
  if (filters.minSeverity) where.severityScore = { gte: filters.minSeverity };

  return await prisma.risk.findMany({
    where,
    include: {
      project: { select: { id: true, name: true } },
      task: { select: { id: true, title: true } },
      milestone: { select: { id: true, title: true } },
    },
    orderBy: { severityScore: 'desc' },
  });
}

export async function getRiskById(id: string, ownerId?: string) {
  return await prisma.risk.findFirst({
    where: ownerId ? { id, project: { ownerId } } : { id },
    include: {
      project: true,
      task: true,
      milestone: true,
    },
  });
}

export async function createRisk(input: CreateRiskInput) {
  const scoring = calculateSeverityScore(input.category, input.probability, input.impact);

  const risk = await prisma.risk.create({
    data: {
      projectId: input.projectId,
      taskId: input.taskId || undefined,
      milestoneId: input.milestoneId || undefined,
      title: input.title,
      description: input.description || '',
      category: input.category,
      probability: input.probability.toString(),
      impact: input.impact.toString(),
      severityScore: scoring.score,
      severityTier: scoring.tier,
      owner: input.owner || 'Risk Manager',
      status: input.status || 'Open',
      mitigationStrategy: input.mitigationStrategy || '',
      contingencyPlan: input.contingencyPlan || '',
    },
  });

  await prisma.activityLog.create({
    data: {
      projectId: input.projectId,
      action: 'RISK_CREATED',
      details: `Risk "${risk.title}" (${scoring.tier} Severity, Score: ${scoring.score}) recorded.`,
    },
  });

  return risk;
}

export async function updateRisk(id: string, input: Partial<CreateRiskInput>) {
  const existing = await prisma.risk.findUnique({ where: { id } });
  if (!existing) throw new Error('Risk not found');

  const category = input.category || existing.category;
  const probability = input.probability !== undefined ? input.probability : existing.probability;
  const impact = input.impact !== undefined ? input.impact : existing.impact;

  const scoring = calculateSeverityScore(category, probability, impact);

  const dataToUpdate: any = {
    severityScore: scoring.score,
    severityTier: scoring.tier,
  };

  if (input.title) dataToUpdate.title = input.title;
  if (input.description !== undefined) dataToUpdate.description = input.description;
  if (input.category) dataToUpdate.category = input.category;
  if (input.probability !== undefined) dataToUpdate.probability = input.probability.toString();
  if (input.impact !== undefined) dataToUpdate.impact = input.impact.toString();
  if (input.owner) dataToUpdate.owner = input.owner;
  if (input.status) dataToUpdate.status = input.status;
  if (input.mitigationStrategy !== undefined) dataToUpdate.mitigationStrategy = input.mitigationStrategy;
  if (input.contingencyPlan !== undefined) dataToUpdate.contingencyPlan = input.contingencyPlan;
  if (input.taskId !== undefined) dataToUpdate.taskId = input.taskId || null;
  if (input.milestoneId !== undefined) dataToUpdate.milestoneId = input.milestoneId || null;

  const risk = await prisma.risk.update({
    where: { id },
    data: dataToUpdate,
  });

  await prisma.activityLog.create({
    data: {
      projectId: risk.projectId,
      action: 'RISK_UPDATED',
      details: `Risk "${risk.title}" updated (${risk.status}, Severity Score: ${risk.severityScore}).`,
    },
  });

  return risk;
}

export async function deleteRisk(id: string) {
  return await prisma.risk.delete({
    where: { id },
  });
}

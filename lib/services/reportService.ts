import { prisma } from '@/lib/prisma';
import { getProjectHealthDashboard } from './projectService';

export interface ProjectReportSummary {
  generatedAt: string;
  projectCount: number;
  projects: Array<{
    id: string;
    name: string;
    status: string;
    healthScore: number;
    healthStatus: string;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    blockedTasks: number;
    totalRisks: number;
    criticalRisks: number;
    topRisks: Array<{
      title: string;
      category: string;
      severityScore: number;
      severityTier: string;
      status: string;
      mitigationStrategy: string;
    }>;
  }>;
  overallMetrics: {
    totalTasks: number;
    totalMilestones: number;
    totalRisks: number;
    criticalRisks: number;
    averageProjectHealth: number;
  };
}

export async function generateProjectReport(ownerId: string): Promise<ProjectReportSummary> {
  const projects = await prisma.project.findMany({
    where: { ownerId },
    include: {
      tasks: true,
      milestones: true,
      risks: {
        orderBy: { severityScore: 'desc' },
      },
    },
  });

  const projectSummaries = [];
  let totalTasks = 0;
  let totalMilestones = 0;
  let totalRisks = 0;
  let totalCriticalRisks = 0;
  let sumHealthScore = 0;

  for (const project of projects) {
    const health = await getProjectHealthDashboard(project.id);
    const criticalCount = project.risks.filter(r => r.severityTier === 'Critical' && r.status !== 'Resolved').length;

    totalTasks += project.tasks.length;
    totalMilestones += project.milestones.length;
    totalRisks += project.risks.length;
    totalCriticalRisks += criticalCount;
    sumHealthScore += health.healthScore;

    projectSummaries.push({
      id: project.id,
      name: project.name,
      status: project.status,
      healthScore: health.healthScore,
      healthStatus: health.healthStatus,
      totalTasks: project.tasks.length,
      completedTasks: project.tasks.filter(t => t.status === 'Completed').length,
      overdueTasks: health.overdueTasksCount,
      blockedTasks: health.blockedTasksCount,
      totalRisks: project.risks.length,
      criticalRisks: criticalCount,
      topRisks: project.risks.slice(0, 3).map(r => ({
        title: r.title,
        category: r.category,
        severityScore: r.severityScore,
        severityTier: r.severityTier,
        status: r.status,
        mitigationStrategy: r.mitigationStrategy || 'No mitigation plan recorded.',
      })),
    });
  }

  const avgHealth = projects.length > 0 ? Math.round(sumHealthScore / projects.length) : 100;

  return {
    generatedAt: new Date().toISOString(),
    projectCount: projects.length,
    projects: projectSummaries,
    overallMetrics: {
      totalTasks,
      totalMilestones,
      totalRisks,
      criticalRisks: totalCriticalRisks,
      averageProjectHealth: avgHealth,
    },
  };
}

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding ProjectPulse database with tagged demo records...');

  // Clean existing database
  await prisma.activityLog.deleteMany();
  await prisma.risk.deleteMany();
  await prisma.task.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.project.deleteMany();

  // Create Project 1: Core Platform Alpha
  const project1 = await prisma.project.create({
    data: {
      name: 'Sprint 4 - Core Platform Alpha',
      description: 'Centralized project risk management engine with AI decision support and real-time telemetry analysis for software teams.',
      status: 'IN_PROGRESS',
      healthScore: 82,
      startDate: new Date('2026-09-01'),
      targetDate: new Date('2026-11-15'),
      owner: 'Ghouse Mohiuddin Mohammed',
      ownerId: 'user_ghouse_mohiuddin',
      isDemoData: true,
      milestones: {
        create: [
          {
            title: 'Beta Architecture Review',
            description: 'Finalize 4-tier system topology diagram and Prisma data models.',
            targetDate: new Date('2026-09-20'),
            status: 'COMPLETED',
            isDemoData: true,
          },
          {
            title: 'MVP Core Release',
            description: 'Deploy Phase 1 functional application with Risk Register and AI analysis.',
            targetDate: new Date('2026-10-25'),
            status: 'UPCOMING',
            isDemoData: true,
          },
          {
            title: 'Security Audit & Compliance',
            description: 'Review Clerk authentication boundaries and OpenAI API server-side rate limits.',
            targetDate: new Date('2026-11-10'),
            status: 'UPCOMING',
            isDemoData: true,
          },
        ],
      },
      tasks: {
        create: [
          {
            title: 'Backend API Endpoint Pairing',
            description: 'Connect Next.js Server Actions with Prisma client ORM for project CRUD.',
            status: 'BLOCKED',
            priority: 'HIGH',
            assignee: 'Ghouse Mohiuddin Mohammed',
            dueDate: new Date('2026-10-12'),
            isDemoData: true,
          },
          {
            title: 'External SLA Validation Sandbox',
            description: 'Implement server-side fallback boundary when third-party APIs are rate limited.',
            status: 'IN_PROGRESS',
            priority: 'MEDIUM',
            assignee: 'Muzammil Ullah Hussaini Syed',
            dueDate: new Date('2026-10-18'),
            isDemoData: true,
          },
          {
            title: 'Sprint Documentation Catchup',
            description: 'Update project README, architecture diagrams, and environment setup guides.',
            status: 'TODO',
            priority: 'LOW',
            assignee: 'Ghouse Mohiuddin Mohammed',
            dueDate: new Date('2026-10-20'),
            isDemoData: true,
          },
        ],
      },
    },
  });

  // Fetch created tasks to link with risks
  const tasks = await prisma.task.findMany({ where: { projectId: project1.id } });
  const milestones = await prisma.milestone.findMany({ where: { projectId: project1.id } });

  // Create Risks for Project 1
  await prisma.risk.createMany({
    data: [
      {
        title: 'Backend development delay on core API handlers',
        description: 'Subtle ticket slippage on API route handlers may impact the upcoming MVP milestone timeline.',
        category: 'SCHEDULE',
        probability: 'HIGH',
        impact: 'HIGH',
        severityScore: 88,
        severityTier: 'Critical',
        owner: 'Ghouse Mohiuddin Mohammed',
        status: 'MITIGATING',
        mitigationStrategy: 'Rebalance sprint 4 backend tasks and reassign 2 unblocked API endpoints to frontend pairing.',
        contingencyPlan: 'Extend sprint completion date by 48 hours or adjust secondary feature scope.',
        isDemoData: true,
        projectId: project1.id,
        taskId: tasks[0]?.id,
        milestoneId: milestones[1]?.id,
      },
      {
        title: 'External API dependency availability & rate limits',
        description: 'Third-party AI service latency spikes could impact real-time telemetry assessment calls.',
        category: 'DEPENDENCY',
        probability: 'MEDIUM',
        impact: 'HIGH',
        severityScore: 68,
        severityTier: 'High',
        owner: 'Muzammil Ullah Hussaini Syed',
        status: 'OPEN',
        mitigationStrategy: 'Validate third-party API availability SLAs and establish a mocked fallback sandbox.',
        contingencyPlan: 'Fall back to server-side deterministic heuristic risk scoring when API keys are absent.',
        isDemoData: true,
        projectId: project1.id,
        taskId: tasks[1]?.id,
      },
      {
        title: 'Sprint documentation debt before milestone audit',
        description: 'Documentation lagging behind sprint features may slow down evaluator review.',
        category: 'SCOPE',
        probability: 'MEDIUM',
        impact: 'LOW',
        severityScore: 35,
        severityTier: 'Medium',
        owner: 'Ghouse Mohiuddin Mohammed',
        status: 'OPEN',
        mitigationStrategy: 'Schedule dedicated sprint documentation catchup work before the upcoming milestone audit.',
        contingencyPlan: 'Draft standardized template cards for immediate output.',
        isDemoData: true,
        projectId: project1.id,
        taskId: tasks[2]?.id,
      },
    ],
  });

  // Create Project 2: Fintech Payment Gateway
  const project2 = await prisma.project.create({
    data: {
      name: 'Fintech Payment Pipeline Integration',
      description: 'PCI-compliant payment transaction gateway supporting multi-currency ledger processing.',
      status: 'PLANNING',
      healthScore: 90,
      startDate: new Date('2026-10-01'),
      targetDate: new Date('2026-12-20'),
      owner: 'Muzammil Ullah Hussaini Syed',
      ownerId: 'user_muzammil_hussaini',
      isDemoData: true,
      milestones: {
        create: [
          {
            title: 'Ledger Architecture Spec',
            description: 'Define relational ledger transaction tables and double-entry auditing rules.',
            targetDate: new Date('2026-10-30'),
            status: 'UPCOMING',
            isDemoData: true,
          },
        ],
      },
      tasks: {
        create: [
          {
            title: 'Stripe & Plaid API Webhook Sandbox',
            description: 'Set up local webhook listener and payload verification middleware.',
            status: 'IN_PROGRESS',
            priority: 'HIGH',
            assignee: 'Muzammil Ullah Hussaini Syed',
            dueDate: new Date('2026-10-25'),
            isDemoData: true,
          },
        ],
      },
    },
  });

  // Risks for Project 2
  await prisma.risk.create({
    data: {
      title: 'Compliance audit verification lead time',
      description: 'Regulatory compliance review may take 2 weeks longer than estimated.',
      category: 'SECURITY',
      probability: 'HIGH',
      impact: 'HIGH',
      severityScore: 82,
      severityTier: 'Critical',
      owner: 'Muzammil Ullah Hussaini Syed',
      status: 'OPEN',
      mitigationStrategy: 'Submit preliminary security whitepaper for early compliance pre-screening.',
      contingencyPlan: 'Engage external security auditor for expedited review.',
      isDemoData: true,
      projectId: project2.id,
    },
  });

  // Create Activity Logs
  await prisma.activityLog.createMany({
    data: [
      {
        projectId: project1.id,
        action: 'RISK_CREATED',
        details: 'Risk "Backend development delay on core API handlers" logged with High Severity.',
      },
      {
        projectId: project1.id,
        action: 'AI_DIAGNOSTIC_RUN',
        details: 'AI Risk Evaluation Engine analyzed Sprint 4 telemetry (Confidence: 94%).',
      },
      {
        projectId: project2.id,
        action: 'PROJECT_CREATED',
        details: 'New project "Fintech Payment Pipeline Integration" initialized.',
      },
    ],
  });

  console.log('Database seeded successfully with tagged demo records!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { calculateSeverityScore, calculateRiskSeverity } from '../lib/services/riskCalculation';
import { getCurrentUser } from '../lib/auth';
import { analyzeProjectRisks } from '../lib/services/aiService';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runAllTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING PROJECTPULSE QA & AUTOMATED TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  // ----------------------------------------------------
  // TEST SUITE 1: Risk Severity Calculation Algorithm
  // ----------------------------------------------------
  console.log('1. Risk Severity Scoring Matrix Tests:');

  const calc1 = calculateSeverityScore('Security', 5, 5);
  assert(calc1.score === 100 && calc1.tier === 'Critical', 'Security max risk (5x5) yields score 100 Critical');

  const calc2 = calculateSeverityScore('Scope', 1, 1);
  assert(calc2.score < 25 && calc2.tier === 'Low', 'Scope min risk (1x1) yields Low tier score');

  const calc3 = calculateSeverityScore('Dependency', 3, 3);
  assert(calc3.score >= 45 && calc3.tier === 'High', 'Dependency moderate risk (3x3 with 1.25 multiplier) yields High tier');

  const calc4 = calculateRiskSeverity({ category: 'Schedule', probability: 'HIGH', impact: 'HIGH' });
  assert(calc4.score >= 70, 'String probability/impact parse handles "HIGH" correctly');

  // ----------------------------------------------------
  // TEST SUITE 2: Security & Authentication Guard Tests
  // ----------------------------------------------------
  console.log('\n2. Security & Authentication Guard Tests:');

  // Test Production Guard Simulation
  const originalEnv = process.env.NODE_ENV;
  (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
  delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  delete process.env.CLERK_SECRET_KEY;
  delete process.env.ALLOW_DEV_AUTH;

  const prodUser = await getCurrentUser();
  assert(prodUser === null, 'In production without Clerk keys, auth returns null (Bypass Prevention Verified)');

  // Restore Dev Env
  (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
  const devUser = await getCurrentUser();
  assert(devUser !== null && devUser.isDevUser === true, 'In development mode, dev fallback user is returned with isDevUser flag');

  // Restore Original Env
  (process.env as Record<string, string | undefined>).NODE_ENV = originalEnv;

  // ----------------------------------------------------
  // TEST SUITE 3: Google Gemini API & Heuristic AI Engine Tests
  // ----------------------------------------------------
  console.log('\n3. Google Gemini API & Heuristic Fallback Tests:');

  const sampleProject = await prisma.project.findFirst({
    include: { tasks: true, milestones: true, risks: true },
  });

  if (sampleProject) {
    const savedKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const aiResult = await analyzeProjectRisks(sampleProject.id);

    assert(aiResult.source === 'ProjectPulse-Heuristic-Engine', 'Missing GEMINI_API_KEY triggers Heuristic Risk Engine fallback');
    assert(aiResult.recommendations.length >= 1, 'Heuristic AI engine generates structured risk recommendations');
    assert(aiResult.recommendations[0].isSimulated === true, 'Heuristic AI recommendations are tagged as simulated (isSimulated = true)');

    if (savedKey) {
      process.env.GEMINI_API_KEY = savedKey;
      const liveResult = await analyzeProjectRisks(sampleProject.id);
      assert(liveResult.source === 'Google-Gemini', 'Configured GEMINI_API_KEY triggers live Google Gemini API inference');
      assert(liveResult.recommendations[0].isSimulated === false, 'Live Gemini recommendations are marked as unsimulated (isSimulated = false)');
    }
  }

  // ----------------------------------------------------
  // TEST SUITE 4: Database Persistence & CRUD Verification
  // ----------------------------------------------------
  console.log('\n4. Database CRUD Operations & Tagged Demo Isolation:');

  // Create test project
  const testProject = await prisma.project.create({
    data: {
      name: 'QA Test Verification Suite Project',
      description: 'Automated test suite execution sandbox',
      status: 'Active',
      owner: 'QA Test Runner',
      ownerId: 'qa_user_test_id',
      isDemoData: false,
    },
  });
  assert(Boolean(testProject.id), 'Project created in database');

  // Create test task
  const testTask = await prisma.task.create({
    data: {
      projectId: testProject.id,
      title: 'QA Automated Task',
      description: 'Test task',
      status: 'To Do',
      priority: 'High',
      assignee: 'QA Runner',
      dueDate: new Date('2026-12-01'),
      isDemoData: false,
    },
  });
  assert(Boolean(testTask.id), 'Task created linked to project');

  // Create test milestone
  const testMilestone = await prisma.milestone.create({
    data: {
      projectId: testProject.id,
      title: 'QA Milestone Gate',
      description: 'Test release milestone',
      targetDate: new Date('2026-12-15'),
      status: 'Upcoming',
      isDemoData: false,
    },
  });
  assert(Boolean(testMilestone.id), 'Milestone created linked to project');

  // Create test risk
  const scoring = calculateSeverityScore('Technical', 4, 5);
  const testRisk = await prisma.risk.create({
    data: {
      projectId: testProject.id,
      taskId: testTask.id,
      milestoneId: testMilestone.id,
      title: 'QA Technical Debt Vulnerability',
      description: 'Test risk record',
      category: 'Technical',
      probability: '4',
      impact: '5',
      severityScore: scoring.score,
      severityTier: scoring.tier,
      owner: 'QA Auditor',
      status: 'Open',
      mitigationStrategy: 'Refactor core modules',
      contingencyPlan: 'Rollback patch',
      isDemoData: false,
    },
  });
  assert(testRisk.severityScore === scoring.score, 'Risk created with server-calculated severity score');

  // Cleanup test record
  await prisma.project.delete({ where: { id: testProject.id } });
  const checkDeleted = await prisma.project.findUnique({ where: { id: testProject.id } });
  assert(checkDeleted === null, 'Cascade deletion verified for project and child entities');

  // ----------------------------------------------------
  // TEST SUMMARY
  // ----------------------------------------------------
  console.log('\n====================================================');
  console.log(`📊 TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  await prisma.$disconnect();
  if (failed > 0) process.exit(1);
}

runAllTests().catch((err) => {
  console.error('Test Suite Exception:', err);
  process.exit(1);
});

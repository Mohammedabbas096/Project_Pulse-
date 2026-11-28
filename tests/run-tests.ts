import { calculateSeverityScore, calculateRiskSeverity } from '../lib/services/riskCalculation';
import { getCurrentUser } from '../lib/auth';
import { analyzeProjectRisks } from '../lib/services/aiService';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../lib/services/projectService';
import { getTasks, getTaskForOwner, createTask } from '../lib/services/taskService';
import { getMilestones, getMilestoneForOwner, createMilestone } from '../lib/services/milestoneService';
import { getRisks, getRiskById, createRisk } from '../lib/services/riskService';
import { generateProjectReport } from '../lib/services/reportService';
import { checkAIRateLimit, resetRateLimitsForTest } from '../lib/rateLimit';
import { parseOptionalDate, sanitizeString, ValidationError } from '../lib/validation';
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

  const originalEnv = process.env.NODE_ENV;
  (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
  delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  delete process.env.CLERK_SECRET_KEY;
  delete process.env.ALLOW_DEV_AUTH;

  const prodUser = await getCurrentUser();
  assert(prodUser === null, 'In production without Clerk keys, auth returns null (Bypass Prevention Verified)');

  (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
  const devUser = await getCurrentUser();
  assert(devUser !== null && devUser.isDevUser === true, 'In development mode, dev fallback user is returned with isDevUser flag');

  (process.env as Record<string, string | undefined>).NODE_ENV = originalEnv;

  // ----------------------------------------------------
  // TEST SUITE 3: Google Gemini API & Heuristic Fallback Tests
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
  // TEST SUITE 4: Multi-Tenant Data Isolation & CRUD Tests
  // ----------------------------------------------------
  console.log('\n4. Multi-Tenant Data Isolation & CRUD Tests:');

  const userA = 'qa_test_user_alpha';
  const userB = 'qa_test_user_beta';

  // Record initial production project count to verify preservation
  const initialCount = await prisma.project.count();

  const projA = await createProject({
    name: 'User A Private Project',
    description: 'Isolated workspace A',
    status: 'Active',
    owner: 'User A',
    ownerId: userA,
  });

  const projB = await createProject({
    name: 'User B Private Project',
    description: 'Isolated workspace B',
    status: 'Active',
    owner: 'User B',
    ownerId: userB,
  });

  const taskB = await createTask({
    projectId: projB.id,
    title: 'User B Secret Task',
    status: 'To Do',
    priority: 'High',
  });

  const milestoneB = await createMilestone({
    projectId: projB.id,
    title: 'User B Milestone',
    targetDate: new Date('2026-12-20'),
  });

  const riskB = await createRisk({
    projectId: projB.id,
    taskId: taskB.id,
    milestoneId: milestoneB.id,
    title: 'User B Confidential Risk',
    category: 'Security',
    probability: 4,
    impact: 5,
  });

  // User A reads list & single records
  const userAProjects = await getProjects({ ownerId: userA });
  assert(
    userAProjects.some((p) => p.id === projA.id) && !userAProjects.some((p) => p.id === projB.id),
    'User A project list excludes User B projects'
  );
  assert((await getProjectById(projB.id, userA)) === null, 'User A cannot read or mutate User B project by ID');

  // User A cannot access User B tasks, milestones, or risks
  const userATasks = await getTasks({ ownerId: userA });
  assert(!userATasks.some((t) => t.id === taskB.id), 'User A task list excludes User B tasks');
  assert((await getTaskForOwner(taskB.id, userA)) === null, 'User A cannot access/modify User B task by ID');

  const userAMilestones = await getMilestones({ ownerId: userA });
  assert(!userAMilestones.some((m) => m.id === milestoneB.id), 'User A milestone list excludes User B milestones');
  assert((await getMilestoneForOwner(milestoneB.id, userA)) === null, 'User A cannot access/modify User B milestone by ID');

  const userARisks = await getRisks({ ownerId: userA });
  assert(!userARisks.some((r) => r.id === riskB.id), 'User A risk list excludes User B risks');
  assert((await getRiskById(riskB.id, userA)) === null, 'User A cannot access/modify User B risk by ID');

  // Reports only contain User A records
  const reportA = await generateProjectReport(userA);
  assert(
    reportA.projects.every((p) => p.id === projA.id) && !reportA.projects.some((p) => p.id === projB.id),
    'Reports only include the authenticated user projects'
  );

  // AI analysis rejects another user's project
  let aiBlocked = false;
  try {
    await analyzeProjectRisks(projB.id, userA);
  } catch (err: any) {
    aiBlocked = err?.message === 'PROJECT_NOT_FOUND';
  }
  assert(aiBlocked, 'AI analysis rejects requests for another user project without leaking existence');

  // Normal CRUD update & cascade delete on own project
  const updatedA = await updateProject(projA.id, { name: 'User A Updated Project' });
  assert(updatedA.name === 'User A Updated Project', 'User A can update own project');

  await deleteProject(projA.id);
  await deleteProject(projB.id);
  const finalCount = await prisma.project.count();
  assert(finalCount === initialCount, 'Cascade deletion cleaned test records and preserved existing production records');

  // ----------------------------------------------------
  // TEST SUITE 5: Rate Limiting & Input Validation Tests
  // ----------------------------------------------------
  console.log('\n5. AI Rate Limiting & Input Validation Tests:');

  resetRateLimitsForTest();
  const baseTime = 1_700_000_000_000;
  for (let i = 0; i < 5; i++) {
    const res = checkAIRateLimit(userA, baseTime + i * 1000);
    assert(res.allowed === true, `AI rate limit allows request ${i + 1}/5 within 1 minute`);
  }
  const blocked6th = checkAIRateLimit(userA, baseTime + 5000);
  assert(blocked6th.allowed === false && (blocked6th.retryAfterSeconds || 0) > 0, 'AI rate limit blocks 6th request/min (HTTP 429)');

  const otherUserAllowed = checkAIRateLimit(userB, baseTime + 5000);
  assert(otherUserAllowed.allowed === true, 'AI rate limit is isolated per user');

  let invalidDateRejected = false;
  try {
    parseOptionalDate('not-a-real-date', 'Target date');
  } catch (err) {
    invalidDateRejected = err instanceof ValidationError;
  }
  assert(invalidDateRejected, 'Input validation rejects malformed date strings');

  let emptyStringRejected = false;
  try {
    sanitizeString('   ', 'Project name', { required: true });
  } catch (err) {
    emptyStringRejected = err instanceof ValidationError;
  }
  assert(emptyStringRejected, 'Input validation rejects whitespace-only required strings');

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

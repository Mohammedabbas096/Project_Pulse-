import { PrismaClient } from '@prisma/client';

/**
 * Non-destructive ownership migration script for ProjectPulse.
 *
 * Maps legacy local dev ownerIds ('user_ghouse_mohiuddin', 'user_muzammil_hussaini')
 * to verified Clerk user IDs inside a single database transaction.
 *
 * Usage:
 *   Dry-run (default, read-only):
 *     npx tsx scripts/migrate-owner-ids.ts --ghouse-id=user_2xxx --muzammil-id=user_2yyy
 *
 *   Execute migration:
 *     npx tsx scripts/migrate-owner-ids.ts --ghouse-id=user_2xxx --muzammil-id=user_2yyy --execute
 *
 *   Rollback to legacy IDs:
 *     npx tsx scripts/migrate-owner-ids.ts --ghouse-id=user_2xxx --muzammil-id=user_2yyy --rollback --execute
 */

const LEGACY_GHOUSE_ID = 'user_ghouse_mohiuddin';
const LEGACY_MUZAMMIL_ID = 'user_muzammil_hussaini';

function parseArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length).trim() : undefined;
}

function isValidClerkUserId(id: string | undefined): id is string {
  return Boolean(id && id.startsWith('user_') && id.length > 8);
}

async function main() {
  const ghouseClerkId = parseArg('ghouse-id') || process.env.GHOUSE_CLERK_ID;
  const muzammilClerkId = parseArg('muzammil-id') || process.env.MUZAMMIL_CLERK_ID;
  const execute = process.argv.includes('--execute');
  const rollback = process.argv.includes('--rollback');

  if (!isValidClerkUserId(ghouseClerkId) && !isValidClerkUserId(muzammilClerkId)) {
    console.error('Error: Provide at least one valid Clerk user ID (--ghouse-id=user_... or --muzammil-id=user_...).');
    process.exit(1);
  }

  const prisma = new PrismaClient();

  try {
    const mappings: Array<{ from: string; to: string; label: string }> = [];

    if (isValidClerkUserId(ghouseClerkId)) {
      mappings.push(
        rollback
          ? { from: ghouseClerkId, to: LEGACY_GHOUSE_ID, label: 'Ghouse (Rollback)' }
          : { from: LEGACY_GHOUSE_ID, to: ghouseClerkId, label: 'Ghouse' }
      );
    }

    if (isValidClerkUserId(muzammilClerkId)) {
      mappings.push(
        rollback
          ? { from: muzammilClerkId, to: LEGACY_MUZAMMIL_ID, label: 'Muzammil (Rollback)' }
          : { from: LEGACY_MUZAMMIL_ID, to: muzammilClerkId, label: 'Muzammil' }
      );
    }

    console.log(`\nMode: ${execute ? (rollback ? 'EXECUTE ROLLBACK' : 'EXECUTE MIGRATION') : 'DRY-RUN (NO CHANGES)'}\n`);

    for (const m of mappings) {
      const matchingProjects = await prisma.project.findMany({
        where: { ownerId: m.from },
        select: {
          id: true,
          name: true,
          _count: { select: { tasks: true, milestones: true, risks: true } },
        },
      });
      console.log(`[${m.label}] ${m.from} -> ${m.to}: ${matchingProjects.length} project(s) matched`);
      for (const p of matchingProjects) {
        console.log(
          `  - "${p.name}" (${p.id}) [tasks=${p._count.tasks}, milestones=${p._count.milestones}, risks=${p._count.risks}]`
        );
      }
    }

    if (!execute) {
      console.log('\nDry-run complete. Re-run with --execute to apply changes.');
      return;
    }

    await prisma.$transaction(async (tx) => {
      for (const m of mappings) {
        const result = await tx.project.updateMany({
          where: { ownerId: m.from },
          data: { ownerId: m.to },
        });
        console.log(`Updated ${result.count} project(s) for ${m.label}.`);
      }
    });

    console.log('\nTransaction committed successfully. All tasks, milestones, risks, and relationships preserved.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Migration failed (transaction rolled back):', err);
  process.exit(1);
});

# Code Evidence 04: Server-Side Route Guard & Multi-Tenant Authorization

- **Source File**: [`app/api/projects/[id]/route.ts`](file:///c:/Users/MSNK/Desktop/projectpulse_ai_risk_manager_landing/app/api/projects/[id]/route.ts#L25-L51)
- **Line Range**: 25–51
- **What It Demonstrates**: Server-side request authentication verification via `getAuthUser()`, multi-tenant owner authorization check (`existingProject.ownerId !== user.id && !user.isDevUser`), and selective payload destructuring with ISO Date parsing to prevent unintended property pollution.
- **Dependencies**: `NextRequest`, `NextResponse`, `lib/auth.ts`, `lib/services/projectService.ts`.
- **Caveats**: Rejects unauthenticated callers with 401 Unauthorized, and unauthorized users attempting to modify foreign records with 403 Forbidden.

```typescript
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required.' }, { status: 401 });
    }

    const existingProject = await getProjectById(params.id);
    if (!existingProject) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Server-side Authorization Check
    if (existingProject.ownerId && user.id && existingProject.ownerId !== user.id && !user.isDevUser) {
      return NextResponse.json({ error: 'Forbidden: You are not authorized to modify this project.' }, { status: 403 });
    }

    const body = await req.json();
    const updated = await updateProject(params.id, {
      ...(body.name && { name: body.name.trim() }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.status && { status: body.status }),
      ...(body.startDate !== undefined && { startDate: body.startDate ? new Date(body.startDate) : undefined }),
      ...(body.targetDate !== undefined && { targetDate: body.targetDate ? new Date(body.targetDate) : undefined }),
      ...(body.owner && { owner: body.owner }),
    });

    return NextResponse.json(updated);
```


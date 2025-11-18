'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Ensure user exists in database (called after Clerk auth)
 */
export async function ensureUser() {
  const { userId } = await auth();
  const clerkUser = await currentUser();

  if (!userId || !clerkUser) {
    throw new Error('Unauthorized');
  }

  // Check if user exists
  let user = await db.user.findUnique({
    where: { clerkId: userId },
  });

  // Create user if doesn't exist
  if (!user) {
    user = await db.user.create({
      data: {
        clerkId: userId,
        email: clerkUser.emailAddresses[0]?.emailAddress || '',
        name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || null,
      },
    });
  }

  return user;
}

/**
 * Create a new session
 */
export async function createSession(caseId?: string) {
  const user = await ensureUser();

  const session = await db.session.create({
    data: {
      userId: user.id,
      caseId: caseId || null,
      status: 'ACTIVE',
    },
  });

  redirect(`/session/${session.id}`);
}

/**
 * End a session
 */
export async function endSession(sessionId: string) {
  const user = await ensureUser();

  const session = await db.session.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
    },
  });

  if (!session) {
    throw new Error('Session not found');
  }

  const duration = Math.floor((Date.now() - session.startedAt.getTime()) / 1000);

  await db.session.update({
    where: { id: sessionId },
    data: {
      status: 'COMPLETED',
      endedAt: new Date(),
      duration,
    },
  });

  revalidatePath(`/session/${sessionId}`);
  return { duration };
}

/**
 * Save counter argument
 */
export async function saveCounterArgument(
  sessionId: string,
  priority: 'URGENT' | 'NOTE' | 'QUESTION',
  content: string,
  orderIndex: number
) {
  const user = await ensureUser();

  // Verify session belongs to user
  const session = await db.session.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
    },
  });

  if (!session) {
    throw new Error('Session not found');
  }

  const counterArg = await db.counterArgument.create({
    data: {
      sessionId,
      priority,
      content,
      orderIndex,
    },
  });

  revalidatePath(`/session/${sessionId}`);
  return counterArg;
}

/**
 * Toggle saved status of counter argument
 */
export async function toggleSavedCounterArgument(argumentId: string) {
  const user = await ensureUser();

  const argument = await db.counterArgument.findFirst({
    where: {
      id: argumentId,
      session: {
        userId: user.id,
      },
    },
    include: {
      session: true,
    },
  });

  if (!argument) {
    throw new Error('Argument not found');
  }

  await db.counterArgument.update({
    where: { id: argumentId },
    data: {
      isSaved: !argument.isSaved,
    },
  });

  revalidatePath(`/session/${argument.sessionId}`);
}

/**
 * Create a new case
 */
export async function createCase(title: string, description?: string, context?: string) {
  const user = await ensureUser();

  const newCase = await db.case.create({
    data: {
      userId: user.id,
      title,
      description,
      context,
    },
  });

  revalidatePath('/dashboard');
  return newCase;
}

/**
 * Get user's sessions
 */
export async function getUserSessions() {
  const user = await ensureUser();

  const sessions = await db.session.findMany({
    where: { userId: user.id },
    include: {
      case: true,
      _count: {
        select: { counterArguments: true },
      },
    },
    orderBy: { startedAt: 'desc' },
    take: 20,
  });

  return sessions;
}

/**
 * Get session details
 */
export async function getSession(sessionId: string) {
  const user = await ensureUser();

  const session = await db.session.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
    },
    include: {
      case: true,
      counterArguments: {
        orderBy: { orderIndex: 'asc' },
      },
    },
  });

  return session;
}

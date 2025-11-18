import { UserButton } from '@clerk/nextjs';
import { Plus, Clock, FileText } from 'lucide-react';
import Link from 'next/link';
import { getUserSessions, ensureUser } from '@/app/actions';
import { formatDate, formatDuration } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default async function DashboardPage() {
  const user = await ensureUser();
  const sessions = await getUserSessions();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">ArgumentsSake</h1>
            <p className="text-sm text-gray-600">{user.name || user.email}</p>
          </div>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* New Session Button - Prominent */}
        <div className="mb-8">
          <form action={async () => {
            'use server';
            const { createSession } = await import('@/app/actions');
            await createSession();
          }}>
            <Button
              type="submit"
              size="xl"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
            >
              <Plus className="mr-2 h-6 w-6" />
              Start New Session
            </Button>
          </form>
        </div>

        {/* Instructions Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold mb-3 text-blue-900">Quick Start</h2>
          <ol className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start">
              <span className="font-bold mr-2">1.</span>
              <span>Tap "Start New Session" to begin listening</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold mr-2">2.</span>
              <span>Grant microphone access when prompted</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold mr-2">3.</span>
              <span>Keep your phone unlocked - the app will prevent screen sleep</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold mr-2">4.</span>
              <span>Counter-arguments appear in real-time as the AI listens</span>
            </li>
          </ol>
        </div>

        {/* Recent Sessions */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Sessions</h2>
          {sessions.length === 0 ? (
            <div className="bg-white rounded-lg p-8 text-center text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No sessions yet</p>
              <p className="text-sm mt-1">Start your first session to see it here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <Link
                  key={session.id}
                  href={`/session/${session.id}${session.status === 'ACTIVE' ? '' : '/review'}`}
                  className="block bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`inline-block w-2 h-2 rounded-full ${
                            session.status === 'ACTIVE'
                              ? 'bg-green-500 animate-pulse'
                              : 'bg-gray-400'
                          }`}
                        />
                        <span className="font-semibold">
                          {session.status === 'ACTIVE' ? 'Active Session' : 'Completed Session'}
                        </span>
                      </div>
                      {session.case && (
                        <p className="text-sm text-gray-600 mb-2">{session.case.title}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(session.startedAt)}
                        </span>
                        {session.duration && (
                          <span>{formatDuration(session.duration)}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        {session._count.counterArguments}
                      </div>
                      <div className="text-xs text-gray-500">arguments</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

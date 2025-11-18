import { getSession } from '@/app/actions';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Download, Clock, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CounterArgumentCard } from '@/components/session/CounterArgumentCard';
import { formatDate, formatDuration } from '@/lib/utils';

export default async function SessionReviewPage({ params }: { params: { id: string } }) {
  const session = await getSession(params.id);

  if (!session) {
    notFound();
  }

  // If session is still active, redirect to live view
  if (session.status === 'ACTIVE') {
    redirect(`/session/${params.id}`);
  }

  const savedArguments = session.counterArguments.filter((arg) => arg.isSaved);
  const urgentArguments = session.counterArguments.filter((arg) => arg.priority === 'URGENT');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Dashboard
              </Button>
            </Link>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>

          <h1 className="text-2xl font-bold mb-2">Session Review</h1>

          {/* Session Stats */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {formatDate(session.startedAt)}
            </div>
            {session.duration && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {formatDuration(session.duration)}
              </div>
            )}
            <div>
              <span className="font-semibold">{session.counterArguments.length}</span> total
              arguments
            </div>
            <div>
              <span className="font-semibold">{savedArguments.length}</span> saved
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Summary Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-3xl font-bold text-red-600 mb-1">
              {urgentArguments.length}
            </div>
            <div className="text-sm text-red-800">Urgent Points</div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="text-3xl font-bold text-yellow-600 mb-1">
              {savedArguments.length}
            </div>
            <div className="text-sm text-yellow-800">Saved Arguments</div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {session.counterArguments.filter((a) => a.priority === 'QUESTION').length}
            </div>
            <div className="text-sm text-blue-800">Questions to Ask</div>
          </div>
        </div>

        {/* Saved Arguments */}
        {savedArguments.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">Saved Arguments</h2>
            <div>
              {savedArguments.map((arg) => (
                <CounterArgumentCard
                  key={arg.id}
                  id={arg.id}
                  priority={arg.priority}
                  content={arg.content}
                  timestamp={arg.timestamp}
                  isSaved={arg.isSaved}
                />
              ))}
            </div>
          </div>
        )}

        {/* All Arguments */}
        <div>
          <h2 className="text-xl font-bold mb-4">All Counter-Arguments</h2>
          {session.counterArguments.length === 0 ? (
            <div className="bg-white rounded-lg p-8 text-center text-gray-500">
              No counter-arguments were generated in this session.
            </div>
          ) : (
            <div>
              {session.counterArguments.map((arg) => (
                <CounterArgumentCard
                  key={arg.id}
                  id={arg.id}
                  priority={arg.priority}
                  content={arg.content}
                  timestamp={arg.timestamp}
                  isSaved={arg.isSaved}
                />
              ))}
            </div>
          )}
        </div>

        {/* Transcript */}
        {session.transcript && (
          <div className="mt-8">
            <h2 className="text-xl font-bold mb-4">Full Transcript</h2>
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <p className="text-gray-700 whitespace-pre-wrap">{session.transcript}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

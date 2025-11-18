import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createSession, createCase } from '@/app/actions';

export default function NewSessionPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-bold mb-2">New Session</h1>
        <p className="text-gray-600 mb-8">
          Optional: Add context to help the AI provide better counter-arguments
        </p>

        {/* Quick Start */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Quick Start</h2>
          <p className="text-gray-600 mb-6">
            Start immediately without any setup. Best for general conversations or when you
            don't have time to prepare.
          </p>
          <form action={createSession}>
            <Button type="submit" size="lg" className="w-full">
              Start Session Now
            </Button>
          </form>
        </div>

        {/* With Context */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4">Add Context (Recommended)</h2>
          <p className="text-gray-600 mb-6">
            Provide background information for more relevant, strategic counter-arguments.
          </p>

          <form
            action={async (formData: FormData) => {
              'use server';
              const title = formData.get('title') as string;
              const context = formData.get('context') as string;

              if (!title.trim()) {
                return;
              }

              const newCase = await createCase(title, undefined, context);
              await createSession(newCase.id);
            }}
            className="space-y-6"
          >
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-2">
                Session Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder="e.g., Divorce Settlement Hearing, Job Interview, Contract Negotiation"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* Context */}
            <div>
              <label htmlFor="context" className="block text-sm font-medium mb-2">
                Background Context (Optional)
              </label>
              <textarea
                id="context"
                name="context"
                rows={6}
                maxLength={1000}
                placeholder="Key points, facts, or context that will help the AI provide better counter-arguments. Max 1000 characters."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                Example: "Opposing counsel may argue I was at fault. Key facts: traffic camera
                shows I had green light, witness statement supports my account."
              </p>
            </div>

            {/* Submit */}
            <Button type="submit" size="lg" className="w-full">
              Start Session with Context
            </Button>
          </form>
        </div>

        {/* Tips */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold mb-3 text-blue-900">Pro Tips</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• Keep context concise - focus on key facts and potential opposing arguments</li>
            <li>• The AI works for ALL types of conversations (legal, interviews, negotiations)</li>
            <li>• Grant microphone access when prompted for best results</li>
            <li>• Your phone screen will stay on during the session</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

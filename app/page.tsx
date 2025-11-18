import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Mic, Zap, Shield } from 'lucide-react';

export default async function HomePage() {
  const { userId } = await auth();

  if (userId) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-8 md:py-16">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Real-Time Counter-Arguments
            <span className="block text-blue-600 mt-2">When It Matters Most</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8">
            AI-powered assistant that listens to conversations and provides instant, tactical counter-points for legal proceedings, interviews, and negotiations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-gray-700 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 max-w-5xl mx-auto">
          <div className="text-center p-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Zap className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Sub-Second Response</h3>
            <p className="text-gray-600">
              Get counter-arguments in under 1 second while the conversation is happening.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <Mic className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Voice-Activated</h3>
            <p className="text-gray-600">
              Simply speak naturally - no typing required. Works on mobile and desktop.
            </p>
          </div>

          <div className="text-center p-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Context-Aware</h3>
            <p className="text-gray-600">
              Upload case documents and context for more relevant, strategic responses.
            </p>
          </div>
        </div>

        {/* Use Cases */}
        <div className="mt-20 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Perfect For</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-3">Legal Proceedings</h3>
              <p className="text-gray-600">
                Self-represented litigants, depositions, court hearings, and negotiations. Get tactical counter-points as opposing counsel speaks.
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-3">Virtual Interviews</h3>
              <p className="text-gray-600">
                Job interviews, media interviews, and high-stakes conversations. Respond confidently with AI-suggested talking points.
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-3">Negotiations</h3>
              <p className="text-gray-600">
                Business deals, salary discussions, and contract talks. Strengthen your position with instant counter-arguments.
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-3">Debates & Presentations</h3>
              <p className="text-gray-600">
                Public speaking, panel discussions, and Q&A sessions. Never be caught off guard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

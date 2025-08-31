"use client";

import Link from 'next/link';

export default function AuthCodeErrorPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md p-8 space-y-6 bg-card text-card-foreground rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center text-red-600">Authentication Error</h1>
        <p className="text-center text-muted-foreground">
          There was an error during the authentication process. This might be due to an expired link or an invalid request.
        </p>
        <div className="space-y-4">
          <Link
            href="/login"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
          >
            Try Logging In Again
          </Link>
          <Link
            href="/signup"
            className="w-full flex justify-center py-2 px-4 border border-border rounded-md shadow-sm bg-background text-sm font-medium text-foreground hover:bg-accent"
          >
            Sign Up for a New Account
          </Link>
        </div>
      </div>
    </div>
  );
}

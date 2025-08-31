"use client";

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function CallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Check if this is a password reset callback
        const next = searchParams.get('next');
        if (next === '/reset-password') {
          // For password reset, redirect to a reset password page or handle it here
          // Since there's no reset-password page, we'll redirect to login with a message
          router.push('/login?message=password-reset-success');
          return;
        }

        // First, try to get the current session
        let { data: sessionData, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.error('Error getting session:', sessionError);
          router.push('/login');
          return;
        }

        if (sessionData.session) {
          // Session already exists, redirect to journal
          router.push('/journal');
          return;
        }

        // If no session, try to handle the callback from URL
        const { data: urlData, error: urlError } = await supabase.auth.exchangeCodeForSession(window.location.search);

        if (urlError) {
          console.error('Error handling callback:', urlError);
          router.push('/login');
          return;
        }

        if (urlData.session) {
          // Session established from callback, redirect to journal
          router.push('/journal');
        } else {
          // No session established, redirect to login
          router.push('/login');
        }
      } catch (err) {
        console.error('Unexpected error in callback:', err);
        router.push('/login');
      }
    };

    handleAuthCallback();
  }, [router, searchParams]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-lg">Processing authentication...</p>
      </div>
    </div>
  );
}

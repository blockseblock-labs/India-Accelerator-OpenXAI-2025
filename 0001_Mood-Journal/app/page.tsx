"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useTheme } from '@/context/ThemeContext';

export default function HomePage() {
  const router = useRouter();
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme('joy');
  }, [setTheme]);

  useEffect(() => {
    // Check if user is authenticated and redirect to journal
    const checkUser = async () => {
      if (!supabase) {
        console.error('Supabase client not initialized. Please check your environment variables.');
        router.push('/login');
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          router.push('/journal');
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Error checking session:', error);
        // If there's an error, redirect to login
        router.push('/login');
      }
    };

    checkUser();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-lg">Loading Mood Journal...</p>
      </div>
    </div>
  );
}

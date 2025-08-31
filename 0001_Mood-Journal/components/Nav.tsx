'use client';

import { useAuth } from '@/hooks/useAuth';
import Logo from './Logo';
import { LogOut, User } from 'lucide-react';

export default function Nav() {
  const { signOut, user } = useAuth();

  console.log('Nav component rendered', { user });

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Logo size="md" />

          <div className="flex items-center space-x-4">
            {user && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Welcome back!</span>
              </div>
            )}

            <button
              onClick={() => {
                console.log('Sign out button clicked');
                signOut();
              }}
              className="flex items-center space-x-2 px-10 py-5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full hover:from-red-600 hover:to-pink-600 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:scale-110 font-bold text-2xl border-4 border-red-400 animate-pulse"
              aria-label="Sign out"
            >
              <LogOut className="w-8 h-8" />
              <span className="font-bold">SIGN OUT</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

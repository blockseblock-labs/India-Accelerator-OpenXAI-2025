import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function Logo({ className = '', size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <svg
        className={`${sizeClasses[size]} text-indigo-600`}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer circle */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="url(#gradient)"
          stroke="currentColor"
          strokeWidth="2"
        />

        {/* Inner mood indicator */}
        <circle
          cx="50"
          cy="35"
          r="8"
          fill="white"
          className="animate-pulse"
        />

        {/* Journal lines */}
        <rect x="30" y="55" width="25" height="2" fill="white" rx="1" />
        <rect x="30" y="60" width="20" height="2" fill="white" rx="1" />
        <rect x="30" y="65" width="15" height="2" fill="white" rx="1" />

        {/* Heart accent */}
        <path
          d="M70 35 C70 30, 75 30, 75 35 C75 40, 70 45, 70 45 C70 45, 65 40, 65 35 C65 30, 70 30, 70 35 Z"
          fill="white"
          className="animate-pulse"
        />

        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#667eea" />
            <stop offset="50%" stopColor="#764ba2" />
            <stop offset="100%" stopColor="#f093fb" />
          </linearGradient>
        </defs>
      </svg>

      <div className="flex flex-col">
        <span className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Mood
        </span>
        <span className="text-sm text-gray-600 -mt-1">
          Journal
        </span>
      </div>
    </div>
  );
}

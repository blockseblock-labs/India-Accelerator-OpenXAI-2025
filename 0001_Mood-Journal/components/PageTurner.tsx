"use client";

import React, { useState } from "react";

interface PageTurnerProps {
  pages: React.ReactNode[];
  className?: string;
}

export default function PageTurner({ pages, className }: PageTurnerProps) {
  const [currentPage, setCurrentPage] = useState(0);

  const goNext = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goPrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className={`relative w-full max-w-3xl mx-auto ${className || ""}`}>
      <div className="relative bg-white shadow-lg rounded-lg p-6 min-h-[400px] font-serif text-gray-900 text-lg leading-relaxed" style={{ backgroundImage: 'url("/paper-texture.png")', backgroundSize: "cover", backgroundRepeat: "no-repeat" }}>
        {pages[currentPage]}
      </div>
      <div className="flex justify-between mt-4">
        <button
          onClick={goPrev}
          disabled={currentPage === 0}
          className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <span className="self-center text-sm text-gray-600">
          Page {currentPage + 1} of {pages.length}
        </span>
        <button
          onClick={goNext}
          disabled={currentPage === pages.length - 1}
          className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}

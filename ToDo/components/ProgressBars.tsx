"use client"
import React from "react"

export function ProgressBars() {
  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-xs mx-auto py-6">
      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
        <div className="bg-blue-600 h-2.5 rounded-full w-2/3 animate-pulse"></div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
        <div className="bg-green-500 h-2.5 rounded-full w-1/2 animate-pulse"></div>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
        <div className="bg-purple-500 h-2.5 rounded-full w-4/5 animate-pulse"></div>
      </div>
    </div>
  )
}

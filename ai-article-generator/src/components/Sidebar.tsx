'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Settings, History, Menu, GripVertical } from 'lucide-react';

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [width, setWidth] = useState(64); // 64px when collapsed
  const [isDragging, setIsDragging] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const startXRef = useRef<number>(0);
  const startWidthRef = useRef<number>(0);

  const minWidth = 64; // Minimum width (collapsed state)
  const maxWidth = 320; // Maximum width

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    startXRef.current = e.clientX;
    startWidthRef.current = width;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - startXRef.current;
    const newWidth = Math.max(minWidth, Math.min(maxWidth, startWidthRef.current + deltaX));
    
    setWidth(newWidth);
    
    // Auto-collapse if width is very small
    if (newWidth <= minWidth + 20) {
      setIsCollapsed(true);
    } else if (newWidth > minWidth + 20) {
      setIsCollapsed(false);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  const toggleCollapse = () => {
    if (isCollapsed) {
      setWidth(224); // Default expanded width
      setIsCollapsed(false);
    } else {
      setWidth(64); // Collapsed width
      setIsCollapsed(true);
    }
  };

  return (
    <aside 
      ref={sidebarRef}
      className={`hidden md:flex flex-col border-r-2 border-gray-150 dark:border-gray-900 bg-white dark:bg-gray-950 transition-[width] duration-200 ease-out relative`}
      style={{ width: `${width}px` }}
    >
      {/* Header with toggle button */}
      <div className="flex items-center justify-between p-4">
        <div className={`transition-all duration-300 ease-in-out ${isCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100 w-auto'}`}>
          <div className="flex items-center space-x-2">
            <Menu size={20} className="text-gray-600 dark:text-gray-300" />
            <h2 className="text-sm font-semibold whitespace-nowrap">Menu</h2>
          </div>
        </div>
        <button
          onClick={toggleCollapse}
          className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-not-allowed opacity-50"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <Menu size={20} className="text-gray-600 dark:text-gray-300" /> : <ChevronLeft size={20} className="text-gray-600 dark:text-gray-300" />}
        </button>
      </div>

      {/* Main navigation */}
      <nav className="flex-1 p-4 space-y-2">
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
          {isCollapsed ? (
            <div className="flex flex-col items-center space-y-4">
              <button
                onClick={() => {
                  setWidth(224);
                  setIsCollapsed(false);
                }}
                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-not-allowed opacity-50"
                title="History (coming)"
              >
                <History size={16} className="text-gray-600 dark:text-gray-300" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="cursor-not-allowed opacity-50 flex items-center space-x-2">
                <History size={16} className="text-gray-600 dark:text-gray-300" />
                <span>History</span>
              </p>
            </div>
          )}
        </div>
      </nav>

      {/* Settings section at bottom */}
      <div className="p-4">
        {isCollapsed ? (
          <div className="flex flex-col items-center space-y-4">
            <button
              onClick={() => {
                setWidth(224);
                setIsCollapsed(false);
              }}
              className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 cursor-not-allowed opacity-50"
              title="Settings (coming)"
            >
              <Settings size={16} className="text-gray-600 dark:text-gray-300" />
            </button>
          </div>
        ) : (
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <p className="cursor-not-allowed opacity-50 flex items-center space-x-2">
              <Settings size={16} className="text-gray-600 dark:text-gray-300" />
              <span>Settings</span>
            </p>
          </div>
        )}
      </div>

      {/* Draggable resize handle */}
      <div
        className="absolute -right-2 top-1/2 transform -translate-y-1/2 w-4 h-6 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg shadow-lg cursor-col-resize hover:shadow-xl transition-all duration-200 flex items-center justify-center group"
        onMouseDown={handleMouseDown}
        style={{ zIndex: 50 }}
      >
        <GripVertical 
          size={12} 
          className="text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-400 transition-colors duration-200" 
        />
      </div>
    </aside>
  );
}

import React, { useState, useEffect } from 'react';
import { RotateCcw, X, Maximize2, Move, Minimize2 } from 'lucide-react';
import { formatDuration } from '../utils/formatters';

interface FloatingWidgetProps {
  elapsedMs: number;
  isRunning: boolean;
  onReset: () => void;
  onClose: () => void;
  showMilliseconds: boolean;
  resetsCount: number;
}

export const FloatingWidget: React.FC<FloatingWidgetProps> = ({
  elapsedMs,
  isRunning,
  onReset,
  onClose,
  showMilliseconds,
  resetsCount,
}) => {
  const [position, setPosition] = useState({ x: 16, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);

  // Drag handlers for mobile touch and desktop mouse
  const handleStartDrag = (clientX: number, clientY: number) => {
    setIsDragging(true);
    setDragOffset({
      x: clientX - position.x,
      y: clientY - position.y,
    });
  };

  useEffect(() => {
    const handleMove = (clientX: number, clientY: number) => {
      if (!isDragging) return;
      const newX = Math.max(8, Math.min(window.innerWidth - 220, clientX - dragOffset.x));
      const newY = Math.max(8, Math.min(window.innerHeight - 120, clientY - dragOffset.y));
      setPosition({ x: newX, y: newY });
    };

    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    const handleEnd = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className="fixed z-50 select-none shadow-2xl rounded-2xl bg-zinc-900/95 text-white border border-indigo-500/40 backdrop-blur-md transition-shadow"
      id="floating-timer-widget"
    >
      {/* Header Bar / Drag Handle */}
      <div
        onMouseDown={(e) => handleStartDrag(e.clientX, e.clientY)}
        onTouchStart={(e) => e.touches[0] && handleStartDrag(e.touches[0].clientX, e.touches[0].clientY)}
        className="flex items-center justify-between px-3 py-1.5 bg-zinc-800/80 rounded-t-2xl border-b border-zinc-700/50 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-indigo-400">
          <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span>Home Widget</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 text-zinc-400 hover:text-white rounded"
            title={isMinimized ? 'Expand' : 'Minimize'}
          >
            {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
          </button>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-red-400 rounded"
            title="Close floating widget"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Widget Body */}
      {!isMinimized ? (
        <div className="p-3 flex flex-col items-center min-w-[200px]">
          <div className="font-mono font-bold text-2xl text-white tracking-tight my-1">
            {formatDuration(elapsedMs)}
          </div>

          <div className="text-[10px] text-zinc-400 mb-2">
            Interval #{resetsCount + 1}
          </div>

          <button
            onClick={onReset}
            className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            id="floating-reset-btn"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET & LOG</span>
          </button>
        </div>
      ) : (
        <div className="px-3 py-1.5 flex items-center gap-2">
          <span className="font-mono font-bold text-sm text-indigo-300">
            {formatDuration(elapsedMs)}
          </span>
          <button
            onClick={onReset}
            className="p-1 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white"
            title="Quick Reset"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};

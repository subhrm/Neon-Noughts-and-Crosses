'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { cn } from '@/lib/utils';

interface ConfettiPiece {
  id: number;
  style: React.CSSProperties;
  colorClass: string;
}

const colors = [
  'bg-primary',
  'bg-accent',
  'bg-secondary',
  'bg-secondary-foreground',
];

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const isClient = typeof window !== 'undefined';
  
  const screenWidth = useMemo(() => isClient ? window.innerWidth : 0, [isClient]);
  const screenHeight = useMemo(() => isClient ? window.innerHeight : 0, [isClient]);


  useEffect(() => {
    if (!isClient) return;

    const newPieces = Array.from({ length: 150 }).map((_, i) => {
      const x = Math.random() * screenWidth;
      const y = Math.random() * screenHeight - screenHeight;
      const rotation = Math.random() * 360;
      const animationDuration = Math.random() * 2 + 3; // 3s to 5s
      const animationDelay = Math.random() * 2; // 0s to 2s
      const size = Math.random() * 8 + 6; // 6px to 14px

      return {
        id: i,
        style: {
          left: `${x}px`,
          top: `${y}px`,
          width: `${size}px`,
          height: `${size}px`,
          transform: `rotate(${rotation}deg)`,
          animation: `fall ${animationDuration}s linear ${animationDelay}s forwards`,
        },
        colorClass: colors[Math.floor(Math.random() * colors.length)],
      };
    });

    setPieces(newPieces);
    
    const styleSheet = document.createElement("style");
    styleSheet.innerText = `
      @keyframes fall {
        from {
          transform: translateY(0px) rotate(0deg);
        }
        to {
          transform: translateY(${screenHeight + 100}px) rotate(720deg);
        }
      }
    `;
    document.head.appendChild(styleSheet);

    return () => {
      document.head.removeChild(styleSheet);
    };

  }, [isClient, screenHeight, screenWidth]);
  
  if (!isClient) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className={cn('absolute', piece.colorClass)}
          style={piece.style}
        />
      ))}
    </div>
  );
}

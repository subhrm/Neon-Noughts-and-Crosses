'use client';

import { X, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SquareValue } from '@/lib/game-logic';

type SquareProps = {
  value: SquareValue;
  onClick: () => void;
  isWinning: boolean;
};

export function Square({ value, onClick, isWinning }: SquareProps) {
  const PlayerIcon = value === 'X' ? X : value === 'O' ? Circle : null;

  const colorClass = value === 'X' ? 'text-primary' : 'text-accent';
  const glowClass =
    value === 'X'
      ? 'shadow-[0_0_20px_theme(colors.primary)]'
      : 'shadow-[0_0_20px_theme(colors.accent)]';

  return (
    <div
      className={cn(
        'aspect-square rounded-xl transition-all duration-300',
        isWinning && 'transform scale-110'
      )}
    >
      <button
        onClick={onClick}
        disabled={!!value}
        aria-label={`Square ${value || 'empty'}`}
        className={cn(
          'flex h-full w-full items-center justify-center rounded-xl border-4 bg-muted/40 transition-colors duration-300 ease-in-out',
          'focus:outline-none focus:ring-4',
          value
            ? 'cursor-not-allowed border-transparent'
            : 'cursor-pointer border-border/30 hover:border-primary/50 focus:ring-primary/50',
          isWinning && 'border-secondary'
        )}
      >
        <div
          className={cn(
            'h-1/2 w-1/2 transition-transform duration-300 ease-out',
            value ? 'scale-100' : 'scale-0',
            colorClass,
            isWinning && `animate-pulse ${glowClass}`
          )}
        >
          {PlayerIcon && <PlayerIcon strokeWidth={3.5} className="h-full w-full" />}
        </div>
      </button>
    </div>
  );
}

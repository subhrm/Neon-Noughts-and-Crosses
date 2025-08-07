'use client';

import { useState, useMemo } from 'react';
import { X, Circle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Square } from '@/components/game/square';
import { calculateWinner } from '@/lib/game-logic';
import type { SquareValue } from '@/lib/game-logic';

export default function NeonNoughtsAndCrosses() {
  const [board, setBoard] = useState<SquareValue[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState<boolean>(true);

  const gameResult = useMemo(() => calculateWinner(board), [board]);
  const winner = gameResult?.winner;
  const winningLine = gameResult?.line || [];

  const handleClick = (i: number) => {
    if (winner || board[i]) {
      return;
    }
    const newBoard = board.slice();
    newBoard[i] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    setXIsNext(!xIsNext);
  };

  const handlePlayAgain = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
  };

  const renderStatus = () => {
    if (winner) {
      if (winner === 'draw') {
        return (
          <h2 className="text-3xl font-bold text-secondary-foreground animate-fade-in">It's a Draw!</h2>
        );
      }
      const winnerIcon = winner === 'X' ? (
        <X className="inline-block h-8 w-8 text-primary" strokeWidth={3.5} />
      ) : (
        <Circle className="inline-block h-8 w-8 text-accent" strokeWidth={3.5} />
      );
      return (
        <h2 className="flex animate-fade-in items-center justify-center gap-2 text-3xl font-bold text-secondary-foreground">
          Winner: {winnerIcon}
        </h2>
      );
    }
    const nextPlayerIcon = xIsNext ? (
      <X className="inline-block h-8 w-8 text-primary" strokeWidth={3.5} />
    ) : (
      <Circle className="inline-block h-8 w-8 text-accent" strokeWidth={3.5} />
    );
    return (
      <h2 className="flex items-center justify-center gap-2 text-3xl font-bold text-muted-foreground">
        Next Player: {nextPlayerIcon}
      </h2>
    );
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <main className="flex flex-col items-center justify-center gap-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
            Neon <span className="text-accent">Noughts</span>
          </h1>
          <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
            & <span className="text-primary">Crosses</span>
          </h1>
        </div>

        <div className="w-64 grid grid-cols-3 gap-4 md:w-96 md:gap-6">
          {board.map((value, i) => (
            <Square
              key={i}
              value={value}
              onClick={() => handleClick(i)}
              isWinning={winningLine.includes(i)}
            />
          ))}
        </div>

        <div className="h-10">{renderStatus()}</div>

        <div className="h-16">
          {winner && (
            <Button
              onClick={handlePlayAgain}
              size="lg"
              className="animate-fade-in gap-2 transition-transform duration-300 hover:scale-105"
              variant="default"
            >
              <RefreshCw className="h-5 w-5" /> Play Again
            </Button>
          )}
        </div>
      </main>
      <footer className="absolute bottom-4 text-center text-sm text-muted-foreground">
        <p>A classic game with a neon twist. Click a square to begin.</p>
      </footer>
    </div>
  );
}

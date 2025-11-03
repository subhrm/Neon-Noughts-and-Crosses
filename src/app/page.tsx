'use client';

import { useState, useMemo, useEffect } from 'react';
import { X, Circle, RefreshCw, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Square } from '@/components/game/square';
import { calculateWinner } from '@/lib/game-logic';
import type { SquareValue } from '@/lib/game-logic';
import { Confetti } from '@/components/game/confetti';
import { useLocalStorage } from '@/hooks/use-local-storage';

export default function NeonNoughtsAndCrosses() {
  const [board, setBoard] = useState<SquareValue[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState<boolean>(true);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  
  const [winsX, setWinsX] = useLocalStorage('winsX', 0);
  const [winsO, setWinsO] = useLocalStorage('winsO', 0);
  const [draws, setDraws] = useLocalStorage('draws', 0);

  const gameResult = useMemo(() => calculateWinner(board), [board]);
  const winner = gameResult?.winner;
  const winningLine = gameResult?.line || [];
  
  const gameStarted = useMemo(() => board.some(square => square !== null), [board]);

  useEffect(() => {
    if (winner) {
      if (winner === 'X') {
        setWinsX(winsX + 1);
        setShowConfetti(true);
      } else if (winner === 'O') {
        setWinsO(winsO + 1);
        setShowConfetti(true);
      } else if (winner === 'draw') {
        setDraws(draws + 1);
      }
    }
  }, [winner]);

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
    setShowConfetti(false);
  };
  
  const handleResetHistory = () => {
    setWinsX(0);
    setWinsO(0);
    setDraws(0);
  }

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
      {showConfetti && <Confetti />}
      <main className="flex w-full max-w-md flex-col items-center justify-center gap-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
            Neon <span className="text-accent">Noughts</span>
          </h1>
          <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
            & <span className="text-primary">Crosses</span>
          </h1>
        </div>

        <div className="grid w-full grid-cols-3 gap-4 md:gap-6">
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

        <div className="flex w-full flex-col items-center justify-center gap-4">
            <div className="flex w-full max-w-sm justify-around rounded-lg bg-muted/40 p-4 text-secondary-foreground">
                <div className="flex items-center gap-2">
                    <X className="h-6 w-6 text-primary" strokeWidth={3.5} />
                    <span className="text-2xl font-bold">{winsX}</span>
                </div>
                 <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">Draws</span>
                    <span className="text-2xl font-bold">{draws}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Circle className="h-6 w-6 text-accent" strokeWidth={3.5} />
                    <span className="text-2xl font-bold">{winsO}</span>
                </div>
            </div>

            <div className="flex h-16 w-full items-center justify-center gap-4">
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
                 <Button
                    onClick={handleResetHistory}
                    size="lg"
                    className="gap-2 transition-transform duration-300 hover:scale-105"
                    variant="secondary"
                    >
                    <History className="h-5 w-5" /> Reset
                </Button>
            </div>
        </div>

      </main>
      {!gameStarted && (
        <footer className="absolute bottom-4 text-center text-sm text-muted-foreground">
            <p>A classic game with a neon twist. Click a square to begin.</p>
        </footer>
      )}
    </div>
  );
}

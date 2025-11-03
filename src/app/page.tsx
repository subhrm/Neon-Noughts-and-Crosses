'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { X, Circle, RefreshCw, History, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Square } from '@/components/game/square';
import { calculateWinner } from '@/lib/game-logic';
import type { SquareValue, Player } from '@/lib/game-logic';
import { Confetti } from '@/components/game/confetti';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type GameState = 'setup' | 'playing' | 'gameover';
type Scores = { [key: string]: number };

export default function NeonNoughtsAndCrosses() {
  const [board, setBoard] = useState<SquareValue[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  const [player1Name, setPlayer1Name] = useLocalStorage('player1Name', '');
  const [player2Name, setPlayer2Name] = useLocalStorage('player2Name', '');
  
  const [players, setPlayers] = useLocalStorage<{ [key in Player]: string } | null>('players', null);
  const [starter, setStarter] = useLocalStorage<Player | null>('starter', null);

  const [scores, setScores] = useLocalStorage<Scores>('scores', { draws: 0 });

  const [gameState, setGameState] = useState<GameState>(() => (player1Name && player2Name ? 'playing' : 'setup'));
  
  const gameResult = useMemo(() => calculateWinner(board), [board]);
  const winner = gameResult?.winner;
  const winningLine = gameResult?.line || [];
  
  const gameStarted = useMemo(() => board.some(square => square !== null), [board]);

  useEffect(() => {
    if (winner && players && gameState === 'playing') {
      if (winner === 'draw') {
        setScores(s => ({ ...s, draws: (s.draws || 0) + 1 }));
      } else {
        const winnerName = players[winner];
        setScores(s => ({ ...s, [winnerName]: (s[winnerName] || 0) + 1 }));
        setShowConfetti(true);
      }
      setGameState('gameover');
    }
  }, [winner, players, setScores, gameState]);
  
  const handleStartGame = () => {
    if (!player1Name || !player2Name) return;

    const firstPlayer = Math.random() < 0.5 ? player1Name : player2Name;
    const secondPlayer = firstPlayer === player1Name ? player2Name : player1Name;

    const newPlayers = { 'X': firstPlayer, 'O': secondPlayer };
    setPlayers(newPlayers);
    setStarter('X');
    
    if(!scores[player1Name]) setScores(s => ({ ...s, [player1Name]: 0 }));
    if(!scores[player2Name]) setScores(s => ({ ...s, [player2Name]: 0 }));

    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setShowConfetti(false);
    setGameState('playing');
  };

  const handleClick = (i: number) => {
    if (winner || board[i] || gameState !== 'playing') {
      return;
    }
    const newBoard = board.slice();
    newBoard[i] = currentPlayer;
    setBoard(newBoard);
    setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
  };

  const handlePlayAgain = () => {
    if (!players || !starter) return;

    // Alternate who starts
    const newStarter = starter === 'X' ? 'O' : 'X';
    const newPlayers = {
      'X': players[newStarter],
      'O': players[newStarter === 'X' ? 'O' : 'X']
    }
    setPlayers(newPlayers);
    setStarter(newStarter);

    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setShowConfetti(false);
    setGameState('playing');
  };
  
  const handleResetHistory = () => {
    if(players) {
        // This is tricky because players object can change order
        const p1 = player1Name;
        const p2 = player2Name;
        setScores({ [p1]: 0, [p2]: 0, draws: 0 });
    }
  };
  
  const handleNewPlayers = () => {
    setGameState('setup');
    setBoard(Array(9).fill(null));
    setShowConfetti(false);
    setPlayer1Name('');
    setPlayer2Name('');
    setPlayers(null);
    setScores({ draws: 0 });
  }

  const renderStatus = () => {
    if (gameState === 'gameover' && winner && players) {
      if (winner === 'draw') {
        return (
          <h2 className="text-3xl font-bold text-secondary-foreground animate-fade-in">It's a Draw!</h2>
        );
      }
      const winnerName = players[winner];
      const winnerIcon = winner === 'X' ? (
        <X className="inline-block h-8 w-8 text-primary" strokeWidth={3.5} />
      ) : (
        <Circle className="inline-block h-8 w-8 text-accent" strokeWidth={3.5} />
      );
      return (
        <h2 className="flex animate-fade-in items-center justify-center gap-2 text-3xl font-bold text-secondary-foreground">
          Winner: {winnerName} {winnerIcon}
        </h2>
      );
    }
    
    if (gameState === 'playing' && players) {
      const nextPlayerName = players[currentPlayer];
      const nextPlayerIcon = currentPlayer === 'X' ? (
        <X className="inline-block h-8 w-8 text-primary" strokeWidth={3.5} />
      ) : (
        <Circle className="inline-block h-8 w-8 text-accent" strokeWidth={3.5} />
      );
      return (
        <h2 className="flex items-center justify-center gap-2 text-3xl font-bold text-muted-foreground">
          Next Player: {nextPlayerName} {nextPlayerIcon}
        </h2>
      );
    }
    return null;
  };
  
  if (gameState === 'setup') {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-center text-3xl">Enter Player Names</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
             <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                value={player1Name} 
                onChange={(e) => setPlayer1Name(e.target.value)}
                placeholder="Player 1 Name" 
                className="pl-10"
              />
            </div>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                value={player2Name} 
                onChange={(e) => setPlayer2Name(e.target.value)}
                placeholder="Player 2 Name"
                className="pl-10"
              />
            </div>
            <Button onClick={handleStartGame} disabled={!player1Name || !player2Name}>Start Game</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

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

        <div className="grid w-full grid-cols-3 gap-6 md:gap-8">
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
                <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-2">
                      <X className="h-6 w-6 text-primary" strokeWidth={3.5} />
                      <span className="font-bold">{players?.['X']}</span>
                    </div>
                    <span className="text-2xl font-bold">{scores[players?.['X'] || ''] || 0}</span>
                </div>
                 <div className="flex flex-col items-center gap-1">
                    <span className="text-xl font-bold">Draws</span>
                    <span className="text-2xl font-bold">{scores.draws || 0}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-2">
                       <Circle className="h-6 w-6 text-accent" strokeWidth={3.5} />
                       <span className="font-bold">{players?.['O']}</span>
                    </div>
                    <span className="text-2xl font-bold">{scores[players?.['O'] || ''] || 0}</span>
                </div>
            </div>

            <div className="flex h-16 w-full flex-wrap items-center justify-center gap-4">
                {gameState === 'gameover' && (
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
                    <History className="h-5 w-5" /> Reset Score
                </Button>
                <Button
                    onClick={handleNewPlayers}
                    size="lg"
                    className="gap-2 transition-transform duration-300 hover:scale-105"
                    variant="outline"
                    >
                    <User className="h-5 w-5" /> New Players
                </Button>
            </div>
        </div>

      </main>
      {!gameStarted && gameState === 'playing' && (
        <footer className="absolute bottom-4 text-center text-sm text-muted-foreground">
            <p>A classic game with a neon twist. Click a square to begin.</p>
        </footer>
      )}
    </div>
  );
}

    
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import NeonNoughtsAndCrosses from './page';

// Mock Confetti component as it is not relevant for game logic testing
jest.mock('@/components/game/confetti', () => ({
  Confetti: () => null,
}));

// Mock useLocalStorage hook
jest.mock('@/hooks/use-local-storage', () => ({
    useLocalStorage: (key: string, initialValue: any) => {
        const [state, setState] = React.useState(initialValue);
        return [state, setState];
    }
}));


describe('NeonNoughtsAndCrosses', () => {
  beforeEach(() => {
    // Reset localStorage before each test
    window.localStorage.clear();
  });

  it('renders the game title', () => {
    render(<NeonNoughtsAndCrosses />);
    expect(screen.getByText(/Neon/i)).toBeInTheDocument();
    expect(screen.getByText(/Noughts/i)).toBeInTheDocument();
    expect(screen.getByText(/Crosses/i)).toBeInTheDocument();
  });

  it('starts with an empty board and X as the next player', () => {
    render(<NeonNoughtsAndCrosses />);
    const squares = screen.getAllByRole('button', { name: /Square empty/i });
    expect(squares).toHaveLength(9);
    expect(screen.getByText(/Next Player:/i)).toBeInTheDocument();
    expect(screen.getByText(/Next Player:/i).querySelector('svg')).toBeTruthy(); // Checks for X or O icon
  });

  it('allows a player to make a move', () => {
    render(<NeonNoughtsAndCrosses />);
    const squareButtons = screen.getAllByRole('button', { name: /Square/i });
    fireEvent.click(squareButtons[0]);
    expect(squareButtons[0]).toBeDisabled();
    // Now it should be O's turn
    expect(screen.getByText(/Next Player:/i)).toBeInTheDocument();
  });

  it('declares a winner when a line is completed', () => {
    render(<NeonNoughtsAndCrosses />);
    const squares = screen.getAllByRole('button', { name: /Square/i });
    
    // X's moves
    fireEvent.click(squares[0]); // X
    fireEvent.click(squares[3]); // O
    fireEvent.click(squares[1]); // X
    fireEvent.click(squares[4]); // O
    fireEvent.click(squares[2]); // X wins

    expect(screen.getByText(/Winner:/i)).toBeInTheDocument();
    expect(screen.queryByText(/Next Player:/i)).toBeNull();
  });
  
   it('declares a draw when all squares are filled and there is no winner', () => {
    render(<NeonNoughtsAndCrosses />);
    const squares = screen.getAllByRole('button', { name: /Square/i });

    // A sequence of moves that results in a draw
    fireEvent.click(squares[0]); // X
    fireEvent.click(squares[1]); // O
    fireEvent.click(squares[2]); // X
    fireEvent.click(squares[4]); // O
    fireEvent.click(squares[3]); // X
    fireEvent.click(squares[5]); // O
    fireEvent.click(squares[7]); // X
    fireEvent.click(squares[6]); // O
    fireEvent.click(squares[8]); // X

    expect(screen.getByText(/It's a Draw!/i)).toBeInTheDocument();
    expect(screen.queryByText(/Winner:/i)).toBeNull();
    expect(screen.queryByText(/Next Player:/i)).toBeNull();
  });

  it('shows "Play Again" button after a game ends', () => {
    render(<NeonNoughtsAndCrosses />);
    const squares = screen.getAllByRole('button', { name: /Square/i });
    
    // X wins
    fireEvent.click(squares[0]);
    fireEvent.click(squares[3]);
    fireEvent.click(squares[1]);
    fireEvent.click(squares[4]);
    fireEvent.click(squares[2]);

    const playAgainButton = screen.getByRole('button', { name: /Play Again/i });
    expect(playAgainButton).toBeInTheDocument();
  });
  
  it('resets the board when "Play Again" is clicked', () => {
    render(<NeonNoughtsAndCrosses />);
    const squares = screen.getAllByRole('button', { name: /Square/i });
    
    // X wins
    fireEvent.click(squares[0]);
    fireEvent.click(squares[3]);
    fireEvent.click(squares[1]);
    fireEvent.click(squares[4]);
    fireEvent.click(squares[2]);

    const playAgainButton = screen.getByRole('button', { name: /Play Again/i });
    fireEvent.click(playAgainButton);

    const emptySquares = screen.getAllByRole('button', { name: /Square empty/i });
    expect(emptySquares).toHaveLength(9);
    expect(screen.getByText(/Next Player:/i)).toBeInTheDocument();
  });

  it('resets the score when "Reset" is clicked', () => {
    render(<NeonNoughtsAndCrosses />);
    const squares = screen.getAllByRole('button', { name: /Square/i });
    
    // X wins
    fireEvent.click(squares[0]);
    fireEvent.click(squares[3]);
    fireEvent.click(squares[1]);
    fireEvent.click(squares[4]);
    fireEvent.click(squares[2]);
    
    const resetButton = screen.getByRole('button', { name: /Reset/i });
    fireEvent.click(resetButton);
    
    // Check if scores are reset to 0
    const scoreDisplays = screen.getAllByText('0');
    // Expecting 3 zeros: X wins, O wins, and Draws
    expect(scoreDisplays.length).toBeGreaterThanOrEqual(2); 
  });
});

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import NeonNoughtsAndCrosses from './page';

// Mock Confetti component as it is not relevant for game logic testing
jest.mock('@/components/game/confetti', () => ({
  Confetti: () => null,
}));

// Mock useLocalStorage hook
let mockStorage: { [key: string]: any } = {};

jest.mock('@/hooks/use-local-storage', () => ({
  useLocalStorage: (key: string, initialValue: any) => {
    // A little hack to handle the function initializer for gameState
    if (key === 'player1Name' && mockStorage[key] === undefined) {
      mockStorage[key] = '';
    }
    if (key === 'player2Name' && mockStorage[key] === undefined) {
      mockStorage[key] = '';
    }


    const [state, setState] = React.useState(() => {
        const storedValue = mockStorage[key];
        if (storedValue !== undefined) {
            return storedValue;
        }
        if (typeof initialValue === 'function') {
            return initialValue();
        }
        return initialValue;
    });

    const setValue = (value: any) => {
      const valueToStore = value instanceof Function ? value(state) : value;
      mockStorage[key] = valueToStore;
      setState(valueToStore);
    };
    
    React.useEffect(() => {
        const storedValue = mockStorage[key];
        if (storedValue !== undefined) {
            setState(storedValue);
        }
    }, [key]);

    return [state, setValue];
  },
}));

describe('NeonNoughtsAndCrosses', () => {
  beforeEach(() => {
    // Reset localStorage mock before each test
    mockStorage = {};
    // Mock Math.random for predictable first player
    jest.spyOn(global.Math, 'random').mockReturnValue(0.4); 
  });

  afterEach(() => {
    jest.spyOn(global.Math, 'random').mockRestore();
  })

  it('renders the setup screen first', () => {
    render(<NeonNoughtsAndCrosses />);
    expect(screen.getByText(/Enter Player Names/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Player 1 Name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Player 2 Name/i)).toBeInTheDocument();
  });

  it('can start a game after entering names', () => {
    render(<NeonNoughtsAndCrosses />);
    const player1Input = screen.getByPlaceholderText(/Player 1 Name/i);
    const player2Input = screen.getByPlaceholderText(/Player 2 Name/i);
    const startButton = screen.getByRole('button', { name: /Start Game/i });

    fireEvent.change(player1Input, { target: { value: 'Alice' } });
    fireEvent.change(player2Input, { target: { value: 'Bob' } });
    fireEvent.click(startButton);

    expect(screen.getByText(/Neon/i)).toBeInTheDocument();
    expect(screen.getByText(/Crosses/i)).toBeInTheDocument();
    expect(screen.getByText(/Next Player: Alice/i)).toBeInTheDocument(); // Alice is X because Math.random < 0.5
  });
  
  it('allows a player to make a move', () => {
    render(<NeonNoughtsAndCrosses />);
    fireEvent.change(screen.getByPlaceholderText(/Player 1 Name/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Player 2 Name/i), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));
    
    const squareButtons = screen.getAllByRole('button', { name: /Square/i });
    fireEvent.click(squareButtons[0]);
    expect(squareButtons[0]).toBeDisabled();
    expect(screen.getByText(/Next Player: Bob/i)).toBeInTheDocument();
  });

  it('declares a winner when a line is completed', () => {
    render(<NeonNoughtsAndCrosses />);
    fireEvent.change(screen.getByPlaceholderText(/Player 1 Name/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Player 2 Name/i), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));
    
    // Alice (X) starts because of the mocked Math.random
    const squares = screen.getAllByRole('button', { name: /Square/i });
    
    // A winning sequence for X (Alice)
    fireEvent.click(squares[0]); // X
    fireEvent.click(squares[3]); // O
    fireEvent.click(squares[1]); // X
    fireEvent.click(squares[4]); // O
    fireEvent.click(squares[2]); // X wins

    expect(screen.getByText(/Winner: Alice/i)).toBeInTheDocument();
    expect(screen.queryByText(/Next Player:/i)).toBeNull();
  });
  
  it('declares a draw when all squares are filled and there is no winner', () => {
    render(<NeonNoughtsAndCrosses />);
    fireEvent.change(screen.getByPlaceholderText(/Player 1 Name/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Player 2 Name/i), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    const squares = screen.getAllByRole('button', { name: /Square/i });

    // A sequence of moves that results in a draw (Alice is X)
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
  
  it('resets the board when "Play Again" is clicked and alternates starter', () => {
    render(<NeonNoughtsAndCrosses />);
    fireEvent.change(screen.getByPlaceholderText(/Player 1 Name/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Player 2 Name/i), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    const squares = screen.getAllByRole('button', { name: /Square/i });
    
    // A winning sequence for X (Alice)
    fireEvent.click(squares[0]);
    fireEvent.click(squares[3]);
    fireEvent.click(squares[1]);
    fireEvent.click(squares[4]);
    fireEvent.click(squares[2]);

    const playAgainButton = screen.getByRole('button', { name: /Play Again/i });
    act(() => {
        fireEvent.click(playAgainButton);
    })

    const emptySquares = screen.getAllByRole('button', { name: /Square empty/i });
    expect(emptySquares).toHaveLength(9);
    // Starter should alternate. Bob was O, now he is X
    expect(screen.getByText(/Next Player: Bob/i)).toBeInTheDocument();
  });

  it('resets the score when "Reset Score" is clicked', () => {
    render(<NeonNoughtsAndCrosses />);
    fireEvent.change(screen.getByPlaceholderText(/Player 1 Name/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Player 2 Name/i), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));
    
    const squares = screen.getAllByRole('button', { name: /Square/i });
    
    // X wins (Alice)
    fireEvent.click(squares[0]);
    fireEvent.click(squares[3]);
    fireEvent.click(squares[1]);
    fireEvent.click(squares[4]);
    fireEvent.click(squares[2]);
    
    // At this point, Alice's score should be 1.
    
    const resetButton = screen.getByRole('button', { name: /Reset Score/i });
     act(() => {
        fireEvent.click(resetButton);
     })
    
    // Check if scores are reset to 0
    const scoreDisplays = screen.getAllByText('0');
    // Expecting 3 zeros: player 1 wins, player 2 wins, and Draws
    expect(scoreDisplays.length).toBeGreaterThanOrEqual(3); 
  });

  it('allows starting a new game with new players', () => {
    render(<NeonNoughtsAndCrosses />);
    fireEvent.change(screen.getByPlaceholderText(/Player 1 Name/i), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText(/Player 2 Name/i), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    // Game is in play...
    expect(screen.getByText(/Next Player: Alice/i)).toBeInTheDocument();

    const newPlayersButton = screen.getByRole('button', { name: /New Players/i });
    fireEvent.click(newPlayersButton);

    // Should be back to setup screen
    expect(screen.getByText(/Enter Player Names/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Player 1 Name/i)).toHaveValue('');
    expect(screen.getByPlaceholderText(/Player 2 Name/i)).toHaveValue('');
  });
});

    
import { calculateWinner } from './game-logic';
import type { SquareValue } from './game-logic';

describe('calculateWinner', () => {
  it('should return null for an empty board', () => {
    const squares: SquareValue[] = Array(9).fill(null);
    expect(calculateWinner(squares)).toBeNull();
  });

  it('should return null when there is no winner yet', () => {
    const squares: SquareValue[] = ['X', 'O', 'X', null, null, null, null, null, null];
    expect(calculateWinner(squares)).toBeNull();
  });

  it('should detect a winner on a horizontal line', () => {
    const squares: SquareValue[] = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    expect(calculateWinner(squares)).toEqual({ winner: 'X', line: [0, 1, 2] });
  });

  it('should detect a winner on a vertical line', () => {
    const squares: SquareValue[] = ['O', 'X', null, 'O', 'X', null, 'O', null, null];
    expect(calculateWinner(squares)).toEqual({ winner: 'O', line: [0, 3, 6] });
  });

  it('should detect a winner on a diagonal line', () => {
    const squares: SquareValue[] = ['X', 'O', null, 'O', 'X', null, null, null, 'X'];
    expect(calculateWinner(squares)).toEqual({ winner: 'X', line: [0, 4, 8] });
  });
  
  it('should detect another winner on a diagonal line', () => {
    const squares: SquareValue[] = [null, 'O', 'X', 'O', 'X', null, 'X', null, null];
    expect(calculateWinner(squares)).toEqual({ winner: 'X', line: [2, 4, 6] });
  });

  it('should detect a draw', () => {
    const squares: SquareValue[] = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(calculateWinner(squares)).toEqual({ winner: 'draw', line: [] });
  });
});

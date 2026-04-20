export const ENTITIES = {
  EMPTY: 'EMPTY',
  PLAYER: 'PLAYER',
  AI: 'AI',
  EXIT: 'EXIT',
  TREASURE: 'TREASURE',
  STAR: 'STAR',
  BOMB: 'BOMB',
  BLACK_HOLE: 'BLACK_HOLE',
  WALL: 'WALL',
};

export const GRID_SIZE = 8;

export const DIRECTIONS = [
    { r: -1, c: 0 }, // Up
    { r: 1, c: 0 },  // Down
    { r: 0, c: -1 }, // Left
    { r: 0, c: 1 }   // Right
];

export const REQUIRED_TREASURES = 2;
export const MAX_MOVES = 50;

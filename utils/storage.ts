
import AsyncStorage from '@react-native-async-storage/async-storage';

const LEVELS_KEY = '@one_more_move_levels';
const PROGRESS_KEY = '@one_more_move_progress';

export interface Level {
  level_id: number;
  grid_size: number;
  start_x: number;
  start_y: number;
  exit_x: number;
  exit_y: number;
  obstacles: string; // JSON string
  optimal_moves: number;
  max_moves: number; // New: maximum moves before losing
  unlocked: boolean;
}

export interface Progress {
  level_id: number;
  best_moves: number | null;
  completed: boolean;
}

// Helper to generate random obstacles
function generateObstacles(
  gridSize: number,
  count: number,
  start: { x: number; y: number },
  exit: { x: number; y: number }
): { x: number; y: number }[] {
  const obstacles: { x: number; y: number }[] = [];
  let attempts = 0;
  const maxAttempts = count * 10;

  while (obstacles.length < count && attempts < maxAttempts) {
    attempts++;
    const x = Math.floor(Math.random() * gridSize);
    const y = Math.floor(Math.random() * gridSize);

    // Ensure obstacles don't block start or exit, or overlap
    if (
      !(x === start.x && y === start.y) &&
      !(x === exit.x && y === exit.y) &&
      !obstacles.some(o => o.x === x && o.y === y)
    ) {
      obstacles.push({ x, y });
    }
  }

  return obstacles;
}

// Calculate difficulty-appropriate moves for a level (MUCH HARDER)
function calculateMovesForLevel(
  levelId: number,
  gridSize: number,
  obstacleCount: number,
  manhattanDistance: number
): { optimal: number; max: number } {
  // Base difficulty progression
  const difficultyTier = Math.floor((levelId - 1) / 10); // 0-10 levels per tier
  
  // Early levels (1-20): Still challenging but learnable
  if (levelId <= 20) {
    const optimal = Math.max(manhattanDistance + Math.floor(obstacleCount * 0.3), manhattanDistance + 1);
    const max = optimal + Math.ceil(optimal * 0.4); // Only 40% extra moves
    return { optimal, max };
  }
  
  // Mid levels (21-50): Tight difficulty
  if (levelId <= 50) {
    const optimal = manhattanDistance + Math.floor(obstacleCount * 0.5);
    const max = optimal + Math.ceil(optimal * 0.35); // 35% extra moves
    return { optimal, max };
  }
  
  // Advanced levels (51-80): Very challenging
  if (levelId <= 80) {
    const optimal = manhattanDistance + Math.floor(obstacleCount * 0.7);
    const max = optimal + Math.ceil(optimal * 0.3); // 30% extra moves
    return { optimal, max };
  }
  
  // Expert levels (81-105): Extremely tight - near perfect play required
  const optimal = manhattanDistance + Math.floor(obstacleCount * 0.8);
  const max = optimal + Math.ceil(optimal * 0.25); // Only 25% extra moves
  return { optimal, max };
}

// Generate all 105 levels (5 initial + 100 new)
function generateAllLevels(): Level[] {
  const levels: Level[] = [];

  // Initial 5 handcrafted levels with HARDER difficulty
  levels.push({
    level_id: 1,
    grid_size: 4,
    start_x: 0,
    start_y: 0,
    exit_x: 3,
    exit_y: 3,
    obstacles: JSON.stringify([{ x: 1, y: 1 }, { x: 2, y: 2 }]),
    optimal_moves: 7,
    max_moves: 10, // Reduced from 11
    unlocked: true,
  });

  levels.push({
    level_id: 2,
    grid_size: 5,
    start_x: 0,
    start_y: 0,
    exit_x: 4,
    exit_y: 4,
    obstacles: JSON.stringify([{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }]),
    optimal_moves: 9,
    max_moves: 13, // Reduced from 14
    unlocked: false,
  });

  levels.push({
    level_id: 3,
    grid_size: 5,
    start_x: 0,
    start_y: 2,
    exit_x: 4,
    exit_y: 2,
    obstacles: JSON.stringify([{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 3 }, { x: 2, y: 4 }]),
    optimal_moves: 8,
    max_moves: 11, // Reduced from 13
    unlocked: false,
  });

  levels.push({
    level_id: 4,
    grid_size: 6,
    start_x: 0,
    start_y: 0,
    exit_x: 5,
    exit_y: 5,
    obstacles: JSON.stringify([{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }, { x: 4, y: 4 }]),
    optimal_moves: 12,
    max_moves: 16, // Reduced from 18
    unlocked: false,
  });

  levels.push({
    level_id: 5,
    grid_size: 6,
    start_x: 0,
    start_y: 3,
    exit_x: 5,
    exit_y: 3,
    obstacles: JSON.stringify([{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 }, { x: 3, y: 1 }, { x: 3, y: 4 }]),
    optimal_moves: 10,
    max_moves: 13, // Reduced from 15
    unlocked: false,
  });

  // Generate 100 new levels with increasing difficulty
  for (let i = 0; i < 100; i++) {
    const levelId = 6 + i;
    
    // Grid size increases every 15 levels (faster progression)
    const baseGridSize = 4;
    const gridSize = Math.min(baseGridSize + Math.floor(i / 15), 8);
    
    // Obstacle count increases more aggressively
    const minObstacles = 3; // Start with more obstacles
    const maxObstaclesForGrid = Math.floor((gridSize * gridSize) / 2.5); // More obstacles allowed
    const obstacleCount = Math.min(
      minObstacles + Math.floor(i / 6), // Increase every 6 levels (was 8)
      maxObstaclesForGrid
    );
    
    // Start and exit positions
    const startX = 0;
    const startY = 0;
    const exitX = gridSize - 1;
    const exitY = gridSize - 1;
    
    // Generate obstacles
    const obstacles = generateObstacles(
      gridSize,
      obstacleCount,
      { x: startX, y: startY },
      { x: exitX, y: exitY }
    );
    
    // Calculate moves based on difficulty tier
    const manhattanDistance = Math.abs(exitX - startX) + Math.abs(exitY - startY);
    const { optimal, max } = calculateMovesForLevel(levelId, gridSize, obstacleCount, manhattanDistance);
    
    levels.push({
      level_id: levelId,
      grid_size: gridSize,
      start_x: startX,
      start_y: startY,
      exit_x: exitX,
      exit_y: exitY,
      obstacles: JSON.stringify(obstacles),
      optimal_moves: optimal,
      max_moves: max,
      unlocked: false,
    });
  }

  return levels;
}

const DEFAULT_LEVELS: Level[] = generateAllLevels();

export async function initializeLevels(): Promise<void> {
  console.log('Initializing levels...');
  try {
    const existingLevels = await AsyncStorage.getItem(LEVELS_KEY);
    if (!existingLevels) {
      await AsyncStorage.setItem(LEVELS_KEY, JSON.stringify(DEFAULT_LEVELS));
      console.log('Default levels initialized - Total:', DEFAULT_LEVELS.length);
    } else {
      // Check if we need to update levels (in case we added new ones)
      const existing = JSON.parse(existingLevels);
      if (existing.length < DEFAULT_LEVELS.length) {
        console.log('Updating levels from', existing.length, 'to', DEFAULT_LEVELS.length);
        await AsyncStorage.setItem(LEVELS_KEY, JSON.stringify(DEFAULT_LEVELS));
      }
    }
  } catch (error) {
    console.error('Error initializing levels:', error);
  }
}

export async function getLevels(): Promise<Level[]> {
  console.log('Getting levels...');
  try {
    const levelsJson = await AsyncStorage.getItem(LEVELS_KEY);
    if (levelsJson) {
      const levels = JSON.parse(levelsJson);
      console.log('Loaded levels:', levels.length);
      return levels;
    }
    return DEFAULT_LEVELS;
  } catch (error) {
    console.error('Error getting levels:', error);
    return DEFAULT_LEVELS;
  }
}

export async function getLevel(levelId: number): Promise<Level | null> {
  console.log('Getting level:', levelId);
  try {
    const levels = await getLevels();
    const level = levels.find(l => l.level_id === levelId);
    return level || null;
  } catch (error) {
    console.error('Error getting level:', error);
    return null;
  }
}

export async function unlockLevel(levelId: number): Promise<void> {
  console.log('Unlocking level:', levelId);
  try {
    const levels = await getLevels();
    const updatedLevels = levels.map(level =>
      level.level_id === levelId ? { ...level, unlocked: true } : level
    );
    await AsyncStorage.setItem(LEVELS_KEY, JSON.stringify(updatedLevels));
    console.log('Level unlocked:', levelId);
  } catch (error) {
    console.error('Error unlocking level:', error);
  }
}

export async function getProgress(levelId: number): Promise<Progress | null> {
  console.log('Getting progress for level:', levelId);
  try {
    const progressJson = await AsyncStorage.getItem(PROGRESS_KEY);
    if (progressJson) {
      const allProgress: Progress[] = JSON.parse(progressJson);
      const progress = allProgress.find(p => p.level_id === levelId);
      return progress || null;
    }
    return null;
  } catch (error) {
    console.error('Error getting progress:', error);
    return null;
  }
}

export async function saveProgress(levelId: number, moves: number, completed: boolean): Promise<void> {
  console.log('Saving progress - Level:', levelId, 'Moves:', moves, 'Completed:', completed);
  try {
    const progressJson = await AsyncStorage.getItem(PROGRESS_KEY);
    let allProgress: Progress[] = progressJson ? JSON.parse(progressJson) : [];
    
    const existingIndex = allProgress.findIndex(p => p.level_id === levelId);
    
    if (existingIndex >= 0) {
      const existing = allProgress[existingIndex];
      const newBestMoves = existing.best_moves === null ? moves : Math.min(existing.best_moves, moves);
      allProgress[existingIndex] = {
        level_id: levelId,
        best_moves: newBestMoves,
        completed: completed || existing.completed,
      };
    } else {
      allProgress.push({
        level_id: levelId,
        best_moves: moves,
        completed,
      });
    }
    
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(allProgress));
    console.log('Progress saved successfully');
  } catch (error) {
    console.error('Error saving progress:', error);
  }
}

export async function getFirstUncompletedLevel(): Promise<number> {
  console.log('Getting first uncompleted level...');
  try {
    const levels = await getLevels();
    const progressJson = await AsyncStorage.getItem(PROGRESS_KEY);
    const allProgress: Progress[] = progressJson ? JSON.parse(progressJson) : [];
    
    for (const level of levels) {
      if (!level.unlocked) continue;
      const progress = allProgress.find(p => p.level_id === level.level_id);
      if (!progress || !progress.completed) {
        console.log('First uncompleted level:', level.level_id);
        return level.level_id;
      }
    }
    
    console.log('All levels completed, returning first level');
    return 1;
  } catch (error) {
    console.error('Error getting first uncompleted level:', error);
    return 1;
  }
}

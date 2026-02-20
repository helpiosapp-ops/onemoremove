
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

// BFS pathfinding to verify level is solvable and calculate actual optimal moves
function findShortestPath(
  gridSize: number,
  start: { x: number; y: number },
  exit: { x: number; y: number },
  obstacles: { x: number; y: number }[]
): number | null {
  const obstacleSet = new Set(obstacles.map(o => `${o.x},${o.y}`));
  const visited = new Set<string>();
  const queue: { x: number; y: number; distance: number }[] = [{ ...start, distance: 0 }];
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    const key = `${current.x},${current.y}`;
    
    if (current.x === exit.x && current.y === exit.y) {
      return current.distance;
    }
    
    if (visited.has(key)) continue;
    visited.add(key);
    
    // Try all 4 directions
    const directions = [
      { dx: 0, dy: -1 }, // up
      { dx: 0, dy: 1 },  // down
      { dx: -1, dy: 0 }, // left
      { dx: 1, dy: 0 },  // right
    ];
    
    for (const dir of directions) {
      const newX = current.x + dir.dx;
      const newY = current.y + dir.dy;
      const newKey = `${newX},${newY}`;
      
      // Check bounds
      if (newX < 0 || newX >= gridSize || newY < 0 || newY >= gridSize) continue;
      
      // Check obstacles
      if (obstacleSet.has(newKey)) continue;
      
      // Check if already visited
      if (visited.has(newKey)) continue;
      
      queue.push({ x: newX, y: newY, distance: current.distance + 1 });
    }
  }
  
  return null; // No path found
}

// Helper to generate random obstacles with pathfinding validation
function generateObstacles(
  gridSize: number,
  count: number,
  start: { x: number; y: number },
  exit: { x: number; y: number }
): { x: number; y: number }[] {
  let attempts = 0;
  const maxAttempts = 100;
  
  while (attempts < maxAttempts) {
    attempts++;
    const obstacles: { x: number; y: number }[] = [];
    let obstacleAttempts = 0;
    const maxObstacleAttempts = count * 10;
    
    while (obstacles.length < count && obstacleAttempts < maxObstacleAttempts) {
      obstacleAttempts++;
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
    
    // Verify this configuration is solvable
    const pathLength = findShortestPath(gridSize, start, exit, obstacles);
    if (pathLength !== null) {
      console.log(`Generated solvable level with ${obstacles.length} obstacles, optimal path: ${pathLength} moves`);
      return obstacles;
    }
    
    console.log(`Attempt ${attempts}: Generated unsolvable level, retrying...`);
  }
  
  // Fallback: return empty obstacles if we can't generate a valid configuration
  console.warn('Could not generate valid obstacles after max attempts, using empty obstacles');
  return [];
}

// MUCH HARDER DIFFICULTY - Tighter move limits and more obstacles
function calculateMovesForLevel(
  levelId: number,
  gridSize: number,
  obstacleCount: number,
  actualOptimalMoves: number
): { optimal: number; max: number } {
  // Use the actual optimal path length from BFS
  const optimal = actualOptimalMoves;
  
  // Calculate max moves with MUCH tighter difficulty curves
  let maxMovesMultiplier: number;
  let maxMovesBonus: number;
  
  // Tutorial levels (1-5): Still forgiving but tighter
  if (levelId <= 5) {
    maxMovesMultiplier = 1.35; // Was 1.5
    maxMovesBonus = 2; // Was 3
  }
  // Early game (6-15): Getting challenging quickly
  else if (levelId <= 15) {
    maxMovesMultiplier = 1.25; // Was 1.4
    maxMovesBonus = 1; // Was 2
  }
  // Early-mid game (16-30): Tight
  else if (levelId <= 30) {
    maxMovesMultiplier = 1.2; // Was 1.35
    maxMovesBonus = 1; // Was 2
  }
  // Mid game (31-50): Very tight
  else if (levelId <= 50) {
    maxMovesMultiplier = 1.15; // Was 1.3
    maxMovesBonus = 0; // Was 1
  }
  // Late-mid game (51-70): Expert level
  else if (levelId <= 70) {
    maxMovesMultiplier = 1.12; // Was 1.25
    maxMovesBonus = 0; // Was 1
  }
  // Late game (71-90): Master level
  else if (levelId <= 90) {
    maxMovesMultiplier = 1.1; // Was 1.2
    maxMovesBonus = 0; // Was 0
  }
  // End game (91-105): Near perfect play required
  else {
    maxMovesMultiplier = 1.08; // Was 1.15
    maxMovesBonus = 0; // Was 0
  }
  
  // Add variance based on level ID to avoid predictability
  const variance = (levelId % 3) - 1; // -1, 0, or 1
  
  // Calculate final max moves
  const maxBase = Math.floor(optimal * maxMovesMultiplier) + maxMovesBonus + variance;
  const max = Math.max(maxBase, optimal + 1); // Minimum buffer reduced from 2 to 1
  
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
    optimal_moves: 8,
    max_moves: 12, // Was 15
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
    optimal_moves: 10,
    max_moves: 14, // Was 17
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
    optimal_moves: 10,
    max_moves: 14, // Was 17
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
    optimal_moves: 14,
    max_moves: 18, // Was 23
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
    optimal_moves: 12,
    max_moves: 16, // Was 20
    unlocked: false,
  });

  // Generate 100 new levels with MUCH MORE AGGRESSIVE difficulty progression
  for (let i = 0; i < 100; i++) {
    const levelId = 6 + i;
    
    // Grid size increases every 10 levels (faster than before - was 12)
    const baseGridSize = 4;
    const gridSize = Math.min(baseGridSize + Math.floor(i / 10), 8);
    
    // Obstacle count increases MORE aggressively
    const minObstacles = 5; // Start with 5 obstacles (was 4)
    const maxObstaclesForGrid = Math.floor((gridSize * gridSize) / 2.2); // Higher density (was 2.5)
    const obstacleCount = Math.min(
      minObstacles + Math.floor(i / 4), // Increase every 4 levels (was 5)
      maxObstaclesForGrid
    );
    
    // Start and exit positions
    const startX = 0;
    const startY = 0;
    const exitX = gridSize - 1;
    const exitY = gridSize - 1;
    
    // Generate obstacles with pathfinding validation
    const obstacles = generateObstacles(
      gridSize,
      obstacleCount,
      { x: startX, y: startY },
      { x: exitX, y: exitY }
    );
    
    // Calculate actual optimal moves using BFS
    const actualOptimalMoves = findShortestPath(
      gridSize,
      { x: startX, y: startY },
      { x: exitX, y: exitY },
      obstacles
    ) || (Math.abs(exitX - startX) + Math.abs(exitY - startY)); // Fallback to Manhattan distance
    
    // Calculate moves with MUCH HARDER algorithm
    const { optimal, max } = calculateMovesForLevel(levelId, gridSize, obstacleCount, actualOptimalMoves);
    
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
  console.log('Initializing levels with HARDER difficulty...');
  try {
    const existingLevels = await AsyncStorage.getItem(LEVELS_KEY);
    if (!existingLevels) {
      await AsyncStorage.setItem(LEVELS_KEY, JSON.stringify(DEFAULT_LEVELS));
      console.log('Default levels initialized - Total:', DEFAULT_LEVELS.length);
    } else {
      // Force update to apply new HARDER difficulty
      console.log('Updating levels with HARDER difficulty');
      await AsyncStorage.setItem(LEVELS_KEY, JSON.stringify(DEFAULT_LEVELS));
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

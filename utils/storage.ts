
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
  unlocked: boolean;
}

export interface Progress {
  level_id: number;
  best_moves: number | null;
  completed: boolean;
}

// Initialize default levels
const DEFAULT_LEVELS: Level[] = [
  {
    level_id: 1,
    grid_size: 4,
    start_x: 0,
    start_y: 0,
    exit_x: 3,
    exit_y: 3,
    obstacles: JSON.stringify([{ x: 1, y: 1 }, { x: 2, y: 2 }]),
    optimal_moves: 6,
    unlocked: true,
  },
  {
    level_id: 2,
    grid_size: 5,
    start_x: 0,
    start_y: 0,
    exit_x: 4,
    exit_y: 4,
    obstacles: JSON.stringify([{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }]),
    optimal_moves: 8,
    unlocked: false,
  },
  {
    level_id: 3,
    grid_size: 5,
    start_x: 0,
    start_y: 2,
    exit_x: 4,
    exit_y: 2,
    obstacles: JSON.stringify([{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 3 }, { x: 2, y: 4 }]),
    optimal_moves: 8,
    unlocked: false,
  },
  {
    level_id: 4,
    grid_size: 6,
    start_x: 0,
    start_y: 0,
    exit_x: 5,
    exit_y: 5,
    obstacles: JSON.stringify([{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }, { x: 4, y: 4 }]),
    optimal_moves: 10,
    unlocked: false,
  },
  {
    level_id: 5,
    grid_size: 6,
    start_x: 0,
    start_y: 3,
    exit_x: 5,
    exit_y: 3,
    obstacles: JSON.stringify([{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 }, { x: 3, y: 1 }, { x: 3, y: 4 }]),
    optimal_moves: 9,
    unlocked: false,
  },
];

export async function initializeLevels(): Promise<void> {
  console.log('Initializing levels...');
  try {
    const existingLevels = await AsyncStorage.getItem(LEVELS_KEY);
    if (!existingLevels) {
      await AsyncStorage.setItem(LEVELS_KEY, JSON.stringify(DEFAULT_LEVELS));
      console.log('Default levels initialized');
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

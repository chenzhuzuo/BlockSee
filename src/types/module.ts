// Module type definitions
import { LucideIcon } from 'lucide-react';

export interface ModuleConfig {
  id: string;
  path: string;
  category: 'guide' | 'experiment';
  order: number;
  title: {
    zh: string;
    en: string;
  };
  description: {
    zh: string;
    en: string;
  };
  icon: string;
  Icon?: LucideIcon; // Component reference for the icon
  color: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  prerequisites: string[];
  quiz?: string;
}

export interface ModuleProgress {
  moduleId: string;
  completed: boolean;
  currentStep?: number;
  timeSpent: number;
  lastAccessed: number;
}

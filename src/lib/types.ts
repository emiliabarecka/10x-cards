import { z } from "zod";
import type { Database as DB } from "../db/database.types";

// Export database type
export type Database = DB;

// Flashcard types
export interface Flashcard {
  front: string;
  back: string;
}

export const flashcardSchema = z.object({
  front: z.string().min(1, "Front cannot be empty"),
  back: z.string().min(1, "Back cannot be empty"),
});

// Validation schema for generating flashcards
export const generateFlashcardsSchema = z.object({
  text: z.string().min(1, "Text cannot be empty").max(10000, "Text is too long"),
});

export type GenerateFlashcardsCommand = z.infer<typeof generateFlashcardsSchema>;

// Error types for AI generation
export enum AIErrorType {
  Timeout = "timeout",
  InvalidResponse = "invalid_response",
  ConnectionError = "connection_error",
  Other = "other",
}

export class AIError extends Error {
  constructor(
    message: string,
    public readonly type: AIErrorType,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = "AIError";
  }
}

// Error log interface matching the database
export interface ErrorLog {
  user_id: string;
  error_type: AIErrorType;
  error_message: string;
  model: string;
  source_text_hash: string;
  source_text_length: number;
  context?: Record<string, unknown>;
}

// Service interfaces
export interface AIService {
  generateFlashcards(text: string): Promise<Flashcard[]>;
}

export interface ErrorLogService {
  logError(error: unknown, userId: string, sourceText: string, context?: Record<string, unknown>): Promise<void>;
}

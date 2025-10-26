import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../db/database.types";
import { type Flashcard } from "../types";

export interface AIService {
  generateFlashcards: (text: string) => Promise<Flashcard[]>;
}

export interface ErrorLogService {
  logError: (error: unknown, userId: string, sourceText: string, context?: Record<string, unknown>) => Promise<void>;
}

export class FlashcardsService {
  constructor(
    private readonly supabase: SupabaseClient<Database>,
    private readonly aiService: AIService,
    private readonly errorLogService: ErrorLogService
  ) {}

  async generateFlashcards(userId: string, text: string): Promise<Flashcard[]> {
    try {
      // Generate flashcards using AI service
      const flashcards = await this.aiService.generateFlashcards(text);

      // Store the successful generation in ai_statistics
      await this.supabase.from("ai_statistics").insert({
        user_id: userId,
        input_length: text.length,
        flashcards_count: flashcards.length,
        success: true,
        model: "gpt-3.5-turbo", // Should match the model used in AI service
      });

      return flashcards;
    } catch (error) {
      // Log the error
      await this.errorLogService.logError(error, userId, text, {
        text_length: text.length,
        error_type: error instanceof Error ? error.name : "UnknownError",
      });

      throw error;
    }
  }
}

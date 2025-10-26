import type { APIRoute } from 'astro';
import { generateFlashcardsSchema } from '../../../lib/types';
import { FlashcardsService } from '../../../lib/services/flashcards.service';
import { MockAIService } from '../../../lib/services/mock-ai.service';
import { ErrorLogService } from '../../../lib/services/error-log.service';
import { AIError, AIErrorType } from '../../../lib/types';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    // Extract and validate the request body
    const body = await request.json();
    const result = generateFlashcardsSchema.safeParse(body);

    if (!result.success) {
      return new Response(
        JSON.stringify({
          error: 'Validation failed',
          details: result.error.format(),
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    // Initialize services with mock AI service
    const mockAIService = new MockAIService();
    const errorLogService = new ErrorLogService(locals.supabase);
    const flashcardsService = new FlashcardsService(
      locals.supabase,
      mockAIService,
      errorLogService,
    );

    // Generate flashcards
    try {
      // Use temporary user ID for testing
      const testUserId = 'test-user-123';
      const flashcards = await flashcardsService.generateFlashcards(testUserId, result.data.text);

      return new Response(JSON.stringify(flashcards), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      if (error instanceof AIError) {
        const statusCode =
          error.type === AIErrorType.Timeout
            ? 504
            : error.type === AIErrorType.ConnectionError
              ? 502
              : 500;

        return new Response(
          JSON.stringify({
            error: error.type,
            message: error.message,
          }),
          {
            status: statusCode,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }

      throw error; // Re-throw unexpected errors
    }
  } catch (error) {
    console.error('Error generating flashcards:', error);

    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        message: 'An unexpected error occurred while generating flashcards',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
};

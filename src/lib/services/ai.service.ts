import { Configuration, OpenAIApi, type CreateChatCompletionResponse } from "openai";
import { AIError, AIErrorType, type AIService, type Flashcard } from "../types";

export class OpenAIService implements AIService {
  private openai: OpenAIApi;
  private readonly timeout = 30000;

  constructor(apiKey: string) {
    if (!apiKey) throw new Error("OpenAI API key is required");
    this.openai = new OpenAIApi(new Configuration({ apiKey }));
  }

  async generateFlashcards(text: string): Promise<Flashcard[]> {
    try {
      const response = (await Promise.race([
        this.openai.createChatCompletion({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful assistant that creates flashcards from text. Each flashcard should have a front (question/concept) and back (answer/explanation). Format each flashcard as 'front | back' on a new line.",
            },
            {
              role: "user",
              content: `Create educational flashcards from this text: ${text}`,
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new AIError("Request timed out", AIErrorType.Timeout)), this.timeout)
        ),
      ])) as { data: CreateChatCompletionResponse };

      if (!response.data.choices[0]?.message?.content) {
        throw new AIError("Invalid response format from OpenAI", AIErrorType.InvalidResponse, {
          response: response.data,
        });
      }

      const rawFlashcards = response.data.choices[0].message.content
        .split("\n")
        .filter((line: string) => line.trim().length > 0)
        .map((line: string) => {
          const [front, back] = line.split(" | ").map((part: string) => part.trim());
          return { front, back };
        })
        .filter((card: Flashcard) => card.front && card.back);

      if (rawFlashcards.length === 0) {
        throw new AIError("No valid flashcards were generated", AIErrorType.InvalidResponse, {
          content: response.data.choices[0].message.content,
        });
      }

      return rawFlashcards;
    } catch (error) {
      if (error instanceof AIError) throw error;
      if (error instanceof Error) {
        throw new AIError(`AI service error: ${error.message}`, AIErrorType.ConnectionError, {
          originalError: error.message,
        });
      }
      throw new AIError("Unknown error occurred", AIErrorType.Other, { error });
    }
  }
}

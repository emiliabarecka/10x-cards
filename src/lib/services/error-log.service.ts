import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../db/database.types";
import { AIError, AIErrorType, type ErrorLog } from "../types";

export class ErrorLogService {
  private readonly defaultModel = "gpt-3.5-turbo";

  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async logError(
    error: unknown,
    userId: string,
    sourceText: string,
    context: Record<string, unknown> = {}
  ): Promise<void> {
    const errorLog: ErrorLog = {
      user_id: userId,
      error_type: this.determineErrorType(error),
      error_message: this.getErrorMessage(error),
      model: this.defaultModel,
      source_text_hash: this.hashText(sourceText),
      source_text_length: sourceText.length,
      context: this.buildErrorContext(error, context),
    };

    await this.supabase.from("generating_error_logs").insert(errorLog);
  }

  private determineErrorType(error: unknown): AIErrorType {
    if (error instanceof AIError) return error.type;
    if (error instanceof Error) {
      if (error.name === "TimeoutError") return AIErrorType.Timeout;
      if (error.message.includes("network") || error.message.includes("connection")) {
        return AIErrorType.ConnectionError;
      }
    }
    return AIErrorType.Other;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return String(error);
  }

  private buildErrorContext(error: unknown, additionalContext: Record<string, unknown>): Record<string, unknown> {
    if (error instanceof AIError) return { ...error.context, ...additionalContext };
    if (error instanceof Error) return { ...additionalContext, stack: error.stack };
    return additionalContext;
  }

  private hashText(text: string): string {
    return createHash("sha256").update(text).digest("hex");
  }
}

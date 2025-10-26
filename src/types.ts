/**
 * DTO and Command Model Definitions for the API.
 *
 * Te typy są tworzone na podstawie modeli bazy danych oraz wymagań API.
 *
 * 1. CreateUserCommand – DTO do rejestracji użytkownika. Wykorzystuje pola:
 *    - username, email, password.
 *
 * 2. UserDTO – Pełna reprezentacja użytkownika, odpowiadająca rekordowi w tabeli users.
 *
 * 3. FlashcardDTO – Pełna reprezentacja fiszki, odpowiadająca rekordowi w tabeli flashcards.
 *
 * 4. CreateFlashcardCommand – Komenda do tworzenia nowej fiszki, pobiera:
 *    - user_id, front, back, source.
 *
 * 5. UpdateFlashcardCommand – Komenda do aktualizacji fizycznych pól fiszki:
 *    - front, back.
 *
 * 6. FlashcardsQueryDTO – Typ do parametryzacji zapytań GET /flashcards.
 *
 * 7. GenerateFlashcardsCommand – Komenda do generowania fiszek przez AI:
 *    - user_id oraz text (tekst wejściowy do generacji).
 *
 * 8. AIStatisticsDTO – DTO reprezentujące statystyki AI, odpowiada rekordowi w tabeli ai_statistics.
 *
 * 9. ErrorLogDTO – DTO reprezentujące logi błędów generacji, odpowiada rekordowi w tabeli generating_error_logs.
 */

import type { Database } from "./db/database.types";

// Użytkownicy (Users)

// DTO do rejestracji użytkownika (CreateUserCommand) – tylko wymagane pola.
export type CreateUserCommand = Pick<
    Database["public"]["Tables"]["users"]["Insert"],
    "username" | "email" | "password"
>;

// Pełna reprezentacja użytkownika.
export type UserDTO = Database["public"]["Tables"]["users"]["Row"];

// Fiszki (Flashcards)

// Pełna reprezentacja fiszki.
export type FlashcardDTO = Database["public"]["Tables"]["flashcards"]["Row"];

// Komenda do tworzenia fiszki.
export type CreateFlashcardCommand = Pick<
    Database["public"]["Tables"]["flashcards"]["Insert"],
    "user_id" | "front" | "back" | "source"
>;

// Komenda do aktualizacji fiszki – tylko pola edytowalne.
export type UpdateFlashcardCommand = Pick<
    Database["public"]["Tables"]["flashcards"]["Update"],
    "front" | "back"
>;

// Typ zapytania do pobierania fiszek.
export type FlashcardsQueryDTO = {
    page?: number;
    limit?: number;
    user_id?: number;
    sort?: string; // np. "created_at"
};

// Komenda do generacji fiszek przez AI.
export type GenerateFlashcardsCommand = {
    user_id: number;
    text: string;
};

// Statystyki AI

// Reprezentacja statystyk AI.
export type AIStatisticsDTO = Database["public"]["Tables"]["ai_statistics"]["Row"];

// Logi błędów generacji

// Reprezentacja logów błędów podczas generowania fiszek.
export type ErrorLogDTO = Database["public"]["Tables"]["generating_error_logs"]["Row"];
# API Endpoint Implementation Plan: POST /flashcards/generate

## 1. Przegląd punktu końcowego
Endpoint odpowiedzialny za generowanie fiszek przy użyciu modelu AI. Po otrzymaniu tekstu wejściowego, serwer wysyła go do mechanizmu AI, który generuje propozycje fiszek (pary: front i back) do weryfikacji przez użytkownika.

## 2. Szczegóły żądania
- **Metoda HTTP:** POST
- **Struktura URL:** /flashcards/generate
- **Parametry:**
  - **Wymagane:**
    - `text` (string): Tekst wejściowy, na podstawie którego AI wygeneruje fiszki.
  - **Opcjonalne:** Brak
- **Request Body:**
  ```json
  {
    "text": "string"
  }
  ```

## 3. Wykorzystywane typy
- **DTO/Command Modele:**
  - `GenerateFlashcardsCommand` (obejmuje `user_id` i `text`).
  - (Inne typy, np. `FlashcardDTO`, mogą być wykorzystywane przy operacjach CRUD, ale tutaj fokus jest na generowaniu proponowanych fiszek.)

## 4. Szczegóły odpowiedzi
- **Struktura odpowiedzi:** Lista obiektów z polami:
  - `front` (string)
  - `back` (string)
- **Kody statusu:**
  - 200 OK – pomyślne wygenerowanie fiszek
  - 400 Bad Request – niepoprawne lub brakujące dane wejściowe
  - 502 Bad Gateway – niepowodzenie połączenia z zewnętrzną usługą AI
  - 500 Internal Server Error – błąd po stronie serwera

## 5. Przepływ danych
1. Klient wysyła żądanie POST na `/flashcards/generate` z treścią zawierającą pole `text`.
2. Warstwa kontrolera/endpointu przeprowadza wstępną walidację danych (sprawdzenie obecności pola `text`).
3. Żądanie trafia do warstwy serwisowej, która:
   - Waliduje dalsze warunki wejściowe.
   - Wywołuje zewnętrzny serwis AI do generowania propozycji fiszek.
4. Po otrzymaniu wyników z serwisu AI, serwis przetwarza dane do formatu listy fiszek (z polami `front` i `back`).
5. Odpowiedź z listą wygenerowanych fiszek jest zwracana do klienta.

## 6. Względy bezpieczeństwa
- **Uwierzytelnianie/Autoryzacja:** Endpoint powinien być zabezpieczony, aby tylko autoryzowani użytkownicy mogli korzystać z funkcji generowania fiszek (np. token JWT w nagłówkach).
- **Walidacja danych:** Upewnić się, że pole `text` nie jest puste i spełnia wymagania dotyczące formatu (np. maksymalna długość).
- **Ochrona przed atakami:** Stosowanie mechanizmów ograniczania liczby wywołań API (rate limiting) oraz walidacja składniowa przy użyciu bibliotek takich jak Zod.

## 7. Obsługa błędów
- **400 Bad Request:** Gdy brakuje pola `text` lub dane wejściowe są nieprawidłowe.
- **502 Bad Gateway:** W razie problemów z komunikacją z zewnętrznym serwisem AI.
- **500 Internal Server Error:** W przypadku nieoczekiwanych błędów systemowych.
- **Rejestrowanie błędów:** Błędy powinny być logowane do tabeli `generating_error_logs` z odpowiednimi informacjami (np. `user_id`, szczegóły błędu, timestamp).

## 8. Rozważania dotyczące wydajności
- **Optymalizacja:** Cache'owanie wyników odpowiedzi z serwisu AI w miarę możliwości, aby zmniejszyć liczbę wywołań na zewnątrz.
- **Skalowalność:** Asynchroniczne przetwarzanie wywołań do zewnętrznego serwisu AI w celu nieblokowania odpowiedzi API.
- **Monitorowanie:** Użycie narzędzi do monitorowania stanu serwera i wydajności (np. logowanie czasu przetwarzania żądań).

## 9. Etapy wdrożenia
1. **Definicja endpointu:** Zdefiniować nową ścieżkę `/flashcards/generate` w warstwie API.
2. **Walidacja danych:** Zaimplementować walidację wejściową (np. przy użyciu Zod).
3. **Integracja z serwisem AI:** Utworzyć lub rozszerzyć istniejący serwis do komunikacji z zewnętrznym API AI.
4. **Przetwarzanie odpowiedzi:** Przetworzyć dane otrzymane z serwisu AI, mapując je do formatu listy fiszek.
5. **Obsługa błędów:** Dodać mechanizmy przechwytywania i logowania błędów, w tym zapis do tabeli `generating_error_logs`.
7. **Dokumentacja:** Uaktualnić dokumentację API, uwzględniając nowy endpoint oraz zasady walidacji.
8. **Przegląd i refaktoryzacja:** Przeprowadzić code review i, w razie potrzeby, refaktoryzację kodu.

---

Plan wdrożenia zawiera wszystkie kluczowe aspekty związane z nowym endpointem, łącząc wymagania biznesowe z najlepszymi praktykami w implementacji, bezpieczeństwie i wydajności. Powyższy dokument stanowi kompleksowy przewodnik dla zespołu developerskiego.

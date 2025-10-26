# Schemat Bazy Danych dla 10x-cards

## 1. Uwierzytelnianie użytkowników

### 1.1. Supabase Auth
Projekt korzysta wyłącznie z **Supabase Auth** do zarządzania użytkownikami.

- Tabela `auth.users` jest automatycznie tworzona i zarządzana przez Supabase
- **Nie tworzymy** tabeli `public.users`
- Użytkownicy są przechowywani w `auth.users(id)` jako **UUID**
- Dane użytkownika dostępne przez Supabase Client API
- Hasła, sesje i tokeny są zarządzane przez Supabase

> **Uwaga**: Wszystkie pozostałe tabele referencują `auth.users(id)` jako UUID.

## 2. Tabele i ich kolumny

### 2.1. Tabela: flashcards
- **id**: SERIAL PRIMARY KEY
- **user_id**: UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
- **front**: VARCHAR(200) NOT NULL
- **back**: VARCHAR(5000) NOT NULL
- **source**: flashcard_source ENUM ('manual', 'ai_created', 'ai_edited') NOT NULL
- **created_at**: TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
- **updated_at**: TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()

> **Uwaga**: Utwórz typ ENUM:
> ```sql
> CREATE TYPE flashcard_source AS ENUM ('manual', 'ai_created', 'ai_edited');
> ```

### 2.2. Tabela: ai_statistics
- **id**: SERIAL PRIMARY KEY
- **user_id**: UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
- **model**: VARCHAR NOT NULL
- **generated_count**: INTEGER NOT NULL DEFAULT 0
- **accepted_count**: INTEGER NULL
- **rejected_count**: INTEGER NULL
- **created_at**: TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
- **updated_at**: TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()

### 2.3. Tabela: generating_error_logs
- **id**: SERIAL PRIMARY KEY
- **user_id**: UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
- **model**: VARCHAR(100) NOT NULLABLE
- **source_text_hash**: VARCHAR(64) NOT NULLABLE
- **source_text_length**: INTEGER NOT NULL CHECK (source_text_length >= 0)
- **error_message**: TEXT NOT NULL
- **error_type**: error_type ENUM NOT NULL
- **created_at**: TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
- **updated_at**: TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()

> **Uwaga**: Zdefiniuj typ ENUM dla błędów, przykładowo:
> ```sql
> CREATE TYPE error_type AS ENUM ('timeout', 'invalid_response', 'connection_error', 'other');
> ```

## 3. Relacje między tabelami

- `flashcards.user_id` odwołuje się do `auth.users(id)` jako UUID (relacja jeden-do-wielu: jeden użytkownik może mieć wiele fiszek).
- `ai_statistics.user_id` odwołuje się do `auth.users(id)` jako UUID (relacja jeden-do-jednego lub jeden-do-wielu w zależności od implementacji, zazwyczaj jeden rekord statystyk na użytkownika lub historia zmian).
- `generating_error_logs.user_id` odwołuje się do `auth.users(id)` jako UUID (relacja jeden-do-wielu: jeden użytkownik może mieć wiele wpisów logów błędów).

## 4. Indeksy

- Indeks na kolumnie `flashcards.user_id` dla optymalizacji zapytań.
- Rekomendowany indeks na kolumnach `ai_statistics.user_id` i `generating_error_logs.user_id` dla lepszej wydajności.

## 5. Zasady bezpieczeństwa (Row-Level Security, RLS)

Wszystkie tabele mają włączony RLS dla bezpieczeństwa danych użytkowników.

### 5.1. Polityki dla flashcards

- Włącz RLS:
  ```sql
  ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
  ```

- Przykładowe polityki (using auth.uid() from Supabase):
  ```sql
  -- Użytkownik może zobaczyć tylko swoje fiszki
  CREATE POLICY flashcards_select_owner ON flashcards
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

  -- Użytkownik może tworzyć tylko swoje fiszki
  CREATE POLICY flashcards_insert_owner ON flashcards
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

  -- Użytkownik może aktualizować tylko swoje fiszki
  CREATE POLICY flashcards_update_owner ON flashcards
    FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid());

  -- Użytkownik może usuwać tylko swoje fiszki
  CREATE POLICY flashcards_delete_owner ON flashcards
    FOR DELETE
    TO authenticated
    USING (user_id = auth.uid());
  ```

### 5.2. Polityki dla pozostałych tabel

Podobne polityki RLS powinny być utworzone dla `ai_statistics` i `generating_error_logs`.

> **Uwaga**: `auth.uid()` to wbudowana funkcja Supabase, która zwraca UUID aktualnie zalogowanego użytkownika. Nie trzeba ustawiać custom parametrów sesji.

## 6. Dodatkowe uwagi

### 6.1. Korzyści z Supabase Auth
- Automatyczne zarządzanie hasłami i tokenami
- Ochrona przed atakami (brute force, SQL injection w kontekście uwierzytelniania)
- Zarządzanie sesjami i cookie
- Reset hasła i potwierdzenie emaila out-of-the-box
- Integracja z OAuth providers (Google, GitHub, etc.)

### 6.2. Implementacja
- Wszystkie tabele posiadają pola `created_at` i `updated_at`, które powinny być automatycznie aktualizowane za pomocą triggerów
- Projekt jest zgodny z zasadami normalizacji (3NF) i zoptymalizowany pod kątem skalowalności oraz wydajności przy użyciu indeksów na kluczowych kolumnach
- Typy ENUM zostały wyodrębnione poza definicję tabeli, co umożliwia łatwiejszą modyfikację i rozszerzanie zakresu dozwolonych wartości w przyszłości
- **Wszystkie kolumny `user_id` są typu UUID** zamiast INTEGER, zgodnie z architekturą Supabase Auth

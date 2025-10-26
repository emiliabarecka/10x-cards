# REST API Plan

## 1. Resources

- **Users**
  - Corresponds to the `users` table managed by Supabase Auth.
  - Key fields: `id`, `username`, `email` (unique), `password` (hashed), `role` (enum: 'user' or 'admin'), `created_at`, and `updated_at`.

- **Flashcards**
  - Corresponds to the `flashcards` table containing user-created and AI-generated flashcards.
  - Key fields: `id`, `user_id` (foreign key to `users`), `front` (max 200 characters), `back` (max 500 characters), `source` (enum: 'manual', 'ai_created', 'ai_edited'), `created_at`, and `updated_at`.

- **AI Statistics**
  - Corresponds to the `ai_statistics` table for tracking AI flashcard generation metrics.
  - Key fields: `id`, `user_id`, `model`, `generated_count`, `accepted_count`, `rejected_count`, `created_at`, and `updated_at`.

- **Generating Error Logs**
  - Corresponds to the `generating_error_logs` table for logging errors from the flashcard generation process.
  - Key fields: `id`, `user_id`, `model`, `source_text_hash`, `source_text_length` (with check constraint), `error_message`, `error_type` (enum: 'timeout', 'invalid_response', 'connection_error', 'other'), `created_at`, and `updated_at`.

## 2. Endpoints

### Users

- **POST /users/register**
  - **Description:** Register a new user.
  - **Request Payload:**
    ```json
    {
      "username": "string",
      "email": "string",
      "password": "string"
    }
    ```
  - **Response:** Newly created user object with `id`, timestamps, and assigned role.
  - **Success Codes:** 201 (Created)
  - **Error Codes:** 400 (Validation errors), 409 (Email conflict), 500 (Server error)

### Flashcards

- **GET /flashcards**
  - **Description:** Retrieve a paginated list of flashcards. Supports filtering by `user_id`, sorting (e.g., by `created_at`), and pagination.
  - **Query Parameters:**
    - `page` (optional, number)
    - `limit` (optional, number)
    - `user_id` (optional)
    - `sort` (optional, e.g., `created_at`)
  - **Response:** Array of flashcard objects.
  - **Success Codes:** 200 (OK)
  - **Error Codes:** 400 (Bad Request), 500 (Server error)

- **GET /flashcards/{id}**
  - **Description:** Retrieve a specific flashcard by its ID.
  - **Response:** A flashcard object.
  - **Success Codes:** 200 (OK)
  - **Error Codes:** 404 (Not found), 500 (Server error)

- **POST /flashcards**
  - **Description:** Create a new flashcard. Can be used for both manual and AI-created flashcards.
  - **Request Payload:**
    ```json
    {
      "front": "string",
      "back": "string",
      "source": "manual" | "ai_created" | "ai_edited"
    }
    ```
  - **Response:** Newly created flashcard object with `id` and timestamps.
  - **Success Codes:** 201 (Created)
  - **Error Codes:** 400 (Validation errors), 404 (User not found), 500 (Server error)

- **PUT /flashcards/{id}**
  - **Description:** Update an existing flashcard. Only the owner (or an admin with read-only access) can perform updates.
  - **Request Payload:**
    ```json
    {
      "front": "string",
      "back": "string"
    }
    ```
  - **Response:** Updated flashcard object.
  - **Success Codes:** 200 (OK)
  - **Error Codes:** 400 (Validation errors), 403 (Unauthorized), 404 (Not found), 500 (Server error)

- **DELETE /flashcards/{id}**
  - **Description:** Delete a flashcard. Enforced with row-level security: only the owner can delete their flashcards.
  - **Response:** Confirmation message.
  - **Success Codes:** 204 (No Content) or 200 (OK)
  - **Error Codes:** 403 (Unauthorized), 404 (Not found), 500 (Server error)

- **POST /flashcards/generate**
  - **Description:** Generate flashcards using an AI model.
  - **Request Payload:**
    ```json
    {
      "text": "string"
    }
    ```
  - **Response:** A list of suggested flashcards for review (includes fields `front` and `back`).
  - **Success Codes:** 200 (OK)
  - **Error Codes:** 400 (Invalid input), 502 (Bad Gateway if external API fails), 500 (Server error)

### AI Statistics

- **GET /stats/ai**
  - **Description:** Retrieve AI statistics for the authenticated user.
  - **Response:** Statistics object with fields such as `generated_count`, `accepted_count`, and `rejected_count`.
  - **Success Codes:** 200 (OK)
  - **Error Codes:** 403 (Unauthorized), 500 (Server error)

### Generating Error Logs

- **GET /error-logs**
  - **Description:** (Admin only) Retrieve logs of flashcard generation errors.
  - **Response:** Array of error log objects.
  - **Success Codes:** 200 (OK)
  - **Error Codes:** 403 (Unauthorized), 500 (Server error)

## 3. Authentication and Authorization

- **Authentication:**
  - Utilizes JWT tokens issued upon successful login via Supabase Auth.
  - Clients must include the token in the `Authorization` header on protected endpoints (`Bearer <token>`).

- **Authorization:**
  - Row-Level Security (RLS) is enforced on the database side, especially for the `flashcards` table.
  - Middleware sets session parameters (e.g., `app.current_user_id` and `app.current_user_role`) to respect policies.
  - Endpoints for updating or deleting resources check whether the user is the owner or has appropriate administrative privileges.

## 4. Validation and Business Logic

- **Validation:**
  - Request payloads are strictly validated to mirror database constraints, e.g.,:
    - `email` must follow proper format and be unique.
    - `front` (max 200 characters) and `back` (max 500 characters) fields for flashcards.
    - `user_id` must exist when creating flashcards.
  - Payloads are validated using libraries such as Zod (or similar) in TypeScript.
  - Input from endpoints like `/flashcards/generate` ensures text length is within allowed limits (e.g., 1000 to 10000 characters as per PRD).

- **Business Logic:**
  - **User Registration and Authentication:**
    - New users are registered by providing username, email, and password. Passwords are securely hashed.
    - Login endpoint validates credentials and issues JWT tokens.

  - **Flashcard Management:**
    - Users may create flashcards manually or via AI generation.
    - AI-generated flashcards are presented for user review. Users can accept, edit, or reject suggestions.
    - RLS policies ensure that users can only access their own flashcards unless designated as admins.

  - **AI Flashcard Generation:**
    - On triggering the `/flashcards/generate` endpoint, the provided text is sent to an external LLM API (e.g., via Openrouter.ai).
    - Rate limiting and error handling (e.g., logging in `generating_error_logs`) are in place to manage external API issues.

  - **Statistics and Monitoring:**
    - User interactions with AI flashcard generation are tracked in `ai_statistics` for monitoring and analysis.
    - Error logs in `generating_error_logs` capture and report issues from the AI generation process.
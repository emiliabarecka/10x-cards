import { test, expect } from "@playwright/test";

test("generate flashcards endpoint", async ({ request }) => {
  const testText = `
    Astro to nowoczesny framework do budowy stron internetowych.
    Oferuje wysoką wydajność dzięki częściowemu renderowaniu po stronie serwera.
    Framework ten pozwala na używanie wielu frameworków UI jednocześnie.
  `;

  const response = await request.post("http://localhost:3000/api/flashcards/generate", {
    data: {
      text: testText,
    },
  });

  expect(response.ok()).toBeTruthy();

  const data = await response.json();
  expect(Array.isArray(data)).toBeTruthy();

  // Sprawdź strukturę wygenerowanych fiszek
  if (data.length > 0) {
    const firstCard = data[0];
    expect(firstCard).toHaveProperty("front");
    expect(firstCard).toHaveProperty("back");
    expect(typeof firstCard.front).toBe("string");
    expect(typeof firstCard.back).toBe("string");
  }
});

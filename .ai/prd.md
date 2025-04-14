# Dokument wymagań produktu (PRD) - HealthyMeal Fiszki

## 1. Przegląd produktu
10x-cards to aplikacja wspierająca użytkowników w tworzeniu fiszek edukacyjnych. System umożliwia generowanie fiszek przez AI na podstawie wejściowego tekstu, oraz ręczne tworzenie fiszek. Aplikacja skupia się na uproszczeniu procesu tworzenia fiszek poprzez przejrzysty interfejs recenzji, w którym użytkownik może zaakceptować, edytować lub odrzucić propozycje fiszek. Ponadto, aplikacja obsługuje system kont użytkowników, umożliwiając rejestrację, logowanie, zmianę hasła oraz usunięcie konta, co zapewnia bezpieczny dostęp.

## 2. Problem użytkownika
Użytkownicy, szczególnie początkujący, napotykają trudności przy ręcznym tworzeniu fiszek, które jest czasochłonne. Dodatkowo, dezorientacja w zakresie optymalnego podziału informacji na fiszki wymaga wsparcia ze strony systemu. Automatyczne generowanie fiszek przez AI ma na celu usprawnienie tego procesu, jednak musi odpowiadać rygorystycznym limitom znaków (przód: do 200, tył: do 500), a wejściowy tekst powinien mieścić się pomiędzy 1000 a 10 000 znaków.

## 3. Wymagania funkcjonalne
1. Generowanie fiszek przez AI:
   - Tekst wejściowy musi mieć od 1000 do 10 000 znaków.
   - Prezentacja wygenerowanych fiszek odbywa się pod formularzem manualnego tworzenia, umożliwiając użytkownikowi ich recenzję.
   - Aplikacja wysyła tekst do modelu LLM za pośrednictwem API
   - Fiszki generowane przez AI posiadają dwa pola: "przód" (maks. 200 znaków) oraz "tył" (maks. 500 znaków).

2. Interfejs recenzji:
   - Użytkownik może zaakceptować, edytować lub odrzucić każdą propozycję fiszki.
   - Zapis decyzji – wszystkie akcje (zaakceptuj, edytuj, odrzuć) są zapisywane bez opcji cofnięcia.

3. Przechowywanie i logowanie działań:
   - Fiszki zaakceptowane trafiają do bazy danych.
   - Fiszki odrzucone są usuwane natychmiast.
   - System loguje akcje użytkownika (akceptacja, edycja, odrzucenie) do dalszej analizy skuteczności funkcjonalności.

4. Zarządzanie kontami użytkowników:
   - Rejestracja, logowanie, zmiana hasła i usunięcie konta (przy usunięciu konta mozliwość usunięcia powiązanych fiszek na życzenie).
   - Zapewnienie bezpiecznego dostępu i odpowiednich mechanizmów autoryzacji.

5. Prezentacja listy fiszek:
   - Sortowanie według czasu generacji.
   - Wsparcie dla wyszukiwania i paginacji.
   - Integracja z gotowym, open-source algorytmem powtórek.

6. Reczne tworzenie i zarządzanie fiszkami:
   - Formularz do ręcznego tworzenia fiszek (przód i tył)
   - Opcja edycji i usuwania istniejących fiszek
   - Ręczne tworzenie i wyświetlanie fiszek w ramach widoku 'Moje fiszki'

7. Przechowywanie i skalowalność:
   - Dane o fiszkach i uzytkownikach są przechowywane w sposób zapewnijący skalowalność i bezpieczeństwo

8. Wymagania prawne i ograniczenia:
   - Dane osobowe użytkownikow i fiszek przechowywane są zgodnie z RODO
   - prawo do wglądu i usunięcia danych (konto wraz z fiszkami) na wniosek użytkownika

## 4. Granice produktu
- Aplikacja nie przewiduje cofania akcji po zapisie decyzji.
- Generowane fiszki muszą ściśle przestrzegać limitów znaków – 200 znaków dla "przodu" i 500 znaków dla "tyłu".
- Tekst wejściowy do generowania musi być pomiędzy 1000 a 10 000 znaków, co może ograniczać niektóre przypadki użycia.
- System oparty jest na specyficznym algorytmie powtórek – korzystamy z gotowego rozwiązania open-source.

## 5. Historyjki użytkowników
US-001
- Tytuł: Rejestracja użytkownika
- Opis: Jako nowy użytkownik chcę się zarejestrować, aby uzyskać dostęp do funkcji aplikacji.
- Kryteria akceptacji:
  - Formularz rejestracji zawiera pola wymagane (e-mail, hasło, potwierdzenie hasła).
  - Uwierzytelnianie danych musi odbywać się zgodnie z zasadami bezpieczeństwa.
  - Po poprawnej rejestracji użytkownik otrzymuje potwierdzenie.

US-002
- Tytuł: Logowanie użytkownika
- Opis: Jako zarejestrowany użytkownik chcę się zalogować, aby móc korzystać z aplikacji.
- Kryteria akceptacji:
  - Formularz logowania zawiera pola (e-mail, hasło).
  - Uwierzytelnienie musi być przeprowadzone przy użyciu bezpiecznego protokołu.
  - Po poprawnym logowaniu użytkownik jest przekierowany do głównego interfejsu aplikacji.

US-003
- Tytuł: Zmiana hasła
- Opis: Jako użytkownik chcę móc zmienić swoje hasło, aby utrzymać bezpieczeństwo konta.
- Kryteria akceptacji:
  - Użytkownik musi podać bieżące hasło oraz nowe hasło (z potwierdzeniem).
  - System waliduje siłę nowego hasła.
  - Po zmianie hasła następuje potwierdzenie komunikatem.

US-004
- Tytuł: Usunięcie konta
- Opis: Jako użytkownik chcę mieć możliwość usunięcia swojego konta, aby móc zrezygnować z usług, gdy zajdzie taka potrzeba.
- Kryteria akceptacji:
  - Użytkownik musi potwierdzić chęć usunięcia konta.
  - Po usunięciu konta wszystkie dane użytkownika są trwale usuwane.

US-005
- Tytuł: Ręczne tworzenie fiszek
- Opis: Jako użytkownik chcę móc tworzyć fiszki ręcznie, aby móc dostosować treść do własnych potrzeb.
- Kryteria akceptacji:
  - Formularz tworzenia fiszek umożliwia wprowadzenie "przodu" (do 200 znaków) i "tyłu" (do 500 znaków).
  - System wyświetla komunikaty walidacyjne przy przekroczeniu limitów znaków.
  - Fiszki są zapisywane w bazie danych po zatwierdzeniu przez użytkownika.

US-006
- Tytuł: Generowanie fiszek przez AI
- Opis: Jako użytkownik chcę wprowadzić tekst wejściowy (1000-10 000 znaków) i otrzymać wygenerowane fiszki przez AI, aby usprawnić proces tworzenia.
- Kryteria akceptacji:
  - Tekst wejściowy zostaje poddany walidacji długości.
  - AI generuje kilka fiszek, które są prezentowane w interfejsie recenzji.
  - Każda fiszka zawiera pola "przód" (do 200 znaków) i "tył" (do 500 znaków).

US-007
- Tytuł: Recenzja i zapis decyzji dla fiszek AI
- Opis: Jako użytkownik chcę móc przeglądać wygenerowane przez AI fiszki i dokonać zapisu decyzji (zaakceptuj, edytuj, odrzuć), aby szybko zatwierdzić lub odrzucić propozycje.
- Kryteria akceptacji:
  - Interfejs umożliwia wybór akcji dla każdej fiszki.
  - Akcje zaakceptowane zapisują fiszki w bazie danych, a odrzucone usuwają je natychmiast.

US-008
- Tytuł: Prezentacja, wyszukiwanie i sortowanie fiszek
- Opis: Jako użytkownik chcę przeglądać listę fiszek, wyszukiwać po zawartości oraz sortować je według czasu generacji, aby łatwo zarządzać swoją bazą fiszek.
- Kryteria akceptacji:
  - Lista fiszek jest sortowana według daty generacji.
  - Funkcja wyszukiwania umożliwia filtrowanie fiszek na podstawie treści.
  - Implementowana jest paginacja w celu wygodnej nawigacji po bazie fiszek.

## 6. Metryki sukcesu
1. Co najmniej 75% akceptacji fiszek generowanych przez AI w stosunku do wszystkich generowanych.
2. Minimum 75% użytkowników korzystających z funkcji AI do tworzenia fiszek.
3. Wysoka trafność walidacji wejściowego tekstu i pól fiszek (przód, tył) bez przypadków przekroczenia limitów.
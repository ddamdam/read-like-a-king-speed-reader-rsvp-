# Read Like A King · Kosiarka Kosiorka

RSVP speed reader — PDF, EPUB, MOBI z regulacją WPM, ORP, Focus Music i zapisem postępu.

**GitHub:** [ddamdam/read-like-a-king-speed-reader-rsvp-](https://github.com/ddamdam/read-like-a-king-speed-reader-rsvp-)

## Jak uruchomić lokalnie (Windows)

### Sposób 1 — najprostszy

Kliknij dwukrotnie plik **`URUCHOM.bat`** w folderze projektu. Otworzy się przeglądarka na [http://localhost:3000](http://localhost:3000).

### Sposób 2 — terminal

```bash
cd c:\Users\damian.dametka\Desktop\rsvp
npm install
npm run dev
```

Potem wejdź na: **http://localhost:3000**

## Dlaczego program się nie odpala?

| Problem | Rozwiązanie |
|--------|-------------|
| Brak Node.js | Zainstaluj z [nodejs.org](https://nodejs.org/) (LTS), potem uruchom ponownie |
| `npm` nie znaleziony | Zamknij i otwórz terminal po instalacji Node |
| Port 3000 zajęty | Zamknij inne okno z `npm run dev` lub użyj: `npx next dev --port 3001` |
| Brak `node_modules` | W folderze projektu uruchom: `npm install` |
| Otwierasz folder zamiast serwera | Nie klikaj `index.html` — musi działać serwer Next.js (`npm run dev`) |

## Key Features

- **Optimal Focal Point (ORP)** — dynamiczne podświetlenie środka słowa
- **Monospaced Precision** — JetBrains Mono, bez „drgania” tekstu
- **Focus Music** — ambient: deszcz, brown noise, pad, kawiarnia
- **Progress Tracking** — pasek postępu i licznik słów na żywo

## Skróty

- **Spacja** — start / pauza
- **← →** — przeskok o 10 słów

## Wgranie zmian na GitHub

Po każdej większej zmianie w projekcie:

1. Kliknij dwukrotnie **`WGRAJ-GITHUB.bat`** (wpisz opis commita albo Enter = `Update`).
2. Albo w terminalu:

```bash
git add -A
git commit -m "Opis zmian"
git push
```

Pierwszy raz na tym komputerze GitHub może poprosić o logowanie (przeglądarka lub token).

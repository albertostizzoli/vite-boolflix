# Boolflix

Un clone di Netflix fatto con Vue 3 e Vite, che usa le API di [The Movie Database (TMDB)](https://www.themoviedb.org/).

## Cosa fa

- **Profili** con scelta all'avvio, creazione di nuovi profili e profili per bambini (solo Animazione e Famiglia). I profili si salvano nel browser.
- **Home** con carosello automatico dei titoli di tendenza, righe orizzontali scorrevoli, righe per genere e "Continua a guardare" (simulato: gli ultimi titoli aperti).
- **Pagine** Serie TV, Film (filtri per genere e ordinamento), Nuovi e popolari, Sfoglia per lingua e La mia lista, con scroll infinito.
- **Ricerca live** su film e serie insieme, con filtro per tipo e ordinamento.
- **Dettaglio** in una modale con trailer, cast, generi, durata o stagioni e titoli simili. Il titolo aperto sta nella URL (`?titolo=movie-123`), quindi il link si può condividere e "indietro" chiude la modale.
- **La mia lista** per ogni profilo, tema chiaro/scuro, layout responsive, stati di caricamento (skeleton) ed errore.

## Avvio

```bash
npm install
cp .env.example .env     # poi inserisci la tua chiave TMDB
npm run dev
```

La chiave si ottiene gratis dalle impostazioni API del tuo account TMDB. Altri comandi: `npm run build`, `npm run preview`, `npm test`.

## Deploy (Netlify)

- Imposta la variabile d'ambiente `VITE_TMDB_API_KEY` nelle impostazioni del sito.
- `public/_redirects` fa funzionare le URL del router (`/film`, `/cerca?q=...`) anche ricaricando la pagina.

> La chiave finisce comunque nel codice servito al browser, perché l'app è solo frontend. Per nasconderla del tutto servirebbe un piccolo backend che faccia da proxy.

## Struttura

```
src/
  data/        store (profili, tema), api (chiamate TMDB), normalize, helpers, constants
  router/      le rotte
  views/       una pagina per rotta
  components/  header, login e i componenti in main/ (card, righe, griglia, banner, modale)
```

// Funzioni pure, senza dipendenze dal resto dell'app (facili da testare)

// Sceglie il trailer migliore tra i video di TMDB: YouTube, tipo "Trailer", italiano prima dell'inglese
export function pickTrailer(videos) {
    const candidates = (videos || []).filter((video) => video.site === 'YouTube')
    if (!candidates.length) return null
    const score = (video) =>
        (video.type === 'Trailer' ? 4 : video.type === 'Teaser' ? 2 : 0) +
        (video.iso_639_1 === 'it' ? 2 : video.iso_639_1 === 'en' ? 1 : 0)
    return [...candidates].sort((a, b) => score(b) - score(a))[0].key
}

// 135 -> "2h 15min"
export function formatRuntime(minutes) {
    if (!minutes) return ''
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (!h) return `${m}min`
    return m ? `${h}h ${m}min` : `${h}h`
}

// Percentuale di avanzamento "finta" ma stabile per ogni titolo (tra 15 e 84)
export function fakeProgress(tmdbId) {
    return 15 + ((Number(tmdbId) * 7) % 70)
}

// Il titolo aperto nella modale vive nella query della URL: ?titolo=movie-123
export function parseTitle(value) {
    const match = /^(movie|tv)-(\d+)$/.exec(value || '')
    return match ? { type: match[1], tmdbId: match[2] } : null
}

export function titleLocation(route, type, tmdbId, play = false) {
    return {
        path: route.path,
        query: { ...route.query, titolo: `${type}-${tmdbId}`, play: play ? '1' : undefined },
    }
}

export function closeLocation(route) {
    const { titolo, play, ...query } = route.query
    return { path: route.path, query }
}

export function todayISO() {
    return new Date().toISOString().slice(0, 10)
}

import axios from 'axios'
import { store } from './store.js'
import { normalizeList } from './normalize.js'
import { KIDS_GENRES } from './constants.js'

const client = axios.create({
    baseURL: 'https://api.themoviedb.org/3/',
    params: {
        api_key: import.meta.env.VITE_TMDB_API_KEY,
        language: 'it-IT',
        include_adult: false,
    },
})

export function request(endpoint, params = {}, signal) {
    return client.get(endpoint, { params, signal }).then((res) => res.data)
}

export function isCancel(err) {
    return axios.isCancel(err)
}

export function errorMessage(err) {
    const status = err?.response?.status
    if (status === 401) return 'Chiave API di TMDB non valida o mancante.'
    if (status === 429) return 'Troppe richieste a TMDB, riprova tra qualche secondo.'
    if (!err?.response) return 'Impossibile contattare TMDB: controlla la connessione.'
    return 'Qualcosa è andato storto durante il caricamento.'
}

// Restituisce una pagina di titoli già normalizzati.
// Per i profili bambini restringe i risultati ad Animazione e Famiglia.
export function fetchList(endpoint, { params = {}, type = null, page = 1, signal } = {}) {
    const kids = store.isKids
    const isDiscover = endpoint.startsWith('discover/')
    const finalParams = { ...params, page }
    if (kids && isDiscover) finalParams.with_genres = KIDS_GENRES.join('|')

    return request(endpoint, finalParams, signal).then((data) => {
        let items = normalizeList(data.results, type)
        // gli endpoint che non supportano il filtro per genere vengono filtrati qui
        if (kids && !isDiscover) {
            items = items.filter((item) => item.genreIds.some((id) => KIDS_GENRES.includes(id)))
        }
        return { items, page: data.page, totalPages: Math.min(data.total_pages, 500) }
    })
}

// Dettaglio di un film o di una serie. Se la trama italiana manca, prova con l'inglese.
export async function fetchDetails(type, id, { append = 'videos,credits,similar', signal } = {}) {
    const data = await request(
        `${type}/${id}`,
        { append_to_response: append, include_video_language: 'it,en,null' },
        signal
    )
    if (!data.overview) {
        try {
            const fallback = await request(`${type}/${id}`, { language: 'en-US' }, signal)
            data.overview = fallback.overview || ''
        } catch (err) {
            if (axios.isCancel(err)) throw err
        }
    }
    return data
}

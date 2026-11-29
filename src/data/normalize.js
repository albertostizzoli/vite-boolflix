// Film e serie TV hanno campi diversi nel JSON di TMDB:
// qui li riportiamo tutti alla stessa forma.
export function normalize(item, type) {
    const mediaType = type || item.media_type
    const isMovie = mediaType === 'movie'
    const date = (isMovie ? item.release_date : item.first_air_date) || ''
    return {
        id: `${mediaType}-${item.id}`,
        tmdbId: item.id,
        type: mediaType,
        title: (isMovie ? item.title : item.name) || '',
        originalTitle: (isMovie ? item.original_title : item.original_name) || '',
        language: item.original_language,
        // voto da 0 a 10 -> da 0 a 5, con step di 0.5
        votes: Math.round(((item.vote_average || 0) / 2) * 2) / 2,
        rating: item.vote_average || 0,
        year: date.slice(0, 4),
        plot: item.overview || '',
        image: item.poster_path || null,
        backdrop: item.backdrop_path || null,
        genreIds: item.genre_ids || (item.genres || []).map((genre) => genre.id),
    }
}

export function normalizeList(results, type) {
    return (results || [])
        .filter((item) => type || item.media_type === 'movie' || item.media_type === 'tv')
        .map((item) => normalize(item, type))
}

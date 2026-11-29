import { describe, expect, it } from 'vitest'
import { normalize, normalizeList } from './normalize.js'
import { closeLocation, fakeProgress, formatRuntime, parseTitle, pickTrailer, titleLocation } from './helpers.js'

describe('normalize', () => {
    it('porta un film alla forma comune', () => {
        const movie = normalize(
            { id: 7, title: 'Il film', original_title: 'The Movie', original_language: 'en', vote_average: 7.4, release_date: '2020-05-01', poster_path: '/a.jpg', genre_ids: [28] },
            'movie'
        )
        expect(movie).toMatchObject({ id: 'movie-7', tmdbId: 7, title: 'Il film', originalTitle: 'The Movie', year: '2020', genreIds: [28] })
    })

    it('porta una serie TV alla stessa forma', () => {
        const show = normalize({ id: 9, name: 'La serie', original_name: 'The Show', first_air_date: '2018-01-01' }, 'tv')
        expect(show).toMatchObject({ id: 'tv-9', title: 'La serie', originalTitle: 'The Show', year: '2018' })
    })

    it('converte il voto da 10 a 5 con step di 0.5', () => {
        expect(normalize({ id: 1, vote_average: 7.4 }, 'movie').votes).toBe(3.5)
        expect(normalize({ id: 1, vote_average: 10 }, 'movie').votes).toBe(5)
        expect(normalize({ id: 1, vote_average: 0 }, 'movie').votes).toBe(0)
        expect(normalize({ id: 1 }, 'movie').votes).toBe(0)
    })

    it('usa il genere dei dettagli quando manca genre_ids', () => {
        expect(normalize({ id: 1, genres: [{ id: 35 }, { id: 18 }] }, 'movie').genreIds).toEqual([35, 18])
    })

    it('nelle liste miste scarta le persone', () => {
        const list = normalizeList([
            { id: 1, media_type: 'movie', title: 'A' },
            { id: 2, media_type: 'person', name: 'B' },
            { id: 3, media_type: 'tv', name: 'C' },
        ])
        expect(list.map((item) => item.id)).toEqual(['movie-1', 'tv-3'])
    })
})

describe('pickTrailer', () => {
    it('preferisce un trailer italiano a uno inglese', () => {
        const key = pickTrailer([
            { site: 'YouTube', type: 'Trailer', iso_639_1: 'en', key: 'EN' },
            { site: 'YouTube', type: 'Trailer', iso_639_1: 'it', key: 'IT' },
        ])
        expect(key).toBe('IT')
    })

    it('ignora i video che non sono su YouTube e gestisce l\'assenza di video', () => {
        expect(pickTrailer([{ site: 'Vimeo', type: 'Trailer', key: 'X' }])).toBeNull()
        expect(pickTrailer([])).toBeNull()
        expect(pickTrailer(undefined)).toBeNull()
    })
})

describe('helpers', () => {
    it('formatRuntime', () => {
        expect(formatRuntime(135)).toBe('2h 15min')
        expect(formatRuntime(120)).toBe('2h')
        expect(formatRuntime(45)).toBe('45min')
        expect(formatRuntime(0)).toBe('')
    })

    it('fakeProgress resta tra 15 e 84 ed è stabile', () => {
        for (const id of [1, 77, 550, 99999]) {
            const value = fakeProgress(id)
            expect(value).toBeGreaterThanOrEqual(15)
            expect(value).toBeLessThanOrEqual(84)
            expect(fakeProgress(id)).toBe(value)
        }
    })

    it('parseTitle accetta solo movie-ID e tv-ID', () => {
        expect(parseTitle('movie-12')).toEqual({ type: 'movie', tmdbId: '12' })
        expect(parseTitle('tv-3')).toEqual({ type: 'tv', tmdbId: '3' })
        expect(parseTitle('person-3')).toBeNull()
        expect(parseTitle('movie-abc')).toBeNull()
        expect(parseTitle(undefined)).toBeNull()
    })

    it('titleLocation e closeLocation aggiungono e tolgono la modale mantenendo il resto', () => {
        const route = { path: '/cerca', query: { q: 'matrix' } }
        const open = titleLocation(route, 'movie', 603, true)
        expect(open.query).toMatchObject({ q: 'matrix', titolo: 'movie-603', play: '1' })
        expect(closeLocation({ path: '/cerca', query: open.query })).toEqual({ path: '/cerca', query: { q: 'matrix' } })
    })
})

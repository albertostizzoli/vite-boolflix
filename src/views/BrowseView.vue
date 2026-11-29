<template>
    <div class="page">
        <h1 class="page-title">{{ type === 'movie' ? 'Film' : 'Serie TV' }}</h1>
        <div class="filters">
            <select class="form-select" v-model="genre" aria-label="Genere" v-if="!store.isKids">
                <option value="">Tutti i generi</option>
                <option v-for="g in genres" :key="g.id" :value="g.id">{{ g.name }}</option>
            </select>
            <select class="form-select" v-model="sort" aria-label="Ordina per">
                <option value="popularity.desc">Più popolari</option>
                <option value="vote_average.desc">Più votati</option>
                <option value="recent">Più recenti</option>
            </select>
        </div>
        <PagedGrid :endpoint="`discover/${type}`" :params="params" :type="type" />
    </div>
</template>

<script>
import { store } from '../data/store.js';
import { MOVIE_GENRES, TV_GENRES } from '../data/constants.js';
import { todayISO } from '../data/helpers.js';
import PagedGrid from '../components/main/PagedGrid.vue';

export default {
    name: 'BrowseView',
    components: {
        PagedGrid,
    },
    props: {
        // 'movie' | 'tv'
        type: {
            type: String,
            required: true,
        },
    },
    data() {
        return {
            store,
            genre: '',
            sort: 'popularity.desc',
        }
    },
    computed: {
        genres() {
            return this.type === 'movie' ? MOVIE_GENRES : TV_GENRES
        },
        params() {
            const isMovie = this.type === 'movie'
            const params = { sort_by: this.sort }
            if (this.genre) params.with_genres = this.genre
            if (this.sort === 'vote_average.desc') params['vote_count.gte'] = 300
            if (this.sort === 'recent') {
                params.sort_by = isMovie ? 'primary_release_date.desc' : 'first_air_date.desc'
                // niente titoli non ancora usciti
                params[isMovie ? 'primary_release_date.lte' : 'first_air_date.lte'] = todayISO()
                params['vote_count.gte'] = 10
            }
            return params
        },
    },
}
</script>

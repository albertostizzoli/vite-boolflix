<template>
    <div>
        <HeroCarousel v-if="heroItems.length" :items="heroItems" />
        <div class="rows" :class="{ 'with-hero': heroItems.length }">
            <RowSection v-if="store.activeProfile.recent.length" title="Continua a guardare"
                :items="store.activeProfile.recent" :showProgress="true" />
            <ApiRow v-for="row in rows" :key="row.title" :title="row.title" :endpoint="row.endpoint"
                :params="row.params" :type="row.type" />
        </div>
    </div>
</template>

<script>
import { store } from '../data/store.js';
import { fetchList, isCancel } from '../data/api.js';
import { HOME_GENRE_ROWS } from '../data/constants.js';
import HeroCarousel from '../components/main/HeroCarousel.vue';
import RowSection from '../components/main/RowSection.vue';
import ApiRow from '../components/main/ApiRow.vue';

export default {
    name: 'HomeView',
    components: {
        HeroCarousel,
        RowSection,
        ApiRow,
    },
    data() {
        return {
            store,
            heroItems: [],
            controller: null,
        }
    },
    computed: {
        rows() {
            if (store.isKids) {
                // per i bambini si usa "discover", che sa filtrare per genere già lato API
                return [
                    { title: 'Film popolari', endpoint: 'discover/movie', type: 'movie', params: { sort_by: 'popularity.desc' } },
                    { title: 'Serie TV popolari', endpoint: 'discover/tv', type: 'tv', params: { sort_by: 'popularity.desc' } },
                    { title: 'Film più votati', endpoint: 'discover/movie', type: 'movie', params: { sort_by: 'vote_average.desc', 'vote_count.gte': 500 } },
                    { title: 'Serie TV più votate', endpoint: 'discover/tv', type: 'tv', params: { sort_by: 'vote_average.desc', 'vote_count.gte': 300 } },
                ]
            }
            return [
                { title: 'Di tendenza', endpoint: 'trending/all/week', type: null },
                { title: 'Film popolari', endpoint: 'movie/popular', type: 'movie' },
                { title: 'Serie TV popolari', endpoint: 'tv/popular', type: 'tv' },
                { title: 'Serie TV più votate', endpoint: 'tv/top_rated', type: 'tv' },
                ...HOME_GENRE_ROWS.map((genre) => ({
                    title: genre.title,
                    endpoint: 'discover/movie',
                    type: 'movie',
                    params: { with_genres: genre.id, sort_by: 'popularity.desc' },
                })),
            ]
        },
    },
    created() {
        this.loadHero()
    },
    beforeUnmount() {
        this.controller?.abort()
    },
    methods: {
        loadHero() {
            this.controller = new AbortController()
            const kids = store.isKids
            fetchList(kids ? 'discover/movie' : 'trending/all/week', {
                params: kids ? { sort_by: 'popularity.desc' } : {},
                signal: this.controller.signal,
                type: kids ? 'movie' : null,
            })
                .then(({ items }) => {
                    // i 5 titoli del momento che hanno immagine di sfondo e trama (se non bastano, anche senza trama)
                    const withBackdrop = items.filter((item) => item.backdrop)
                    const complete = withBackdrop.filter((item) => item.plot)
                    this.heroItems = (complete.length >= 3 ? complete : withBackdrop).slice(0, 5)
                })
                .catch((err) => {
                    // il banner è un extra: se non carica, la home funziona lo stesso
                    if (!isCancel(err)) console.error(err)
                })
        },
    },
}
</script>

<style lang="scss" scoped>
.rows {
    padding-top: 1rem;

    // le prime righe salgono leggermente sopra il banner, come su Netflix
    &.with-hero {
        position: relative;
        margin-top: -60px;
        padding-top: 0;
    }
}
</style>

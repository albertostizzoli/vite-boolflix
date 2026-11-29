<template>
    <div class="page">
        <h1 class="page-title">Sfoglia per lingua</h1>
        <div class="filters">
            <select class="form-select" v-model="language" aria-label="Lingua originale">
                <option v-for="l in languages" :key="l.code" :value="l.code">{{ l.name }}</option>
            </select>
            <select class="form-select" v-model="type" aria-label="Tipo">
                <option value="movie">Film</option>
                <option value="tv">Serie TV</option>
            </select>
        </div>
        <PagedGrid :endpoint="`discover/${type}`" :params="params" :type="type"
            emptyText="Nessun titolo trovato per questa lingua." />
    </div>
</template>

<script>
import { LANGUAGES } from '../data/constants.js';
import PagedGrid from '../components/main/PagedGrid.vue';

export default {
    name: 'LanguageView',
    components: {
        PagedGrid,
    },
    data() {
        return {
            languages: LANGUAGES,
            language: 'it',
            type: 'movie',
        }
    },
    computed: {
        params() {
            return { with_original_language: this.language, sort_by: 'popularity.desc' }
        },
    },
}
</script>

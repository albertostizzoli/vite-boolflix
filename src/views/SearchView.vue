<template>
    <div class="page">
        <h1 class="page-title" v-if="q">Risultati per “{{ q }}”</h1>
        <p class="state-message" v-else>Scrivi qualcosa nella barra di ricerca per trovare film e serie TV.</p>
        <template v-if="q">
            <div class="filters">
                <select class="form-select" v-model="kind" aria-label="Tipo">
                    <option value="multi">Film e serie TV</option>
                    <option value="movie">Solo film</option>
                    <option value="tv">Solo serie TV</option>
                </select>
                <select class="form-select" v-model="sort" aria-label="Ordina per">
                    <option value="default">Più rilevanti</option>
                    <option value="votes">Voto più alto</option>
                    <option value="title">Titolo (A-Z)</option>
                </select>
            </div>
            <PagedGrid :endpoint="`search/${kind}`" :params="{ query: q }" :type="kind === 'multi' ? null : kind"
                :sortBy="sort" :emptyText="`Nessun risultato per “${q}”.`" />
        </template>
    </div>
</template>

<script>
import PagedGrid from '../components/main/PagedGrid.vue';

export default {
    name: 'SearchView',
    components: {
        PagedGrid,
    },
    data() {
        return {
            kind: 'multi',
            sort: 'default',
        }
    },
    computed: {
        q() {
            return (this.$route.query.q || '').trim()
        },
    },
}
</script>

<template>
    <div class="page">
        <h1 class="page-title">Nuovi e popolari</h1>
        <ApiRow v-for="row in rows" :key="row.title" :title="row.title" :endpoint="row.endpoint" :type="row.type" />
    </div>
</template>

<script>
import ApiRow from '../components/main/ApiRow.vue';

export default {
    name: 'NewView',
    components: {
        ApiRow,
    },
    data() {
        return {
            rows: [
                { title: 'Al cinema ora', endpoint: 'movie/now_playing', type: 'movie' },
                { title: 'In arrivo', endpoint: 'movie/upcoming', type: 'movie' },
                { title: 'Di tendenza oggi', endpoint: 'trending/all/day', type: null },
                { title: 'In onda questa settimana', endpoint: 'tv/on_the_air', type: 'tv' },
                { title: 'Oggi in TV', endpoint: 'tv/airing_today', type: 'tv' },
            ],
        }
    },
}
</script>

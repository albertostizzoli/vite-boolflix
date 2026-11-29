<template>
    <div class="page">
        <h1 class="page-title">La mia lista</h1>
        <p class="state-message" v-if="!items.length">
            Non hai ancora aggiunto nulla. Usa il pulsante <i class="fa-solid fa-plus"></i> su una locandina per
            salvare un titolo qui.
        </p>
        <div class="poster-grid" v-else>
            <CardComponent v-for="item in items" :key="item.id" :item="item" />
        </div>
    </div>
</template>

<script>
import { store } from '../data/store.js';
import CardComponent from '../components/main/CardComponent.vue';

export default {
    name: 'MyListView',
    components: {
        CardComponent,
    },
    computed: {
        items() {
            return store.activeProfile.myList
        },
    },
}
</script>

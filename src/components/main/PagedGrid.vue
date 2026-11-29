<template>
    <div>
        <div class="poster-grid">
            <CardComponent v-for="item in sortedItems" :key="item.id" :item="item" />
            <template v-if="loading">
                <div class="skeleton" v-for="n in 12" :key="'s' + n"></div>
            </template>
        </div>
        <p class="state-message" v-if="error">
            {{ error }}
            <button class="btn btn-sm btn-outline-secondary ms-2" @click="loadMore">Riprova</button>
        </p>
        <p class="state-message" v-else-if="!loading && !items.length">{{ emptyText }}</p>
        <!-- quando entra nello schermo si carica la pagina successiva (scroll infinito) -->
        <div ref="sentinel" class="sentinel"></div>
    </div>
</template>

<script>
import axios from 'axios';
import { fetchList, errorMessage } from '../../data/api.js';
import CardComponent from './CardComponent.vue';

export default {
    name: 'PagedGrid',
    components: {
        CardComponent,
    },
    props: {
        endpoint: {
            type: String,
            required: true,
        },
        params: {
            type: Object,
            default: () => ({}),
        },
        // 'movie' | 'tv' | null (ricerca mista)
        type: {
            type: String,
            default: null,
        },
        // ordinamento locale dei titoli già caricati: 'default' | 'votes' | 'title'
        sortBy: {
            type: String,
            default: 'default',
        },
        emptyText: {
            type: String,
            default: 'Nessun risultato.',
        },
    },
    data() {
        return {
            items: [],
            page: 0,
            totalPages: 1,
            loading: false,
            error: '',
            // serve a ignorare le risposte arrivate in ritardo dopo un cambio di filtri
            requestId: 0,
            controller: null,
            observer: null,
        }
    },
    computed: {
        sortedItems() {
            if (this.sortBy === 'votes') return [...this.items].sort((a, b) => b.rating - a.rating)
            if (this.sortBy === 'title') return [...this.items].sort((a, b) => a.title.localeCompare(b.title, 'it'))
            return this.items
        },
    },
    watch: {
        endpoint() {
            this.reset()
        },
        params: {
            deep: true,
            handler() {
                this.reset()
            },
        },
    },
    mounted() {
        this.observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) this.loadMore()
        }, { rootMargin: '400px' })
        this.observer.observe(this.$refs.sentinel)
        this.reset()
    },
    beforeUnmount() {
        this.observer?.disconnect()
        this.controller?.abort()
    },
    methods: {
        reset() {
            this.requestId++
            this.controller?.abort()
            this.items = []
            this.page = 0
            this.totalPages = 1
            this.loading = false
            this.error = ''
            this.loadMore()
        },
        loadMore() {
            if (this.loading || this.page >= this.totalPages) return
            const id = this.requestId
            this.controller = new AbortController()
            this.loading = true
            this.error = ''
            fetchList(this.endpoint, {
                params: this.params,
                type: this.type,
                page: this.page + 1,
                signal: this.controller.signal,
            })
                .then(({ items, page, totalPages }) => {
                    if (id !== this.requestId) return
                    const seen = new Set(this.items.map((item) => item.id))
                    this.items.push(...items.filter((item) => !seen.has(item.id)))
                    this.page = page
                    this.totalPages = totalPages
                    this.loading = false
                    this.$nextTick(this.checkSentinel)
                })
                .catch((err) => {
                    if (id !== this.requestId || axios.isCancel(err)) return
                    this.error = errorMessage(err)
                    this.loading = false
                })
        },
        // L'observer scatta solo quando il sentinel *entra* nello schermo: se dopo un caricamento
        // è ancora visibile (pagina corta o filtro per bambini), bisogna caricare di nuovo a mano.
        checkSentinel() {
            const sentinel = this.$refs.sentinel
            if (!sentinel || this.error) return
            if (sentinel.getBoundingClientRect().top < window.innerHeight + 400) this.loadMore()
        },
    },
}
</script>

<style lang="scss" scoped>
.sentinel {
    height: 1px;
}
</style>

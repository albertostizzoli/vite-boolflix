<template>
    <div ref="root">
        <RowSection :title="title" :items="items" :loading="loading" :error="error" @retry="load" />
    </div>
</template>

<script>
import axios from 'axios';
import { fetchList, errorMessage } from '../../data/api.js';
import RowSection from './RowSection.vue';

// Una riga che si carica da sola dall'API, ma solo quando sta per diventare visibile
export default {
    name: 'ApiRow',
    components: {
        RowSection,
    },
    props: {
        title: {
            type: String,
            required: true,
        },
        endpoint: {
            type: String,
            required: true,
        },
        params: {
            type: Object,
            default: () => ({}),
        },
        // 'movie' | 'tv' | null (liste miste come le tendenze)
        type: {
            type: String,
            default: null,
        },
    },
    data() {
        return {
            items: [],
            loading: true,
            error: '',
            started: false,
            controller: null,
            observer: null,
        }
    },
    mounted() {
        this.observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                this.observer.disconnect()
                this.load()
            }
        }, { rootMargin: '300px' })
        this.observer.observe(this.$refs.root)
    },
    beforeUnmount() {
        this.observer?.disconnect()
        this.controller?.abort()
    },
    methods: {
        load() {
            this.controller?.abort()
            this.controller = new AbortController()
            this.loading = true
            this.error = ''
            fetchList(this.endpoint, { params: this.params, type: this.type, signal: this.controller.signal })
                .then(({ items }) => {
                    this.items = items
                    this.loading = false
                })
                .catch((err) => {
                    if (axios.isCancel(err)) return
                    this.error = errorMessage(err)
                    this.loading = false
                })
        },
    },
}
</script>

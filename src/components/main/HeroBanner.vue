<template>
    <section class="hero" :style="{ backgroundImage: `url(${store.backdropUrl + item.backdrop})` }">
        <iframe v-if="showVideo" class="trailer" :src="embedUrl" title="Trailer" allow="autoplay; encrypted-media"
            tabindex="-1" aria-hidden="true"></iframe>
        <div class="hero-content">
            <h1 class="fw-bold">{{ item.title }}</h1>
            <p class="plot">{{ plot }}</p>
            <div>
                <button class="btn btn-light fw-bold me-2" @click="open(true)">
                    <i class="fa-solid fa-play me-2"></i>Riproduci
                </button>
                <button class="btn btn-secondary fw-bold" @click="open(false)">
                    <i class="fa-solid fa-circle-info me-2"></i>Altre info
                </button>
            </div>
        </div>
    </section>
</template>

<script>
import { store } from '../../data/store.js';
import { fetchDetails, isCancel } from '../../data/api.js';
import { pickTrailer, titleLocation } from '../../data/helpers.js';

export default {
    name: 'HeroBanner',
    props: {
        item: {
            type: Object,
            required: true,
        },
    },
    data() {
        return {
            store,
            trailerKey: null,
            fallbackPlot: '',
            showVideo: false,
            controller: null,
            timer: null,
        }
    },
    computed: {
        plot() {
            return this.item.plot || this.fallbackPlot
        },
        embedUrl() {
            const key = this.trailerKey
            return `https://www.youtube.com/embed/${key}?autoplay=1&mute=1&controls=0&loop=1&playlist=${key}&modestbranding=1&rel=0&playsinline=1`
        },
    },
    watch: {
        item: {
            immediate: true,
            handler() {
                this.loadTrailer()
            },
        },
    },
    beforeUnmount() {
        this.controller?.abort()
        clearTimeout(this.timer)
    },
    methods: {
        loadTrailer() {
            this.controller?.abort()
            clearTimeout(this.timer)
            this.showVideo = false
            this.trailerKey = null
            this.controller = new AbortController()
            fetchDetails(this.item.type, this.item.tmdbId, { append: 'videos', signal: this.controller.signal })
                .then((data) => {
                    this.fallbackPlot = data.overview || ''
                    this.trailerKey = pickTrailer(data.videos?.results)
                    // chi preferisce meno movimento vede solo l'immagine
                    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    if (this.trailerKey && !reduceMotion) {
                        // un attimo di immagine fissa prima che parta il video
                        this.timer = setTimeout(() => (this.showVideo = true), 1500)
                    }
                })
                .catch((err) => {
                    if (!isCancel(err)) console.error(err)
                })
        },
        open(play) {
            this.$router.push(titleLocation(this.$route, this.item.type, this.item.tmdbId, play))
        },
    },
}
</script>

<style lang="scss" scoped>
.hero {
    --hero-h: max(70vh, 400px);
    position: relative;
    height: var(--hero-h);
    overflow: hidden;
    color: #fff;
    background-size: cover;
    background-position: center top;
    display: flex;
    align-items: center;

    // sfumature per fondere il banner con lo sfondo e leggere meglio il testo
    &::after {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        background:
            linear-gradient(to bottom, transparent 55%, var(--bg)),
            linear-gradient(to right, rgba(0, 0, 0, 0.8), transparent 60%);
    }
}

// il video copre sempre tutto il banner mantenendo il 16:9
.trailer {
    position: absolute;
    top: 50%;
    left: 50%;
    width: max(100%, calc(var(--hero-h) * 16 / 9));
    aspect-ratio: 16 / 9;
    transform: translate(-50%, -50%);
    border: 0;
    pointer-events: none;
}

.hero-content {
    position: relative;
    z-index: 1;
    max-width: 550px;
    padding: 0 2rem;
}

h1 {
    font-size: clamp(1.8rem, 5vw, 3rem);
    text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.7);
}

.plot {
    display: -webkit-box;
    -webkit-line-clamp: 4;
    line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-shadow: 1px 1px 4px rgba(0, 0, 0, 0.7);
}
</style>

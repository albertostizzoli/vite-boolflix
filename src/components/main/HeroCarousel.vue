<template>
    <section class="hero" role="region" aria-roledescription="carousel" aria-label="Titoli in evidenza"
        @mouseenter="pause" @mouseleave="start" @focusin="pause" @focusout="start">
        <div class="slide" v-for="(item, i) in items" :key="item.id" :class="{ active: i === current }"
            :aria-hidden="i !== current" :style="{ backgroundImage: `url(${store.backdropUrl + item.backdrop})` }">
            <div class="hero-content">
                <h1 class="fw-bold">{{ item.title }}</h1>
                <p class="plot" v-if="item.plot">{{ item.plot }}</p>
                <div>
                    <button class="btn btn-light fw-bold me-2" @click="open(item, true)">
                        <i class="fa-solid fa-play me-2"></i>Riproduci
                    </button>
                    <button class="btn btn-secondary fw-bold" @click="open(item, false)">
                        <i class="fa-solid fa-circle-info me-2"></i>Altre info
                    </button>
                </div>
            </div>
        </div>

        <template v-if="items.length > 1">
            <button class="arrow arrow-left" @click="go(current - 1)" aria-label="Titolo precedente">
                <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button class="arrow arrow-right" @click="go(current + 1)" aria-label="Titolo successivo">
                <i class="fa-solid fa-chevron-right"></i>
            </button>
            <div class="dots">
                <button v-for="(item, i) in items" :key="item.id" class="dot" :class="{ active: i === current }"
                    @click="go(i)" :aria-label="`Vai a ${item.title}`" :aria-current="i === current"></button>
            </div>
        </template>
    </section>
</template>

<script>
import { store } from '../../data/store.js';
import { titleLocation } from '../../data/helpers.js';

const INTERVAL = 8000

export default {
    name: 'HeroCarousel',
    props: {
        items: {
            type: Array,
            required: true,
        },
    },
    data() {
        return {
            store,
            current: 0,
            timer: null,
        }
    },
    computed: {
        // chi preferisce meno movimento sceglie a mano: niente cambio automatico
        reduceMotion() {
            return window.matchMedia('(prefers-reduced-motion: reduce)').matches
        },
    },
    watch: {
        // se la lista cambia e l'indice non esiste più si riparte dal primo
        items() {
            this.current = 0
            this.start()
        },
    },
    mounted() {
        this.start()
    },
    beforeUnmount() {
        this.pause()
    },
    methods: {
        start() {
            this.pause()
            if (this.reduceMotion || this.items.length < 2) return
            this.timer = setInterval(() => this.go(this.current + 1, false), INTERVAL)
        },
        pause() {
            clearInterval(this.timer)
            this.timer = null
        },
        go(index, restart = true) {
            const total = this.items.length
            this.current = (index + total) % total
            // dopo un cambio manuale il conto alla rovescia riparte da zero
            if (restart && this.timer) this.start()
        },
        open(item, play) {
            this.$router.push(titleLocation(this.$route, item.type, item.tmdbId, play))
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

    &:hover .arrow,
    .arrow:focus-visible {
        opacity: 1;
    }
}

.slide {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    background-size: cover;
    background-position: center top;
    // le slide non attive restano invisibili e fuori dalla navigazione da tastiera
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.8s, visibility 0s 0.8s;

    &.active {
        opacity: 1;
        visibility: visible;
        transition: opacity 0.8s;
    }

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

.hero-content {
    position: relative;
    z-index: 1;
    max-width: 550px;
    padding: 0 2rem 0 2rem;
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

.arrow {
    position: absolute;
    top: 50%;
    z-index: 3;
    width: 44px;
    height: 44px;
    transform: translateY(-50%);
    border: 0;
    border-radius: 50%;
    color: #fff;
    background: rgba(0, 0, 0, 0.5);
    opacity: 0;
    transition: opacity 0.2s;

    &-left {
        left: 12px;
    }

    &-right {
        right: 12px;
    }
}

// sui dispositivi touch le frecce restano visibili
@media (hover: none) {
    .arrow {
        opacity: 1;
    }
}

.dots {
    position: absolute;
    right: 24px;
    bottom: 90px;
    z-index: 3;
    display: flex;
    gap: 8px;
}

.dot {
    width: 28px;
    height: 4px;
    padding: 0;
    border: 0;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.4);

    &.active {
        background: #fff;
    }
}
</style>

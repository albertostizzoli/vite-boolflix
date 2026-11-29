<template>
    <Teleport to="body">
        <div class="overlay" @click.self="$emit('close')">
            <div class="modal-box" role="dialog" aria-modal="true" :aria-label="item ? item.title : 'Dettaglio'"
                ref="box">
                <button class="close-btn" ref="closeBtn" @click="$emit('close')" aria-label="Chiudi">
                    <i class="fa-solid fa-xmark"></i>
                </button>

                <p class="state-message p-4" v-if="error">
                    {{ error }}
                    <button class="btn btn-sm btn-outline-light ms-2" @click="load">Riprova</button>
                </p>

                <div v-else-if="loading" class="p-4">
                    <div class="skeleton wide"></div>
                    <div class="skeleton line mt-3"></div>
                    <div class="skeleton line mt-2"></div>
                </div>

                <template v-else-if="item">
                    <div class="media">
                        <iframe v-if="playing && trailerKey" :src="embedUrl" title="Trailer" allowfullscreen
                            allow="autoplay; encrypted-media; fullscreen"></iframe>
                        <template v-else>
                            <img v-if="item.backdrop" :src="store.backdropUrl + item.backdrop" :alt="item.title">
                            <div class="media-shade"></div>
                            <div class="media-actions">
                                <h2 class="fw-bold">{{ item.title }}</h2>
                                <button class="btn btn-light fw-bold me-2" v-if="trailerKey" @click="playing = true">
                                    <i class="fa-solid fa-play me-2"></i>Trailer
                                </button>
                                <button class="btn btn-outline-light fw-bold" @click="toggleMyList(item)">
                                    <i :class="inList ? 'fa-solid fa-check me-2' : 'fa-solid fa-plus me-2'"></i>
                                    {{ inList ? 'Nella mia lista' : 'La mia lista' }}
                                </button>
                            </div>
                        </template>
                    </div>

                    <div class="body p-4">
                        <div class="meta d-flex flex-wrap align-items-center gap-3 mb-3">
                            <StarRating :votes="item.votes" />
                            <span v-if="item.year">{{ item.year }}</span>
                            <span v-if="duration">{{ duration }}</span>
                            <span class="text-uppercase" v-if="languageName">{{ languageName }}</span>
                        </div>

                        <p v-if="item.originalTitle && item.originalTitle !== item.title" class="muted">
                            Titolo originale: {{ item.originalTitle }}
                        </p>
                        <p>{{ item.plot || 'Trama non disponibile.' }}</p>

                        <div class="chips mb-3" v-if="genres.length">
                            <span class="chip" v-for="genre in genres" :key="genre">{{ genre }}</span>
                        </div>
                        <p class="muted" v-if="directors.length">
                            <strong>{{ item.type === 'movie' ? 'Regia' : 'Ideata da' }}:</strong> {{ directors.join(', ') }}
                        </p>
                        <p class="muted" v-if="cast.length"><strong>Cast:</strong> {{ cast.join(', ') }}</p>
                    </div>

                    <RowSection v-if="similar.length" title="Titoli simili" :items="similar" />
                </template>
            </div>
        </div>
    </Teleport>
</template>

<script>
import { store, isInMyList, toggleMyList, addRecent } from '../../data/store.js';
import { fetchDetails, errorMessage, isCancel } from '../../data/api.js';
import { normalize, normalizeList } from '../../data/normalize.js';
import { formatRuntime, pickTrailer } from '../../data/helpers.js';
import { LANGUAGES } from '../../data/constants.js';
import StarRating from './StarRating.vue';
import RowSection from './RowSection.vue';

export default {
    name: 'DetailModal',
    components: {
        StarRating,
        RowSection,
    },
    props: {
        type: {
            type: String,
            required: true,
        },
        tmdbId: {
            type: String,
            required: true,
        },
        // aperta con "Riproduci": parte subito il trailer
        autoplay: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['close'],
    data() {
        return {
            store,
            item: null,
            details: null,
            trailerKey: null,
            similar: [],
            loading: true,
            error: '',
            playing: false,
            controller: null,
        }
    },
    computed: {
        inList() {
            return !!this.item && isInMyList(this.item)
        },
        embedUrl() {
            return `https://www.youtube.com/embed/${this.trailerKey}?autoplay=1&rel=0`
        },
        duration() {
            const d = this.details
            if (!d) return ''
            if (this.type === 'movie') return formatRuntime(d.runtime)
            const seasons = d.number_of_seasons
            return seasons ? `${seasons} ${seasons === 1 ? 'stagione' : 'stagioni'}` : ''
        },
        languageName() {
            const code = this.item?.language
            return LANGUAGES.find((language) => language.code === code)?.name || code
        },
        genres() {
            return (this.details?.genres || []).map((genre) => genre.name)
        },
        cast() {
            return (this.details?.credits?.cast || []).slice(0, 8).map((person) => person.name)
        },
        directors() {
            const d = this.details
            if (!d) return []
            if (this.type === 'tv') return (d.created_by || []).map((person) => person.name)
            return (d.credits?.crew || []).filter((person) => person.job === 'Director').map((person) => person.name)
        },
    },
    watch: {
        // cliccando un titolo simile cambiano le props ma la modale resta aperta
        tmdbId() {
            this.load()
        },
        type() {
            this.load()
        },
    },
    created() {
        this.load()
    },
    mounted() {
        document.addEventListener('keydown', this.onKeydown)
        document.documentElement.style.overflow = 'hidden'
        document.body.style.overflow = 'hidden'
        this.$refs.closeBtn?.focus()
    },
    beforeUnmount() {
        document.removeEventListener('keydown', this.onKeydown)
        document.documentElement.style.overflow = ''
        document.body.style.overflow = ''
        this.controller?.abort()
    },
    methods: {
        toggleMyList,
        onKeydown(event) {
            if (event.key === 'Escape') this.$emit('close')
        },
        load() {
            this.controller?.abort()
            this.controller = new AbortController()
            this.loading = true
            this.error = ''
            this.playing = false
            fetchDetails(this.type, this.tmdbId, { signal: this.controller.signal })
                .then((data) => {
                    this.details = data
                    this.item = normalize(data, this.type)
                    this.trailerKey = pickTrailer(data.videos?.results)
                    this.similar = normalizeList(data.similar?.results, this.type)
                    this.playing = this.autoplay && !!this.trailerKey
                    this.loading = false
                    addRecent(this.item)
                    this.$refs.box?.scrollTo({ top: 0 })
                })
                .catch((err) => {
                    if (isCancel(err)) return
                    this.error = errorMessage(err)
                    this.loading = false
                })
        },
    },
}
</script>

<style lang="scss" scoped>
.overlay {
    position: fixed;
    inset: 0;
    z-index: 1050;
    background: rgba(0, 0, 0, 0.75);
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 2rem 1rem;
}

.modal-box {
    position: relative;
    width: 100%;
    max-width: 850px;
    max-height: calc(100vh - 4rem);
    overflow-y: auto;
    // lo scroll in fondo alla modale non "passa" alla pagina sotto
    overscroll-behavior: contain;
    border-radius: 8px;
    background: var(--surface);
    color: var(--fg);
}

.close-btn {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 5;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 0;
    background: rgba(0, 0, 0, 0.7);
    color: #fff;
}

.media {
    position: relative;
    aspect-ratio: 16 / 9;
    background: #000;
    color: #fff;

    img,
    iframe {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border: 0;
    }
}

.media-shade {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, var(--surface), transparent 60%);
}

.media-actions {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 16px;

    h2 {
        text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.8);
    }
}

.muted {
    color: var(--muted);
}

.chip {
    display: inline-block;
    margin: 0 6px 6px 0;
    padding: 2px 10px;
    border: 1px solid var(--border);
    border-radius: 20px;
    font-size: 0.85rem;
}

.skeleton.wide {
    aspect-ratio: 16 / 9;
}

.skeleton.line {
    aspect-ratio: auto;
    height: 18px;
}

@media (max-width: 576px) {
    .overlay {
        padding: 0;
    }

    .modal-box {
        max-height: 100vh;
        border-radius: 0;
    }
}
</style>

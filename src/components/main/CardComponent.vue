<template>
    <div class="card-poster" role="button" tabindex="0" :aria-label="item.title" @click="open"
        @keydown.enter.prevent="open">
        <img :src="store.imageUrl + item.image" :alt="item.title" loading="lazy" v-if="item.image">
        <template v-else>
            <img src="/img/logo.jpeg" alt="" loading="lazy">
            <div class="fallback-title">{{ item.title }}</div>
        </template>

        <button class="list-btn" type="button" @click.stop="toggleMyList(item)" @keydown.enter.stop
            :title="inList ? 'Rimuovi dalla mia lista' : 'Aggiungi alla mia lista'" :aria-pressed="inList">
            <i :class="inList ? 'fa-solid fa-check' : 'fa-solid fa-plus'"></i>
        </button>

        <div class="card-info p-2">
            <h5 class="mb-1">{{ item.title }}</h5>
            <h6 class="original" v-if="item.originalTitle && item.title !== item.originalTitle">
                {{ item.originalTitle }}
            </h6>
            <StarRating class="stars d-block my-1" :votes="item.votes" />
            <p class="plot mb-0">{{ item.plot || 'Trama non disponibile.' }}</p>
        </div>

        <div class="progress-bar-fake" v-if="showProgress">
            <span :style="{ width: progress + '%' }"></span>
        </div>
    </div>
</template>

<script>
import { store, isInMyList, toggleMyList } from '../../data/store.js';
import { fakeProgress, titleLocation } from '../../data/helpers.js';
import StarRating from './StarRating.vue';

export default {
    name: 'CardComponent',
    components: {
        StarRating,
    },
    props: {
        item: {
            type: Object,
            required: true,
        },
        showProgress: {
            type: Boolean,
            default: false,
        },
    },
    data() {
        return {
            store,
        }
    },
    computed: {
        inList() {
            return isInMyList(this.item)
        },
        progress() {
            return fakeProgress(this.item.tmdbId)
        },
    },
    methods: {
        toggleMyList,
        open() {
            this.$router.push(titleLocation(this.$route, this.item.type, this.item.tmdbId))
        },
    },
}
</script>

<style lang="scss" scoped>
.card-poster {
    position: relative;
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 4px;
    overflow: hidden;
    cursor: pointer;
    background: var(--surface);
    transition: transform 0.3s, box-shadow 0.3s;

    &:hover,
    &:focus-visible {
        transform: scale(1.2);
        z-index: 10;
        box-shadow: 0 0 20px rgba(0, 0, 0, 0.8);
    }

    &:hover .card-info,
    &:focus-visible .card-info,
    &:hover .list-btn,
    &:focus-visible .list-btn,
    .list-btn:focus-visible {
        opacity: 1;
    }
}

.card-poster>img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.fallback-title {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: flex-end;
    padding: 8px;
    font-weight: 700;
    color: #fff;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent 60%);
}

.card-info {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity 0.3s;
    color: #fff;
    font-size: 0.75rem;
    overflow: hidden;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.95) 40%, rgba(0, 0, 0, 0.6));
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    --star: #fff;
}

.original {
    color: #c4c4c4;
    font-size: 0.75rem;
}

.list-btn {
    position: absolute;
    top: 6px;
    right: 6px;
    z-index: 2;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid #fff;
    background: rgba(0, 0, 0, 0.7);
    color: #fff;
    font-size: 0.7rem;
    opacity: 0;
    transition: opacity 0.3s;
}

// sui dispositivi touch non esiste l'hover: il pulsante resta sempre visibile
@media (hover: none) {
    .list-btn {
        opacity: 1;
    }
}

.stars {
    font-size: 0.7rem;
}

.plot {
    display: -webkit-box;
    -webkit-line-clamp: 5;
    line-clamp: 5;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.progress-bar-fake {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 4px;
    background: rgba(255, 255, 255, 0.3);
    z-index: 3;

    span {
        display: block;
        height: 100%;
        background: #e50914;
    }
}
</style>

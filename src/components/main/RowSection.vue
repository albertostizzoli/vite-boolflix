<template>
    <section class="row-section px-4" v-if="loading || error || items.length">
        <h2 class="fs-4">{{ title }}</h2>
        <p class="state-message" v-if="error">
            {{ error }}
            <button class="btn btn-sm btn-outline-secondary ms-2" @click="$emit('retry')">Riprova</button>
        </p>
        <div class="position-relative" v-else>
            <button class="arrow arrow-left" @click="scroll(-1)" aria-label="Indietro">
                <i class="fa-solid fa-chevron-left"></i>
            </button>
            <div class="scroller" ref="scroller">
                <template v-if="loading && !items.length">
                    <div class="slot" v-for="n in 8" :key="n"><div class="skeleton"></div></div>
                </template>
                <div class="slot" v-for="item in items" :key="item.id">
                    <CardComponent :item="item" :showProgress="showProgress" />
                </div>
            </div>
            <button class="arrow arrow-right" @click="scroll(1)" aria-label="Avanti">
                <i class="fa-solid fa-chevron-right"></i>
            </button>
        </div>
    </section>
</template>

<script>
import CardComponent from './CardComponent.vue';
export default {
    name: 'RowSection',
    components: {
        CardComponent,
    },
    props: {
        title: {
            type: String,
            required: true,
        },
        items: {
            type: Array,
            default: () => [],
        },
        loading: {
            type: Boolean,
            default: false,
        },
        error: {
            type: String,
            default: '',
        },
        showProgress: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['retry'],
    methods: {
        scroll(direction) {
            const el = this.$refs.scroller
            el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
        },
    },
}
</script>

<style lang="scss" scoped>
.row-section {
    margin-bottom: 1rem;
}

.scroller {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    // spazio attorno alle card per non tagliarle quando si ingrandiscono all'hover
    padding: 30px 24px;
    margin: -30px -24px;
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }
}

.slot {
    flex: 0 0 180px;
}

.arrow {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 44px;
    z-index: 15;
    border: 0;
    color: #fff;
    font-size: 1.5rem;
    background: rgba(0, 0, 0, 0.5);
    opacity: 0;
    transition: opacity 0.2s;

    &-left {
        left: -24px;
    }

    &-right {
        right: -24px;
    }
}

.position-relative:hover .arrow,
.arrow:focus-visible {
    opacity: 1;
}

@media (hover: none) {
    .arrow {
        display: none;
    }
}
</style>

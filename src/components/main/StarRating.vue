<template>
    <span class="stars" :aria-label="`Voto ${votes} su 5`">
        <i v-for="n in 5" :key="n" :class="starClass(n)"></i>
    </span>
</template>

<script>
export default {
    name: 'StarRating',
    props: {
        // da 0 a 5, con step di 0.5
        votes: {
            type: Number,
            required: true,
        },
    },
    methods: {
        starClass(n) {
            if (this.votes >= n) return 'fa-solid fa-star'
            if (this.votes >= n - 0.5) return 'fa-solid fa-star-half-stroke'
            return 'fa-regular fa-star'
        },
    },
}
</script>

<style lang="scss" scoped>
i {
    color: var(--star);
}
</style>

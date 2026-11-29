<template>
    <div class="login">
        <main class="container">
            <h1 class="text-light text-center">
                Chi sta guardando Boolflix?
            </h1>
            <section class="d-flex flex-wrap justify-content-center">
                <button class="profile" v-for="profile in store.listProfiles" :key="profile.id"
                    @click="selectProfile(profile.id)">
                    <div class="profile-image">
                        <img class="w-100" :src="profile.profilePic" :alt="profile.descriptionPic">
                    </div>
                    <div class="my-text-color mt-2">
                        {{ profile.name }}
                        <small v-if="!profile.adult && profile.name !== 'Bambini'" class="d-block">Bambini</small>
                    </div>
                </button>
                <button class="profile" @click="showPopup = true">
                    <div class="profile-image">
                        <i class="fa-solid fa-circle-plus my-text-color"></i>
                    </div>
                    <div class="my-text-color mt-2">Aggiungi un profilo</div>
                </button>
            </section>

            <div class="background" v-show="showPopup" @click.self="showPopup = false">
                <form class="my-popup" @submit.prevent="add">
                    <label for="name-profile" class="form-label text-light">Nome profilo</label>
                    <input type="text" class="form-control" id="name-profile" v-model="name" ref="nameInput">
                    <div class="form-check mt-2 text-light">
                        <input class="form-check-input" type="checkbox" id="kids-profile" v-model="kids">
                        <label class="form-check-label" for="kids-profile">Profilo per bambini</label>
                    </div>
                    <button type="submit" class="btn btn-primary mt-3">Aggiungi</button>
                    <button type="button" class="btn btn-danger mt-3 ms-3" @click="showPopup = false">Indietro</button>
                </form>
            </div>
        </main>
    </div>
</template>

<script>
import { store, selectProfile, addProfile } from '../data/store.js'
export default {
    name: 'LoginSection',
    data() {
        return {
            store,
            showPopup: false,
            name: '',
            kids: false,
        }
    },
    watch: {
        showPopup(open) {
            if (open) this.$nextTick(() => this.$refs.nameInput?.focus())
        },
    },
    methods: {
        selectProfile,
        add() {
            addProfile(this.name, !this.kids)
            this.showPopup = false
            this.name = ''
            this.kids = false
        },
    },
}
</script>

<style lang="scss" scoped>
// la schermata di login resta sempre scura, qualunque sia il tema scelto
.login {
    min-height: 100vh;
    background-color: #141414;
    color: #fff;
}

h1 {
    padding-top: clamp(60px, 15vh, 200px);
    padding-bottom: 2rem;
    font-size: clamp(2rem, 6vw, 4rem);
}

.profile {
    width: 180px;
    margin: 1rem;
    padding: 0;
    background: none;
    border: 0;
    cursor: pointer;
    transition: transform 0.2s;

    &:hover,
    &:focus-visible {
        transform: scale(1.1);
    }
}

.profile-image {
    width: 150px;
    height: 150px;
    margin: 0 auto;
}

img {
    border-radius: 10px;
}

i {
    font-size: 150px;
}

.my-text-color {
    color: lightgray;
}

.my-popup {
    position: absolute;
    width: min(300px, 90vw);
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

.background {
    background-color: rgba(0, 0, 0, 0.6);
    position: fixed;
    inset: 0;
}
</style>

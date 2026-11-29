<template>
    <div class="topbar">
        <router-link to="/" class="logo-link" aria-label="Home">
            <img class="logo" src="/img/netflix-logo.png" alt="Boolflix">
        </router-link>

        <button class="menu-toggle" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen" aria-label="Menu">
            <i class="fa-solid fa-bars"></i>
        </button>

        <nav class="main-nav" :class="{ open: menuOpen }" @click="menuOpen = false">
            <router-link v-for="link in links" :key="link.to" :to="link.to" class="nav-link-item">
                {{ link.label }}
            </router-link>
        </nav>

        <div class="tools">
            <input class="form-control search" type="search" placeholder="Cerca film e serie TV"
                aria-label="Cerca film e serie TV" :value="store.query" @input="onInput" @keyup.enter="searchNow">
            <button class="btn btn-danger" @click="searchNow">Cerca</button>

            <div class="profile-wrap" @click.stop>
                <button class="profile" @click="profileMenu = !profileMenu" :aria-expanded="profileMenu">
                    <img :src="store.activeProfile.profilePic" :alt="store.activeProfile.descriptionPic">
                    <span class="profile-name">{{ store.activeProfile.name }}</span>
                    <i class="fa-solid fa-caret-down"></i>
                </button>
                <div class="profile-menu" v-if="profileMenu">
                    <button @click="changeProfile"><i class="fa-solid fa-right-left me-2"></i>Cambia profilo</button>
                    <button @click="toggleTheme">
                        <i :class="store.theme === 'dark' ? 'fa-solid fa-sun me-2' : 'fa-solid fa-moon me-2'"></i>
                        Tema {{ store.theme === 'dark' ? 'chiaro' : 'scuro' }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { store, logout, toggleTheme } from '../data/store.js';

export default {
    name: 'HeaderSection',
    data() {
        return {
            store,
            menuOpen: false,
            profileMenu: false,
            timer: null,
            links: [
                { to: '/', label: 'Home' },
                { to: '/serie', label: 'Serie TV' },
                { to: '/film', label: 'Film' },
                { to: '/nuovi', label: 'Nuovi e popolari' },
                { to: '/lista', label: 'La mia lista' },
                { to: '/lingua', label: 'Sfoglia per lingua' },
            ],
        }
    },
    watch: {
        // il testo nella barra segue la pagina: sulla ricerca mostra la query, altrove si svuota
        '$route.name'(name) {
            if (name !== 'search') store.query = ''
        },
        '$route.query.q'(q) {
            if (this.$route.name === 'search') store.query = q || ''
        },
    },
    created() {
        if (this.$route.name === 'search') store.query = this.$route.query.q || ''
    },
    mounted() {
        document.addEventListener('click', this.closeMenus)
    },
    beforeUnmount() {
        document.removeEventListener('click', this.closeMenus)
        clearTimeout(this.timer)
    },
    methods: {
        toggleTheme,
        closeMenus() {
            this.profileMenu = false
        },
        // ricerca "live": parte da sola quando si smette di scrivere
        onInput(event) {
            store.query = event.target.value
            clearTimeout(this.timer)
            this.timer = setTimeout(this.goSearch, 400)
        },
        searchNow() {
            clearTimeout(this.timer)
            this.goSearch()
        },
        goSearch() {
            const q = store.query.trim()
            if (!q) {
                if (this.$route.name === 'search') this.$router.push('/')
                return
            }
            const location = { name: 'search', query: { q } }
            // scrivendo si sostituisce la voce di cronologia, così "indietro" non passa da ogni lettera
            if (this.$route.name === 'search') this.$router.replace(location)
            else this.$router.push(location)
        },
        changeProfile() {
            this.profileMenu = false
            logout()
            this.$router.push('/')
        },
    },
}
</script>

<style lang="scss" scoped>
.topbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 16px;
}

// L'immagine del logo ha dei margini trasparenti sopra e sotto la scritta:
// il riquadro la ritaglia così la scritta è centrata e sta sulla stessa linea del menu
.logo-link {
    display: block;
    width: 100px;
    height: 36px;
    overflow: hidden;
}

.logo {
    display: block;
    width: 100px;
    margin-top: -40px;
}

.menu-toggle {
    display: none;
    background: none;
    border: 0;
    color: var(--fg);
    font-size: 1.4rem;
}

.main-nav {
    display: flex;
    gap: 4px;
}

.nav-link-item {
    padding: 6px 12px;
    color: var(--muted);
    text-decoration: none;
    white-space: nowrap;

    &:hover {
        color: var(--fg);
    }

    &.router-link-exact-active {
        color: var(--fg);
        font-weight: 700;
    }
}

.tools {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 8px;
}

.search {
    width: 220px;
}

.profile-wrap {
    position: relative;
}

.profile {
    display: flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: 0;
    color: var(--fg);

    img {
        width: 36px;
        height: 36px;
        border-radius: 4px;
        object-fit: cover;
    }
}

.profile-menu {
    position: absolute;
    right: 0;
    top: calc(100% + 8px);
    min-width: 190px;
    z-index: 30;
    padding: 6px;
    border-radius: 6px;
    background: var(--surface);
    border: 1px solid var(--border);

    button {
        display: block;
        width: 100%;
        padding: 8px 12px;
        text-align: left;
        background: none;
        border: 0;
        color: var(--fg);

        &:hover {
            background: var(--border);
        }
    }
}

// schermi piccoli: menu a tendina e ricerca a tutta larghezza
@media (max-width: 991px) {
    .menu-toggle {
        display: block;
        order: 2;
        margin-left: auto;
    }

    .main-nav {
        display: none;
        order: 4;
        flex-basis: 100%;
        flex-direction: column;

        &.open {
            display: flex;
        }
    }

    .tools {
        order: 3;
        flex: 1 1 100%;
        margin-left: 0;
    }

    .search {
        flex: 1;
        width: auto;
        min-width: 0;
    }

    .profile-name {
        display: none;
    }
}
</style>

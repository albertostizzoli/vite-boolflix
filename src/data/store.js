import { reactive, watch } from 'vue'

const PROFILES_KEY = 'boolflix.profiles'
const THEME_KEY = 'boolflix.theme'
const ACTIVE_KEY = 'boolflix.activeProfile'
const MAX_RECENT = 20

// localStorage può non essere disponibile (navigazione privata, dati bloccati): non deve rompere l'app
function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
    } catch {
        return fallback
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value))
    } catch {
        // niente da fare: l'app funziona comunque, solo senza salvataggio
    }
}

const defaultProfiles = [
    {
        id: 1,
        name: 'Alberto',
        profilePic: '/img/spiderman.png',
        descriptionPic: 'spiderman-pic',
        adult: true,
    },
    {
        id: 2,
        name: 'Bambini',
        profilePic: '/img/kidprofile.png',
        descriptionPic: 'kid-pic',
        adult: false,
    },
]

const savedProfiles = load(PROFILES_KEY, defaultProfiles)

// il profilo attivo resta anche ricaricando la pagina (ma non chiudendo la scheda)
function loadActiveProfile() {
    try {
        const id = Number(sessionStorage.getItem(ACTIVE_KEY))
        return savedProfiles.some((profile) => profile.id === id) ? id : null
    } catch {
        return null
    }
}

export const store = reactive({
    imageUrl: 'https://image.tmdb.org/t/p/w342',
    backdropUrl: 'https://image.tmdb.org/t/p/w1280',
    // testo scritto nella barra di ricerca
    query: '',
    // ogni profilo ha la sua lista e i titoli aperti di recente
    listProfiles: savedProfiles.map((profile) => ({ myList: [], recent: [], ...profile })),
    // nessun profilo attivo = schermata di login
    activeProfileId: loadActiveProfile(),
    theme: load(THEME_KEY, 'dark'),

    get activeProfile() {
        return this.listProfiles.find((profile) => profile.id === this.activeProfileId) || null
    },
    get isKids() {
        return !!this.activeProfile && !this.activeProfile.adult
    },
})

watch(() => store.listProfiles, (profiles) => save(PROFILES_KEY, profiles), { deep: true })

watch(() => store.activeProfileId, (id) => {
    try {
        if (id === null) sessionStorage.removeItem(ACTIVE_KEY)
        else sessionStorage.setItem(ACTIVE_KEY, String(id))
    } catch {
        // senza sessionStorage il profilo si perde solo al refresh
    }
})

watch(
    () => store.theme,
    (theme) => {
        save(THEME_KEY, theme)
        document.documentElement.dataset.theme = theme
    },
    { immediate: true }
)

export function selectProfile(id) {
    store.activeProfileId = id
}

export function logout() {
    store.activeProfileId = null
    store.query = ''
}

export function addProfile(name, adult = true) {
    const cleanName = name.trim()
    if (!cleanName) return
    store.listProfiles.push({
        id: Date.now(),
        name: cleanName,
        profilePic: '/img/default-profile-picture1.jpg',
        descriptionPic: `${cleanName}-pic`,
        adult,
        myList: [],
        recent: [],
    })
}

export function isInMyList(item) {
    const profile = store.activeProfile
    return !!profile && profile.myList.some((saved) => saved.id === item.id)
}

export function toggleMyList(item) {
    const profile = store.activeProfile
    if (!profile) return
    const index = profile.myList.findIndex((saved) => saved.id === item.id)
    if (index >= 0) {
        profile.myList.splice(index, 1)
    } else {
        profile.myList.unshift({ ...item })
    }
}

// "Continua a guardare" (simulato): gli ultimi titoli aperti
export function addRecent(item) {
    const profile = store.activeProfile
    if (!profile) return
    const recent = profile.recent.filter((saved) => saved.id !== item.id)
    recent.unshift({ ...item })
    profile.recent = recent.slice(0, MAX_RECENT)
}

export function toggleTheme() {
    store.theme = store.theme === 'dark' ? 'light' : 'dark'
}

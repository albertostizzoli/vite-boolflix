import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import BrowseView from '../views/BrowseView.vue'
import NewView from '../views/NewView.vue'
import MyListView from '../views/MyListView.vue'
import LanguageView from '../views/LanguageView.vue'
import SearchView from '../views/SearchView.vue'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/', name: 'home', component: HomeView },
        { path: '/serie', name: 'series', component: BrowseView, props: { type: 'tv' } },
        { path: '/film', name: 'movies', component: BrowseView, props: { type: 'movie' } },
        { path: '/nuovi', name: 'new', component: NewView },
        { path: '/lista', name: 'list', component: MyListView },
        { path: '/lingua', name: 'language', component: LanguageView },
        { path: '/cerca', name: 'search', component: SearchView },
        { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
    // si torna in cima solo cambiando pagina, non aprendo la modale o digitando nella ricerca
    scrollBehavior(to, from, savedPosition) {
        if (to.path === from.path) return false
        return savedPosition || { top: 0 }
    },
})

export default router

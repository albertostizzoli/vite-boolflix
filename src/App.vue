<template>
  <LoginSection v-if="!store.activeProfile" />
  <template v-else>
    <header class="site-header sticky-top">
      <HeaderSection />
    </header>
    <main>
      <router-view v-slot="{ Component, route }">
        <transition name="fade" mode="out-in">
          <component :is="Component" :key="route.path" />
        </transition>
      </router-view>
    </main>
    <!-- la modale di dettaglio vive nella URL (?titolo=movie-123): link condivisibili e "indietro" che la chiude -->
    <transition name="fade">
      <DetailModal v-if="modalTitle" :type="modalTitle.type" :tmdbId="modalTitle.tmdbId" :autoplay="autoplay"
        @close="closeModal" />
    </transition>
  </template>
</template>

<script>
import HeaderSection from './components/HeaderSection.vue';
import LoginSection from './components/LoginSection.vue';
import DetailModal from './components/main/DetailModal.vue';
import { store } from './data/store.js';
import { closeLocation, parseTitle } from './data/helpers.js';
export default {
  name: 'App',
  components: {
    LoginSection,
    HeaderSection,
    DetailModal,
  },
  data() {
    return {
      store,
    }
  },
  computed: {
    modalTitle() {
      return parseTitle(this.$route.query.titolo)
    },
    autoplay() {
      return this.$route.query.play === '1'
    },
  },
  methods: {
    closeModal() {
      this.$router.replace(closeLocation(this.$route))
    },
  },
}
</script>

<style lang="scss" scoped>
.site-header {
  // più spazio attorno alla navbar (i lati restano allineati al contenuto, che ha 24px)
  padding: 22px 24px;
  background: linear-gradient(to bottom, var(--header-bg) 70%, transparent);
  z-index: 1020;
}
</style>

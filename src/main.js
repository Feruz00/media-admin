import { createApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'

import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'

import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'

import 'nprogress/nprogress.css'

import './assets/main.css'
import router from './router/router'
import progressBar from './includes/progress-bar'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
    },
  },
})
const options = {
  position: 'top-right',
  timeout: 2000,
}
const app = createApp(App)

app.use(createPinia())
app.use(VueQueryPlugin, queryClient)
app.use(Toast, options)

progressBar(router)
app.use(router)

app.mount('#app')

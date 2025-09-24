<template>
  <a-row justify="center" align="middle" class="h-screen bg-gray-100">
    <a-col :span="6">
      <a-card title="Ulgama hoş geldiňiz!" bordered>
        <a-form @submit.prevent="handleLogin">
          <a-row>
            <a-col :span="24">
              <a-form-item
                label="Ulanyjynyň ady"
                :label-col="{ span: 8 }"
                :wrapper-col="{ span: 16 }"
                :rules="[{ required: true, message: 'Please input your username!' }]"
              >
                <a-input v-model:value="username" placeholder="Username" />
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item
                :label-col="{ span: 8 }"
                :wrapper-col="{ span: 16 }"
                label="Ulanyjynyň paroly"
                :rules="[{ required: true, message: 'Please input your password!' }]"
              >
                <a-input-password v-model:value="password" placeholder="Password" />
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item>
                <a-button type="primary" html-type="submit" block :loading="isLoading"
                  >Ulgama gir</a-button
                >
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </a-card>
    </a-col>
  </a-row>
</template>

<script setup>
import { ref } from 'vue'
import { useLogin } from './useAuth'
import { useRouter } from 'vue-router'
import useAuthStore from '@/stores/auth'

const username = ref('')
const password = ref('')

const { isLoading, signin } = useLogin()
const authStore = useAuthStore()
const router = useRouter()
const handleLogin = () => {
  signin(
    { username: username.value, password: password.value },
    {
      onSuccess: (data) => {
        authStore.setUser(data.data.user)

        router.push({ name: 'admin' })
      },
    },
  )
}
</script>

<style scoped>
.h-screen {
  height: 100vh;
}
</style>

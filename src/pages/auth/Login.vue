<template>
  <div class="d-flex align-center justify-center min-h-screen pa-6 login">
    <VCard class="pa-8 pa-sm-10 w-100" max-width="440" rounded="xl" elevation="2">
      <VIcon color="primary" size="42" class="mb-4">fa-brands fa-weebly</VIcon>
      <h1 class="text-h4 mb-3">WiseWallet</h1>
      <p class="text-body-1 mb-6">Sign in or create an account with Google.</p>

      <VAlert v-if="errorMessage" type="error" variant="tonal" class="mb-5" role="alert">
        {{ errorMessage }}
      </VAlert>

      <VBtn :loading="loading" color="primary" size="large" block @click="login">
        <VIcon start>fa-brands fa-google</VIcon>
        Continue with Google
      </VBtn>
    </VCard>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { startGoogleLogin } from '@/plugins/auth.js'

const route = useRoute()
const loading = ref(false)
const startError = ref(false)

async function login() {
  loading.value = true
  startError.value = false
  try {
    await startGoogleLogin()
  } catch {
    startError.value = true
    loading.value = false
  }
}

const errorMessage = computed(() => ({
  google: 'Google sign-in could not be completed. Please try again.',
  account: 'This email is already linked to an existing WiseWallet account. Contact the account administrator.',
  unavailable: 'Sign-in is currently unavailable. Please try again later.'
})[startError.value ? 'unavailable' : route.query.error])
</script>

<style scoped>
.login {
  min-height: 100dvh;
}
</style>

<template>
  <VContainer class="py-6" style="max-width: 520px">
    <VCard title="Приглашение в семью">
      <VCardText>
        <VAlert v-if="error" type="error" class="mb-4">
          {{ error }}
        </VAlert>

        <p v-if="token">
          Вы вошли как {{ authState.user?.email }}.
        </p>
      </VCardText>

      <VCardActions>
        <VSpacer />

        <VBtn :to="{ name: 'family' }" @click="clearInvitation">
          Назад
        </VBtn>

        <VBtn v-if="token" color="primary" :loading="loading" @click="accept">
          Вступить в семью
        </VBtn>
      </VCardActions>
    </VCard>
  </VContainer>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/plugins/api.js'
import { authState, familyInvitationKey, restoreSession } from '@/plugins/auth.js'

const router = useRouter()
const token = ref(sessionStorage.getItem(familyInvitationKey))
const loading = ref(false)
const error = ref(token.value ? '' : 'Откройте ссылку из приглашения.')

function clearInvitation() {
  sessionStorage.removeItem(familyInvitationKey)
}

async function accept() {
  loading.value = true
  error.value = ''
  try {
    await api.family.accept({ token: token.value })
    await restoreSession()
    clearInvitation()
    await router.replace({ name: 'dashboard' })
  } catch (failure) {
    error.value = failure.response?.data?.message || 'Не удалось принять приглашение'
  } finally {
    loading.value = false
  }
}
</script>

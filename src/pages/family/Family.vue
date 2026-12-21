<template>
  <VContainer class="py-6" style="max-width: 760px">
    <h1 class="text-h4 mb-4">
      {{ family?.name || 'Семья' }}
    </h1>

    <VAlert v-if="error" type="error" class="mb-4">
      {{ error }}
    </VAlert>

    <VCard v-if="!family && !loading && !hasFamily" class="mb-4">
      <VCardText>
        <VForm @submit.prevent="create">
          <VTextField v-model="name" label="Название семьи" maxlength="120" required />

          <CurrencySelect v-model="currency" label="Валюта счетов" />

          <VBtn type="submit" color="primary" :disabled="!name.trim()" :loading="busy">
            Создать семью
          </VBtn>
        </VForm>
      </VCardText>
    </VCard>

    <template v-if="family">
      <VCard class="mb-4" title="Участники">
        <VList>
          <VListItem
            v-for="member in family.members"
            :key="member.id"
            :title="[member.firstName, member.lastName].filter(Boolean).join(' ')"
            :subtitle="member.role === 'owner' ? 'Владелец' : 'Участник семьи'"
          >
            <template v-if="isOwner && member.role === 'member'" #append>
              <VBtn variant="text" color="error" :disabled="busy" @click="memberToRemove = member">
                Удалить доступ
              </VBtn>
            </template>
          </VListItem>
        </VList>
      </VCard>

      <VCard v-if="isOwner" title="Приглашения">
        <VCardText>
          <VForm @submit.prevent="invite">
            <VTextField v-model="email" label="Email участника" type="email" maxlength="254" required />

            <VBtn type="submit" color="primary" :disabled="!email.trim()" :loading="busy">
              Отправить приглашение
            </VBtn>
          </VForm>

          <VAlert
            v-if="invitationLink"
            class="mt-4"
            :type="invitationLink.emailStatus === 'sent' ? 'success' : 'warning'"
          >
            {{ invitationMessages[invitationLink.emailStatus] || invitationMessages.failed }}
          </VAlert>

          <VTextField
            v-if="invitationLink"
            class="mt-4"
            :model-value="invitationLink.url"
            label="Ссылка для участника"
            readonly
            @click="$event.target.select?.()"
          />

          <VList v-if="invitations.length">
            <VListItem
              v-for="invitation in invitations"
              :key="invitation.id"
              :title="invitation.email"
              :subtitle="'Срок действия до ' + new Date(invitation.expiresAt).toLocaleString()"
            >
              <template #append>
                <VBtn variant="text" :disabled="busy" @click="revoke(invitation.id)">
                  Отозвать
                </VBtn>
              </template>
            </VListItem>
          </VList>
        </VCardText>
      </VCard>
    </template>

    <VDialog :model-value="!!memberToRemove" max-width="420" @update:model-value="memberToRemove = null">
      <VCard title="Удалить доступ к бюджету?">
        <VCardText>
          Операции участника сохранятся в истории семьи.
        </VCardText>

        <VCardActions>
          <VSpacer />

          <VBtn @click="memberToRemove = null">
            Отмена
          </VBtn>

          <VBtn color="error" :loading="busy" @click="removeMember">
            Удалить доступ
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </VContainer>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import CurrencySelect from '@/components/CurrencySelect.vue'
import api from '@/plugins/api.js'
import { authState, restoreSession } from '@/plugins/auth.js'

const router = useRouter()
const family = ref(null)
const invitations = ref([])
const name = ref('')
const currency = ref('ILS')
const email = ref('')
const invitationLink = ref(null)
const invitationMessages = {
  sent: 'Письмо передано на отправку.',
  'not-configured': 'Отправка писем ещё не настроена. Передайте ссылку участнику вручную.',
  failed: 'Не удалось подтвердить отправку письма. Передайте ссылку участнику вручную.'
}
const memberToRemove = ref(null)
const error = ref('')
const loading = ref(false)
const busy = ref(false)
const hasFamily = computed(() => Boolean(authState.user?.family))
const isOwner = computed(() => family.value?.role === 'owner')

async function load() {
  if (!hasFamily.value) return
  family.value = (await api.family.get()).data
  if (isOwner.value) invitations.value = (await api.family.invitations()).data
}

async function change(action, pending = busy) {
  if (pending.value) return
  error.value = ''
  pending.value = true
  try {
    await action()
  } catch (failure) {
    error.value = failure.response?.data?.message || 'Не удалось выполнить операцию'
  } finally {
    pending.value = false
  }
}

function create() {
  return change(async () => {
    await api.family.create({ name: name.value, currency: currency.value })
    await restoreSession()
    await router.replace({ name: 'dashboard' })
  })
}

function invite() {
  return change(async () => {
    const { data } = await api.family.invite({ email: email.value })
    const path = router.resolve({ name: 'family-invite', hash: '#' + data.token }).href
    invitationLink.value = {
      id: data.id,
      emailStatus: data.emailStatus,
      url: new URL(path, window.location.origin).href
    }
    email.value = ''
    await load()
  })
}

function revoke(id) {
  return change(async () => {
    await api.family.revoke(id)
    if (invitationLink.value?.id === id) invitationLink.value = null
    await load()
  })
}

function removeMember() {
  if (!memberToRemove.value) return
  return change(async () => {
    await api.family.removeMember(memberToRemove.value.id)
    memberToRemove.value = null
    await load()
  })
}

onMounted(() => change(load, loading))
</script>

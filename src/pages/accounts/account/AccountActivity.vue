<template>
  <VCard variant="flat" class="rounded-lg" title="Операции по счёту">
    <VCardText>
      <VSelect
        :model-value="memberId"
        :items="memberOptions"
        :loading="loadingMembers"
        label="Участник"
        clearable
        placeholder="Все участники"
        persistent-placeholder
        @update:model-value="selectMember"
      />

      <VAlert v-if="error" type="error" class="mb-3">{{ error }}</VAlert>

      <p v-if="memberId != null && contribution !== null" class="mb-4">
        Влияние проведённых операций на остаток
        <strong class="ml-1">{{ formatMovement(contribution) }}</strong>
      </p>

      <VDataTableServer
        v-model:page="page"
        :items-per-page="pageSize"
        :items-per-page-options="[pageSize]"
        :headers="headers"
        :items="transactions"
        :items-length="count"
        :loading="loading"
        no-data-text="Операций пока нет"
      >
        <template #item.date="{ item }">
          <RouterLink :to="{ name: 'transaction', params: { transactionId: item.id } }">
            {{ formatDate(item.date) }}
          </RouterLink>
          <span v-if="item.isScheduled" class="d-block text-medium-emphasis">Запланирована</span>
        </template>

        <template #item.author="{ item }">
          {{ [item.firstName, item.lastName].filter(Boolean).join(' ') }}
        </template>

        <template #item.type="{ item }">
          {{ typeLabels[item.type] }}
        </template>

        <template #item.movement="{ item }">
          {{ formatMovement(item.movement) }}
        </template>
      </VDataTableServer>
    </VCardText>
  </VCard>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import api from '@/plugins/api.js'

const props = defineProps({
  accountId: { type: [String, Number], required: true },
  currency: { type: String, required: true }
})
const emit = defineEmits(['balance'])

const headers = [
  { title: 'Дата', key: 'date', sortable: false },
  { title: 'Автор', key: 'author', sortable: false },
  { title: 'Тип', key: 'type', sortable: false },
  { title: 'Категория', key: 'category', sortable: false },
  { title: 'Изменение остатка', key: 'movement', sortable: false, align: 'end' }
]
const typeLabels = { income: 'Доход', expense: 'Расход', transfer: 'Перевод' }
const pageSize = 25
const page = ref(1)
const members = ref([])
const memberId = ref(null)
const transactions = ref([])
const count = ref(0)
const contribution = ref(null)
const loading = ref(false)
const loadingMembers = ref(false)
const error = ref('')
const memberOptions = computed(() => members.value.map(member => ({
  value: member.id,
  title: [member.firstName, member.lastName].filter(Boolean).join(' ')
})))
const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' })
const movementFormatter = computed(() => new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: props.currency, signDisplay: 'exceptZero'
}))
let activeRequest

function formatDate(date) {
  return dateFormatter.format(new Date(date))
}

function formatMovement(amount) {
  return movementFormatter.value.format(Number(amount))
}

function selectMember(value) {
  page.value = 1
  memberId.value = value
}

async function loadActivity() {
  activeRequest?.abort()
  const request = new AbortController()
  activeRequest = request
  contribution.value = null
  transactions.value = []
  loading.value = true
  error.value = ''

  try {
    const { data } = await api.accounts.getActivity(props.accountId, {
      memberId: memberId.value ?? undefined,
      offset: (page.value - 1) * pageSize,
      limit: pageSize
    }, request.signal)
    if (request.signal.aborted) return
    transactions.value = data.transactions
    count.value = data.count
    contribution.value = data.contribution
    emit('balance', data.balance, data.currency)
  } catch (failure) {
    if (!request.signal.aborted) error.value = failure.response?.data?.message || 'Не удалось загрузить операции'
  } finally {
    if (activeRequest === request) loading.value = false
  }
}

onMounted(async () => {
  loadingMembers.value = true
  try {
    const { data } = await api.family.get()
    members.value = data.members
  } catch {
    error.value = 'Не удалось загрузить список участников'
  } finally {
    loadingMembers.value = false
  }
})
watch([memberId, page], loadActivity, { immediate: true })
onUnmounted(() => activeRequest?.abort())
</script>

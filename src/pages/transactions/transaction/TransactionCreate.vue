<template>
  <VContainer fluid>
    <div class="d-flex justify-space-between align-center mb-4">
      <h1 class="text-h3 font-weight-light">Add new Transaction</h1>
    </div>

    <VRow>
      <VCol cols="12" md="4">
        <VCard variant="flat" rounded="lg" class="mb-6">
          <VCardText class="d-flex flex-column gap-6">
            <TransactionTypesSelect v-model="form.type" />

            <AccountsAutocomplete
              v-model="form.accountId"
              :label="form.type === 'transfer' ? 'Счёт списания' : 'Счёт'"
              @update:currency="form.currency = $event"
            />

            <AccountsAutocomplete
              v-if="form.type === 'transfer'"
              v-model="form.accountToId"
              label="Счёт зачисления"
              @update:currency="destinationCurrency = $event"
            />

            <VTextField
              v-model.number="form.amount"
              label="Amount"
              variant="outlined"
              density="compact"
              hide-details="auto"
            />

            <VTextField
              v-model="form.currency"
              label="Currency"
              variant="outlined"
              density="compact"
              hide-details="auto"
              readonly
            />

            <DatePicker v-model="form.date" label="Date" />

            <CategoriesAutocomplete
              v-if="form.type && form.type !== 'transfer'"
              v-model="form.categoryId"
              :category-type="form.type"
              include-untyped
              label="Категория"
            />

            <VAlert v-if="differentCurrencies" type="warning">
              Выберите счета в одной валюте.
            </VAlert>

            <VCheckbox v-model="isRecurring" label="Повторять?" hide-details />

            <VSelect
              v-if="isRecurring"
              v-model="form.periodUnit"
              :items="[
                { title: 'Day', value: 'day' },
                { title: 'Week', value: 'week' },
                { title: 'Month', value: 'month' },
                { title: 'Year', value: 'year' }
              ]"
              label="Period Unit"
              variant="outlined"
              density="compact"
              hide-details="auto"
            />

            <VTextarea
              v-model="form.note"
              label="Note"
              variant="outlined"
              density="compact"
              hide-details="auto"
              rows="3"
            />
          </VCardText>
        </VCard>

        <VCard variant="flat" class="rounded-lg">
          <template #actions>
            <VSpacer/>

            <VBtn color="primary" variant="text" :to="{ name: 'transactions' }">
              Отмена
            </VBtn>

            <VBtn color="primary" variant="flat" :disabled="!canSave" :loading="loading" @click="save">
              Добавить
            </VBtn>
          </template>
        </VCard>
      </VCol>
    </VRow>
  </VContainer>
</template>

<script>
import api from '@/plugins/api.js'
import DatePicker from "@/components/DatePicker.vue"
import CategoriesAutocomplete from "@/components/CategoriesAutocomplete.vue"
import AccountsAutocomplete from "@/components/AccountsAutocomplete.vue"
import TransactionTypesSelect from "@/components/TransactionTypesSelect.vue"

export default {
  name: 'TransactionCreate',

  components: {
    TransactionTypesSelect,
    AccountsAutocomplete,
    CategoriesAutocomplete,
    DatePicker
  },

  data: ({ $route: { query } }) => ({
    loading: false,
    destinationCurrency: undefined,

    isRecurring: false,

    form: {
      type: query.type || undefined,
      amount: 0,
      currency: undefined,
      periodUnit: undefined,
      date: undefined,
      categoryId: undefined,
      accountId: query.accountId ? Number(query.accountId) : undefined,
      accountToId: undefined,
      note: undefined
    }
  }),

  computed: {
    differentCurrencies() {
      return this.form.type === 'transfer' && this.form.currency && this.destinationCurrency &&
        this.form.currency !== this.destinationCurrency
    },
    canSave() {
      const { type, accountId, accountToId, currency, categoryId } = this.form
      if (!type || !accountId || !currency) return false
      return type === 'transfer'
        ? Boolean(accountToId && accountToId !== accountId && this.destinationCurrency && !this.differentCurrencies)
        : Boolean(categoryId)
    }
  },

  watch: {
    'form.type': {
      handler (type) {
        this.form.categoryId = undefined
        this.form.accountToId = undefined
        this.destinationCurrency = undefined
        this.$router.replace({
          name: this.$route.name,
          query: { ...this.$route.query, type }
        })
      }
    },

    'form.accountId': {
      handler (accountId) {
        this.$router.replace({
          name: this.$route.name,
          query: { ...this.$route.query, accountId }
        })
      }
    }
  },

  methods: {
    async save() {
      if (this.loading || !this.canSave) return
      this.loading = true

      try {
        await api.transactions.create(this.form)

        this.$router.push({ name: 'transactions' })
      } catch (error) {
        this.$toast('error', error.response?.data?.message || 'Не удалось сохранить операцию')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

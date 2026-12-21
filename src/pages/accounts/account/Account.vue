<template>
  <VContainer v-if="account" fluid>
    <div class="d-flex justify-space-between align-center mb-4">
      <h1 class="text-h3 font-weight-light">{{ account.isDeleted ? 'Счёт в архиве' : 'Редактировать счёт' }}</h1>
    </div>

    <VRow>
      <VCol cols="12" md="4">
        <VCard variant="flat" class="rounded-lg">
          <VCardText>
            <VForm class="d-flex flex-column gap-6" :readonly="account.isDeleted" @submit.prevent>
              <VTextField
                v-model="form.name"
                label="Название"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />

              <VTextField
                v-model.number="form.balance"
                label="Баланс"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />

              <CurrencySelect
                v-model="form.currency"
                :existing-currency="originalCurrency"
                variant="outlined"
                density="compact"
                hide-details="auto"
              />
            </VForm>
          </VCardText>
        </VCard>

        <VCard v-if="!account.isDeleted" variant="flat" class="rounded-lg">
          <template #actions>
            <VSpacer/>

            <VBtn color="primary" variant="flat" :disabled="!form.currency" :loading="loading" @click="save">
              Сохранить
            </VBtn>
          </template>
        </VCard>
      </VCol>
    </VRow>
  </VContainer>
</template>

<script>
import api from '@/plugins/api.js'
import CurrencySelect from '@/components/CurrencySelect.vue'

export default {
  name: 'Account',

  components: { CurrencySelect },

  props: {
    accountId: { type: [String, Number], required: true }
  },

  data: () => ({
    loading: false,
    account: null,
    originalBalance: undefined,
    originalCurrency: undefined,

    form: {
      name: undefined,
      balance: 0,
      currency: undefined
    }
  }),

  async created() {
    await this.getAccount()
  },

  methods: {
    async getAccount() {
      this.loading = true

      try {
        const { data } = await api.accounts.getOne(this.accountId)

        this.account = data
        this.form.name = data.name
        this.form.balance = this.originalBalance = Number(data.balance)
        this.form.currency = this.originalCurrency = data.currency
      } finally {
        this.loading = false
      }
    },

    async save() {
      this.loading = true

      try {
        const { name, currency, balance } = this.form
        const changes = { name, currency }

        if (Number(balance) !== this.originalBalance) {
          changes.balance = balance
        }

        await api.accounts.update(this.accountId, changes)

        this.$router.push({ name: 'accounts' })
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<template>
  <VContainer v-if="account" fluid>
    <div class="d-flex justify-space-between align-center mb-4">
      <div>
        <h1 class="text-h3 font-weight-light">{{ account.name }}</h1>
        <span v-if="account.isDeleted" class="text-medium-emphasis">Счёт в архиве</span>
      </div>
      <div class="text-right">
        <div>Общий остаток</div>
        <strong class="text-h5">{{ formattedBalance }}</strong>
      </div>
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

      <VCol cols="12" md="8">
        <AccountActivity
          :key="accountId"
          :account-id="accountId"
          :currency="account.currency"
          @balance="updateCurrentBalance"
        />
      </VCol>
    </VRow>
  </VContainer>
</template>

<script>
import api from '@/plugins/api.js'
import CurrencySelect from '@/components/CurrencySelect.vue'
import AccountActivity from './AccountActivity.vue'

export default {
  name: 'Account',

  components: { AccountActivity, CurrencySelect },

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

  computed: {
    formattedBalance() {
      return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: this.account.currency })
        .format(Number(this.account.balance))
    }
  },

  watch: {
    accountId: { immediate: true, handler: 'getAccount' }
  },

  methods: {
    async getAccount() {
      const accountId = this.accountId
      this.account = null
      this.loading = true

      try {
        const { data } = await api.accounts.getOne(accountId)
        if (accountId !== this.accountId) return

        this.account = data
        this.form.name = data.name
        this.form.balance = this.originalBalance = Number(data.balance)
        this.form.currency = this.originalCurrency = data.currency
      } finally {
        if (accountId === this.accountId) this.loading = false
      }
    },

    updateCurrentBalance(balance, currency) {
      if (Number(this.form.balance) === this.originalBalance) this.form.balance = Number(balance)
      this.originalBalance = Number(balance)
      this.account = { ...this.account, balance, currency }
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

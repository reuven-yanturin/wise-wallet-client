<template>
  <VAutocomplete
    :model-value="modelValue"
    :items="items"
    :loading="loading"
    :label="label"
    item-value="id"
    item-title="name"
    variant="outlined"
    density="compact"
    hide-details="auto"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>

<script>
import api from "@/plugins/api"

export default {
  emits: ['update:modelValue', 'update:currency'],

  props: {
    includeArchived: Boolean,
    existingAccount: Object,
    modelValue: { type: Number, default: undefined },
    label: { type: String, default: 'Account' },
  },

  data: () => ({
    loading: false,
    accounts: [],
  }),

  computed: {
    items() {
      const account = this.existingAccount
      const accounts = account?.isDeleted ? [...this.accounts, account] : this.accounts
      return accounts.map(item => ({ ...item, name: item.isDeleted ? item.name + ' (в архиве)' : item.name }))
    },
    selectedCurrency() {
      return this.accounts.find(account => account.id === this.modelValue)?.balance.currency
    },
  },

  watch: {
    selectedCurrency(currency) {
      this.$emit('update:currency', currency)
    },
  },

  async created() {
    await this.fetchAccount()
  },

  methods: {
    async fetchAccount () {
      this.loading = true

      try {
        const { data } = await api.accounts.getList(this.includeArchived ? { includeArchived: true } : undefined)

        this.accounts = data
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<template>
  <VCard variant="flat" rounded="lg">
    <VCardText>
      <VRow>
        <VCol cols="12" md="2">
          <DateSelect
            :start-date="startDate"
            :end-date="endDate"
            @update:start-date="$emit('update:start-date', $event)"
            @update:end-date="$emit('update:end-date', $event)"
          />
        </VCol>

        <VCol cols="12" md="2">
          <AccountsAutocomplete
            include-archived
            :model-value="account"
            @update:model-value="$emit('update:account', $event)"
          />
        </VCol>

        <VCol cols="12" md="2">
          <CategoriesAutocomplete
            include-archived
            :model-value="category"
            @update:model-value="$emit('update:category', $event)"
          />
        </VCol>

        <VCol cols="12" md="2">
          <CategoriesAutocomplete
            include-archived
            :model-value="parent"
            label="Parent Category"
            only-parent
            @update:model-value="$emit('update:parent', $event)"
          />
        </VCol>

        <VCol cols="12" md="auto" style="min-width: 130px;">
          <TransactionTypesSelect
            :model-value="type"
            @update:model-value="$emit('update:type', $event)"
          />
        </VCol>

        <VCol cols="12" md="auto" style="min-width: 130px">
          <VTextField
            :model-value="amount"
            label="Amount"
            type="number"
            variant="outlined"
            density="compact"
            hide-details="auto"
            @update:model-value="$emit('update:amount', $event ? Number($event) : undefined)"
          />
        </VCol>

        <VCol cols="12" md="1">
          <VBtn variant="text" color="primary" @click="clearFilter">
            Clear
          </VBtn>
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
</template>

<script>
import DateSelect from "@/components/DateSelect.vue"
import CategoriesAutocomplete from "@/components/CategoriesAutocomplete.vue"
import AccountsAutocomplete from "@/components/AccountsAutocomplete.vue"
import TransactionTypesSelect from "@/components/TransactionTypesSelect.vue"

export default {
  components: {
    TransactionTypesSelect,
    AccountsAutocomplete,
    CategoriesAutocomplete,
    DateSelect
  },

  props: {
    startDate: { type: [String, Date], default: undefined },
    endDate: { type: [String, Date], default: undefined },
    account: { type: Number, default: undefined },
    category: { type: Number, default: undefined },
    parent: { type: Number, default: undefined },
    type: { type: String, default: undefined },
    amount: { type: Number, default: undefined },
  },

  methods: {
    clearFilter () {
      this.$emit('update:account', undefined)
      this.$emit('update:category', undefined)
      this.$emit('update:parent', undefined)
      this.$emit('update:type', undefined)
      this.$emit('update:amount', undefined)
    }
  }
}
</script>

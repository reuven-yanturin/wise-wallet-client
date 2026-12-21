<template>
  <VSelect
    :model-value="modelValue"
    :items="items"
    label="Валюта"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: String,
  existingCurrency: String
})
const emit = defineEmits(['update:modelValue'])

const currencies = [
  { title: 'Израильский шекель (ILS)', value: 'ILS' },
  { title: 'Доллар США (USD)', value: 'USD' },
  { title: 'Евро (EUR)', value: 'EUR' },
  { title: 'Российский рубль (RUB)', value: 'RUB' }
]

const items = computed(() => {
  const currency = props.existingCurrency
  if (!currency || currencies.some(option => option.value === currency)) return currencies
  return [...currencies, { title: currency, value: currency }]
})
</script>

<template>
  <VAutocomplete
    :key="categoryType"
    label="Category"
    v-bind="$attrs"
    :model-value="modelValue"
    :items="items"
    :loading="loading"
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
  inheritAttrs: false,

  props: {
    modelValue: { type: Number, default: undefined },
    includeArchived: Boolean,
    existingCategory: Object,
    categoryType: String,
    includeUntyped: Boolean,
    excludeId: Number,
    onlyParent: { type: Boolean },
  },

  data: () => ({
    loading: false,
    categories: [],
  }),

  computed: {
    items() {
      const all = this.categories.filter(category =>
        category.id !== this.excludeId && (
          !this.categoryType || category.type === this.categoryType || (this.includeUntyped && category.type === null)
        )
      )
      if (this.existingCategory && !all.some(category => category.id === this.existingCategory.id)) {
        all.push(this.existingCategory)
      }
      return all.map(item => ({ ...item, name: item.isDeleted ? item.name + ' (в архиве)' : item.name }))
    },
  },

  async created() {
    await this.fetchCategories()
  },

  methods: {
    async fetchCategories () {
      this.loading = true

      try {
        const { data } = await api.categories.getList({
          ...(this.onlyParent && { onlyParent: true }),
          ...(this.includeArchived && { includeArchived: true })
        })

        if (data.some(category => category.type === undefined)) {
          // Older API versions omit type from the autocomplete list.
          const { data: { categories } } = await api.categories.getAll()
          const typesById = new Map(categories.map(({ id, type }) => [id, type]))
          this.categories = data.map(category => ({
            ...category,
            type: category.type === undefined ? typesById.get(category.id) : category.type
          }))
        } else {
          this.categories = data
        }
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

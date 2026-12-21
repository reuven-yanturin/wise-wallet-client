<template>
  <VContainer v-if="category" fluid>
    <div class="d-flex justify-space-between align-center mb-4">
      <h1 class="text-h3 font-weight-light">{{ category.name }}</h1>
    </div>

    <VAlert v-if="category.isDeleted" class="mb-4" type="info">Категория в архиве</VAlert>

    <div class="d-flex flex-column gap-3" style="max-width: 900px">
      <VCard variant="flat" class="rounded-lg">
        <VCardText>
          <VForm :readonly="!canEdit" @submit.prevent="canEdit && save()">
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="form.name"
                  label="Название Категории"
                  autofocus
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                />
              </VCol>

              <VCol cols="12">
                <VTextField
                  :model-value="{ income: 'Доход', expense: 'Расход' }[category.type]"
                  label="Тип категории"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  readonly
                />
              </VCol>

              <VCol cols="12">
                <CategoriesAutocomplete
                  v-model="form.parentId"
                  :existing-category="category.parent"
                  :category-type="category.type"
                  :exclude-id="Number(categoryId)"
                  clearable
                  label="Родительская Категория"
                />
              </VCol>

              <VCol cols="12">
                <VCheckbox
                  v-model="form.excludeFromMaaser"
                  label="Исключить из Маасер"
                  hide-details="auto"
                  color="primary"
                  density="compact"
                />
              </VCol>

              <VCol cols="12">
                <VCheckbox
                  v-model="form.isTzedakah"
                  label="Является Цедакой"
                  hide-details="auto"
                  color="primary"
                  density="compact"
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
      </VCard>

      <VCard variant="flat" class="rounded-lg">
        <VCardActions>
          <VSpacer/>

          <VBtn variant="text" :to="{ name: 'categories' }">
            Назад
          </VBtn>

          <VBtn v-if="canEdit" color="primary" variant="flat" :loading="loading" @click="save">
            Сохранить
          </VBtn>
        </VCardActions>
      </VCard>
    </div>
  </VContainer>
</template>

<script>
import api from '@/plugins/api.js'
import { authState } from '@/plugins/auth.js'
import CategoriesAutocomplete from "@/components/CategoriesAutocomplete.vue"

export default {
  name: 'Category',

  components: {
    CategoriesAutocomplete
  },

  props: {
    categoryId: { type: [String, Number], required: true }
  },

  data: () => ({
    loading: false,

    category: undefined,

    form: {
      name: undefined,
      parentId: undefined,
      excludeFromMaaser: false,
      isTzedakah: false,
    }
  }),

  async created() {
    await this.getCategory()
  },

  computed: {
    canEdit() {
      return authState.user?.family?.role === 'owner' && !this.category?.isDeleted
    }
  },

  methods: {
    async getCategory() {
      this.loading = true

      try {
        const { data } = await api.categories.getOne(this.categoryId)

        this.category = data

        this.form.name = data.name
        this.form.parentId = data.parent?.id
        this.form.excludeFromMaaser = data.excludeFromMaaser
        this.form.isTzedakah = data.isTzedakah
      } finally {
        this.loading = false
      }
    },

    async save() {
      this.loading = true

      try {
        await api.categories.update(this.categoryId, this.form)

        this.$router.push({ name: 'categories' })
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

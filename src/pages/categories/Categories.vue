<template>
  <VContainer fluid>
    <VRow>
      <VCol cols="12">
        <h1 class="text-h3 font-weight-light">Категории</h1>
      </VCol>

      <VCol cols="12">
        <VBtn v-if="isOwner" color="primary" variant="flat" :to="{ name: 'category-create' }">
          Добавить
        </VBtn>
      </VCol>

      <VCol cols="12">
        <CategoriesFilter
          v-model:category="filter.category"
          v-model:parent="filter.parent"
        />
      </VCol>

      <VCol cols="12">
        <VCard variant="flat" class="rounded-lg">
          <VCardText>
            <VDataTableServer
              v-model:page="page"
              v-model:items-per-page="itemsPerPage"
              :headers="[
                { title: 'Id', key: 'id' },
                { title: 'Категория', key: 'name' },
                { title: 'Родительская', key: 'parent' },
                { title: 'Исключен из Маасер', key: 'excludeFromMaaser' },
                { title: 'Действие', key: 'actions' },
              ]"
              :items="categories"
              :items-length="totalItems"
              :loading="loading"
            >
              <template #item.parent="{item}">
                <span v-if="item.parent">
                  {{ item.parent.name }}
                </span>
              </template>

              <template #item.actions="{ item }">
                <span v-if="item.isDeleted">В архиве</span>

                <VMenu>
                  <template #activator="{ props }">
                    <VBtn icon="fa-solid fa-ellipsis-vertical" variant="text" density="comfortable" v-bind="props" />
                  </template>

                  <VList>
                    <VListItem
                      title="Открыть"
                      :to="{ name: 'category', params: { categoryId: item.id } }"
                    />

                    <VListItem v-if="isOwner && !item.isDeleted" title="В архив" @click="archiveCategory(item)" />
                  </VList>
                </VMenu>
              </template>
            </VDataTableServer>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>
  </VContainer>
</template>

<script>
import api from '@/plugins/api.js'
import { authState } from '@/plugins/auth.js'
import CategoriesFilter from "./CategoriesFilter.vue"

export default {
  name: 'Categories',

  components: {
    CategoriesFilter
  },

  data: () => ({
    loading: false,
    page: 1,
    itemsPerPage: 50,
    categories: [],
    totalItems: 0,

    filter: {
      category: undefined,
      parent: undefined,
    },
  }),

  watch: {
    page: 'getCategories',
    itemsPerPage: 'getCategories',
    filter: {
      deep: true,
      handler() {
        if (this.page === 1) return this.getCategories()
        this.page = 1
      }
    }
  },

  async created() {
    await this.getCategories()
  },

  computed: {
    isOwner: () => authState.user?.family?.role === 'owner'
  },

  methods: {
    async getCategories() {
      this.loading = true

      try {
        const { data } = await api.categories.getAll({
          skip: this.itemsPerPage > 0 ? (this.page - 1) * this.itemsPerPage : 0,
          take: this.itemsPerPage > 0 ? this.itemsPerPage : 0,
          ...this.filter
        })

        this.categories = data.categories
        this.totalItems = data.count
      } finally {
        this.loading = false
      }
    },

    async archiveCategory (category) {
      if (!window.confirm('Переместить «' + category.name + '» в архив?')) return
      this.loading = true

      try {
        await api.categories.archive(category.id)

        await this.getCategories()
      } finally {
        this.loading = false
      }
    },
  }
}
</script>

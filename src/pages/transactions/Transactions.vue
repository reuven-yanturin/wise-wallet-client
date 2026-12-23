<template>
  <div class="d-flex flex-column gap-6 pb-16">
    <div class="d-flex gap-4">
      <VMenu>
        <template #activator="{ props }">
          <VBtn color="primary" variant="flat"  v-bind="props">
            Добавить
          </VBtn>
        </template>

        <VList>
          <VListItem :to="{ name: 'transaction-create', query: { type: 'income' } }" title="Доход" />

          <VListItem :to="{ name: 'transaction-create', query: { type: 'expense' } }" title="Расход" />

          <VListItem :to="{ name: 'transaction-create', query: { type: 'transfer' } }" title="Перевод" />
        </VList>
      </VMenu>

      <UploadTransactions v-if="canImport" @success="getTransactions"/>

      <VBtn variant="text" color="primary" :loading="loadingDownload" @click="downloadJson">
        <VIcon start icon="fa-solid fa-file-arrow-down" />
        Скачать JSON
      </VBtn>
    </div>

    <TransactionsFilter
      v-model:start-date="filter.startDate"
      v-model:end-date="filter.endDate"
      v-model:account="filter.account"
      v-model:category="filter.category"
      v-model:parent="filter.parent"
      v-model:type="filter.type"
      v-model:amount="filter.amount"
    />

    <VCard variant="flat" rounded="lg">
      <VCardText>
        <VDataTableServer
          v-model:page="page"
          v-model:items-per-page="itemsPerPage"
          :headers="[
            { title: 'Id', key: 'id' },
            { title: 'Автор', key: 'author' },
            { title: 'Счёт', key: 'account'  },
            { title: 'Категория', key: 'category' },
            { title: 'Сумма', key: 'amount' },
            { title: 'Дата', key: 'date' },
            { title: 'Тип', key: 'type' },
            { title: '', key: 'actions' },
          ]"
          :items="transactions"
          :items-length="totalItems"
          :loading="loading || deleting"
        >
          <template #item="{item}">
            <tr :class="{ 'bg-grey-lighten-3 text-disabled': item.isScheduled }">
              <td>{{item.id}}</td>
              <td>{{ item.author ? [item.author.firstName, item.author.lastName].filter(Boolean).join(' ') : item.userId }}</td>

              <td>
                <div class="d-flex flex-column py-2">
                  {{ item.account?.name }}

                  <template v-if="item.accountTo">
                    <span class="ml-8">
                      <VIcon icon="fa-solid fa-arrow-down" size="x-small" />
                    </span>

                    <span>{{ item.accountTo.name }}</span>
                  </template>
                </div>
              </td>

              <td>
                <template v-if="item.category">
                  {{ item.category.name }}
                </template>
              </td>

              <td :class="{'text-success': item.type === 'income', 'text-error': item.type === 'expense'}">
                {{ formatPriceMixin(item.amount) }}
              </td>

              <td>{{ $dayjs(item.date).format("DD MMM YYYY HH:mm") }}</td>

              <td>
                <VChip :color="{ income: 'success', expense: 'error', transfer: 'default' }[item.type]">
                  <template #prepend>
                    <VIcon v-if="item.type === 'income'" icon="fa-solid fa-arrow-trend-up" start size="small" />

                    <VIcon v-if="item.type === 'expense'" icon="fa-solid fa-arrow-trend-down" start size="small" />

                    <VIcon v-if="item.type === 'transfer'" icon="fa-solid fa-arrow-right-arrow-left" start size="small" />
                  </template>

                  {{ item.type }}
                </VChip>
              </td>

              <td>
                <VMenu>
                  <template #activator="{ props }">
                    <VBtn icon="fa-solid fa-ellipsis-vertical" variant="text" density="comfortable" v-bind="props" />
                  </template>

                  <VList>
                    <VListItem
                      title="Show"
                      :to="{ name: 'transaction', params: { transactionId: item.id } }"
                    />

                    <VListItem v-if="canEdit(item)" title="Delete" @click="deleteTransaction(item)" />
                  </VList>
                </VMenu>
              </td>
            </tr>
          </template>
        </VDataTableServer>
      </VCardText>
    </VCard>
  </div>
</template>

<script>
import TransactionsFilter from "@/pages/transactions/TransactionsFilter.vue"
import { authState } from '@/plugins/auth.js'
import UploadTransactions from "@/pages/transactions/UploadTransactions.vue"
import api from "@/plugins/api"

export default {
  name: 'Transactions',

  components: {
    UploadTransactions,
    TransactionsFilter
  },

  data: () => ({
    loading: false,
    loadingDownload: false,
    deleting: false,
    page: 1,
    itemsPerPage: 50,
    transactionRequestId: 0,

    filter: {
      startDate: undefined,
      endDate: undefined,
      account: undefined,
      category: undefined,
      parent: undefined,
      type: undefined,
      amount: undefined,
    },

    transactions: [],
    totalItems: 0
  }),

  computed: {
    canImport: () => authState.user?.isAdmin && authState.user.family?.role === 'owner',
    transactionQuery () {
      const take = Math.max(0, this.itemsPerPage)

      return {
        ...this.filter,
        skip: take * (this.page - 1),
        take
      }
    }
  },

  watch: {
    filter: {
      deep: true,
      flush: 'sync',
      handler () {
        this.page = 1
      }
    },

    transactionQuery () {
      return this.getTransactions()
    }
  },

  methods: {
    canEdit(item) {
      return authState.user?.family?.role === 'owner' || authState.user?.id === item.userId
    },

    async getTransactions() {
      const requestId = ++this.transactionRequestId
      const query = this.transactionQuery
      this.loading = true

      try {
        const { data } = await api.transactions.getAll(query)

        if (requestId !== this.transactionRequestId || query !== this.transactionQuery) return

        const lastPage = query.take > 0 ? Math.max(1, Math.ceil(data.count / query.take)) : 1
        this.totalItems = data.count

        if (this.page > lastPage) {
          this.page = lastPage
          return
        }

        this.transactions = data.transactions
      } finally {
        if (requestId === this.transactionRequestId) this.loading = false
      }
    },

    async downloadJson() {
      this.loadingDownload = true

      try {
        const { data } = await api.transactions.getAll(this.filter)

        const transactions = data.transactions.map(transaction => ({
          category: transaction.category?.name,
          amount: this.formatPriceMixin(transaction.amount),
          date: this.$dayjs(transaction.date).format("DD MMM YYYY"),
          type: transaction.type
        }))

        const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'transactions.json'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      } finally {
        this.loadingDownload = false
      }
    },

    async deleteTransaction (transaction) {
      this.deleting = true

      try {
        await api.transactions.delete(transaction.id)

        await this.getTransactions()
      } finally {
        this.deleting = false
      }
    }
  }
}
</script>

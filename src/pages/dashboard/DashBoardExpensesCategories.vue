<template>
  <VCard
    :loading="loading"
    variant="flat"
    rounded="lg"
    title="Категории расходов"
  >
    <template #append>
      <DateSelect
        type="button"
        :start-date="date"
        @update:start-date="date = $dayjs($event).format('YYYY-MM')"
      />
    </template>

    <VCardText>
      <div v-for="chart in charts" :key="chart.currency" class="mb-4">
        <h3 class="text-subtitle-1">{{ chart.currency }}</h3>
        <VueApexCharts :options="chart.options" :series="chart.series" height="280" />
      </div>
      <p v-if="!loading && !charts.length" class="text-medium-emphasis">Нет данных за выбранный период</p>
    </VCardText>
  </VCard>
</template>

<script>
import VueApexCharts from 'vue3-apexcharts'
import api from "@/plugins/api"
import { groupByCurrency } from "./currencyCharts.js"
import DateSelect from "@/components/DateSelect.vue"

export default {
  components: {
    DateSelect,
    VueApexCharts
  },

  data: () => ({
    loading: false,

    rows: [],
    date: undefined,
  }),

  computed: {
    charts() {
      return groupByCurrency(this.rows).map(({ currency, rows, format }) => ({
        currency,
        series: rows.map(row => Number(row.amount)),
        options: {
          chart: {
            id: 'expenses-categories-' + currency,
            type: 'polarArea',
            toolbar: { show: true },
            animations: {
              enabled: true,
              speed: 800,
              animateGradually: {
                enabled: true,
                delay: 150
              },
              dynamicAnimation: {
                enabled: true,
                speed: 350
              }
            }
          },
          labels: rows.map(row => row.categoryName),
          stroke: { width: 1 },
          yaxis: {
            labels: {
              formatter: format
            }
          },
          tooltip: {
            y: {
              formatter: format
            }
          },
          legend: { position: 'right' },
          plotOptions: {
            polarArea: {
              rings: { strokeWidth: 1 },
              spokes: { strokeWidth: 1 }
            }
          }
        }
      }))
    }
  },

  watch: {
    date: 'getExpensesCategories'
  },

  async created() {
    await this.getExpensesCategories()
  },

  methods: {
    async getExpensesCategories () {
      const date = this.date
      this.loading = true

      try {
        const { data } = await api.transactions.getExpensesCategories({ date })
        if (date === this.date) this.rows = data
      } finally {
        if (date === this.date) this.loading = false
      }
    }
  }
}
</script>


<template>
  <VCard
    :loading="loading"
    variant="flat"
    rounded="lg"
    title="Статистика баланса"
  >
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

export default {
  components: {
    VueApexCharts
  },

  data: () => ({
    loading: false,

    rows: []
  }),

  computed: {
    months: (vm) => Array.from({ length: 12 }, (_, i) =>
      vm.$dayjs().startOf('year').add(i, 'month').format('MMM')
    ),

    charts() {
      return groupByCurrency(this.rows).map(({ currency, rows, format }) => ({
        currency,
        series: this.buildSeries(rows),
        options: {
          chart: {
            id: 'yearly-income-expense-' + currency,
            type: 'bar',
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
          plotOptions: {
            bar: { horizontal: false, borderRadius: 4, columnWidth: '55%' }
          },
          dataLabels: { enabled: false },
          xaxis: {
            categories: this.months,
            title: { text: 'Месяц' },
          },
          yaxis: {
            title: { text: 'Сумма' },
            labels: {
              formatter: format
            }
          },
          tooltip: {
            y: {
              formatter: format
            }
          },
          fill: { opacity: 1 },
          legend: {
            position: 'top',
            horizontalAlign: 'left'
          },
        }
      }))
    }
  },

  async created() {
    await this.getBalanceStatistics()
  },

  methods: {
    buildSeries(rows) {
      const series = new Map()
      for (const { accountId, accountName, transactionType, monthIndex, amount } of rows) {
        const key = String(accountId ?? accountName) + ':' + transactionType
        if (!series.has(key)) {
          const type = transactionType === 'income' ? 'доход' : 'расход'
          series.set(key, { name: accountName + ' · ' + type, data: this.months.map(() => 0) })
        }
        const index = Number(monthIndex) - 1
        if (index >= 0 && index < this.months.length) series.get(key).data[index] = Number(amount)
      }
      return Array.from(series.values())
    },

    async getBalanceStatistics () {
      this.loading = true

      try {
        const { data } = await api.transactions.getBalanceStatistics()

        this.rows = data
      } finally {
        this.loading = false
      }
    }
  }
}
</script>


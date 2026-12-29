<template>
  <VCard
    :loading="loading"
    class="expenses-card"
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

    <section v-for="chart in charts" :key="chart.currency" class="currency-section">
      <VCardText>
        <h3 v-if="charts.length > 1" class="text-subtitle-1">{{ chart.currency }}</h3>

        <div class="chart-layout">
          <div class="chart-plot" aria-hidden="true">
            <VueApexCharts
              class="chart-canvas"
              type="polarArea"
              :options="chart.options"
              :series="chart.series"
              height="100%"
            />
          </div>

          <ul class="chart-legend">
            <li v-for="category in chart.categories" :key="category.id">
              <span class="legend-marker" :style="{ backgroundColor: category.color }" />
              <span>{{ category.name }} ({{ category.amount }})</span>
            </li>
          </ul>
        </div>
      </VCardText>

      <dl class="chart-summary">
        <div>
          <dt>Категорий</dt>
          <dd>{{ chart.categories.length }}</dd>
        </div>
        <div>
          <dt>Всего расходов</dt>
          <dd>{{ chart.total }}</dd>
        </div>
      </dl>
    </section>

    <VCardText v-if="!loading && !charts.length" class="text-medium-emphasis">
      Нет данных за выбранный период
    </VCardText>
  </VCard>
</template>

<script>
import VueApexCharts from 'vue3-apexcharts'
import api from "@/plugins/api"
import { groupByCurrency } from "./currencyCharts.js"
import DateSelect from "@/components/DateSelect.vue"

const categoryColors = [
  '#6940c3', '#ff6a4d', '#19a77a', '#ffb638',
  '#167ba1', '#0db8d1', '#2cc361', '#c4893a',
  '#de639b', '#7285d0', '#8b6c55', '#84943f'
]
const gridColor = 'rgba(var(--v-border-color), var(--v-border-opacity))'

export default {
  components: {
    DateSelect,
    VueApexCharts
  },

  data: (vm) => ({
    loading: false,
    rows: [],
    date: vm.$dayjs().format('YYYY-MM'),
    requestId: 0,
  }),

  computed: {
    charts() {
      return groupByCurrency(this.rows).map(({ currency, rows, format }) => {
        const series = rows.map(row => Number(row.amount))
        const categories = rows.map((row, index) => ({
          id: row.parentId,
          name: row.categoryName,
          amount: format(series[index]),
          color: categoryColors[index % categoryColors.length]
        }))

        return {
          currency,
          series,
          categories,
          total: format(series.reduce((total, amount) => total + amount, 0)),
          options: {
            chart: {
              toolbar: { show: false },
              parentHeightOffset: 0,
              foreColor: 'rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity))',
            },
            labels: categories.map(category => category.name),
            colors: categories.map(category => category.color),
            fill: { opacity: 0.9 },
            stroke: { width: 1, colors: ['#ffffff'] },
            dataLabels: { enabled: false },
            legend: { show: false },
            tooltip: {
              y: { formatter: format }
            },
            plotOptions: {
              polarArea: {
                rings: { strokeWidth: 1, strokeColor: gridColor },
                spokes: { strokeWidth: 1, connectorColors: gridColor }
              }
            }
          }
        }
      })
    }
  },

  watch: {
    date: { handler: 'getExpensesCategories', immediate: true }
  },

  methods: {
    async getExpensesCategories () {
      const requestId = ++this.requestId
      this.loading = true

      try {
        const { data } = await api.transactions.getExpensesCategories({ date: this.date })
        if (requestId === this.requestId) this.rows = data
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.expenses-card {
  container-type: inline-size;
}

@container (max-width: 430px) {
  .expenses-card :deep(.v-card-item) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "content" "append";
    row-gap: 4px;
  }

  .expenses-card :deep(.v-card-title) {
    white-space: normal;
  }

  .expenses-card :deep(.v-card-item__append) {
    padding-inline-start: 0;
  }
}

.currency-section + .currency-section {
  margin-top: 16px;
}

.chart-layout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 24px;
}

.chart-plot {
  position: relative;
  flex: 1 1 280px;
  min-width: 0;
  max-width: 420px;
  aspect-ratio: 1;
}

.chart-canvas {
  position: absolute;
  inset: 0;
}

.chart-legend {
  display: grid;
  flex: 1 1 280px;
  max-width: 420px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr));
  gap: 16px;
  padding: 0;
  list-style: none;
}

.chart-legend li {
  display: flex;
  align-items: baseline;
  gap: 8px;
  overflow-wrap: anywhere;
}

.legend-marker {
  flex: 0 0 10px;
  height: 10px;
  border-radius: 3px;
}

.chart-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: thin dashed v-bind(gridColor);
  text-align: center;
}

.chart-summary > div {
  padding: 14px 8px;
}

.chart-summary > div + div {
  border-inline-start: thin dashed v-bind(gridColor);
}

.chart-summary dt {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  font-size: 0.875rem;
}

.chart-summary dd {
  margin-top: 6px;
  font-size: 1.375rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}
</style>

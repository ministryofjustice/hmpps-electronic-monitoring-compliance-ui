import { Chart } from 'chart.js/auto'
import type { ChartConfiguration } from 'chart.js'

type MetricChartData = {
  unit: string
  from: string
  to: string
  period: string | null
  datapoints: {
    timestamp: string
    value: number | null
  }[]
}

const timestampFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

const formatTimestamp = (timestamp: number): string => timestampFormatter.format(new Date(timestamp))

type ChartDatapoint = {
  x: number
  y: number | null
}

export default function initialiseMetricChart(): Chart<'line', ChartDatapoint[]> | undefined {
  const canvas = document.querySelector<HTMLCanvasElement>('#metric-chart')

  if (!canvas?.dataset.metric) {
    return undefined
  }

  const metric: MetricChartData = JSON.parse(canvas.dataset.metric)
  const isPercentage = metric.unit === 'PERCENTAGE'

  const formatValue = (value: number | string): string => (isPercentage ? `${value}%` : `${value}`)

  const configuration: ChartConfiguration<'line', ChartDatapoint[]> = {
    type: 'line',
    data: {
      datasets: [
        {
          label: canvas.dataset.metricName,
          data: metric.datapoints.map(datapoint => ({
            x: Date.parse(datapoint.timestamp),
            y: datapoint.value,
          })),
          borderColor: '#1d70b8',
          backgroundColor: '#1d70b8',
          borderWidth: 2,
          pointRadius: 2,
          pointHoverRadius: 5,
          showLine: metric.period !== null,
          spanGaps: false,
          tension: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      scales: {
        x: {
          type: 'linear',
          min: Date.parse(metric.from),
          max: Date.parse(metric.to),
          title: {
            display: true,
            text: 'Time (UTC)',
          },
          ticks: {
            maxTicksLimit: 8,
            callback: value => formatTimestamp(Number(value)),
          },
        },
        y: {
          ...(isPercentage ? { min: 0, max: 100 } : {}),
          ticks: {
            callback: value => formatValue(value),
          },
        },
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            title: items => formatTimestamp(items[0].parsed.x),
            label: item => (item.parsed.y === null ? 'No data' : formatValue(item.parsed.y)),
          },
        },
      },
    },
  }

  return new Chart(canvas, configuration)
}

export type MetricDatapoint = {
  timestamp: string
  value: number | null
}

export type MetricResult = {
  metricId: string
  activationId: number
  unit: string
  from: string
  to: string
  period: string | null
  datapoints: Array<MetricDatapoint>
}

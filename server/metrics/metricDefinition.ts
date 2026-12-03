export type MetricDimension = {
  name: string
  displayName: string
}

export type MetricDefinition = {
  id: string
  name: string
  unit: string
  dimensions: MetricDimension[]
}

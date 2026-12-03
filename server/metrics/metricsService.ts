import ComplianceApiClient from '../data/complianceApiClient'
import { MetricDefinition } from './metricDefinition'
import { MetricQuery } from './metricQuery'
import { MetricResult } from './metricResult'

export default class MetricsService {
  constructor(private readonly complianceApiClient: ComplianceApiClient) {}

  getMetrics(): Promise<MetricDefinition[]> {
    return this.complianceApiClient.getMetrics()
  }

  getMetric(query: MetricQuery): Promise<MetricResult> {
    return this.complianceApiClient.getMetric(query)
  }
}

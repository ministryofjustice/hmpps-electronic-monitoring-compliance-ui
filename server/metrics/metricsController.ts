import { RequestHandler } from 'express'
import MetricsService from './metricsService'
import { MetricDefinition } from './metricDefinition'
import MetricsQueryParser from './metricQueryParser'
import metricPeriods from './metricPeriod'

class MetricsController {
  private queryParser = new MetricsQueryParser()

  constructor(private readonly metricsService: MetricsService) {}

  view: RequestHandler = async (req, res) => {
    const metrics = await this.metricsService.getMetrics()
    const submitted = req.query.view === 'true'
    const query = submitted ? this.queryParser.parse(req.query) : undefined

    const result = query?.ok ? await this.metricsService.getMetric(query.data) : undefined

    res.render('pages/metrics/index', {
      metricOptions: this.getMetricOptions(metrics, typeof req.query.metricId === 'string' ? req.query.metricId : ''),
      periodOptions: this.getPeriodOptions(typeof req.query.period === 'string' ? req.query.period : ''),
      validationErrors: query && !query.ok ? query.error : undefined,
      activationId: typeof req.query.activationId === 'string' ? req.query.activationId : '',
      from: typeof req.query.from === 'string' ? req.query.from : '',
      to: typeof req.query.to === 'string' ? req.query.to : '',
      selectedMetric: metrics.find(metric => metric.id === result?.metricId),
      result,
    })
  }

  private getMetricOptions(metrics: Array<MetricDefinition>, selectedMetric: string) {
    return [
      { value: '', text: 'Select a metric' },
      ...metrics.map(metric => ({ value: metric.id, text: metric.name, selected: metric.id === selectedMetric })),
    ]
  }

  private getPeriodOptions(selectedPeriod: string) {
    return [...metricPeriods.map(period => ({ ...period, selected: period.value === selectedPeriod }))]
  }
}

export default MetricsController

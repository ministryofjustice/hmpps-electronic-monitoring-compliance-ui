import type { ParsedQs } from 'qs'
import type { MetricQuery } from './metricQuery'
import type Result from '../types/result'
import metricPeriods from './metricPeriod'

type QueryParam = ParsedQs[string]

type MetricQueryErrors = Partial<Record<keyof MetricQuery, string>>

type MetricQueryParseResult = Result<MetricQuery, MetricQueryErrors>

class MetricQueryParser {
  parse(query: ParsedQs): MetricQueryParseResult {
    const from = this.parseFrom(query.from)
    const to = this.parseTo(query.to)
    const activationId = this.parseActivationId(query.activationId)
    const period = this.parsePeriod(query.period)
    const metricId = this.parseMetricId(query.metricId)

    const errors: MetricQueryErrors = {}

    if (!from.ok) {
      errors.from = from.error
    }

    if (!to.ok) {
      errors.to = to.error
    }

    if (!activationId.ok) {
      errors.activationId = activationId.error
    }

    if (!period.ok) {
      errors.period = period.error
    }

    if (!metricId.ok) {
      errors.metricId = metricId.error
    }

    if (from.ok && to.ok && from.data >= to.data) {
      errors.to = 'To date must be after from date'
    }

    if (!from.ok || !to.ok || !activationId.ok || !period.ok || !metricId.ok || Object.keys(errors).length > 0) {
      return { ok: false, error: errors }
    }

    return {
      ok: true,
      data: {
        from: from.data,
        to: to.data,
        activationId: activationId.data,
        ...(period.data ? { period: period.data } : {}),
        metricId: metricId.data,
      },
    }
  }

  private parseFrom(value: QueryParam): Result<string, string> {
    return this.parseDateTime(value, 'Enter a valid from date')
  }

  private parseTo(value: QueryParam): Result<string, string> {
    return this.parseDateTime(value, 'Enter a valid to date')
  }

  private parseDateTime(value: QueryParam, errorMessage: string): Result<string, string> {
    if (typeof value !== 'string') {
      return { ok: false, error: errorMessage }
    }

    const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::(\d{2}))?$/.exec(value)

    if (!match) {
      return { ok: false, error: errorMessage }
    }

    const [, dateTime, seconds = '00'] = match
    const isoDateTime = `${dateTime}:${seconds}.000Z`
    const date = new Date(isoDateTime)

    if (Number.isNaN(date.getTime()) || date.toISOString() !== isoDateTime) {
      return { ok: false, error: errorMessage }
    }

    return { ok: true, data: isoDateTime }
  }

  private parseActivationId(value: QueryParam): Result<string, string> {
    if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) {
      return { ok: false, error: 'Enter a valid activation ID' }
    }

    return { ok: true, data: value.trim() }
  }

  private parsePeriod(value: QueryParam): Result<string | null, string> {
    if (value === undefined || value === '') {
      return { ok: true, data: null }
    }

    if (typeof value !== 'string') {
      return { ok: false, error: 'Enter a valid period' }
    }

    if (!metricPeriods.some(period => period.value === value)) {
      return { ok: false, error: 'Enter a valid period' }
    }

    return { ok: true, data: value }
  }

  private parseMetricId(value: QueryParam): Result<string, string> {
    if (typeof value !== 'string') {
      return { ok: false, error: 'Enter a valid metric ID' }
    }

    if (value.trim() === '') {
      return { ok: false, error: 'Enter a valid metric ID' }
    }

    return { ok: true, data: value.trim() }
  }
}

export type { MetricQueryErrors, MetricQueryParseResult }
export default MetricQueryParser

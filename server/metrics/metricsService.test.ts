import ComplianceApiClient from '../data/complianceApiClient'
import MetricsService from './metricsService'
import type { MetricDefinition } from './metricDefinition'
import type { MetricQuery } from './metricQuery'
import type { MetricResult } from './metricResult'
import { AuthenticationClient } from '../data'

jest.mock('../data/complianceApiClient')

describe('MetricsService', () => {
  let mockAuthenticationClient: jest.Mocked<AuthenticationClient>
  let mockRestClient: jest.Mocked<ComplianceApiClient>
  let service: MetricsService

  beforeEach(() => {
    mockAuthenticationClient = {
      getToken: jest.fn().mockResolvedValue('test-system-token'),
    } as unknown as jest.Mocked<AuthenticationClient>
    mockRestClient = new ComplianceApiClient(mockAuthenticationClient) as jest.Mocked<ComplianceApiClient>
    service = new MetricsService(mockRestClient)
  })

  describe('getMetrics', () => {
    it('should return available metric definitions', async () => {
      const metrics: MetricDefinition[] = [
        {
          id: 'battery-percentage',
          name: 'Battery percentage',
          unit: 'PERCENTAGE',
          dimensions: [
            {
              name: 'activationId',
              displayName: 'Device activation ID',
            },
          ],
        },
      ]

      mockRestClient.getMetrics.mockResolvedValue(metrics)

      expect(await service.getMetrics()).toEqual(metrics)
      expect(mockRestClient.getMetrics).toHaveBeenCalledTimes(1)
    })
  })

  describe('getMetric', () => {
    it('should return the requested metric', async () => {
      const query: MetricQuery = {
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:00.000Z',
        to: '2026-12-03T10:02:00.000Z',
        period: 'PT1M',
      }

      const result: MetricResult = {
        metricId: 'battery-percentage',
        activationId: 12345,
        unit: 'PERCENTAGE',
        from: query.from,
        to: query.to,
        period: 'PT1M',
        datapoints: [
          {
            timestamp: '2026-12-03T10:00:00Z',
            value: 25,
          },
          {
            timestamp: '2026-12-03T10:01:00Z',
            value: null,
          },
        ],
      }

      mockRestClient.getMetric.mockResolvedValue(result)

      expect(await service.getMetric(query)).toEqual(result)
      expect(mockRestClient.getMetric).toHaveBeenCalledWith(query)
    })
  })
})

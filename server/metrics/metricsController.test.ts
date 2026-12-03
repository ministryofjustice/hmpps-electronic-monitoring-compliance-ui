import createMockRequest from '../testutils/createMockRequest'
import createMockResponse from '../testutils/createMockResponse'
import MetricsController from './metricsController'
import MetricsService from './metricsService'
import type { MetricDefinition } from './metricDefinition'
import ComplianceApiClient from '../data/complianceApiClient'
import { AuthenticationClient } from '../data'

jest.mock('../data/complianceApiClient')

describe('MetricsController', () => {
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

  const validQuery = {
    metricId: 'battery-percentage',
    activationId: '12345',
    from: '2026-12-03T10:00',
    to: '2026-12-03T11:00',
    period: 'PT5M',
    view: 'true',
  }

  let mockAuthenticationClient: jest.Mocked<AuthenticationClient>
  let mockRestClient: jest.Mocked<ComplianceApiClient>
  let metricsService: MetricsService
  let controller: MetricsController

  beforeEach(() => {
    mockAuthenticationClient = {
      getToken: jest.fn().mockResolvedValue('test-system-token'),
    } as unknown as jest.Mocked<AuthenticationClient>
    mockRestClient = new ComplianceApiClient(mockAuthenticationClient) as jest.Mocked<ComplianceApiClient>
    metricsService = new MetricsService(mockRestClient)

    mockRestClient.getMetrics.mockResolvedValue(metrics)

    controller = new MetricsController(metricsService)
  })

  describe('view', () => {
    it('should retrieve available metrics', async () => {
      // Given an empty request
      const req = createMockRequest()
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the metrics service should have been called
      expect(mockRestClient.getMetrics).toHaveBeenCalledTimes(1)
    })

    it('should render the metrics page', async () => {
      // Given an empty request
      const req = createMockRequest()
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the metrics page should be rendered
      expect(res.render).toHaveBeenCalledWith('pages/metrics/index', expect.any(Object))
    })

    it('should not display validation errors on initial load', async () => {
      // Given an empty request
      const req = createMockRequest()
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the validation errors should not be displayed
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          validationErrors: undefined,
          activationId: '',
          from: '',
          to: '',
        }),
      )
    })

    it('should populate the metric options', async () => {
      // Given an empty request
      const req = createMockRequest()
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the metric options should be populated
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          metricOptions: [
            {
              value: '',
              text: 'Select a metric',
            },
            {
              value: 'battery-percentage',
              text: 'Battery percentage',
              selected: false,
            },
          ],
        }),
      )
    })

    it('should populate the period options', async () => {
      // Given an empty request
      const req = createMockRequest()
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the period options should be populated
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          periodOptions: [
            { value: '', text: 'Raw datapoints', selected: true },
            { value: 'PT1M', text: '1 minute', selected: false },
            { value: 'PT5M', text: '5 minutes', selected: false },
            { value: 'PT15M', text: '15 minutes', selected: false },
            { value: 'PT30M', text: '30 minutes', selected: false },
            { value: 'PT1H', text: '1 hour', selected: false },
          ],
        }),
      )
    })

    it('should validate a submitted empty form', async () => {
      // Given an request with empty query parameters
      const req = createMockRequest({
        query: {
          metricId: '',
          activationId: '',
          from: '',
          to: '',
          period: '',
          view: 'true',
        },
      })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the validation errors should be displayed
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          validationErrors: {
            metricId: 'Enter a valid metric ID',
            activationId: 'Enter a valid activation ID',
            from: 'Enter a valid from date',
            to: 'Enter a valid to date',
          },
        }),
      )
    })

    it('should not display validation errors for a valid query', async () => {
      // Given an request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then no validation errors should be displayed
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          validationErrors: undefined,
        }),
      )
    })

    it('should preserve the submitted form values', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the submitted form values should be preserved
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          activationId: validQuery.activationId,
          from: validQuery.from,
          to: validQuery.to,
        }),
      )
    })

    it('should preserve form values when validation fails', async () => {
      // Given a request with an invalid activation ID
      const req = createMockRequest({
        query: {
          ...validQuery,
          activationId: '',
        },
      })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the form values and validation errors should be preserved
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          activationId: '',
          from: validQuery.from,
          to: validQuery.to,
          validationErrors: {
            activationId: 'Enter a valid activation ID',
          },
        }),
      )
    })

    it('should select the submitted metric', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      await controller.view(req, res, next)

      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          metricOptions: expect.arrayContaining([
            {
              value: 'battery-percentage',
              text: 'Battery percentage',
              selected: true,
            },
          ]),
        }),
      )
    })

    it('should select the submitted period', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      await controller.view(req, res, next)

      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          periodOptions: expect.arrayContaining([
            {
              value: 'PT5M',
              text: '5 minutes',
              selected: true,
            },
            {
              value: '',
              text: 'Raw datapoints',
              selected: false,
            },
          ]),
        }),
      )
    })

    it('should handle non-string query parameters', async () => {
      // Given a request with non-string query parameters
      const req = createMockRequest({
        query: {
          metricId: ['battery-percentage'],
          activationId: ['12345'],
          from: ['2026-12-03T10:00'],
          to: ['2026-12-03T11:00'],
          period: ['PT5M'],
          view: 'true',
        },
      })
      const res = createMockResponse()
      const next = jest.fn()

      await controller.view(req, res, next)

      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          activationId: '',
          from: '',
          to: '',
          validationErrors: {
            metricId: 'Enter a valid metric ID',
            activationId: 'Enter a valid activation ID',
            from: 'Enter a valid from date',
            to: 'Enter a valid to date',
            period: 'Enter a valid period',
          },
        }),
      )
    })

    it('should handle an empty list of available metrics', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      // And the metrics service returns an empty list of available metrics
      mockRestClient.getMetrics.mockResolvedValue([])

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the response should render the index page with an empty metric options list
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          metricOptions: [
            {
              value: '',
              text: 'Select a metric',
            },
          ],
        }),
      )
    })

    it('should propagate unexpected API errors', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      // And the metrics service will throw an error
      mockRestClient.getMetrics.mockRejectedValue(new Error('API unavailable'))

      await expect(controller.view(req, res, next)).rejects.toThrow('API unavailable')

      expect(res.render).not.toHaveBeenCalled()
    })
  })
})

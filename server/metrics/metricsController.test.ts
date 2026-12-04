import createMockRequest from '../testutils/createMockRequest'
import createMockResponse from '../testutils/createMockResponse'
import MetricsController from './metricsController'
import MetricsService from './metricsService'
import type { MetricDefinition } from './metricDefinition'
import ComplianceApiClient from '../data/complianceApiClient'
import { AuthenticationClient } from '../data'
import type { MetricResult } from './metricResult'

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

  const metricResult: MetricResult = {
    metricId: 'battery-percentage',
    activationId: 12345,
    unit: 'PERCENTAGE',
    from: '2026-12-03T10:00:00.000Z',
    to: '2026-12-03T10:03:00.000Z',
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
      {
        timestamp: '2026-12-03T10:02:00Z',
        value: 0,
      },
    ],
  }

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
    mockRestClient.getMetric.mockResolvedValue(metricResult)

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

    it('should not retrieve metric datapoints on initial load', async () => {
      // Given a request with no query parameters
      const req = createMockRequest()
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the metrics service should not be called
      expect(mockRestClient.getMetric).not.toHaveBeenCalled()

      // And the response should render the index page with undefined result, selectedMetric, and validationErrors
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          result: undefined,
          selectedMetric: undefined,
          validationErrors: undefined,
        }),
      )
    })

    it('should not retrieve metric datapoints when the form has not been submitted', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({
        query: {
          ...validQuery,
          view: 'false',
        },
      })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called with view set to 'false'
      await controller.view(req, res, next)

      // Then the metrics service should not be called
      expect(mockRestClient.getMetric).not.toHaveBeenCalled()

      // And the response should render the index page without data
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          result: undefined,
          selectedMetric: undefined,
          validationErrors: undefined,
        }),
      )
    })

    it('should not retrieve metric datapoints when validation fails', async () => {
      // Given a request with invalid query parameters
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

      // Then the metrics service should not be called
      expect(mockRestClient.getMetric).not.toHaveBeenCalled()

      // And the response should render the index page with validation errors
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          result: undefined,
          selectedMetric: undefined,
          validationErrors: {
            activationId: 'Enter a valid activation ID',
          },
        }),
      )
    })

    it('should retrieve metric datapoints using the parsed query', async () => {
      // Given a request with invalid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the metrics service should be called with the parsed query
      expect(mockRestClient.getMetric).toHaveBeenCalledTimes(1)

      // And the response should render the index page with the metric result
      expect(mockRestClient.getMetric).toHaveBeenCalledWith({
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:00.000Z',
        to: '2026-12-03T11:00:00.000Z',
        period: 'PT5M',
      })
    })

    it('should retrieve raw metric datapoints when no period is selected', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({
        query: {
          ...validQuery,
          period: '',
        },
      })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the metrics service should be called with the raw metric query
      expect(mockRestClient.getMetric).toHaveBeenCalledWith({
        metricId: 'battery-percentage',
        activationId: '12345',
        from: '2026-12-03T10:00:00.000Z',
        to: '2026-12-03T11:00:00.000Z',
      })
    })

    it('should render the metric result and selected metric', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      // When the controller view method is called
      await controller.view(req, res, next)

      // Then the response should render the index page with the metric result and selected metric
      expect(res.render).toHaveBeenCalledWith(
        'pages/metrics/index',
        expect.objectContaining({
          result: metricResult,
          selectedMetric: metrics[0],
          validationErrors: undefined,
        }),
      )
    })

    it('should propagate metric retrieval errors', async () => {
      // Given a request with valid query parameters
      const req = createMockRequest({ query: validQuery })
      const res = createMockResponse()
      const next = jest.fn()

      // And the api returns an error
      mockRestClient.getMetric.mockRejectedValue(new Error('API unavailable'))

      // When the controller view method is called
      // Then the controller should throw an error
      await expect(controller.view(req, res, next)).rejects.toThrow('API unavailable')

      // Then the next function should not be called
      expect(res.render).not.toHaveBeenCalled()
    })
  })
})

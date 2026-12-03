import nock from 'nock'
import type { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import config from '../config'
import ComplianceApiClient from './complianceApiClient'

describe('ComplianceApiClient', () => {
  let complianceApiClient: ComplianceApiClient
  let mockAuthenticationClient: jest.Mocked<AuthenticationClient>

  beforeEach(() => {
    mockAuthenticationClient = {
      getToken: jest.fn().mockResolvedValue('test-system-token'),
    } as unknown as jest.Mocked<AuthenticationClient>

    complianceApiClient = new ComplianceApiClient(mockAuthenticationClient)
  })

  afterEach(() => {
    nock.cleanAll()
    jest.resetAllMocks()
  })

  describe('getRuleConfiguration', () => {
    it('should get a rule configuration using a system token', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/rule-configurations/d922503c-886c-4e3d-bf66-0cf76a5bf5de')
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(200, {
          id: 'd922503c-886c-4e3d-bf66-0cf76a5bf5de',
          ruleId: 'BATTERY_LEVEL',
          ruleVersion: 1,
          revision: 1,
          parameters: {
            threshold: 20,
          },
          status: 'PUBLISHED',
          summary: {
            compliant: 0,
            nonCompliant: 0,
            noData: 0,
            deactivated: 0,
          },
        })

      const response = await complianceApiClient.getRuleConfiguration('d922503c-886c-4e3d-bf66-0cf76a5bf5de')

      expect(response).toEqual({
        id: 'd922503c-886c-4e3d-bf66-0cf76a5bf5de',
        ruleId: 'BATTERY_LEVEL',
        ruleVersion: 1,
        revision: 1,
        parameters: {
          threshold: 20,
        },
        status: 'PUBLISHED',
        summary: {
          compliant: 0,
          nonCompliant: 0,
          noData: 0,
          deactivated: 0,
        },
      })
    })
  })

  describe('getRuleConfigurationDraft', () => {
    it('should get a rule configuration draft using a system token', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/rule-configurations/d922503c-886c-4e3d-bf66-0cf76a5bf5de/draft')
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(200, {
          id: 'a794058b-720b-47ef-af58-814050774b4f',
          ruleId: 'BATTERY_LEVEL',
          ruleVersion: 1,
          revision: 2,
          parameters: {
            threshold: 50,
          },
          status: 'DRAFT',
          summary: null,
        })

      const response = await complianceApiClient.getRuleConfigurationDraft('d922503c-886c-4e3d-bf66-0cf76a5bf5de')

      expect(response).toEqual({
        id: 'a794058b-720b-47ef-af58-814050774b4f',
        ruleId: 'BATTERY_LEVEL',
        ruleVersion: 1,
        revision: 2,
        parameters: {
          threshold: 50,
        },
        status: 'DRAFT',
        summary: null,
      })
    })

    it('should return null when no draft exists', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/rule-configurations/d922503c-886c-4e3d-bf66-0cf76a5bf5de/draft')
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(404)

      const response = await complianceApiClient.getRuleConfigurationDraft('d922503c-886c-4e3d-bf66-0cf76a5bf5de')

      expect(response).toBeNull()
    })
  })

  describe('getRuleConfigurations', () => {
    it('should get rule configurations using a system token', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/rule-configurations')
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(200, [
          {
            id: 'a794058b-720b-47ef-af58-814050774b4f',
            ruleId: 'BATTERY_LEVEL',
            ruleVersion: 1,
            revision: 1,
            parameters: {
              threshold: 20,
            },
          },
        ])

      const response = await complianceApiClient.getRuleConfigurations()

      expect(response).toEqual([
        {
          id: 'a794058b-720b-47ef-af58-814050774b4f',
          ruleId: 'BATTERY_LEVEL',
          ruleVersion: 1,
          revision: 1,
          parameters: {
            threshold: 20,
          },
        },
      ])
    })
  })

  describe('getDeviceComplianceList', () => {
    it('should get device compliance using a system token', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/device-compliance')
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(200, {
          summary: {
            compliant: 1,
            deactivated: 0,
            nonCompliant: 0,
          },
          devices: [
            {
              deviceId: 1,
              status: 'ACTIVATED',
              state: 'COMPLIANT',
            },
          ],
        })

      const response = await complianceApiClient.getDeviceComplianceList()

      expect(response).toEqual({
        summary: {
          compliant: 1,
          deactivated: 0,
          nonCompliant: 0,
        },
        devices: [
          {
            deviceId: 1,
            status: 'ACTIVATED',
            state: 'COMPLIANT',
          },
        ],
      })
    })
  })

  describe('getDeviceCompliance', () => {
    it('should get device compliance by id using a system token', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/device-compliance/d4d854e9-4538-46c2-bf3d-6b0b81d07cae')
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(200, {
          deviceId: 1814,
          status: 'ACTIVATED',
          state: 'COMPLIANT',
          stateChangedAt: '2026-09-20T12:00:00Z',
          rules: [
            {
              ruleId: 'BATTERY_LEVEL',
              ruleVersion: 1,
              state: 'COMPLIANT',
              stateChangedAt: '2026-09-20T12:00:00Z',
            },
          ],
        })

      const response = await complianceApiClient.getDeviceCompliance('d4d854e9-4538-46c2-bf3d-6b0b81d07cae')

      expect(response).toEqual({
        deviceId: 1814,
        status: 'ACTIVATED',
        state: 'COMPLIANT',
        stateChangedAt: '2026-09-20T12:00:00Z',
        rules: [
          {
            ruleId: 'BATTERY_LEVEL',
            ruleVersion: 1,
            state: 'COMPLIANT',
            stateChangedAt: '2026-09-20T12:00:00Z',
          },
        ],
      })
    })
  })

  describe('createRuleConfigurationDraft', () => {
    it('should create a rule configuration draft using a system token', async () => {
      const requestBody = {
        parameters: {
          threshold: 50,
        },
      }

      nock(config.apis.complianceApi.url)
        .post('/v1/rule-configurations/d922503c-886c-4e3d-bf66-0cf76a5bf5de/draft', requestBody)
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(201, {
          id: 'a794058b-720b-47ef-af58-814050774b4f',
          ruleId: 'BATTERY_LEVEL',
          ruleVersion: 1,
          revision: 2,
          parameters: {
            threshold: 50,
          },
          status: 'DRAFT',
          summary: {
            compliant: 0,
            nonCompliant: 0,
            noData: 0,
            deactivated: 0,
          },
        })

      const response = await complianceApiClient.createRuleConfigurationDraft(
        'd922503c-886c-4e3d-bf66-0cf76a5bf5de',
        requestBody,
      )

      expect(response).toEqual({
        id: 'a794058b-720b-47ef-af58-814050774b4f',
        ruleId: 'BATTERY_LEVEL',
        ruleVersion: 1,
        revision: 2,
        parameters: {
          threshold: 50,
        },
        status: 'DRAFT',
        summary: {
          compliant: 0,
          nonCompliant: 0,
          noData: 0,
          deactivated: 0,
        },
      })
    })
  })

  describe('updateRuleConfigurationDraft', () => {
    it('should update a draft using a system token', async () => {
      const id = 'a794058b-720b-47ef-af58-814050774b4f'

      const requestBody = {
        parameters: {
          threshold: 50,
        },
      }

      const updated = {
        id,
        ruleId: 'BATTERY_LEVEL',
        ruleVersion: 1,
        revision: 2,
        parameters: {
          threshold: 50,
        },
        status: 'DRAFT',
        summary: null,
      }

      nock(config.apis.complianceApi.url)
        .put(`/v1/rule-configurations/${id}`, requestBody)
        .matchHeader('authorization', 'Bearer test-system-token')
        .reply(200, updated)

      const response = await complianceApiClient.updateRuleConfigurationDraft(id, requestBody)

      expect(response).toEqual(updated)
    })
  })

  describe('getMetrics', () => {
    it('should retrieve available metrics', async () => {
      const metrics = [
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

      nock(config.apis.complianceApi.url).get('/v1/metrics').reply(200, metrics)

      expect(await complianceApiClient.getMetrics()).toEqual(metrics)
    })
  })

  describe('getMetric', () => {
    const query = {
      metricId: 'battery-percentage',
      activationId: '12345',
      from: '2026-12-03T10:00:00.000Z',
      to: '2026-12-03T10:02:00.000Z',
    }

    const result = {
      metricId: 'battery-percentage',
      activationId: 12345,
      unit: 'PERCENTAGE',
      from: query.from,
      to: query.to,
      period: null,
      datapoints: [
        {
          timestamp: '2026-12-03T10:00:15Z',
          value: 25,
        },
      ],
    }

    it('should retrieve raw metric datapoints', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/metrics/battery-percentage')
        .query({
          activationId: query.activationId,
          from: query.from,
          to: query.to,
        })
        .reply(200, result)

      expect(await complianceApiClient.getMetric(query)).toEqual(result)
    })

    it('should retrieve sampled metric datapoints', async () => {
      const sampledResult = {
        ...result,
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

      nock(config.apis.complianceApi.url)
        .get('/v1/metrics/battery-percentage')
        .query({
          activationId: query.activationId,
          from: query.from,
          to: query.to,
          period: 'PT1M',
        })
        .reply(200, sampledResult)

      expect(
        await complianceApiClient.getMetric({
          ...query,
          period: 'PT1M',
        }),
      ).toEqual(sampledResult)
    })

    it('should omit an empty period from the API request', async () => {
      nock(config.apis.complianceApi.url)
        .get('/v1/metrics/battery-percentage')
        .query({
          activationId: query.activationId,
          from: query.from,
          to: query.to,
        })
        .reply(200, result)

      expect(
        await complianceApiClient.getMetric({
          ...query,
          period: '',
        }),
      ).toEqual(result)
    })
  })
})

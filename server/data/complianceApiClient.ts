import { RestClient, asSystem } from '@ministryofjustice/hmpps-rest-client'
import type { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import { RuleConfigurationSummary } from '../types/ruleConfigurationSummary'
import config from '../config'
import logger from '../../logger'
import { DeviceComplianceList } from '../types/deviceComplianceList'
import { DeviceCompliance } from '../types/deviceCompliance'
import { RuleConfiguration } from '../types/ruleConfiguration'
import { RuleConfigurationRequest } from '../types/ruleConfigurationRequest'
import { MetricDefinition } from '../metrics/metricDefinition'
import { MetricQuery } from '../metrics/metricQuery'
import { MetricResult } from '../metrics/metricResult'

export default class ComplianceApiClient extends RestClient {
  constructor(authenticationClient: AuthenticationClient) {
    super('Electronic Monitoring Compliance API', config.apis.complianceApi, logger, authenticationClient)
  }

  async createRuleConfigurationDraft(id: string, request: RuleConfigurationRequest): Promise<RuleConfiguration> {
    return this.post<RuleConfiguration>(
      {
        path: `/v1/rule-configurations/${id}/draft`,
        data: request,
      },
      asSystem(),
    )
  }

  async getDeviceCompliance(id: string): Promise<DeviceCompliance> {
    return this.get<DeviceCompliance>(
      {
        path: `/v1/device-compliance/${id}`,
      },
      asSystem(),
    )
  }

  async getDeviceComplianceList(): Promise<DeviceComplianceList> {
    return this.get<DeviceComplianceList>(
      {
        path: '/v1/device-compliance',
      },
      asSystem(),
    )
  }

  async getRuleConfiguration(id: string): Promise<RuleConfiguration> {
    return this.get<RuleConfiguration>(
      {
        path: `/v1/rule-configurations/${id}`,
      },
      asSystem(),
    )
  }

  async getRuleConfigurationDraft(id: string): Promise<RuleConfiguration | null> {
    try {
      return await this.get<RuleConfiguration>(
        {
          path: `/v1/rule-configurations/${id}/draft`,
        },
        asSystem(),
      )
    } catch (error) {
      if ((error as { responseStatus?: number }).responseStatus === 404) {
        return null
      }

      throw error
    }
  }

  async getRuleConfigurations(): Promise<RuleConfigurationSummary[]> {
    return this.get<RuleConfigurationSummary[]>(
      {
        path: '/v1/rule-configurations',
      },
      asSystem(),
    )
  }

  async updateRuleConfigurationDraft(id: string, request: RuleConfigurationRequest): Promise<RuleConfiguration> {
    return this.put<RuleConfiguration>(
      {
        path: `/v1/rule-configurations/${id}`,
        data: request,
      },
      asSystem(),
    )
  }

  getMetrics(): Promise<MetricDefinition[]> {
    return this.get(
      {
        path: '/v1/metrics',
      },
      asSystem(),
    )
  }

  getMetric(query: MetricQuery): Promise<MetricResult> {
    return this.get(
      {
        path: `/v1/metrics/${encodeURIComponent(query.metricId)}`,
        query: {
          activationId: query.activationId,
          from: query.from,
          to: query.to,
          ...(query.period ? { period: query.period } : {}),
        },
      },
      asSystem(),
    )
  }
}

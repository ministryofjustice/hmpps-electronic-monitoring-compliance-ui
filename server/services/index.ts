import { AuditServiceFactory } from '@ministryofjustice/hmpps-audit-client'
import { dataAccess } from '../data'
import logger from '../../logger'
import config from '../config'
import RuleConfigurationService from './ruleConfigurationService'
import DeviceComplianceService from './deviceComplianceService'
import MetricsService from '../metrics/metricsService'

export const services = () => {
  const { applicationInfo, complianceApiClient } = dataAccess()

  const auditService = AuditServiceFactory.createInstance(config.sqs.audit, logger)

  return {
    applicationInfo,
    auditService,
    deviceComplianceService: new DeviceComplianceService(complianceApiClient),
    ruleConfigurationService: new RuleConfigurationService(complianceApiClient),
    metricsService: new MetricsService(complianceApiClient),
  }
}

export type Services = ReturnType<typeof services>

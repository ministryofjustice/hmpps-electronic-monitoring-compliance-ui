import * as govukFrontend from 'govuk-frontend'
import * as mojFrontend from '@ministryofjustice/frontend'
import initialiseMetricChart from './metricChart'

govukFrontend.initAll()
mojFrontend.initAll()

initialiseMetricChart()

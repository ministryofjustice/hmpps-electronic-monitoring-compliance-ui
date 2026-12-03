import { Router } from 'express'
import MetricsController from './metricsController'
import { Services } from '../services'

const metricRoutes = ({ metricsService }: Services): Router => {
  const router = Router()
  const metricsController = new MetricsController(metricsService)

  router.get('/', metricsController.view)

  return router
}

export default metricRoutes

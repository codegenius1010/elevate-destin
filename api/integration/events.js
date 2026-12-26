// Vercel serverless function: POST /api/integration/events. Disabled unless INTEGRATION_MODE=mock on a preview.
import { createEndpoint } from '../../server/integration/endpoint.js'

export const POST = createEndpoint()

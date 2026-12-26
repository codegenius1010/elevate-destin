// Vercel serverless function: POST /api/podcast-guest (podcast guest applications).
import { cleanGuest, deliverGuest } from '../server/podcast/guest.js'
import { createFormHandler } from '../server/submission.js'

export default createFormHandler({ name: 'podcast-guest', clean: cleanGuest, deliver: (lead) => deliverGuest(lead) })

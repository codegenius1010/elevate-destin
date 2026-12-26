// Vercel serverless function: POST /api/consultation
// Receives the business forms (consultation, website request, growth audit), validates them again on the
// server, and saves them to GoHighLevel. Secrets live only in Vercel environment variables (see .env.example).
import { cleanConsultation, deliverConsultation } from '../server/business/consultation.js'
import { createFormHandler } from '../server/submission.js'

export default createFormHandler({ name: 'consultation', clean: cleanConsultation, deliver: (lead) => deliverConsultation(lead) })

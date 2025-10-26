import Stripe from 'stripe'
import express from 'express'
import bodyParser from 'body-parser'
import { createClient } from '@supabase/supabase-js'

const app = express()
app.use(bodyParser.raw({ type: 'application/json' }))

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE) // service role key

app.post('/api/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature']
  let event
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if(event.type === 'checkout.session.completed'){
    const session = event.data.object
    const userId = session.metadata?.userId
    if(userId){
      await supabase.from('profiles').upsert([{ id: userId, premium: true }])
    }
  }

  res.json({ received: true })
})

export default app

import Stripe from 'stripe'
import express from 'express'
const app = express()
app.use(express.json())

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { userId } = req.body
    if(!userId) return res.status(400).json({ error: 'Missing userId' })
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
      success_url: `${process.env.FRONTEND_URL}/?checkout=success`,
      cancel_url: `${process.env.FRONTEND_URL}/?checkout=cancel`,
      metadata: { userId }
    })
    res.json({ id: session.id })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default app

const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { authenticateToken } = require('../middleware/auth');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Get available subscription plans
router.get('/plans', async (req, res) => {
  try {
    const plans = await stripe.plans.list({
      active: true,
      expand: ['data.product']
    });

    const formattedPlans = plans.data.map(plan => ({
      id: plan.id,
      name: plan.product.name,
      description: plan.product.description,
      price: plan.amount / 100,
      currency: plan.currency,
      interval: plan.interval,
      features: plan.product.metadata?.features ? 
        JSON.parse(plan.product.metadata.features) : []
    }));

    res.json({ plans: formattedPlans });
  } catch (error) {
    console.error('Error fetching plans:', error);
    res.status(500).json({ error: 'Failed to fetch subscription plans' });
  }
});

// Create checkout session
router.post('/create-checkout-session', authenticateToken, async (req, res) => {
  try {
    const { priceId, successUrl, cancelUrl } = req.body;
    const userId = req.userId;

    if (!priceId) {
      return res.status(400).json({ error: 'Price ID is required' });
    }

    // Get user email for prefill
    const { data: user, error: userError } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl || `${process.env.APP_URL}/dashboard?success=true`,
      cancel_url: cancelUrl || `${process.env.APP_URL}/dashboard?canceled=true`,
      metadata: {
        userId: userId,
      },
      subscription_data: {
        metadata: {
          userId: userId,
        },
      },
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Create portal session for subscription management
router.post('/create-portal-session', authenticateToken, async (req, res) => {
  try {
    const { returnUrl } = req.body;
    const userId = req.userId;

    // Get customer ID from user's subscription
    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'active')
      .single();

    if (subError || !subscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    // Retrieve the Stripe subscription to get customer ID
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription.id);
    
    const session = await stripe.billingPortal.sessions.create({
      customer: stripeSubscription.customer,
      return_url: returnUrl || `${process.env.APP_URL}/dashboard`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Error creating portal session:', error);
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

// Get user's subscription status
router.get('/subscription', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;

    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !subscription) {
      return res.json({ hasSubscription: false });
    }

    // Get detailed subscription info from Stripe
    try {
      const stripeSubscription = await stripe.subscriptions.retrieve(subscription.id);
      
      res.json({
        hasSubscription: true,
        status: stripeSubscription.status,
        currentPeriodEnd: stripeSubscription.current_period_end,
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
        plan: {
          id: stripeSubscription.plan.id,
          name: stripeSubscription.plan.product,
          amount: stripeSubscription.plan.amount / 100,
          interval: stripeSubscription.plan.interval
        }
      });
    } catch (stripeError) {
      // Fallback to database info if Stripe retrieval fails
      res.json({
        hasSubscription: true,
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        plan: {
          id: subscription.plan_id
        }
      });
    }

  } catch (error) {
    console.error('Error getting subscription:', error);
    res.status(500).json({ error: 'Failed to get subscription information' });
  }
});

// Webhook handler for Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Webhook handlers
async function handleCheckoutCompleted(session) {
  const userId = session.metadata.userId;
  const subscriptionId = session.subscription;

  // Get subscription details from Stripe
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const planId = subscription.plan.id;

  // Update user's subscription in database
  const { error } = await supabase
    .from('subscriptions')
    .upsert({
      id: subscriptionId,
      user_id: userId,
      plan_id: planId,
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000),
      current_period_end: new Date(subscription.current_period_end * 1000),
      cancel_at_period_end: subscription.cancel_at_period_end
    });

  if (error) {
    console.error('Error updating subscription:', error);
    throw error;
  }

  // Update user's subscription tier
  const tier = getTierFromPlanId(planId);
  if (tier) {
    await supabase
      .from('profiles')
      .update({ subscription_tier: tier })
      .eq('id', userId);
  }
}

async function handleSubscriptionUpdated(subscription) {
  const { error } = await supabase
    .from('subscriptions')
    .update({
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000),
      current_period_end: new Date(subscription.current_period_end * 1000),
      cancel_at_period_end: subscription.cancel_at_period_end,
      updated_at: new Date()
    })
    .eq('id', subscription.id);

  if (error) {
    console.error('Error updating subscription:', error);
    throw error;
  }
}

async function handleSubscriptionDeleted(subscription) {
  const { error } = await supabase
    .from('subscriptions')
    .update({
      status: 'canceled',
      deleted_at: new Date()
    })
    .eq('id', subscription.id);

  if (error) {
    console.error('Error canceling subscription:', error);
    throw error;
  }

  // Reset user to free tier
  const userId = subscription.metadata?.userId;
  if (userId) {
    await supabase
      .from('profiles')
      .update({ subscription_tier: 'free' })
      .eq('id', userId);
  }
}

async function handlePaymentSucceeded(invoice) {
  // Log successful payment
  console.log('Payment succeeded for invoice:', invoice.id);
}

async function handlePaymentFailed(invoice) {
  // Handle payment failure (send email notification, etc.)
  console.log('Payment failed for invoice:', invoice.id);
}

// Helper function to map plan ID to subscription tier
function getTierFromPlanId(planId) {
  const planMappings = {
    'price_basic_monthly': 'basic',
    'price_basic_yearly': 'basic',
    'price_pro_monthly': 'pro',
    'price_pro_yearly': 'pro',
    'price_enterprise_monthly': 'enterprise',
    'price_enterprise_yearly': 'enterprise'
  };
  
  return planMappings[planId] || null;
}

module.exports = router;
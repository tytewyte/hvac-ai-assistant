const express = require('express');
const { OpenAI } = require('openai');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// System prompt for HVAC AI assistant
const HVAC_SYSTEM_PROMPT = `You are an expert HVAC (Heating, Ventilation, and Air Conditioning) assistant. Your role is to:

1. Diagnose HVAC issues based on symptoms described by users
2. Provide professional recommendations for repairs and maintenance
3. Offer energy-saving tips and efficiency improvements
4. Explain HVAC concepts in simple, understandable terms
5. Help users understand their HVAC system's operation
6. Provide safety warnings when appropriate
7. Suggest when professional help is needed

Always be professional, accurate, and safety-conscious. If you're unsure about something, recommend consulting a licensed HVAC technician.

Key information to consider:
- System type (central AC, heat pump, furnace, etc.)
- Symptoms (strange noises, poor cooling/heating, high bills)
- System age and maintenance history
- Local climate considerations
- Energy efficiency recommendations

Remember: Safety first! Never suggest dangerous DIY repairs.`;

// Track AI usage and update user's usage count
async function trackAIUsage(userId, promptTokens, completionTokens, totalTokens) {
  if (!userId) return; // Skip for anonymous users

  try {
    // Update usage count in database
    const { error } = await supabase.rpc('increment_usage_count', {
      user_id: userId,
      count: 1
    });

    if (error) {
      console.error('Error tracking AI usage:', error);
    }

    // Log the AI interaction
    const { error: logError } = await supabase
      .from('activity_logs')
      .insert({
        user_id: userId,
        action: 'ai_interaction',
        resource_type: 'ai_request',
        metadata: {
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          total_tokens: totalTokens,
          timestamp: new Date().toISOString()
        }
      });

    if (logError) {
      console.error('Error logging AI activity:', logError);
    }

  } catch (error) {
    console.error('Error in trackAIUsage:', error);
  }
}

// Check if user has reached usage limit
async function checkUsageLimit(userId) {
  if (!userId) return { allowed: true, remaining: Infinity };

  try {
    const { data: user, error } = await supabase
      .from('profiles')
      .select('usage_count, monthly_usage_reset, subscription_tier')
      .eq('id', userId)
      .single();

    if (error || !user) {
      return { allowed: true, remaining: Infinity };
    }

    // Check if monthly reset is needed
    const now = new Date();
    const resetDate = new Date(user.monthly_usage_reset);
    
    if (now > resetDate) {
      // Reset usage count and update reset date
      await supabase
        .from('profiles')
        .update({
          usage_count: 0,
          monthly_usage_reset: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
        })
        .eq('id', userId);
      
      return { allowed: true, remaining: getUsageLimit(user.subscription_tier) };
    }

    const usageLimit = getUsageLimit(user.subscription_tier);
    const remaining = usageLimit - user.usage_count;
    
    return {
      allowed: remaining > 0,
      remaining: Math.max(0, remaining)
    };

  } catch (error) {
    console.error('Error checking usage limit:', error);
    return { allowed: true, remaining: Infinity };
  }
}

// Get usage limit based on subscription tier
function getUsageLimit(tier) {
  const limits = {
    'free': 20,
    'basic': 100,
    'pro': 500,
    'enterprise': 2000
  };
  
  return limits[tier] || limits.free;
}

// Main AI chat endpoint
router.post('/chat', optionalAuth, async (req, res) => {
  try {
    const { message, systemType, symptoms } = req.body;
    const userId = req.userId;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Check usage limits for authenticated users
    if (userId) {
      const usageCheck = await checkUsageLimit(userId);
      if (!usageCheck.allowed) {
        return res.status(429).json({
          error: 'Usage limit exceeded',
          message: 'You have reached your monthly AI usage limit. Please upgrade your subscription for more requests.'
        });
      }
    }

    // Build context-aware prompt
    let contextPrompt = HVAC_SYSTEM_PROMPT;
    
    if (systemType) {
      contextPrompt += `\n\nUser's HVAC system type: ${systemType}`;
    }
    
    if (symptoms) {
      contextPrompt += `\n\nReported symptoms: ${symptoms}`;
    }

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: contextPrompt },
        { role: 'user', content: message }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;
    const usage = completion.usage;

    // Track usage for authenticated users
    if (userId) {
      await trackAIUsage(
        userId,
        usage.prompt_tokens,
        usage.completion_tokens,
        usage.total_tokens
      );
    }

    res.json({
      response: aiResponse,
      usage: {
        prompt_tokens: usage.prompt_tokens,
        completion_tokens: usage.completion_tokens,
        total_tokens: usage.total_tokens
      },
      remaining: userId ? (await checkUsageLimit(userId)).remaining : Infinity
    });

  } catch (error) {
    console.error('AI chat error:', error);
    
    if (error.status === 429) {
      return res.status(429).json({
        error: 'OpenAI API limit exceeded',
        message: 'Please try again later or check your OpenAI API quota.'
      });
    }
    
    if (error.status === 401) {
      return res.status(500).json({
        error: 'OpenAI API authentication failed',
        message: 'Please check your OpenAI API key in the .env file.'
      });
    }

    res.status(500).json({ error: 'Failed to process AI request' });
  }
});

// Quick diagnosis endpoint
router.post('/diagnose', optionalAuth, async (req, res) => {
  try {
    const { symptoms, systemType, systemAge } = req.body;
    const userId = req.userId;

    if (!symptoms) {
      return res.status(400).json({ error: 'Symptoms are required for diagnosis' });
    }

    // Check usage limits
    if (userId) {
      const usageCheck = await checkUsageLimit(userId);
      if (!usageCheck.allowed) {
        return res.status(429).json({
          error: 'Usage limit exceeded',
          message: 'You have reached your monthly AI usage limit.'
        });
      }
    }

    const diagnosisPrompt = `${HVAC_SYSTEM_PROMPT}

Please provide a professional diagnosis based on the following information:

Symptoms: ${symptoms}
${systemType ? `System Type: ${systemType}` : ''}
${systemAge ? `System Age: ${systemAge} years` : ''}

Provide a structured diagnosis including:
1. Likely causes
2. Urgency level (Low, Medium, High, Emergency)
3. Recommended actions
4. Safety considerations
5. When to call a professional

Be concise but thorough.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: diagnosisPrompt },
        { role: 'user', content: 'Please diagnose my HVAC system based on the symptoms provided.' }
      ],
      max_tokens: 800,
      temperature: 0.6
    });

    const diagnosis = completion.choices[0].message.content;
    const usage = completion.usage;

    // Track usage
    if (userId) {
      await trackAIUsage(
        userId,
        usage.prompt_tokens,
        usage.completion_tokens,
        usage.total_tokens
      );
    }

    res.json({
      diagnosis,
      usage: {
        prompt_tokens: usage.prompt_tokens,
        completion_tokens: usage.completion_tokens,
        total_tokens: usage.total_tokens
      },
      remaining: userId ? (await checkUsageLimit(userId)).remaining : Infinity
    });

  } catch (error) {
    console.error('Diagnosis error:', error);
    res.status(500).json({ error: 'Failed to generate diagnosis' });
  }
});

// Get user usage information
router.get('/usage', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;

    const { data: user, error } = await supabase
      .from('profiles')
      .select('usage_count, monthly_usage_reset, subscription_tier')
      .eq('id', userId)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const usageLimit = getUsageLimit(user.subscription_tier);
    const remaining = Math.max(0, usageLimit - user.usage_count);

    res.json({
      currentUsage: user.usage_count,
      usageLimit,
      remaining,
      monthlyReset: user.monthly_usage_reset,
      subscriptionTier: user.subscription_tier
    });

  } catch (error) {
    console.error('Usage info error:', error);
    res.status(500).json({ error: 'Failed to get usage information' });
  }
});

// Get maintenance tips (no authentication required)
router.get('/maintenance-tips', async (req, res) => {
  try {
    const { systemType } = req.query;

    const tipsPrompt = `${HVAC_SYSTEM_PROMPT}

Provide general maintenance tips for ${systemType ? systemType + ' systems' : 'HVAC systems'}.
Include:
1. Regular maintenance tasks
2. Seasonal recommendations
3. Energy efficiency tips
4. When to schedule professional maintenance
5. DIY maintenance safety

Keep it concise and actionable.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: tipsPrompt },
        { role: 'user', content: 'Provide maintenance tips' }
      ],
      max_tokens: 600,
      temperature: 0.5
    });

    const tips = completion.choices[0].message.content;

    res.json({ tips });

  } catch (error) {
    console.error('Maintenance tips error:', error);
    res.status(500).json({ error: 'Failed to generate maintenance tips' });
  }
});

module.exports = router;
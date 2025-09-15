import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { Database } from '../../types/supabase';
import { logActivity } from '../middleware/auth';

const router = Router();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';
const supabase = createClient<Database>(supabaseUrl, supabaseKey);

/**
 * @route POST /api/auth/signup
 * @desc Register a new user
 * @access Public
 */
router.post('/signup', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create user in Supabase Auth
    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name,
        },
        emailRedirectTo: `${process.env.APP_URL}/dashboard`,
      },
    });

    if (signUpError) {
      console.error('Signup error:', signUpError.message);
      return res.status(400).json({ error: signUpError.message });
    }

    // The profile is automatically created by the trigger in the database
    // We'll log the activity in the trigger

    // Generate session tokens
    const { data: sessionData, error: sessionError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (sessionError) {
      console.error('Session creation error:', sessionError.message);
      return res.status(400).json({ error: sessionError.message });
    }

    // Get the user's profile with subscription info
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sessionData.user.id)
      .single();

    res.status(201).json({
      user: {
        id: sessionData.user.id,
        email: sessionData.user.email,
        full_name: profile?.full_name || null,
        avatar_url: profile?.avatar_url || null,
        subscription_tier: profile?.subscription_tier || 'free',
      },
      access_token: sessionData.session.access_token,
      refresh_token: sessionData.session.refresh_token,
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and get tokens
 * @access Public
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Authenticate user
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Login error:', error.message);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login time
    await supabase
      .from('profiles')
      .update({ last_activity_at: new Date().toISOString() })
      .eq('id', data.user.id);

    // Get the user's profile with subscription info
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    // Log the login activity
    await supabase.from('activity_logs').insert({
      user_id: data.user.id,
      action: 'user_login',
      ip_address: req.ip,
      user_agent: req.headers['user-agent'],
    });

    res.json({
      user: {
        id: data.user.id,
        email: data.user.email,
        full_name: profile?.full_name || null,
        avatar_url: profile?.avatar_url || null,
        subscription_tier: profile?.subscription_tier || 'free',
      },
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/refresh
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh', async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    const { data, error } = await supabase.auth.refreshSession({
      refresh_token,
    });

    if (error) {
      console.error('Token refresh error:', error.message);
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    res.json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/logout
 * @desc Logout user (revoke refresh token)
 * @access Private
 */
router.post('/logout', async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Logout error:', error.message);
      return res.status(400).json({ error: error.message });
    }

    // Log the logout activity if user is authenticated
    if (req.user) {
      await supabase.from('activity_logs').insert({
        user_id: req.user.id,
        action: 'user_logout',
        ip_address: req.ip,
        user_agent: req.headers['user-agent'],
      });
    }

    res.json({ message: 'Successfully logged out' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route GET /api/auth/me
 * @desc Get current user profile
 * @access Private
 */
router.get('/me', async (req, res) => {
  try {
    // This route is protected by the requireAuth middleware
    // so we can safely assume req.user is available
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Get user profile with subscription info
    const { data: profile, error } = await supabase
      .from('profiles')
      .select(`
        *,
        subscriptions!inner(*)
      `)
      .eq('id', req.user.id)
      .single();

    if (error || !profile) {
      console.error('Profile fetch error:', error?.message);
      return res.status(404).json({ error: 'User not found' });
    }

    // Update last activity time
    await supabase
      .from('profiles')
      .update({ last_activity_at: new Date().toISOString() })
      .eq('id', req.user.id);

    res.json({
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      avatar_url: profile.avatar_url,
      subscription: {
        tier: profile.subscription_tier,
        status: profile.subscriptions?.[0]?.status || 'inactive',
        current_period_end: profile.subscriptions?.[0]?.current_period_end,
      },
      usage: {
        count: profile.usage_count,
        monthly_reset: profile.monthly_usage_reset,
      },
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/forgot-password
 * @desc Send password reset email
 * @access Public
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.APP_URL}/reset-password`,
    });

    if (error) {
      console.error('Password reset error:', error.message);
      // Don't reveal if the email exists or not for security
      return res.json({ message: 'If an account exists with this email, you will receive a password reset link' });
    }

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password with token
 * @access Public
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    // First, verify the token
    const { data: { user }, error: tokenError } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: 'recovery',
    });

    if (tokenError || !user) {
      console.error('Invalid or expired token:', tokenError?.message);
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    // Update the password
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      console.error('Password update error:', updateError.message);
      return res.status(400).json({ error: updateError.message });
    }

    // Log the password reset activity
    await supabase.from('activity_logs').insert({
      user_id: user.id,
      action: 'password_reset',
      ip_address: req.ip,
      user_agent: req.headers['user-agent'],
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

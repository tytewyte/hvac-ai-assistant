import { Request, Response, NextFunction } from 'express';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../types/supabase';

// Extend the Express Request type to include the user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role?: string;
      };
    }
  }
}

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY || '';
const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Middleware to check if user is authenticated
 * Verifies the JWT token from the Authorization header
 */
export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get the token from the Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify the token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      console.error('Error verifying token:', error?.message);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Attach user to the request object
    req.user = {
      id: user.id,
      email: user.email!,
      role: user.role,
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({ error: 'Authentication failed' });
  }
};

/**
 * Middleware to check if user has a specific role
 * Must be used after requireAuth
 */
export const requireRole = (roles: string | string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userRoles = req.user.role ? [req.user.role] : [];
    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    
    const hasRole = requiredRoles.some(role => userRoles.includes(role));
    
    if (!hasRole) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

/**
 * Middleware to check if user has a subscription
 * Must be used after requireAuth
 */
export const requireSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('status', 'active')
      .gt('current_period_end', new Date().toISOString())
      .single();

    if (error || !subscription) {
      return res.status(403).json({ 
        error: 'Active subscription required',
        code: 'SUBSCRIPTION_REQUIRED'
      });
    }

    next();
  } catch (error) {
    console.error('Subscription check error:', error);
    return res.status(500).json({ error: 'Failed to verify subscription' });
  }
};

/**
 * Middleware to check if user has used less than their allowed interactions
 * Must be used after requireAuth
 */
export const checkUsageLimit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Get user's profile to check subscription tier and usage
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('subscription_tier, usage_count, monthly_usage_reset')
      .eq('id', req.user.id)
      .single();

    if (error || !profile) {
      console.error('Error fetching user profile:', error?.message);
      return res.status(500).json({ error: 'Failed to check usage limit' });
    }

    // Check if monthly usage needs to be reset
    const now = new Date();
    const resetDate = new Date(profile.monthly_usage_reset);
    
    if (now > resetDate) {
      // Reset usage count and update reset date to next month
      const nextReset = new Date(now);
      nextReset.setMonth(nextReset.getMonth() + 1);
      
      await supabase
        .from('profiles')
        .update({
          usage_count: 0,
          monthly_usage_reset: nextReset.toISOString()
        })
        .eq('id', req.user.id);
      
      // Allow the request to proceed with reset usage
      return next();
    }

    // Define usage limits based on subscription tier
    const usageLimits: Record<string, number> = {
      free: 2,
      basic: 50,
      pro: 500,
      enterprise: Infinity,
    };

    const limit = usageLimits[profile.subscription_tier] || usageLimits.free;
    
    if (profile.usage_count >= limit) {
      return res.status(429).json({
        error: 'Usage limit exceeded',
        code: 'USAGE_LIMIT_EXCEEDED',
        limit,
        current: profile.usage_count,
        reset: profile.monthly_usage_reset,
      });
    }

    // Increment usage count
    await supabase
      .from('profiles')
      .update({ usage_count: (profile.usage_count || 0) + 1 })
      .eq('id', req.user.id);

    next();
  } catch (error) {
    console.error('Usage limit check error:', error);
    // Allow the request to proceed even if usage tracking fails
    next();
  }
};

/**
 * Middleware to log user activity
 */
export const logActivity = async (
  action: string, 
  resourceType?: string, 
  resourceId?: string,
  metadata: Record<string, any> = {}
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.user) {
        await supabase.from('activity_logs').insert({
          user_id: req.user.id,
          action,
          resource_type: resourceType,
          resource_id: resourceId,
          metadata,
          ip_address: req.ip,
          user_agent: req.headers['user-agent']
        });
      }
    } catch (error) {
      console.error('Failed to log activity:', error);
      // Don't block the request if logging fails
    } finally {
      next();
    }
  };
};

/**
 * Environment variables configuration with TypeScript support
 * This file provides type safety and documentation for all environment variables
 */

// Default environment variables for development
const defaultEnv = {
  // Supabase
  supabaseUrl: process.env.REACT_APP_SUPABASE_URL || '',
  supabaseAnonKey: process.env.REACT_APP_SUPABASE_ANON_KEY || '',
  
  // API
  apiUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  
  // Stripe
  stripePublicKey: process.env.REACT_APP_STRIPE_PUBLIC_KEY || '',
  
  // App
  env: process.env.REACT_APP_ENV || 'development',
  version: process.env.REACT_APP_VERSION || '1.0.0',
  
  // Analytics (Optional)
  gaTrackingId: process.env.REACT_APP_GA_TRACKING_ID || '',
  sentryDsn: process.env.REACT_APP_SENTRY_DSN || '',
  
  // Feature Flags
  enableAnalytics: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
  maintenanceMode: process.env.REACT_APP_ENABLE_MAINTENANCE_MODE === 'true',
} as const;

// Validate required environment variables in production
if (process.env.NODE_ENV === 'production') {
  const requiredVars = [
    'REACT_APP_SUPABASE_URL',
    'REACT_APP_SUPABASE_ANON_KEY',
    'REACT_APP_API_URL',
  ] as const;

  const missingVars = requiredVars.filter(
    (varName) => !process.env[varName]
  );

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}`
    );
  }
}

// Export typed environment variables
export const env = {
  ...defaultEnv,
  
  // Helper to check if we're in development
  isDev: defaultEnv.env === 'development',
  
  // Helper to check if we're in production
  isProd: defaultEnv.env === 'production',
  
  // Helper to get the full API URL for a given endpoint
  api: (endpoint: string) => {
    const baseUrl = defaultEnv.apiUrl.replace(/\/+$/, ''); // Remove trailing slashes
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${baseUrl}${path}`;
  },
  
  // Log environment configuration (only in development)
  log: () => {
    if (process.env.NODE_ENV === 'development') {
      console.group('Environment Variables');
      console.log('Environment:', defaultEnv.env);
      console.log('Version:', defaultEnv.version);
      console.log('API URL:', defaultEnv.apiUrl);
      console.log('Supabase URL:', defaultEnv.supabaseUrl ? '✅ Configured' : '❌ Missing');
      console.log('Stripe:', defaultEnv.stripePublicKey ? '✅ Configured' : '⚠️ Not configured');
      console.groupEnd();
    }
  },
} as const;

// Log environment configuration on import
if (typeof window !== 'undefined') {
  env.log();
}

export type EnvConfig = typeof env;

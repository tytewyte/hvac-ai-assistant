#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function main() {
  console.log(`${colors.cyan}🛠️  HVAC AI Assistant - Environment Setup${colors.reset}\n`);
  
  // Check if .env already exists
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const overwrite = await question(
      `${colors.yellow}⚠️  .env file already exists. Do you want to overwrite it? (y/N) ${colors.reset}`
    );
    
    if (overwrite.toLowerCase() !== 'y') {
      console.log('\nSetup cancelled. Using existing .env file.');
      rl.close();
      return;
    }
  }

  console.log('\n🔧 Please provide the following configuration values:');
  console.log('(Press Enter to use default values in parentheses)\n');

  // Get Supabase configuration
  const supabaseUrl = await question(
    `1. ${colors.green}Supabase URL${colors.reset} (required): `
  );
  
  const supabaseAnonKey = await question(
    `2. ${colors.green}Supabase Anon Key${colors.reset} (required): `
  );
  
  // Get API configuration
  const apiUrl = await question(
    `3. ${colors.green}API URL${colors.reset} (default: http://localhost:5000/api): `
  ) || 'http://localhost:5000/api';
  
  // Get Stripe configuration
  const stripePublicKey = await question(
    `4. ${colors.green}Stripe Public Key${colors.reset} (optional): `
  );
  
  // Get analytics configuration
  const gaTrackingId = await question(
    `5. ${colors.green}Google Analytics Tracking ID${colors.reset} (optional): `
  );
  
  // Build environment variables
  const envContent = `# Supabase Configuration
REACT_APP_SUPABASE_URL=${supabaseUrl}
REACT_APP_SUPABASE_ANON_KEY=${supabaseAnonKey}

# API Configuration
REACT_APP_API_URL=${apiUrl}

# Stripe Configuration
${stripePublicKey ? `REACT_APP_STRIPE_PUBLIC_KEY=${stripePublicKey}` : '# REACT_APP_STRIPE_PUBLIC_KEY='}

# Analytics
${gaTrackingId ? `REACT_APP_GA_TRACKING_ID=${gaTrackingId}` : '# REACT_APP_GA_TRACKING_ID='}

# Environment
REACT_APP_ENV=development
`;

  // Write .env file
  fs.writeFileSync(envPath, envContent);
  
  console.log(`\n${colors.green}✅ Environment configuration saved to .env${colors.reset}`);
  
  // Install dependencies if not already installed
  if (!fs.existsSync('node_modules')) {
    console.log('\n📦 Installing dependencies...');
    try {
      execSync('npm install', { stdio: 'inherit' });
      console.log(`${colors.green}✅ Dependencies installed successfully!${colors.reset}`);
    } catch (error) {
      console.error(`${colors.red}❌ Failed to install dependencies:${colors.reset}`, error.message);
    }
  }
  
  console.log(`\n${colors.cyan}🚀 Setup complete! Run ${colors.yellow}npm start${colors.cyan} to start the development server.${colors.reset}`);
  rl.close();
}

// Run setup
main().catch((error) => {
  console.error('\n❌ An error occurred during setup:', error);
  process.exit(1);
});

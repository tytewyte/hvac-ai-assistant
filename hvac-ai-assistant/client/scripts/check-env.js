#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { execSync } = require('child_process');

// Load environment variables
try {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  } else {
    console.error('❌ Error: .env file not found. Please run the setup script first.');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Error loading .env file:', error.message);
  process.exit(1);
}

// Required environment variables
const requiredVars = [
  'REACT_APP_SUPABASE_URL',
  'REACT_APP_SUPABASE_ANON_KEY',
  'REACT_APP_API_URL',
];

// Optional environment variables
const optionalVars = [
  'REACT_APP_STRIPE_PUBLIC_KEY',
  'REACT_APP_GA_TRACKING_ID',
  'REACT_APP_SENTRY_DSN',
];

// Check if all required variables are set
let hasMissingVars = false;
console.log('🔍 Checking environment configuration...\n');

// Check required variables
console.log('📋 Required Variables:');
requiredVars.forEach(varName => {
  const isSet = process.env[varName] && process.env[varName] !== '';
  console.log(
    `  ${isSet ? '✅' : '❌'} ${varName}:`,
    isSet ? 'Set' : 'Not set or empty'
  );
  if (!isSet) hasMissingVars = true;
});

// Check optional variables
console.log('\n📋 Optional Variables:');
optionalVars.forEach(varName => {
  const isSet = process.env[varName] && process.env[varName] !== '';
  console.log(
    `  ${isSet ? '✅' : '⚠️ '} ${varName}:`,
    isSet ? 'Set' : 'Not set (optional)'
  );
});

// Check Node.js version
console.log('\n🔧 Environment Checks:');
const nodeVersion = process.version;
const requiredNodeVersion = '16.0.0';
const isNodeVersionValid = require('semver').satisfies(nodeVersion, `>=${requiredNodeVersion}`);
console.log(`  ${isNodeVersionValid ? '✅' : '❌'} Node.js Version: ${nodeVersion} (>=${requiredNodeVersion} required)`);

// Check npm version
let npmVersion = 'unknown';
try {
  npmVersion = execSync('npm -v', { encoding: 'utf8' }).trim();
} catch (error) {
  console.log('  ⚠️  Could not determine npm version');
}
console.log(`  ${npmVersion ? '✅' : '❌'} npm Version: ${npmVersion}`);

// Check if API is reachable
console.log('\n🌐 Checking API connectivity...');
if (process.env.REACT_APP_API_URL) {
  try {
    const { execSync } = require('child_process');
    const isReachable = require('is-reachable');
    (async () => {
      const apiUrl = new URL(process.env.REACT_APP_API_URL);
      const isApiReachable = await isReachable(apiUrl.origin);
      console.log(
        `  ${isApiReachable ? '✅' : '❌'} API Server: ${isApiReachable ? 'Reachable' : 'Unreachable'}`,
        `(${apiUrl.origin})`
      );
      
      if (!isApiReachable) {
        console.log('\n  ℹ️  If the API server is not running, start it with:');
        console.log('     cd ../server && npm start\n');
      }
    })();
  } catch (error) {
    console.log('  ⚠️  Could not check API connectivity:', error.message);
  }
}

// Final status
console.log('\n---\n');
if (hasMissingVars) {
  console.log('❌ Some required environment variables are missing or empty.');
  console.log('   Please check the configuration and try again.');
  console.log('   You can run `node scripts/setup-env.js` to set up your environment.');
  process.exit(1);
} else {
  console.log('✅ Environment configuration looks good!');
  console.log('   You can now start the development server with `npm start`');
}

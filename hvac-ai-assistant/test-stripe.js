require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function testStripeConnection() {
  try {
    console.log('🔍 Testing Stripe connection...');
    console.log('API Key:', process.env.STRIPE_SECRET_KEY ? '✅ Present' : '❌ Missing');
    
    if (!process.env.STRIPE_SECRET_KEY) {
      console.log('\n❌ STRIPE_SECRET_KEY is missing from .env file');
      console.log('Please add your Stripe secret key to the .env file:');
      console.log('STRIPE_SECRET_KEY=sk_test_your_secret_key_here');
      return;
    }
    
    if (!process.env.STRIPE_SECRET_KEY.startsWith('sk_test_')) {
      console.log('\n⚠️  Warning: STRIPE_SECRET_KEY should start with "sk_test_"');
      console.log('Current key starts with:', process.env.STRIPE_SECRET_KEY.substring(0, 8));
    }
    
    // Test authentication
    console.log('\n🔐 Testing authentication...');
    const balance = await stripe.balance.retrieve();
    console.log('✅ Stripe connection successful!');
    console.log('💰 Available balance:', balance.available[0].amount / 100, balance.available[0].currency);
    
    // List existing products to verify setup
    console.log('\n📦 Checking existing products...');
    const products = await stripe.products.list({limit: 10});
    
    if (products.data.length === 0) {
      console.log('❌ No products found in Stripe');
      console.log('\n🔧 Please create products in your Stripe dashboard:');
      console.log('1. Go to https://dashboard.stripe.com/products');
      console.log('2. Create products for Free, Professional, and Business plans');
      console.log('3. Create prices for each product');
      console.log('4. Update your .env file with the price IDs');
      return;
    }
    
    console.log('✅ Found', products.data.length, 'products:');
    products.data.forEach(product => {
      console.log(`   - ${product.name} (${product.id})`);
    });
    
    // List existing prices
    console.log('\n💰 Checking existing prices...');
    const prices = await stripe.prices.list({limit: 10});
    
    if (prices.data.length === 0) {
      console.log('❌ No prices found in Stripe');
      console.log('\n🔧 Please create prices for your products:');
      console.log('1. For each product, create a price');
      console.log('2. Update STRIPE_PRICE_* variables in .env');
      return;
    }
    
    console.log('✅ Found', prices.data.length, 'prices:');
    prices.data.forEach(price => {
      const amount = price.unit_amount ? price.unit_amount / 100 : 0;
      const interval = price.recurring ? price.recurring.interval : 'one-time';
      console.log(`   - ${amount} ${price.currency} (${price.id}) - ${interval}`);
    });
    
    console.log('\n🎉 Stripe integration is ready!');
    console.log('\n📋 Next steps:');
    console.log('1. Update .env with your actual price IDs');
    console.log('2. Test the /api/stripe/plans endpoint');
    console.log('3. Test the checkout flow');
    
  } catch (error) {
    console.error('❌ Stripe connection failed:', error.message);
    console.log('\n🔧 Troubleshooting tips:');
    console.log('1. Check your STRIPE_SECRET_KEY in .env file');
    console.log('2. Verify the key starts with "sk_test_"');
    console.log('3. Ensure you\'re using test mode keys');
    console.log('4. Check your internet connection');
    console.log('5. Verify your Stripe account is active');
  }
}

testStripeConnection();
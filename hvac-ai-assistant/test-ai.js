const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAIEndpoints() {
  console.log('🧪 Testing AI Integration Endpoints...\n');

  try {
    // First, let's create a test user
    console.log('1. Creating test user...');
    const signupData = {
      email: 'ai-test@example.com',
      password: 'demo123',
      fullName: 'AI Test User'
    };

    const signupResponse = await axios.post(`${BASE_URL}/auth/signup`, signupData);
    console.log('✅ Test user created:', signupResponse.data.user.email);

    const authToken = signupResponse.data.token;

    // Test 2: AI Chat endpoint
    console.log('\n2. Testing AI Chat endpoint...');
    const chatData = {
      message: "My AC is making a loud buzzing noise and not cooling properly. What could be wrong?",
      systemType: "Central Air Conditioning",
      symptoms: "Loud buzzing noise, poor cooling performance"
    };

    const chatResponse = await axios.post(`${BASE_URL}/ai/chat`, chatData, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ AI Chat successful');
    console.log('   Response length:', chatResponse.data.response.length, 'characters');
    console.log('   Tokens used:', chatResponse.data.usage.total_tokens);
    console.log('   Remaining requests:', chatResponse.data.remaining);

    // Test 3: Diagnosis endpoint
    console.log('\n3. Testing Diagnosis endpoint...');
    const diagnoseData = {
      symptoms: "System blows warm air, strange grinding noises from outdoor unit",
      systemType: "Heat Pump",
      systemAge: 8
    };

    const diagnoseResponse = await axios.post(`${BASE_URL}/ai/diagnose`, diagnoseData, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ Diagnosis successful');
    console.log('   Diagnosis length:', diagnoseResponse.data.diagnosis.length, 'characters');
    console.log('   Tokens used:', diagnoseResponse.data.usage.total_tokens);
    console.log('   Remaining requests:', diagnoseResponse.data.remaining);

    // Test 4: Usage endpoint
    console.log('\n4. Testing Usage endpoint...');
    const usageResponse = await axios.get(`${BASE_URL}/ai/usage`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ Usage info retrieved');
    console.log('   Current usage:', usageResponse.data.currentUsage);
    console.log('   Usage limit:', usageResponse.data.usageLimit);
    console.log('   Remaining:', usageResponse.data.remaining);
    console.log('   Subscription tier:', usageResponse.data.subscriptionTier);

    // Test 5: Maintenance tips (no auth required)
    console.log('\n5. Testing Maintenance Tips endpoint...');
    const tipsResponse = await axios.get(`${BASE_URL}/ai/maintenance-tips?systemType=Central+AC`);
    console.log('✅ Maintenance tips retrieved');
    console.log('   Tips length:', tipsResponse.data.tips.length, 'characters');

    console.log('\n🎉 All AI endpoint tests passed!');
    console.log('\n📋 Available AI Endpoints:');
    console.log('   POST /api/ai/chat - General AI chat for HVAC questions');
    console.log('   POST /api/ai/diagnose - Professional HVAC diagnosis');
    console.log('   GET /api/ai/usage - Get user usage information');
    console.log('   GET /api/ai/maintenance-tips - Get maintenance tips (no auth)');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    
    if (error.response?.status === 429) {
      console.log('💡 Note: You might need to add your OpenAI API key to the .env file');
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  // Check if OpenAI API key is set
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
    console.log('⚠️  Warning: OpenAI API key not configured.');
    console.log('   Please add your OpenAI API key to the .env file:');
    console.log('   OPENAI_API_KEY=your-actual-api-key-here');
    console.log('   The AI endpoints will work but will fail without a valid key.\n');
  }
  
  testAIEndpoints();
}

module.exports = { testAIEndpoints };
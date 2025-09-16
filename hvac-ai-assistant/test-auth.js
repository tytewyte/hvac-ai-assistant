const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/auth';

async function testAuth() {
  console.log('🧪 Testing Authentication System...\n');

  try {
    // Test 1: Signup
    console.log('1. Testing Signup...');
    const signupData = {
      email: 'test@example.com',
      password: 'demo123',
      fullName: 'Test User'
    };

    const signupResponse = await axios.post(`${BASE_URL}/signup`, signupData);
    console.log('✅ Signup successful:', signupResponse.data.message);
    console.log('   User ID:', signupResponse.data.user.id);
    console.log('   Token:', signupResponse.data.token.substring(0, 20) + '...');

    const authToken = signupResponse.data.token;

    // Test 2: Login
    console.log('\n2. Testing Login...');
    const loginData = {
      email: 'test@example.com',
      password: 'demo123'
    };

    const loginResponse = await axios.post(`${BASE_URL}/login`, loginData);
    console.log('✅ Login successful:', loginResponse.data.message);
    console.log('   User email:', loginResponse.data.user.email);

    // Test 3: Get Profile (protected route)
    console.log('\n3. Testing Protected Profile Route...');
    const profileResponse = await axios.get(`${BASE_URL}/profile`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ Profile access successful');
    console.log('   User full name:', profileResponse.data.user.fullName);
    console.log('   Subscription tier:', profileResponse.data.user.subscriptionTier);

    // Test 4: Update Profile
    console.log('\n4. Testing Profile Update...');
    const updateData = {
      fullName: 'Updated Test User',
      avatarUrl: 'https://example.com/avatar.png'
    };

    const updateResponse = await axios.put(`${BASE_URL}/profile`, updateData, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    console.log('✅ Profile update successful:', updateResponse.data.message);
    console.log('   Updated name:', updateResponse.data.user.fullName);

    console.log('\n🎉 All authentication tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testAuth();
}

module.exports = { testAuth };
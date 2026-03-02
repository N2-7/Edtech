const axios = require('axios');

const testLogin = async () => {
  try {
    console.log('🔍 Testing API login endpoint...');
    
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@edunexis.com',
      password: 'password123'
    });
    
    console.log('✅ API Response:', response.data);
    console.log('📥 Status:', response.status);
    
  } catch (error) {
    console.error('❌ API Error:', error.message);
    if (error.response) {
      console.error('📥 Response Status:', error.response.status);
      console.error('📄 Response Data:', error.response.data);
    }
  }
};

testLogin();

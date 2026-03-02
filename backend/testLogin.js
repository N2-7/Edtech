const axios = require('axios');

const testLogin = async () => {
  try {
    console.log('🔍 Testing instructor login...');
    
    // Test login with instructor credentials
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'instructor@edunexis.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful!');
    console.log('📧 Email:', response.data.user.email);
    console.log('👤 Name:', response.data.user.name);
    console.log('🔑 Role:', response.data.user.role);
    console.log('🎫 Token:', response.data.token.substring(0, 50) + '...');
    
  } catch (error) {
    console.error('❌ Login failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Message:', error.response.data.message);
    } else {
      console.error('Error:', error.message);
    }
  }
};

testLogin();

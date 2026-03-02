const axios = require('axios');

const testAdminLogin = async () => {
  try {
    console.log('🔍 Testing admin login...');
    
    // Test login with admin credentials
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'edunexis3@gmail.com',
      password: 'password123'
    });
    
    console.log('✅ Admin login successful!');
    console.log('📧 Email:', response.data.user.email);
    console.log('👤 Name:', response.data.user.name);
    console.log('🔑 Role:', response.data.user.role);
    console.log('🎫 Token received successfully');
    
  } catch (error) {
    console.error('❌ Admin login failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Message:', error.response.data.message);
    } else {
      console.error('Error:', error.message);
    }
  }
};

testAdminLogin();

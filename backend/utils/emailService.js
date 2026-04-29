const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  const port = Number(process.env.EMAIL_PORT || 587);
  const secure =
    String(process.env.EMAIL_SECURE || '').toLowerCase() === 'true' ||
    port === 465;

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port,
    secure, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    connectionTimeout: Number(process.env.EMAIL_CONNECTION_TIMEOUT_MS || 20000),
    greetingTimeout: Number(process.env.EMAIL_GREETING_TIMEOUT_MS || 20000),
    socketTimeout: Number(process.env.EMAIL_SOCKET_TIMEOUT_MS || 20000)
  });
};

// Send OTP email
const sendOTPEmail = async (userEmail, userName, otp, courseTitle) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"EduNexis" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: 'OTP for Course Enrollment - EduNexis',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px;">EduNexis</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Educational Technology Platform</p>
          </div>
          
          <div style="padding: 30px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
            <h2 style="color: #333; margin-bottom: 20px;">Course Enrollment Verification</h2>
            
            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
              Hi <strong>${userName}</strong>,<br><br>
              You requested to enroll in the course: <strong>${courseTitle}</strong><br><br>
              Please use the following One-Time Password (OTP) to complete your enrollment:
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; border: 2px solid #667eea;">
              <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Your OTP is:</p>
              <h1 style="margin: 0; font-size: 32px; color: #667eea; letter-spacing: 5px; font-weight: bold;">${otp}</h1>
            </div>
            
            <p style="color: #999; font-size: 12px; margin-top: 20px; text-align: center;">
              ⚠️ This OTP will expire in 5 minutes for security reasons.<br>
              If you didn't request this, please ignore this email.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
            <p>© 2026 EduNexis. All rights reserved.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return false;
  }
};

// Send welcome email
const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"EduNexis" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: 'Welcome to EduNexis! 🎓',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px;">Welcome to EduNexis!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your Learning Journey Starts Here</p>
          </div>
          
          <div style="padding: 30px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${userName}! 👋</h2>
            
            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
              Thank you for joining EduNexis! We're excited to have you as part of our learning community.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin-top: 0;">What's Next?</h3>
              <ul style="color: #666; line-height: 1.8;">
                <li>Explore our wide range of courses</li>
                <li>Enroll in courses that interest you</li>
                <li>Learn at your own pace</li>
                <li>Track your progress</li>
              </ul>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.FRONTEND_URL}/login" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; display: inline-block; font-weight: bold;">
                Get Started
              </a>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #999; font-size: 12px;">
            <p>© 2026 EduNexis. All rights reserved.</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    return false;
  }
};

module.exports = {
  sendOTPEmail,
  sendWelcomeEmail
};

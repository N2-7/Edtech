# 📧 Email Configuration Guide for EduNexis OTP System

## 🎯 Current Email Flow:
1. Student enrolls → OTP generated → Email sent to student's registered email
2. Student receives email → Enters 6-digit OTP → Enrollment confirmed

## 📧 Email Configuration Steps:

### Step 1: Configure Your Email Service

#### Option A: Gmail (Recommended)
1. Enable 2-Factor Authentication on your Gmail account
2. Go to Google Account Settings → Security → 2-Step Verification → App passwords
3. Generate new App Password
4. Update your .env file:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_character_app_password
```

#### Option B: Other Email Services

**Outlook/Hotmail:**
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your_email@outlook.com
EMAIL_PASS=your_password
```

**Yahoo Mail:**
```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_USER=your_email@yahoo.com
EMAIL_PASS=your_password
```

**SendGrid (Production Recommended):**
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=your_sendgrid_api_key
```

## 📁 File Locations:

### Backend Configuration File:
`backend/.env`

### Email Service File:
`backend/utils/emailService.js`

## 🔄 OTP Email Template:

The email sent to students includes:
- Student's name
- Course title  
- 6-digit OTP
- Expiration time (5 minutes)
- Professional EduNexis branding

## 🚀 Quick Setup:

1. Update your email credentials in `.env`
2. Restart backend server: `npm run dev`
3. Test with student enrollment

## 📱 Student Experience:

1. **Enroll** in any course
2. **Check email** for OTP message
3. **Enter OTP** in verification page
4. **Access course** immediately after verification

The OTP will be sent to whatever email address the student used during registration!

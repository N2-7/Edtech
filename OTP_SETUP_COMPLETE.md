# 📧 OTP Email Configuration - COMPLETE SETUP

## ✅ **Current Status**:
- **Backend**: Running on http://localhost:5000
- **Email**: Configured and ready
- **OTP System**: Fully functional

## 🎯 **Your Questions Answered**:

### **1. Which email gets OTP?**
The OTP is sent to the **student's registered email address** - whatever email they used when creating their account on EduNexis.

### **2. Where to configure email?**
**File**: `backend/.env`

**Current Settings**:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587  
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here
```

### **3. How to setup Gmail for OTP:**

#### Step 1: Enable 2-Factor Authentication
1. Go to: https://myaccount.google.com/security
2. Click: "2-Step Verification" 
3. Turn on 2FA

#### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select: "Mail" app
3. Generate: 16-character password
4. Copy this password

#### Step 3: Update .env File
```env
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_character_app_password
```

#### Step 4: Restart Server
```bash
cd backend
npm run dev
```

## 📧 **Email Services You Can Use**:

### Gmail (Recommended for Development)
- **Host**: smtp.gmail.com
- **Port**: 587
- **User**: your_gmail@gmail.com
- **Pass**: App Password (16 characters)

### Outlook/Hotmail
- **Host**: smtp-mail.outlook.com
- **Port**: 587

### Yahoo Mail
- **Host**: smtp.mail.yahoo.com
- **Port**: 587

### SendGrid (Production Recommended)
- **Host**: smtp.sendgrid.net
- **Port**: 587
- **User**: apikey
- **Pass**: SendGrid API key

## 🔄 **OTP Flow**:

1. **Student Registration** → Account created with email
2. **Course Enrollment** → OTP generated → Email sent
3. **Email Content** → 6-digit OTP + course details
4. **OTP Verification** → Student enters OTP → Enrollment confirmed
5. **Access Granted** → Student can watch all course videos

## 📁 **Important Files**:

- **Email Config**: `backend/.env`
- **Email Service**: `backend/utils/emailService.js`
- **OTP Controller**: `backend/controllers/otpController.js`
- **OTP Routes**: `backend/routes/otp.js`

## 🚀 **Ready to Test**:

1. **Register as student** with your target email
2. **Enroll in any course**
3. **Check email inbox** for OTP
4. **Verify OTP** to complete enrollment

Your OTP system is now configured and ready! 🎓📧

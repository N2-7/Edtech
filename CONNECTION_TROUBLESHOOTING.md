# 🔌 Connection Issues - Troubleshooting Guide

## ✅ **Current Server Status**:
- **Backend**: ✅ Running on http://localhost:5000
- **Frontend**: ✅ Running on http://localhost:5173
- **Database**: ✅ MongoDB connected
- **Email**: ✅ Configured (edunexis3@gmail.com)

## 🔧 **Connection Troubleshooting**:

### **If Browser Shows "Refused to Connect"**:

#### **1. Check Server Status**:
- **Backend**: Look for "🚀 Server running on port 5000"
- **Frontend**: Look for "VITE ready in xxx ms"

#### **2. Verify URLs**:
- **Frontend**: http://localhost:5173 (NOT 5174)
- **Backend**: http://localhost:5000
- **API**: http://localhost:5000/api/health

#### **3. Check Port Conflicts**:
```bash
# Check if ports are in use
netstat -ano | findstr :5000
netstat -ano | findstr :5173
```

#### **4. Clear Browser Cache**:
- **Chrome**: Ctrl+Shift+R or F5
- **Firefox**: Ctrl+F5 or Ctrl+Shift+R
- **Edge**: Ctrl+F5 or Ctrl+Shift+R

#### **5. Try Different Browser**:
- Chrome, Firefox, Edge, Safari

#### **6. Check Firewall/Antivirus**:
- Temporarily disable Windows Defender
- Check if blocking localhost connections

## 🎯 **Quick Test Steps**:

### **Step 1**: Verify Backend
```bash
# Open new terminal
curl http://localhost:5000/api/health
# Should return: {"message": "EduNexis API is running 🚀"}
```

### **Step 2**: Access Frontend
1. **Open**: http://localhost:5173
2. **Should see**: EduNexis landing page
3. **No errors**: No "refused to connect" messages

### **Step 3**: Test Registration
1. **Click**: "Get Started Free" → Register
2. **Fill**: Student registration form
3. **Submit**: Should create account successfully

## 🚨 **Common Issues & Solutions**:

### **Issue**: "Refused to connect"
**Solution**: Check if both servers are running

### **Issue**: "CORS error"  
**Solution**: Verify FRONTEND_URL in backend .env matches frontend port

### **Issue**: "Database connection failed"
**Solution**: Check MongoDB service is running

### **Issue**: "Email not sending"
**Solution**: Verify Gmail app password is correct

## 📱 **Working Configuration**:

### **Backend .env**:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=edunexis3@gmail.com
EMAIL_PASS=gubs ftuu xyln xizo
FRONTEND_URL=http://localhost:5173
```

### **Frontend .env**:
```env
VITE_API_URL=http://localhost:5000
```

## ✅ **Access URLs**:
- **Main App**: http://localhost:5173
- **API Health**: http://localhost:5000/api/health
- **Backend API**: http://localhost:5000

**Both servers are running and ready!** 🚀🎓

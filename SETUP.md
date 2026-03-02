# EduNexis - Setup Instructions

## 🚀 Quick Start Guide

Follow these steps to set up EduNexis on your local machine.

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (installed and running)
- Git

---

## 📁 Project Structure

```
EduNexis/
├── backend/                 # Node.js + Express API
│   ├── controllers/        # Route controllers
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   ├── package.json
│   └── server.js
├── frontend/               # React + Vite App
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context
│   │   └── utils/          # Utility functions
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 🔧 Setup Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd EduNexis
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file with your configuration
```

#### Backend Environment Variables (.env)

```env
# Database Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/edtech

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRE=7d

# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

#### Frontend Environment Variables (.env)

```env
# API Configuration
VITE_API_URL=http://localhost:5000
```

---

## 📧 Email Setup (Important for OTP)

### Gmail Setup

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Use this password in `EMAIL_PASS` in your .env file

### Alternative Email Services

You can also use other email services like:
- Outlook (smtp.office365.com)
- Yahoo (smtp.mail.yahoo.com)
- SendGrid, Mailgun (for production)

---

## 🗄️ Database Setup

### Using MongoDB Compass

1. Open MongoDB Compass
2. Create a new connection with: `mongodb://127.0.0.1:27017/edtech`
3. The database will be created automatically when you start the server

### Using MongoDB CLI

```bash
# Start MongoDB service
mongod

# Create database (optional - created automatically)
mongo
use edtech
```

---

## 🚀 Running the Application

### 1. Start MongoDB

Make sure MongoDB is running on your system.

### 2. Start Backend Server

```bash
# In backend directory
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Start Frontend Development Server

```bash
# In frontend directory
npm run dev
```

The frontend will run on `http://localhost:5173`

---

## 🎯 Access Points

- **Frontend Application**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

---

## 👥 Demo Accounts

After setup, you can create accounts or use these demo credentials:

### Admin Account
- **Email**: edunexis3@gmail.com
- **Password**: password123
- **Role**: Admin

### Instructor Account
- **Email**: instructor@edunexis.com
- **Password**: password123
- **Role**: Instructor

### Student Account
- **Email**: student@edunexis.com
- **Password**: password123
- **Role**: Student

> **Note**: You need to register these accounts first through the registration page.

---

## 🛠️ Development Commands

### Backend Commands

```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
```

### Frontend Commands

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
```

---

## 🔍 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Make sure MongoDB is running
   - Check the connection string in .env file
   - Verify MongoDB is accessible on `127.0.0.1:27017`

2. **Email OTP Not Working**
   - Verify email credentials in .env
   - For Gmail, use App Password (not regular password)
   - Check spam folder for OTP emails

3. **CORS Issues**
   - Make sure `FRONTEND_URL` in backend .env matches your frontend URL
   - Check that both servers are running

4. **Port Already in Use**
   - Change PORT in backend .env
   - Kill processes using the ports:
     ```bash
     # For Windows
     netstat -ano | findstr :5000
     taskkill /PID <PID> /F
     
     # For Mac/Linux
     lsof -ti:5000 | xargs kill -9
     ```

### Debug Mode

Enable debug logging by setting `NODE_ENV=development` in backend .env.

---

## 📚 Features Testing

### 1. Authentication Flow
- Register new user
- Login with credentials
- Test role-based access

### 2. Course Management (Instructor)
- Create new course
- Add lectures to course
- Edit/delete course

### 3. Course Enrollment (Student)
- Browse available courses
- Click "Enroll" button
- Verify OTP email
- Complete enrollment

### 4. Admin Dashboard
- View platform statistics
- Manage user roles
- Delete users

---

## 🚀 Production Deployment

### Backend Deployment

1. Set `NODE_ENV=production` in .env
2. Use a production database (MongoDB Atlas)
3. Set up proper environment variables
4. Use process manager (PM2)

### Frontend Deployment

1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or similar
3. Update API URL in production environment

---

## 📞 Support

If you encounter any issues:

1. Check the console logs for errors
2. Verify all environment variables are set
3. Ensure MongoDB is running
4. Check network connectivity

---

## 🎉 You're Ready!

Once everything is set up, you can:

1. Visit http://localhost:5173
2. Register as a new user
3. Explore the platform features
4. Test the OTP enrollment system

Happy Learning with EduNexis! 🎓

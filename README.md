# 🚀 Incentivized Coding Platform

A competitive programming platform similar to LeetCode with unique features:
- **Dual Authentication**: Free for college students, paid access for Gmail users
- **Monetary Rewards**: Students earn money by solving problems
- **Teacher Portal**: Teachers can monitor student progress in real-time
- **Daily Analytics**: Track problem-solving statistics and performance

## ✨ Features

### For Students
- 💰 Earn money rewards for solving coding problems
- 📊 Track your progress and earnings
- 🏆 Leaderboards and rankings
- 💻 In-browser code editor with multiple language support
- ✅ Real-time code execution and testing

### For Teachers
- 👥 Monitor assigned students
- 📈 View daily/weekly/monthly statistics
- 📊 Generate performance reports
- 🎯 Class leaderboards
- 📝 Export reports (CSV/PDF)

### Authentication Options
1. **College Email (FREE)** - Register with your college email, no payment required
2. **Gmail (PAID)** - Login with Google OAuth, one-time payment of ₹999

## 🛠️ Technology Stack

### Backend
- Node.js + Express
- MongoDB with Mongoose
- JWT Authentication
- Razorpay Payment Gateway
- Nodemailer for emails
- Passport.js for OAuth

### Frontend
- React 19 with Vite
- React Router for navigation
- Axios for API calls
- Monaco Editor for code editing
- Chart.js for analytics visualization

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (running locally or MongoDB Atlas)
- Git

### 1. Clone the Repository
\`\`\`bash
git clone <repository-url>
cd project
\`\`\`

### 2. Backend Setup
\`\`\`bash
cd backend
npm install
\`\`\`

Create a `.env` file in the backend directory:
\`\`\`env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coding-platform
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:5173

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Payment Configuration (Optional)
RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_secret
GMAIL_REGISTRATION_FEE=99900

# College Domains
ALLOWED_DOMAINS=@university.edu,@college.ac.in

# Rewards (in rupees)
REWARD_EASY=10
REWARD_MEDIUM=25
REWARD_HARD=50
\`\`\`

Start the backend server:
\`\`\`bash
npm run dev
\`\`\`

The backend will start on `http://localhost:5000`

### 3. Frontend Setup
\`\`\`bash
cd ../frontend
npm install
npm run dev
\`\`\`

The frontend will start on `http://localhost:5173`

## 🔧 Configuration

### College Email Domains
Update the `ALLOWED_DOMAINS` in `.env` to specify which college email domains are allowed:
\`\`\`env
ALLOWED_DOMAINS=@student.university.edu,@college.ac.in,@univ.edu
\`\`\`

### Problem Rewards
Configure reward amounts for each difficulty level:
\`\`\`env
REWARD_EASY=10      # ₹10 for easy problems
REWARD_MEDIUM=25    # ₹25 for medium problems
REWARD_HARD=50      # ₹50 for hard problems
\`\`\`

### Payment Gateway
To enable real payments:
1. Sign up for [Razorpay](https://razorpay.com/)
2. Get your API keys
3. Add them to `.env`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register/college` - Register with college email (free)
- `POST /api/auth/login` - Login
- `POST /api/auth/payment/create-order` - Create payment for Gmail users
- `POST /api/auth/payment/verify` - Verify payment
- `GET /api/auth/me` - Get current user

### Teachers
- `POST /api/teachers/register` - Teacher registration
- `POST /api/teachers/login` - Teacher login
- `GET /api/teachers/students` - Get assigned students
- `GET /api/teachers/students/:id/progress` - Student progress
- `GET /api/teachers/analytics/daily` - Daily statistics
- `GET /api/teachers/analytics/weekly` - Weekly statistics
- `GET /api/teachers/leaderboard` - Class leaderboard

### Problems
- `GET /api/problems` - List all problems
- `GET /api/problems/:id` - Get problem details
- `POST /api/problems` - Create problem (admin)

### Submissions
- `POST /api/submissions/submit` - Submit solution
- `GET /api/submissions/user/:userId` - User submissions

## 🎯 Usage

### For Students

1. **Register**
   - College students: Use your college email (@university.edu)
   - Others: Use Gmail (requires ₹999 payment)

2. **Solve Problems**
   - Browse the problem list
   - Select a problem
   - Write your solution in the code editor
   - Submit and run tests
   - Earn rewards for correct solutions!

3. **Track Progress**
   - View your dashboard
   - Check wallet balance
   - See solved problems
   - Track your rank

### For Teachers

1. **Register** as a teacher with your college email

2. **Assign Students**
   - Add students by their email addresses
   - Students will appear in your dashboard

3. **Monitor Progress**
   - View daily problem-solving statistics
   - Check individual student progress
   - Generate performance reports
   - Export data for analysis

4. **Analytics**
   - Daily: See today's activity
   - Weekly: Last 7 days trends
   - Monthly: 30-day overview
   - Leaderboard: Top performers

## 🎨 Features in Detail

### Dual Authentication System
- **College Email Path**: 
  - Free registration
  - Domain verification
  - Email verification (optional)
  
- **Gmail Path**:
  - Google OAuth integration
  - One-time payment of ₹999
  - Instant access after payment

### Reward System
- Easy problems: ₹10
- Medium problems: ₹25
- Hard problems: ₹50
- Funds added to user wallet
- Withdrawal system (can be customized)

### Teacher Portal
- Real-time student monitoring
- Daily activity tracking
- Performance analytics
- Customizable class assignments
- Export functionality

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Secure payment processing
- Email verification
- Protected routes
- SQL injection prevention
- XSS protection

## 🚧 Future Enhancements

- [ ] Google OAuth integration
- [ ] Real-time code execution in Docker containers
- [ ] More programming languages support
- [ ] Contest mode
- [ ] Discussion forums
- [ ] Video tutorials
- [ ] Mobile app
- [ ] AI-powered hints

## 📝 License

ISC

## 👥 Support

For support, email your-email@example.com or create an issue in the repository.

## 🙏 Acknowledgments

- Inspired by LeetCode and HackerRank
- Built with modern web technologies
- Designed for Indian college students

---

**Made with ❤️ for coding education and student success**

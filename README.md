# PrepPilot - GATE Exam Preparation Platform

A comprehensive, secure quiz and performance tracking system for GATE exam preparation with role-based access control.

## 🚀 Features

### 🔐 Authentication & Authorization
- **Supabase Authentication** with email/password
- **Role-based access control** (Admin/Candidate)
- **No public signup** - only admins can create accounts
- **JWT session management** with automatic token refresh

### 👨‍💼 Admin Features
- **Quiz Management**: Create, edit, delete quizzes (Daily/Weekly/Topic-wise)
- **Question Management**: Add questions with multiple choice options
- **User Management**: Create and manage candidate accounts
- **Analytics Dashboard**: View performance statistics and user analytics
- **Message Management**: Review and respond to candidate messages
- **Quiz Scheduling**: Schedule quizzes for future release
- **Result Control**: Manually release quiz results with explanations

### 🎓 Candidate Features
- **Quiz Taking**: Secure quiz interface with anti-cheating measures
- **Performance Tracking**: Detailed analytics and progress monitoring
- **Quiz History**: Review past attempts and explanations
- **Contact Admin**: Send messages to administrators
- **Password Management**: Change password after first login

### 🛡️ Anti-Cheating System
- **Full-screen enforcement** with auto-submit on multiple exits
- **Disabled right-click, copy, paste, and developer tools**
- **Randomized question and option order**
- **Enforced quiz timer** with automatic submission
- **Exit detection** with warnings and auto-submit

### 📊 Performance Analytics
- **Topic-wise accuracy tracking**
- **Weekly progress charts**
- **Time spent analytics**
- **Score trends and improvements**
- **Comparative performance metrics**

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **UI Components**: Framer Motion, Lucide React
- **Charts**: Recharts
- **Deployment**: Vercel (recommended)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PrepPilot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Get your project URL and anon key
   - Run the SQL schema from `database-schema.sql` in your Supabase SQL editor

4. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Update `.env.local` with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Create your first admin user**
   - Go to your Supabase dashboard
   - Navigate to Authentication > Users
   - Create a new user manually
   - Update the `users` table to set role as 'admin'

## 🗄️ Database Schema

The application uses the following main tables:

- **users**: User accounts with role-based access
- **quizzes**: Quiz information and settings
- **questions**: Individual quiz questions with options
- **quiz_attempts**: User quiz attempts and scores
- **messages**: Communication between candidates and admins

## 🔧 Configuration

### Supabase Setup
1. Create a new Supabase project
2. Run the provided SQL schema
3. Enable Row Level Security (RLS)
4. Configure authentication settings
5. Set up email templates (optional)

### Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Other Platforms
- **Netlify**: Compatible with Next.js
- **Railway**: Full-stack deployment option
- **DigitalOcean**: VPS deployment

## 📱 Usage

### For Administrators
1. **Login** with admin credentials
2. **Create users** for candidates
3. **Create quizzes** with questions and options
4. **Schedule quizzes** for future release
5. **Monitor performance** through analytics
6. **Manage messages** from candidates

### For Candidates
1. **Login** with provided credentials
2. **Change password** on first login
3. **Take available quizzes**
4. **View performance** and progress
5. **Contact admin** for support

## 🔒 Security Features

- **Row Level Security (RLS)** on all database tables
- **Role-based access control** throughout the application
- **Anti-cheating measures** during quiz taking
- **Secure authentication** with Supabase Auth
- **Input validation** and sanitization
- **CSRF protection** built into Next.js

## 📊 Analytics & Reporting

- **Real-time performance tracking**
- **Topic-wise accuracy analysis**
- **Time-based progress monitoring**
- **Comparative analytics**
- **Export capabilities** (future enhancement)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- **Mobile app** development
- **Advanced analytics** with machine learning
- **Bulk quiz import** functionality
- **Email notifications** for quiz releases
- **Advanced anti-cheating** measures
- **Multi-language support**
- **API endpoints** for third-party integrations

---

**PrepPilot** - Empowering GATE aspirants with secure, comprehensive preparation tools.
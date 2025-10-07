# PrepPilot Deployment Guide

## 🚀 Quick Deployment to Vercel

### Prerequisites
- GitHub account
- Vercel account
- Supabase account

### Step 1: Set up Supabase
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be ready (usually 2-3 minutes)
3. Go to the SQL Editor in your Supabase dashboard
4. Copy and paste the contents of `database-schema.sql` and run it
5. Go to Settings > API and copy your:
   - Project URL
   - Anon public key
   - Service role key (keep this secret!)

### Step 2: Deploy to Vercel
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project" and import your GitHub repository
4. In the Environment Variables section, add:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```
5. Click "Deploy"

### Step 3: Create Admin User
1. Go to your Supabase dashboard
2. Navigate to Authentication > Users
3. Click "Add user" and create a user with:
   - Email: your-admin-email@example.com
   - Password: a secure password
   - Confirm email: Yes
4. Go to the SQL Editor and run:
   ```sql
   INSERT INTO users (id, email, role) 
   VALUES ('your-user-id-from-auth', 'your-admin-email@example.com', 'admin');
   ```

### Step 4: Test the Application
1. Visit your Vercel deployment URL
2. Login with your admin credentials
3. Create a test candidate user
4. Create a test quiz
5. Test the candidate experience

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key | Yes |

## 🛠️ Alternative Deployment Options

### Netlify
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `.next`
4. Add environment variables in Netlify dashboard

### Railway
1. Connect your GitHub repository
2. Add environment variables
3. Deploy automatically

### DigitalOcean App Platform
1. Connect your GitHub repository
2. Select Next.js as the framework
3. Add environment variables
4. Deploy

## 🔒 Security Considerations

1. **Never commit environment variables** to your repository
2. **Use strong passwords** for admin accounts
3. **Enable RLS** on all Supabase tables (included in schema)
4. **Regularly update dependencies**
5. **Monitor usage** and set up alerts

## 📊 Post-Deployment Checklist

- [ ] Supabase project created and configured
- [ ] Database schema applied successfully
- [ ] Environment variables set correctly
- [ ] Admin user created and tested
- [ ] Test candidate user created
- [ ] Test quiz created and taken
- [ ] Performance tracking working
- [ ] Contact system functional
- [ ] Anti-cheating measures active

## 🆘 Troubleshooting

### Common Issues

**"Invalid API key" error:**
- Check that your Supabase URL and keys are correct
- Ensure you're using the anon key, not the service role key for the public variables

**Database connection issues:**
- Verify your Supabase project is active
- Check that the database schema was applied correctly
- Ensure RLS policies are enabled

**Authentication not working:**
- Verify the admin user was created correctly
- Check that the user has the correct role in the users table
- Ensure email confirmation is set up properly

**Build failures:**
- Check that all dependencies are installed
- Verify TypeScript compilation
- Check for any missing environment variables

### Getting Help
- Check the Supabase documentation
- Review the Next.js deployment guide
- Check the application logs in Vercel
- Verify all environment variables are set correctly

## 🚀 Performance Optimization

1. **Enable Supabase caching** for better performance
2. **Use Vercel's edge functions** for serverless functions
3. **Optimize images** with Next.js Image component
4. **Enable compression** in Vercel settings
5. **Monitor performance** with Vercel Analytics

## 📈 Scaling Considerations

- **Database**: Supabase scales automatically
- **CDN**: Vercel provides global CDN
- **Caching**: Implement Redis for session storage (if needed)
- **Monitoring**: Set up error tracking with Sentry
- **Backups**: Regular database backups via Supabase

---

Your PrepPilot application should now be live and ready for GATE exam preparation! 🎉

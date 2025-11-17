# Modelia AI Studio - Full Stack App

A mini AI Studio web application with user authentication, image upload, simulated generation, and generation history. Built with Next.js (frontend) and Express.js (backend) with SQLite database.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Local Development

1. **Install backend dependencies:**
```bash
cd backend
npm install
```

2. **Install frontend dependencies:**
```bash
cd frontend
npm install
```

3. **Start the backend (in one terminal):**
```bash
cd backend
npm start
# Backend runs on http://localhost:4000
```

4. **Start the frontend (in another terminal):**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:3000
```

5. **Open your browser:**
Navigate to `http://localhost:3000`

## 🌐 Deployment to Vercel

### Prerequisites for Deployment
- Vercel CLI: `npm install -g vercel`
- GitHub account (optional, for easier deployment)

### Step 1: Create Backend Project on Vercel

```bash
cd backend
vercel --prod
```

Follow the prompts to create a new Vercel project. Save the URL provided.

### Step 2: Set Backend Environment Variables

1. Go to your Vercel dashboard
2. Select your backend project
3. Navigate to Settings → Environment Variables
4. Add: `JWT_SECRET` = `openssl rand -base64 32` (generate a random string)
5. Redeploy to apply changes

### Step 3: Create Frontend Project on Vercel

```bash
cd frontend
vercel --prod
```

When asked about "Override settings", say yes.

### Step 4: Set Frontend Environment Variable

1. Go to your Vercel dashboard
2. Select your frontend project
3. Navigate to Settings → Environment Variables
4. Add: `NEXT_PUBLIC_API_URL` = `https://your-backend.vercel.app` (use the URL from Step 1)
5. Redeploy to apply changes

### Step 5: Verify Deployment

Visit your frontend URL and test:
- Register a new account
- Upload an image
- Generate a result
- Check history

## 📁 Project Structure

```
modelia-fs/
├── backend/
│   ├── index.js                 # Express server with API routes
│   ├── lib/
│   │   ├── auth.js             # JWT authentication utilities
│   │   ├── db.js               # SQLite database setup
│   │   └── generate.js         # Generation simulation logic
│   ├── __tests__/              # Test suites
│   ├── package.json
│   ├── vercel.json             # Vercel configuration
│   └── .vercelignore           # Files to ignore on Vercel
│
├── frontend/
│   ├── pages/
│   │   ├── _app.js             # Next.js app wrapper
│   │   └── index.js            # Main app page
│   ├── components/
│   │   ├── Layout.js           # Layout wrapper
│   │   ├── Modal.js            # Modal component
│   │   └── StatusBanner.js     # Status message display
│   ├── utils/
│   │   └── api.js              # API request utility
│   ├── styles.css              # Tailwind styles
│   ├── package.json
│   ├── .env.local              # Local development config
│   ├── .vercelignore           # Files to ignore on Vercel
│   └── tailwind.config.cjs     # Tailwind configuration
│
├── .gitignore
└── README.md
```

## 🔐 Authentication

- Users create accounts with email and password
- Passwords are hashed with bcrypt (10 rounds)
- JWT tokens are issued on successful login (7-day expiry)
- Tokens are stored in browser localStorage
- API requests include token in Authorization header: `Bearer <token>`

## 📸 Features

1. **User Accounts**: Secure registration and login with JWT
2. **Image Upload**: Upload photos (PNG/JPG, max 5MB)
3. **Generation**: Simulated AI styling with ~20% failure rate
4. **History**: Store up to 5 recent generations per user
5. **Responsive UI**: Tailwind CSS with mobile support

## 🧪 Testing

Backend tests use Jest:
```bash
cd backend
npm test
```

Tests cover:
- JWT token signing and verification
- Generation simulation (success and error cases)
- File cleanup (keeping only 5 latest per user)

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login with credentials

### Generation
- `POST /api/generate` - Upload image and prompt, get simulated result
- `GET /api/generations` - Get recent generations for authenticated user

### Health Check
- `GET /api/health` - Server health status

All endpoints except auth and health require Authorization header with JWT token.

## ⚙️ Technology Stack

**Frontend:**
- Next.js 13
- React 18
- Tailwind CSS
- FormData API for file uploads

**Backend:**
- Express.js 4
- SQLite3 for persistence
- Bcrypt for password hashing
- jsonwebtoken for JWT
- Multer for file uploads
- CORS for cross-origin requests

**Deployment:**
- Vercel for both frontend and backend
- Ephemeral storage (files stored in `/tmp` on Vercel)

## 📌 Important Notes

### Vercel Deployment Considerations

- **Ephemeral Storage**: Files are temporary and persist only for the current deployment
- **Database Reset**: SQLite database is recreated on each deployment (stateless)
- **For Production**: Consider:
  - Persistent database (PostgreSQL, MongoDB)
  - Cloud storage (AWS S3, Cloudinary)
  - Email verification
  - Rate limiting
  - CDN for image delivery

### Local Development

- Database stored at `backend/data.sqlite`
- Uploads stored at `backend/uploads/`
- No environment variables required for local development

### Production Considerations

- Set strong `JWT_SECRET` in environment variables
- Enable database migrations for schema changes
- Monitor Vercel logs for errors: `vercel logs <project-name>`
- Set up proper error tracking (Sentry, etc.)

## 🔄 Deployment Workflow

### First Time Deployment
```bash
# Backend
cd backend
npm install
vercel --prod
# Note the URL, set JWT_SECRET in Vercel dashboard

# Frontend
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=https://backend-url.vercel.app" > .env.production.local
vercel --prod
```

### Subsequent Deployments

**Update Backend:**
```bash
cd backend
vercel --prod
```

**Update Frontend:**
```bash
cd frontend
vercel --prod
```

### Local Testing Before Deployment

```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend
cd frontend
npm run dev

# Browser: http://localhost:3000
# Test full workflow
```

## 📧 Troubleshooting

### Backend Issues

**Port 4000 already in use:**
```bash
lsof -ti:4000 | xargs kill -9
```

**JWT Secret warning in logs:**
- Set `JWT_SECRET` environment variable in Vercel

**Database errors on Vercel:**
- Check `/tmp` directory has write permissions
- Verify SQLite library is installed: `npm install sqlite`

### Frontend Issues

**Port 3000 already in use:**
```bash
lsof -ti:3000 | xargs kill -9
```

**CORS errors:**
- Verify `NEXT_PUBLIC_API_URL` environment variable is set correctly
- Ensure backend CORS is enabled
- Check backend is running and accessible

**Blank page on Vercel:**
- Verify `NEXT_PUBLIC_API_URL` is set in Vercel environment
- Check browser console for API errors
- Verify backend is deployed and running

### Deployment Issues

**Build fails:**
```bash
# Clear Vercel cache and redeploy
vercel --prod --yes --force
```

**Environment variables not updating:**
1. Set variable in Vercel dashboard
2. Manually redeploy: Vercel dashboard → Deployments → Redeploy

**Can't connect to backend from frontend:**
- Verify backend URL in `NEXT_PUBLIC_API_URL`
- Check backend is responding: `curl https://backend-url.vercel.app/api/health`
- Verify CORS is enabled in backend

## 📊 Performance Tips

- Use Next.js Image component for optimized images
- Enable Vercel analytics in dashboard
- Monitor database queries in production
- Cache API responses on frontend where appropriate

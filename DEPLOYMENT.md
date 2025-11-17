# Vercel Deployment Guide

## Quick Deployment Steps

### Prerequisites
```bash
npm install -g vercel
vercel login
```

### Deploy Backend (Express)

```bash
cd backend
vercel --prod
```

**After deployment:**
1. Go to Vercel dashboard
2. Select your backend project
3. Settings → Environment Variables
4. Add: `JWT_SECRET` = (generate: `openssl rand -base64 32`)
5. Redeploy the project

**Save the backend URL** for frontend configuration (e.g., `https://modelia-backend.vercel.app`)

### Deploy Frontend (Next.js)

```bash
cd frontend
vercel --prod
```

**After deployment:**
1. Go to Vercel dashboard
2. Select your frontend project
3. Settings → Environment Variables
4. Add: `NEXT_PUBLIC_API_URL` = `https://your-backend-url.vercel.app`
5. Redeploy the project

## Configuration Files Included

### Backend (`backend/vercel.json`)
```json
{
  "version": 2,
  "builds": [{"src": "index.js", "use": "@vercel/node"}],
  "routes": [{"src": "/(.*)", "dest": "index.js"}]
}
```

### Backend Storage
- Uploads: `/tmp/uploads` (ephemeral)
- Database: `/tmp/data.sqlite` (ephemeral)

### Frontend Environment
- `.env.local` (local development)
- Vercel dashboard environment variable: `NEXT_PUBLIC_API_URL`

## Environment Variables Needed

### Backend
- `JWT_SECRET` - Random 32-char string (required for production)
- `NODE_ENV` - Set to `production`

### Frontend
- `NEXT_PUBLIC_API_URL` - Backend URL (e.g., https://your-backend.vercel.app)

## Vercel Storage Notes

**Important:** Vercel uses ephemeral (temporary) storage. This means:
- Files uploaded by users will NOT persist between deployments
- Database will NOT persist between deployments
- Each deployment starts with a fresh `/tmp` directory

**For Production Use:**
- Implement persistent database (PostgreSQL, MongoDB)
- Use cloud storage (S3, Cloudinary) for images
- Add proper error handling and recovery

## Testing Deployment

1. Visit your frontend URL
2. Register new account
3. Upload image + prompt
4. Verify generation works
5. Check error handling (~20% failures)
6. Check recent generations list

## Monitoring

### View Logs
```bash
vercel logs <project-url>
```

### Common Issues
- **502 errors**: Check backend logs, may be JWT_SECRET missing
- **CORS errors**: Verify backend URL in frontend .env
- **Upload failures**: Check disk space in Vercel logs

## Redeploying

### After code changes:
```bash
cd backend
vercel --prod
```

### After env variable changes:
1. Update in Vercel dashboard
2. Redeploy via dashboard or CLI

## Rollback

To rollback to previous deployment:
1. Go to Vercel dashboard
2. Deployments tab
3. Click on previous deployment
4. Click "... more" → "Promote to Production"

## Custom Domain

After deployment:
1. Go to project settings
2. Domains tab
3. Add your domain
4. Follow DNS setup instructions

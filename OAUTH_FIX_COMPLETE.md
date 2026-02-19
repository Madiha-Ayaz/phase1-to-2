# OAuth Connection Fix - Complete Guide

## Problem Solved
The Google and GitHub OAuth clients were not connecting properly due to:
1. **Mismatched environment variable names** - Frontend was using `VITE_` prefix instead of `NEXT_PUBLIC_`
2. **URL mismatch** - Backend and frontend URLs were not aligned
3. **CORS configuration** - Backend CORS was not properly configured

## Changes Made

### 1. Frontend `.env` File (Updated)
```env
# Backend API URL (must match BACKEND_URL in backend/.env)
NEXT_PUBLIC_API_URL=http://localhost:5000

# Google OAuth Client ID (for reference, not used directly in frontend)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
```

### 2. Backend `.env` File (Updated)
```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# GitHub OAuth (ADD YOUR CREDENTIALS HERE)
GITHUB_CLIENT_ID=your_github_client_id_here
GITHUB_CLIENT_SECRET=your_github_client_secret_here

# URLs - MUST MATCH YOUR ACTUAL DEPLOYMENT
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
```

### 3. Backend `main.py` (Updated)
- Fixed CORS middleware to allow frontend origins properly

### 4. Frontend `login/page.tsx` (Updated)
- Added loading state to sign-in button
- Removed unused imports
- Consistent with register page style

## Required Setup Steps

### Step 1: Configure Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Navigate to **APIs & Services** > **Credentials**
4. Find your OAuth 2.0 Client ID: `812991727713-f0oq877hv9bkn0f0kv0fb16s13jju3sa.apps.googleusercontent.com`
5. Click **Edit**
6. Under **Authorized redirect URIs**, add:
   ```
   http://localhost:5000/auth/google/callback
   ```
7. Click **Save**

### Step 2: Configure GitHub OAuth (Optional)

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App or select existing one
3. Set **Homepage URL**: `http://localhost:3000`
4. Set **Authorization callback URL**: `http://localhost:5000/auth/github/callback`
5. Copy the **Client ID** and generate a new **Client Secret**
6. Update backend `.env` file:
   ```env
   GITHUB_CLIENT_ID=your_actual_github_client_id
   GITHUB_CLIENT_SECRET=your_actual_github_client_secret
   ```

### Step 3: Restart Applications

1. **Stop** any running backend and frontend servers
2. **Restart backend**:
   ```bash
   cd backend
   python -m uvicorn main:app --reload --port 5000
   ```
3. **Restart frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

### Step 4: Test the OAuth Flow

1. Open browser to `http://localhost:3000`
2. Click **Sign in with Google** or **Sign in with GitHub**
3. Complete authentication
4. You should be redirected back to the dashboard

## OAuth Flow Diagram

```
Frontend (localhost:3000)
    ↓ User clicks "Sign in with Google"
Backend (localhost:5000/auth/google)
    ↓ Redirect to Google
Google OAuth
    ↓ User authenticates
Backend Callback (localhost:5000/auth/google/callback)
    ↓ Exchange code for token, create JWT
Frontend Callback (localhost:3000/auth/callback?token=JWT)
    ↓ Store token in localStorage
Dashboard (localhost:3000/dashboard)
```

## Troubleshooting

### Error: "redirect_uri_mismatch"

**Solution**: The redirect URI in your Google Cloud Console doesn't match the one your app is using.

1. Check your backend `.env` file: `BACKEND_URL=http://localhost:5000`
2. The redirect URI should be: `http://localhost:5000/auth/google/callback`
3. Add this exact URI to Google Cloud Console

### Error: "Network error" or "Failed to fetch"

**Solution**: Backend server is not running or CORS is misconfigured.

1. Make sure backend is running on port 5000
2. Check browser console for CORS errors
3. Verify `NEXT_PUBLIC_API_URL=http://localhost:5000` in frontend `.env`

### Error: "Google OAuth is not configured"

**Solution**: Backend environment variables are missing.

1. Check backend `.env` has valid `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
2. Restart the backend after updating `.env`
3. Check backend logs for configuration status

## Verify OAuth Configuration

Run this command to check your OAuth configuration:

```bash
cd backend
python check_oauth_config.py
```

This will show:
- Which environment variables are set
- Expected redirect URIs
- Any missing configuration

## Sign-In / Sign-Out Functionality

Both login and register pages now have:
- ✅ Consistent styling
- ✅ Loading states on buttons
- ✅ Google OAuth button
- ✅ GitHub OAuth button
- ✅ Email/password authentication
- ✅ Proper error handling

The Header component provides:
- ✅ Logout button with icon
- ✅ Proper session cleanup on logout

## Next Steps

1. **Add your GitHub OAuth credentials** to backend `.env`
2. **Configure Google Cloud Console** with correct redirect URI
3. **Test the complete OAuth flow**
4. **Update for production** when deploying:
   - Change `localhost` URLs to your actual domain
   - Use environment-specific secrets
   - Enable HTTPS

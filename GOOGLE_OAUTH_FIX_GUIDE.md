# Google OAuth Setup - COMPLETE GUIDE

## Current Status
✅ Database connected successfully (Neon PostgreSQL)
✅ 3 users and 5 tasks in database
✅ Google OAuth credentials configured
✅ Backend running on http://localhost:5000

## Problem: Google OAuth "redirect_uri_mismatch" Error

This error occurs when the redirect URI in your Google Cloud Console doesn't match what your app is using.

## SOLUTION: Follow These Steps

### Step 1: Go to Google Cloud Console
1. Open: https://console.cloud.google.com/apis/credentials
2. Select your project (or create a new one)

### Step 2: Find Your OAuth 2.0 Client ID
1. Look for "OAuth 2.0 Client IDs" section
2. Find: `812991727713-f0oq877hv9bkn0f0kv0fb16s13jju3sa.apps.googleusercontent.com`
3. Click on it to edit

### Step 3: Add Authorized Redirect URI
1. Scroll to "Authorized redirect URIs"
2. Click "ADD URI"
3. Add EXACTLY this URL:
   ```
   http://localhost:5000/auth/google/callback
   ```
4. Click "SAVE"

### Step 4: Wait for Propagation
- Wait 1-2 minutes for Google to propagate the changes
- This is important!

### Step 5: Test the OAuth Flow
1. Go to http://localhost:3000
2. Click "Sign In"
3. Click "Sign in with Google" button
4. You should be redirected to Google
5. After authentication, you'll be redirected back to the dashboard

## Your Current Configuration

**Backend URL:** http://localhost:5000
**Frontend URL:** http://localhost:3000
**Google Client ID:** 812991727713-f0oq877hv9bkn0f0kv0fb16s13jju3sa.apps.googleusercontent.com
**Callback URL:** http://localhost:5000/auth/google/callback

## Database Status

**Connection:** ✅ Connected to Neon PostgreSQL
**Users:** 3 users registered
**Tasks:** 5 tasks created

Users in database:
- test@example.com (email provider)
- neont@example.com (email provider)
- madihaayaz248@gmail.com (email provider)

## Troubleshooting

### Error: "redirect_uri_mismatch"
**Solution:** Add `http://localhost:5000/auth/google/callback` to Google Cloud Console

### Error: "Access blocked: This app's request is invalid"
**Solution:** 
1. Verify the redirect URI is exactly: `http://localhost:5000/auth/google/callback`
2. Make sure there are no trailing slashes
3. Wait 2 minutes after saving changes in Google Cloud Console

### Error: "Database connection failed"
**Solution:** Check DATABASE_URL in backend/.env file

### Tasks not showing after login
**Solution:**
1. Make sure you're logged in with the same email
2. Check browser console for errors
3. Verify token is stored in localStorage

## OAuth Flow Diagram

```
User clicks "Sign in with Google"
    ↓
Frontend redirects to: /auth/google
    ↓
Backend redirects to Google OAuth
    ↓
User authenticates with Google
    ↓
Google redirects to: /auth/google/callback?code=XXX
    ↓
Backend exchanges code for token
    ↓
Backend creates JWT token
    ↓
Backend redirects to: /auth/callback?token=JWT
    ↓
Frontend stores JWT token
    ↓
User sees dashboard with tasks
```

## Test Commands

Check backend is running:
```bash
curl http://localhost:5000/
```

Check OAuth endpoints:
```bash
curl http://localhost:5000/auth/google
```

Check database:
```bash
cd backend
python check_database_and_oauth.py
```

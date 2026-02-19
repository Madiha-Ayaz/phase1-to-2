# Complete Solution: Google OAuth + Database Tasks Issue

## Problem Summary
1. Google OAuth shows "redirect_uri_mismatch" error
2. Tasks exist in Neon database but don't show in frontend after login

## ROOT CAUSE

### Issue 1: Google OAuth Redirect URI
The callback URL `http://localhost:5000/auth/google/callback` is not registered in Google Cloud Console.

### Issue 2: User ID Mismatch
When you login with Google OAuth, the system creates a **NEW user** with provider=`google`, even if the email already exists with provider=`email`. This means:
- Old user (email provider): `madihaayaz248@gmail.com` - has 2 tasks
- New user (google provider): `madihaayaz248@gmail.com` - has 0 tasks

## SOLUTION

### Step 1: Fix Google OAuth (REQUIRED)

1. **Go to Google Cloud Console**: https://console.cloud.google.com/apis/credentials

2. **Find your OAuth 2.0 Client ID**: 
   - Look for: `812991727713-f0oq877hv9bkn0f0kv0fb16s13jju3sa.apps.googleusercontent.com`
   - Click on it

3. **Add Authorized Redirect URI**:
   - Click "ADD URI" under "Authorized redirect URIs"
   - Add EXACTLY: `http://localhost:5000/auth/google/callback`
   - Click "SAVE"

4. **Wait 2 minutes** for Google to propagate changes

5. **Test**: Try signing in with Google again

### Step 2: View Your Existing Tasks

After fixing OAuth, when you login with Google, you'll see an empty task list because it's a new user account.

**To access your old tasks:**

**Option A: Login with Email/Password**
- Use the email/password you originally used to create tasks
- Go to http://localhost:3000/login
- Enter email: `madihaayaz248@gmail.com`
- Enter your password
- You'll see your 2 tasks

**Option B: Merge User Accounts (Recommended)**

I'll add a feature to detect existing users by email and merge them.

### Step 3: Verify Database Connection

Run this command to see your tasks:
```bash
cd backend
python test_tasks_api.py
```

You should see:
```
Email: madihaayaz248@gmail.com
  Tasks: 2
    * kjsdwq (Completed: True)
    * adas (Completed: False)
```

## Current Database Status

```
Users: 3
Tasks: 5

User: test@example.com
  - 2 tasks

User: neontest@example.com  
  - 1 task

User: madihaayaz248@gmail.com (email provider)
  - 2 tasks: "kjsdwq" (done), "adas" (active)
```

## How OAuth Works

1. Click "Sign in with Google"
2. Redirected to Google for authentication
3. Google redirects back with authorization code
4. Backend exchanges code for access token
5. Backend gets user info from Google
6. Backend creates/updates user in database
7. Backend creates JWT token
8. Frontend receives JWT and stores in localStorage
9. Frontend fetches tasks using JWT token

## Important Notes

- Each OAuth provider (email, google, github) creates separate user accounts
- Same email with different providers = different user IDs
- Tasks are linked to user_id, not email
- To see existing tasks, login with the same provider you used originally

## Next Steps

1. ✅ Fix Google OAuth redirect URI in Google Cloud Console
2. ✅ Test OAuth flow
3. ✅ Login with email/password to see existing tasks
4. ✅ Or continue with Google OAuth (will create new account)

## Test Commands

Check backend:
```bash
curl http://localhost:5000/
```

Check database:
```bash
cd backend
python check_database_and_oauth.py
```

Check tasks by user:
```bash
cd backend
python test_tasks_api.py
```

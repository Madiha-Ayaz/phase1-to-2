#!/usr/bin/env python3
"""
Script to check database and OAuth configuration
"""
import os
import sys
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
BACKEND_URL = os.getenv("BACKEND_URL")

print("=" * 60)
print("DATABASE & OAUTH CONFIGURATION CHECK")
print("=" * 60)
print()

# Check Database
print("1. DATABASE CONNECTION")
print("-" * 60)
try:
    from sqlmodel import create_engine, Session, select
    from models import User, Task
    
    engine = create_engine(DATABASE_URL, echo=False)
    with Session(engine) as session:
        # Try to query users
        users = session.exec(select(User).limit(5)).all()
        tasks = session.exec(select(Task).limit(5)).all()
        
        all_users = session.exec(select(User)).all()
        all_tasks = session.exec(select(Task)).all()
        
        print(f"[OK] Database connection successful!")
        print(f"  - Users in database: {len(all_users)}")
        print(f"  - Tasks in database: {len(all_tasks)}")
        
        if users:
            print(f"\n  Recent Users:")
            for user in users[:3]:
                print(f"    - {user.email} ({user.provider})")
        
        if tasks:
            print(f"\n  Recent Tasks:")
            for task in tasks[:3]:
                print(f"    - {task.title} (Completed: {task.completed})")
        else:
            print(f"\n  No tasks found in database yet.")
        
except Exception as e:
    print(f"[ERROR] Database connection failed: {str(e)}")
    sys.exit(1)

print()

# Check OAuth Configuration
print("2. GOOGLE OAUTH CONFIGURATION")
print("-" * 60)
if GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET:
    print(f"[OK] Google Client ID: {GOOGLE_CLIENT_ID[:20]}...")
    print(f"[OK] Google Client Secret: {'*' * 20}")
    print(f"\n  OAuth URLs:")
    print(f"    - Authorization: http://localhost:5000/auth/google")
    print(f"    - Callback: {BACKEND_URL}/auth/google/callback")
    print(f"\n[IMPORTANT] Make sure this callback URL is registered in Google Cloud Console:")
    print(f"   {BACKEND_URL}/auth/google/callback")
else:
    print(f"[ERROR] Google OAuth not configured!")
    sys.exit(1)

print()
print("=" * 60)
print("CHECK COMPLETE")
print("=" * 60)

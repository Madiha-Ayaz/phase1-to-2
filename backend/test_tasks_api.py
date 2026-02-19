#!/usr/bin/env python3
"""
Test script to verify tasks API is working correctly
"""
import os
import sys
from dotenv import load_dotenv
from sqlmodel import create_engine, Session, select
from models import User, Task
import uuid

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

print("=" * 60)
print("TASKS API VERIFICATION")
print("=" * 60)
print()

try:
    engine = create_engine(DATABASE_URL, echo=False)
    with Session(engine) as session:
        # Get all users
        users = session.exec(select(User)).all()
        print(f"Total users in database: {len(users)}")
        for user in users:
            print(f"  - ID: {user.id}")
            print(f"    Email: {user.email}")
            print(f"    Provider: {user.provider}")
            
            # Get tasks for this user
            user_tasks = session.exec(select(Task).where(Task.user_id == user.id)).all()
            print(f"    Tasks: {len(user_tasks)}")
            for task in user_tasks[:3]:
                print(f"      * {task.title} (Completed: {task.completed})")
            print()
        
        # Check for tasks without valid user_id
        all_tasks = session.exec(select(Task)).all()
        print(f"\nTotal tasks in database: {len(all_tasks)}")
        
        # Find orphaned tasks
        orphaned = 0
        for task in all_tasks:
            user = session.get(User, task.user_id)
            if not user:
                orphaned += 1
                print(f"  [WARNING] Task '{task.title}' has orphaned user_id: {task.user_id}")
        
        if orphaned > 0:
            print(f"\nFound {orphaned} orphaned tasks!")
        
except Exception as e:
    print(f"[ERROR] {str(e)}")
    sys.exit(1)

print()
print("=" * 60)

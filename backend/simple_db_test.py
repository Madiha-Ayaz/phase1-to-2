#!/usr/bin/env python3
"""
Simple database test - Check if tasks exist and can be retrieved
"""
import os
from dotenv import load_dotenv
from sqlmodel import create_engine, Session, select

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

print("=" * 60)
print("SIMPLE DATABASE TEST")
print("=" * 60)

try:
    # Connect to database
    engine = create_engine(DATABASE_URL, echo=True)  # echo=True shows SQL queries
    
    with Session(engine) as session:
        from models import User, Task
        
        # Get all users
        print("\n\n=== USERS ===")
        users = session.exec(select(User)).all()
        for user in users:
            print(f"ID: {user.id}")
            print(f"  Email: {user.email}")
            print(f"  Provider: {user.provider}")
            
            # Get tasks for this user
            user_tasks = session.exec(select(Task).where(Task.user_id == user.id)).all()
            print(f"  Tasks Count: {len(user_tasks)}")
            for task in user_tasks:
                print(f"    - {task.title} (Done: {task.completed})")
            print()
        
        # Get ALL tasks
        print("\n=== ALL TASKS ===")
        all_tasks = session.exec(select(Task)).all()
        print(f"Total tasks: {len(all_tasks)}")
        for task in all_tasks:
            print(f"  - {task.title} | User: {task.user_id} | Done: {task.completed}")
            
except Exception as e:
    print(f"\nERROR: {e}")
    import traceback
    traceback.print_exc()

print("\n" + "=" * 60)

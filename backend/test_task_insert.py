#!/usr/bin/env python3
"""
Test script to verify task insert is working correctly with Neon database
"""
import os
import sys
from dotenv import load_dotenv
from sqlmodel import create_engine, Session, select
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

print("=" * 60)
print("TASK INSERT TEST")
print("=" * 60)
print(f"Database URL: {DATABASE_URL[:50]}...")
print()

try:
    engine = create_engine(DATABASE_URL, echo=True)  # echo=True shows SQL queries
    
    with Session(engine) as session:
        from models import User, Task, PriorityEnum
        
        # Get first user
        users = session.exec(select(User)).all()
        if not users:
            print("[ERROR] No users found in database!")
            sys.exit(1)
        
        user = users[0]
        print(f"\nUsing user: {user.email} (ID: {user.id})")
        
        # Count existing tasks
        existing_tasks = session.exec(select(Task).where(Task.user_id == user.id)).all()
        print(f"Existing tasks for this user: {len(existing_tasks)}")
        
        # CREATE A NEW TASK
        print("\n--- CREATING TASK ---")
        new_task = Task(
            title="Test Task from Test Script",
            description="This is a test task to verify insert is working",
            priority=PriorityEnum.medium,
            tags=["test", "verification"],
            user_id=user.id,
            completed=False
        )
        
        logger.info(f"Task object before insert: {new_task}")
        
        session.add(new_task)
        session.commit()
        session.refresh(new_task)
        
        logger.info(f"Task inserted successfully with ID: {new_task.id}")
        print(f"\n✓ Task created with ID: {new_task.id}")
        
        # VERIFY THE TASK EXISTS
        print("\n--- VERIFYING TASK ---")
        all_tasks = session.exec(select(Task).where(Task.user_id == user.id)).all()
        print(f"Total tasks for user after insert: {len(all_tasks)}")
        
        for task in all_tasks:
            print(f"  - ID: {task.id} | Title: {task.title} | Completed: {task.completed}")
        
        # Get total task count in database
        total_tasks = session.exec(select(Task)).all()
        print(f"\nTotal tasks in database: {len(total_tasks)}")
        
        print("\n" + "=" * 60)
        print("SUCCESS! Task insert is working correctly.")
        print("Check your Neon dashboard - you should see the new task.")
        print("=" * 60)

except Exception as e:
    print(f"\n[ERROR] {str(e)}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

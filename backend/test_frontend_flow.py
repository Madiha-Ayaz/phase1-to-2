#!/usr/bin/env python3
"""
Test creating a task exactly like the frontend does
"""
import requests
import json

BACKEND_URL = "http://localhost:5000"

print("=" * 60)
print("FRONTEND-STYLE TASK CREATION TEST")
print("=" * 60)

# Step 1: Login
print("\n1. Logging in...")
login_response = requests.post(
    f"{BACKEND_URL}/auth/login",
    json={"email": "madihaayaz248@gmail.com", "password": "your_password"}
)

if login_response.status_code != 200:
    print(f"   Login failed: {login_response.status_code}")
    print(f"   Trying to register instead...")
    register_response = requests.post(
        f"{BACKEND_URL}/auth/register",
        json={"email": "madihaayaz248@gmail.com", "password": "password123"}
    )
    if register_response.status_code == 200:
        print("   Registration successful!")
        token = register_response.json()["access_token"]
    else:
        print(f"   Registration also failed: {register_response.status_code}")
        print("   Using existing test account...")
        token_response = requests.post(
            f"{BACKEND_URL}/auth/register",
            json={"email": "testuser@test.com", "password": "password123"}
        )
        token = token_response.json()["access_token"]
else:
    print("   Login successful!")
    token = login_response.json()["access_token"]

print(f"   Token: {token[:50]}...")

# Step 2: Create task (exactly like frontend)
print("\n2. Creating task (frontend-style)...")
task_data = {
    "title": "Task from Python Test",
    "description": "This task was created from a Python test script",
    "priority": "high",
    "tags": ["test", "frontend-test"]
}

headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {token}"
}

create_response = requests.post(
    f"{BACKEND_URL}/api/tasks",
    json=task_data,
    headers=headers
)

print(f"   Response Status: {create_response.status_code}")

if create_response.status_code == 201:
    task = create_response.json()
    print(f"   ✓ Task created successfully!")
    print(f"   ID: {task['id']} (type: {type(task['id']).__name__})")
    print(f"   Title: {task['title']}")
    print(f"   Description: {task['description']}")
    print(f"   Priority: {task['priority']}")
    print(f"   Completed: {task['completed']}")
else:
    print(f"   ✗ Task creation failed!")
    print(f"   Error: {create_response.text}")

# Step 3: Verify in database
print("\n3. Verifying task in database...")
from dotenv import load_dotenv
import os
from sqlalchemy import create_engine, text

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(DATABASE_URL)
with engine.connect() as conn:
    result = conn.execute(text("SELECT COUNT(*) FROM task"))
    count = result.fetchone()[0]
    print(f"   Total tasks in database: {count}")
    
    result = conn.execute(text("SELECT id, title, completed FROM task ORDER BY id DESC LIMIT 3"))
    print(f"   Latest 3 tasks:")
    for row in result:
        print(f"     - ID={row.id}, Title='{row.title}', Completed={row.completed}")

print("\n" + "=" * 60)
print("TEST COMPLETE")
print("=" * 60)

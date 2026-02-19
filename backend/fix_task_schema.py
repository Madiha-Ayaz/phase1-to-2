#!/usr/bin/env python3
"""
Fix the task table schema by recreating it with proper SERIAL id
"""
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

print("=" * 60)
print("FIXING TASK TABLE SCHEMA")
print("=" * 60)

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    try:
        # Backup existing data
        print("\n1. Backing up existing task data...")
        result = conn.execute(text("""
            SELECT id, user_id, title, description, completed, priority, tags, created_at, updated_at
            FROM task
        """))
        rows = result.fetchall()
        print(f"   Found {len(rows)} tasks to backup")
        
        # Store data for potential restore (we'll lose UUID ids)
        tasks_data = []
        for row in rows:
            tasks_data.append({
                'user_id': row.user_id,
                'title': row.title,
                'description': row.description,
                'completed': row.completed,
                'priority': row.priority,
                'tags': row.tags,
            })
        
        # Drop the old table
        print("\n2. Dropping old task table...")
        conn.execute(text("DROP TABLE IF EXISTS task CASCADE"))
        conn.commit()
        print("   Table dropped")
        
        # Recreate table with correct schema
        print("\n3. Creating new task table with SERIAL id...")
        conn.execute(text("""
            CREATE TABLE task (
                id SERIAL PRIMARY KEY,
                user_id UUID NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                description VARCHAR(1000),
                completed BOOLEAN DEFAULT false,
                priority VARCHAR(50) DEFAULT 'medium',
                tags JSONB DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP
            )
        """))
        conn.commit()
        print("   Table created successfully")
        
        # Restore data (with new auto-generated ids)
        print("\n4. Restoring task data...")
        for task in tasks_data:
            import json
            tags_json = json.dumps(task['tags']) if task['tags'] else '[]'
            conn.execute(text("""
                INSERT INTO task (user_id, title, description, completed, priority, tags, created_at, updated_at)
                VALUES (:user_id, :title, :description, :completed, :priority, :tags::jsonb, NOW(), NOW())
            """), {**task, 'tags': tags_json})
        conn.commit()
        print(f"   Restored {len(tasks_data)} tasks")
        
        # Verify
        print("\n5. Verifying schema...")
        result = conn.execute(text("""
            SELECT column_name, data_type, is_nullable, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'task' AND column_name = 'id'
        """))
        row = result.fetchone()
        print(f"   Column: {row.column_name}")
        print(f"   Type: {row.data_type}")
        print(f"   Nullable: {row.is_nullable}")
        print(f"   Default: {row.column_default}")
        
        # Count tasks
        result = conn.execute(text("SELECT COUNT(*) FROM task"))
        count = result.fetchone()[0]
        print(f"\n   Total tasks in database: {count}")
        
        print("\n" + "=" * 60)
        print("SUCCESS! Task table recreated with SERIAL id")
        print("=" * 60)
        
    except Exception as e:
        conn.rollback()
        print(f"\n[ERROR] {str(e)}")
        import traceback
        traceback.print_exc()

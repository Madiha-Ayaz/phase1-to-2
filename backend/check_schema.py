#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    # Check task table schema
    result = conn.execute(text("""
        SELECT column_name, data_type, is_nullable, column_default 
        FROM information_schema.columns 
        WHERE table_name = 'task'
        ORDER BY ordinal_position
    """))
    print("TASK TABLE SCHEMA:")
    for row in result:
        print(f"  {row.column_name}: {row.data_type}, nullable={row.is_nullable}, default={row.column_default}")
    
    # Check current tasks
    print("\nCURRENT TASKS:")
    result = conn.execute(text("SELECT * FROM task ORDER BY id"))
    for row in result:
        print(f"  id={row.id} ({type(row.id).__name__}), title={row.title}")

import sqlite3
import os
from pathlib import Path

def main():
    db_dir = Path("/Users/gokul99/My Work/text-to-sql/backend/sample_dbs")
    db_dir.mkdir(parents=True, exist_ok=True)
    db_path = db_dir / "college_management.db"
    
    print(f"Creating database at {db_path}...")
    
    # If file exists, remove it to start clean
    if db_path.exists():
        db_path.unlink()
        
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Enable foreign keys
    cursor.execute("PRAGMA foreign_keys = ON;")
    
    # Create tables
    cursor.execute("""
    CREATE TABLE departments (
        dept_id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        building TEXT
    );
    """)
    
    cursor.execute("""
    CREATE TABLE students (
        student_id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        year INTEGER,
        dept_id INTEGER,
        FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
    );
    """)
    
    cursor.execute("""
    CREATE TABLE courses (
        course_id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        credits INTEGER,
        dept_id INTEGER,
        FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
    );
    """)
    
    cursor.execute("""
    CREATE TABLE enrollments (
        student_id INTEGER,
        course_id INTEGER,
        grade TEXT,
        PRIMARY KEY (student_id, course_id),
        FOREIGN KEY (student_id) REFERENCES students(student_id),
        FOREIGN KEY (course_id) REFERENCES courses(course_id)
    );
    """)
    
    # Insert departments
    departments = [
        (1, 'Computer Science', 'Turing Hall'),
        (2, 'Mathematics', 'Euler Hall'),
        (3, 'Physics', 'Einstein Hall')
    ]
    cursor.executemany("INSERT INTO departments VALUES (?, ?, ?);", departments)
    
    # Insert students
    students = [
        (101, 'Alice Smith', 3, 1),
        (102, 'Bob Jones', 2, 1),
        (103, 'Charlie Brown', 4, 2),
        (104, 'Daniel Davis', 1, 3)
    ]
    cursor.executemany("INSERT INTO students VALUES (?, ?, ?, ?);", students)
    
    # Insert courses
    courses = [
        (301, 'Database Systems', 4, 1),
        (302, 'Algorithms', 4, 1),
        (303, 'Linear Algebra', 3, 2),
        (304, 'Quantum Mechanics', 4, 3)
    ]
    cursor.executemany("INSERT INTO courses VALUES (?, ?, ?, ?);", courses)
    
    # Insert enrollments
    enrollments = [
        (101, 301, 'A'),
        (101, 302, 'A-'),
        (102, 301, 'B+'),
        (103, 303, 'A'),
        (104, 304, 'A')
    ]
    cursor.executemany("INSERT INTO enrollments VALUES (?, ?, ?);", enrollments)
    
    conn.commit()
    conn.close()
    print("Database college_management.db successfully created with sample data!")

if __name__ == "__main__":
    main()

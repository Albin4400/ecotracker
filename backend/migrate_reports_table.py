import os
import MySQLdb
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DB = os.getenv('MYSQL_DB', 'ecotracker')

def migrate_reports():
    try:
        # Connect to the database
        print(f"Connecting to database '{MYSQL_DB}' at {MYSQL_HOST}...")
        conn = MySQLdb.connect(
            host=MYSQL_HOST,
            user=MYSQL_USER,
            passwd=MYSQL_PASSWORD,
            db=MYSQL_DB
        )
        cursor = conn.cursor()
        
        # 1. Check/Add status column
        cursor.execute("""
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME='reports' AND COLUMN_NAME='status' AND TABLE_SCHEMA=%s
        """, (MYSQL_DB,))
        if not cursor.fetchone():
            print("Adding 'status' column to reports table...")
            cursor.execute("ALTER TABLE reports ADD COLUMN status VARCHAR(50) DEFAULT 'Pending'")
            conn.commit()
            print("[OK] 'status' column added")
        else:
            print("[OK] 'status' column already exists")
            
        # 2. Check/Add action_notes column
        cursor.execute("""
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME='reports' AND COLUMN_NAME='action_notes' AND TABLE_SCHEMA=%s
        """, (MYSQL_DB,))
        if not cursor.fetchone():
            print("Adding 'action_notes' column to reports table...")
            cursor.execute("ALTER TABLE reports ADD COLUMN action_notes TEXT NULL")
            conn.commit()
            print("[OK] 'action_notes' column added")
        else:
            print("[OK] 'action_notes' column already exists")

        # 3. Check/Add assigned_driver_id column
        cursor.execute("""
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME='reports' AND COLUMN_NAME='assigned_driver_id' AND TABLE_SCHEMA=%s
        """, (MYSQL_DB,))
        if not cursor.fetchone():
            print("Adding 'assigned_driver_id' column to reports table...")
            cursor.execute("ALTER TABLE reports ADD COLUMN assigned_driver_id INT NULL")
            cursor.execute("ALTER TABLE reports ADD CONSTRAINT fk_reports_driver FOREIGN KEY (assigned_driver_id) REFERENCES users(id) ON DELETE SET NULL")
            conn.commit()
            print("[OK] 'assigned_driver_id' column and constraint added")
        else:
            print("[OK] 'assigned_driver_id' column already exists")

        # 4. Check/Add created_at column
        cursor.execute("""
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME='reports' AND COLUMN_NAME='created_at' AND TABLE_SCHEMA=%s
        """, (MYSQL_DB,))
        if not cursor.fetchone():
            print("Adding 'created_at' column to reports table...")
            cursor.execute("ALTER TABLE reports ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
            conn.commit()
            print("[OK] 'created_at' column added")
        else:
            print("[OK] 'created_at' column already exists")

        cursor.close()
        conn.close()
        print("\n[OK] Reports table migration completed successfully!")
        
    except Exception as e:
        print(f"Error during migration: {e}")
        raise e

if __name__ == '__main__':
    migrate_reports()

import os
import MySQLdb
import hashlib
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DB = os.getenv('MYSQL_DB', 'ecotracker')

def migrate_database():
    try:
        # Connect to the database
        conn = MySQLdb.connect(
            host=MYSQL_HOST,
            user=MYSQL_USER,
            passwd=MYSQL_PASSWORD,
            db=MYSQL_DB
        )
        cursor = conn.cursor()
        
        # Check if role column exists, if not add it
        cursor.execute("""
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME='users' AND COLUMN_NAME='role'
        """)
        if not cursor.fetchone():
            print("Adding 'role' column to users table...")
            cursor.execute("ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'user'")
            conn.commit()
            print("[OK] 'role' column added")
        else:
            print("[OK] 'role' column already exists")
        
        # Close and reopen connection to avoid cache issues
        cursor.close()
        conn.close()
        
        conn = MySQLdb.connect(
            host=MYSQL_HOST,
            user=MYSQL_USER,
            passwd=MYSQL_PASSWORD,
            db=MYSQL_DB
        )
        cursor = conn.cursor()
        
        # Check if driver_license column exists, if not add it
        cursor.execute("""
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME='users' AND COLUMN_NAME='driver_license'
        """)
        if not cursor.fetchone():
            print("Adding 'driver_license' column to users table...")
            cursor.execute("ALTER TABLE users ADD COLUMN driver_license VARCHAR(255)")
            conn.commit()
            print("[OK] 'driver_license' column added")
        else:
            print("[OK] 'driver_license' column already exists")
        
        # Check if admin user exists
        cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'admin'")
        admin_count = cursor.fetchone()[0]
        if admin_count == 0:
            print("Creating admin user...")
            admin_password = hashlib.sha256('admin123'.encode()).hexdigest()
            cursor.execute(
                "INSERT INTO users (username, email, password, role) VALUES (%s, %s, %s, %s)",
                ('admin', 'admin@ecotracker.com', admin_password, 'admin')
            )
            conn.commit()
            print("[OK] Admin user created - Email: admin@ecotracker.com | Password: admin123")
        else:
            print("[OK] Admin user already exists")
        
        # Check if urgency column exists in pickups, if not add it
        cursor.execute("""
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME='pickups' AND COLUMN_NAME='urgency' AND TABLE_SCHEMA=%s
        """, (MYSQL_DB,))
        if not cursor.fetchone():
            print("Adding 'urgency' column to pickups table...")
            cursor.execute("ALTER TABLE pickups ADD COLUMN urgency VARCHAR(50) DEFAULT 'Medium' AFTER geotag")
            conn.commit()
            print("[OK] 'urgency' column added")
        else:
            print("[OK] 'urgency' column already exists")
        
        cursor.close()
        conn.close()
        print("\n[OK] Database migration completed successfully!")
        
    except Exception as e:
        print(f"Error during migration: {e}")
        raise e

if __name__ == '__main__':
    migrate_database()

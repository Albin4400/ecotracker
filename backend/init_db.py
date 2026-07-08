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

def setup_database():
    try:
        # Connect to MySQL server (without specifying DB first to create it if needed)
        print(f"Connecting to MySQL server at {MYSQL_HOST}...")
        conn = MySQLdb.connect(
            host=MYSQL_HOST,
            user=MYSQL_USER,
            passwd=MYSQL_PASSWORD
        )
        cursor = conn.cursor()
        
        # Create database if it doesn't exist
        print(f"Ensuring database '{MYSQL_DB}' exists...")
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {MYSQL_DB}")
        conn.commit()
        cursor.close()
        conn.close()
        
        # Connect to the specific database
        conn = MySQLdb.connect(
            host=MYSQL_HOST,
            user=MYSQL_USER,
            passwd=MYSQL_PASSWORD,
            db=MYSQL_DB
        )
        cursor = conn.cursor()
        
        # Create users table
        print("Creating table 'users' if not exists...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) DEFAULT 'user',
                driver_license VARCHAR(255)
            )
        """)
        
        # Create products table
        print("Creating table 'products' if not exists...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                category VARCHAR(100)
            )
        """)
        
        # Create reports table
        print("Creating table 'reports' if not exists...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS reports (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NULL,
                report_type VARCHAR(100) NOT NULL,
                content TEXT,
                status VARCHAR(50) DEFAULT 'Pending',
                action_notes TEXT NULL,
                assigned_driver_id INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
                FOREIGN KEY (assigned_driver_id) REFERENCES users(id) ON DELETE SET NULL
            )
        """)
        
        # Create pickups table
        print("Creating table 'pickups' if not exists...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS pickups (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NULL,
                driver_id INT NULL,
                type VARCHAR(50) NOT NULL,
                waste_type VARCHAR(255) NULL,
                date DATE NULL,
                time_slot VARCHAR(50) NULL,
                address TEXT NOT NULL,
                geotag VARCHAR(255) NULL,
                urgency VARCHAR(50) DEFAULT 'Medium',
                status VARCHAR(50) DEFAULT 'Pending',
                payment_method VARCHAR(50) DEFAULT 'Cash',
                amount DECIMAL(10, 2) DEFAULT 0.00,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
                FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE SET NULL
            )
        """)
        
        # Seed products if empty
        cursor.execute("SELECT COUNT(*) FROM products")
        count = cursor.fetchone()[0]
        
        # Seed admin user if not exists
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
            print("Admin user created - Email: admin@ecotracker.com | Password: admin123")
        
        if count == 0:
            print("Seeding initial products...")
            products_seed = [
                ("Eco-Friendly Bamboo Toothbrush", "100% biodegradable bamboo handle with BPA-free nylon bristles.", "Plastic"),
                ("Stainless Steel Straw Set", "Set of 4 reusable stainless steel straws with a cleaning brush.", "Plastic"),
                ("Recycled Plastic Storage Bin", "Durable home storage container made from 100% ocean-bound recycled plastic.", "Plastic"),
                ("Solar Power Bank", "20000mAh portable power bank with solar charging capability for eco-friendly electronics usage.", "E-Waste"),
                ("Smart Smartwatch (Refurbished)", "Certified refurbished smart watch, fully tested and backed by a 1-year eco-warranty.", "E-Waste"),
                ("Rechargeable AA Batteries", "Pack of 4 pre-charged rechargeable batteries to reduce heavy metal e-waste.", "E-Waste")
            ]
            cursor.executemany(
                "INSERT INTO products (name, description, category) VALUES (%s, %s, %s)",
                products_seed
            )
            conn.commit()
            print(f"Successfully seeded {len(products_seed)} products.")
        else:
            print("Products table already has data. Skipping seed.")
            
        conn.commit()
        cursor.close()
        conn.close()
        print("Database setup completed successfully!")
        
    except Exception as e:
        print(f"Error initializing database: {e}")
        raise e

if __name__ == '__main__':
    setup_database()

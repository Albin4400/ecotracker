import MySQLdb
from dotenv import load_dotenv
import os
import hashlib

load_dotenv()
MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DB = os.getenv('MYSQL_DB', 'ecotracker')

conn = MySQLdb.connect(host=MYSQL_HOST, user=MYSQL_USER, passwd=MYSQL_PASSWORD, db=MYSQL_DB)
cursor = conn.cursor()

# Add role column
print('Adding role column...')
cursor.execute('ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT "user"')
conn.commit()
print('✓ role column added')

# Check if admin exists, if not create it
cursor.execute('SELECT COUNT(*) FROM users WHERE email = %s', ('admin@ecotracker.com',))
admin_exists = cursor.fetchone()[0]

if admin_exists == 0:
    print('Creating admin user...')
    admin_password = hashlib.sha256('admin123'.encode()).hexdigest()
    cursor.execute('INSERT INTO users (username, email, password, role) VALUES (%s, %s, %s, %s)',
                   ('admin', 'admin@ecotracker.com', admin_password, 'admin'))
    conn.commit()
    print('✓ Admin user created - Email: admin@ecotracker.com | Password: admin123')
else:
    print('✓ Admin user already exists')

cursor.close()
conn.close()
print('\n✓ Database updated successfully!')

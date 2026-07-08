import os
import MySQLdb
from dotenv import load_dotenv

load_dotenv()

MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DB = os.getenv('MYSQL_DB', 'ecotracker')

def migrate():
    conn = MySQLdb.connect(host=MYSQL_HOST, user=MYSQL_USER, passwd=MYSQL_PASSWORD, db=MYSQL_DB)
    cursor = conn.cursor()

    # forwarded_to_municipality flag
    cursor.execute("""
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME='reports' AND COLUMN_NAME='forwarded_to_municipality' AND TABLE_SCHEMA=%s
    """, (MYSQL_DB,))
    if not cursor.fetchone():
        cursor.execute("ALTER TABLE reports ADD COLUMN forwarded_to_municipality TINYINT(1) DEFAULT 0")
        conn.commit()
        print("[OK] forwarded_to_municipality added")
    else:
        print("[OK] forwarded_to_municipality exists")

    # forwarded_at timestamp
    cursor.execute("""
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME='reports' AND COLUMN_NAME='forwarded_at' AND TABLE_SCHEMA=%s
    """, (MYSQL_DB,))
    if not cursor.fetchone():
        cursor.execute("ALTER TABLE reports ADD COLUMN forwarded_at DATETIME NULL")
        conn.commit()
        print("[OK] forwarded_at added")
    else:
        print("[OK] forwarded_at exists")

    # municipality_ref column
    cursor.execute("""
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME='reports' AND COLUMN_NAME='municipality_ref' AND TABLE_SCHEMA=%s
    """, (MYSQL_DB,))
    if not cursor.fetchone():
        cursor.execute("ALTER TABLE reports ADD COLUMN municipality_ref VARCHAR(50) NULL")
        conn.commit()
        print("[OK] municipality_ref added")
    else:
        print("[OK] municipality_ref exists")

    cursor.close()
    conn.close()
    print("\nMigration complete!")

if __name__ == '__main__':
    migrate()

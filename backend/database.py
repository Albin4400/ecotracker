from flask_mysqldb import MySQL
from config import Config

mysql = MySQL()

def init_db(app):
    """Initialize database with Flask app"""
    mysql.init_app(app)
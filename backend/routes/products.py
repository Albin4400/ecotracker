from flask import Blueprint, request, jsonify
import MySQLdb.cursors
from database import mysql

products_bp = Blueprint('products', __name__)

@products_bp.route('/', methods=['GET'])
def get_products():
    try:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('SELECT * FROM products')
        products = cursor.fetchall()
        cursor.close()
        return jsonify(products), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@products_bp.route('/', methods=['POST'])
def create_product():
    try:
        data = request.get_json()
        cursor = mysql.connection.cursor()
        cursor.execute('INSERT INTO products (name, description, category) VALUES (%s, %s, %s)',
                      (data.get('name'), data.get('description'), data.get('category')))
        mysql.connection.commit()
        cursor.close()
        return jsonify({'message': 'Product created'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500
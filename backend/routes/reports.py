from flask import Blueprint, request, jsonify
import MySQLdb.cursors
from database import mysql

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/', methods=['GET'])
def get_reports():
    try:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute('SELECT * FROM reports')
        reports = cursor.fetchall()
        cursor.close()
        return jsonify(reports), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/', methods=['POST'])
def create_report():
    try:
        data = request.get_json()
        cursor = mysql.connection.cursor()
        cursor.execute('INSERT INTO reports (user_id, report_type, content) VALUES (%s, %s, %s)',
                      (data.get('user_id'), data.get('report_type'), data.get('content')))
        mysql.connection.commit()
        cursor.close()
        return jsonify({'message': 'Report created'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500
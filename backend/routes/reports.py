from flask import Blueprint, request, jsonify
import MySQLdb.cursors
from database import mysql

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/', methods=['GET'])
def get_reports():
    try:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute("""
            SELECT r.*, u1.username as reporter_name, u2.username as driver_name 
            FROM reports r 
            LEFT JOIN users u1 ON r.user_id = u1.id 
            LEFT JOIN users u2 ON r.assigned_driver_id = u2.id 
            ORDER BY r.id DESC
        """)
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
        cursor.execute('INSERT INTO reports (user_id, report_type, content, status) VALUES (%s, %s, %s, %s)',
                      (data.get('user_id'), data.get('report_type'), data.get('content'), 'Pending'))
        mysql.connection.commit()
        cursor.close()
        return jsonify({'message': 'Report created'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/<int:report_id>', methods=['PUT'])
def update_report(report_id):
    try:
        data = request.get_json()
        status = data.get('status')
        action_notes = data.get('action_notes')
        assigned_driver_id = data.get('assigned_driver_id')
        
        cursor = mysql.connection.cursor()
        updates = []
        params = []
        
        if status is not None:
            updates.append("status = %s")
            params.append(status)
        if action_notes is not None:
            updates.append("action_notes = %s")
            params.append(action_notes)
        if assigned_driver_id is not None:
            if assigned_driver_id == "" or assigned_driver_id == "null" or assigned_driver_id == "None":
                assigned_driver_id = None
            updates.append("assigned_driver_id = %s")
            params.append(assigned_driver_id)
            
        if not updates:
            return jsonify({'error': 'No fields to update'}), 400
            
        params.append(report_id)
        query = f"UPDATE reports SET {', '.join(updates)} WHERE id = %s"
        cursor.execute(query, tuple(params))
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({'message': 'Report updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@reports_bp.route('/<int:report_id>/forward-to-municipality', methods=['POST'])
def forward_to_municipality(report_id):
    """
    Marks a report as forwarded to the municipality.
    Generates a unique municipality reference number and timestamps the action.
    """
    import datetime, random, string

    try:
        # Generate a unique reference number like MUNI-2026-A3F7-REP1
        year = datetime.datetime.now().year
        suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        ref_number = f"MUNI-{year}-{suffix}-REP{report_id}"
        forwarded_at = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)

        # Check if report exists
        cursor.execute("SELECT forwarded_to_municipality, municipality_ref FROM reports WHERE id = %s", (report_id,))
        report = cursor.fetchone()
        if not report:
            cursor.close()
            return jsonify({'error': 'Report not found'}), 404

        # Update the report with forwarding details
        cursor.execute("""
            UPDATE reports 
            SET forwarded_to_municipality = 1,
                forwarded_at = %s,
                municipality_ref = %s,
                status = 'Escalated to Municipality'
            WHERE id = %s
        """, (forwarded_at, ref_number, report_id))
        mysql.connection.commit()
        cursor.close()

        return jsonify({
            'message': 'Report successfully forwarded to municipality',
            'municipality_ref': ref_number,
            'forwarded_at': forwarded_at
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500
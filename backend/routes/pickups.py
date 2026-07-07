from flask import Blueprint, request, jsonify
import MySQLdb.cursors
from database import mysql

pickups_bp = Blueprint('pickups', __name__)

@pickups_bp.route('/', methods=['GET'])
def get_pickups():
    try:
        user_id = request.args.get('user_id')
        driver_id = request.args.get('driver_id')
        
        query = """
            SELECT p.*, 
                   u.username as user_name, u.email as user_email,
                   d.username as driver_name, d.email as driver_email
            FROM pickups p
            LEFT JOIN users u ON p.user_id = u.id
            LEFT JOIN users d ON p.driver_id = d.id
        """
        params = []
        
        conditions = []
        if user_id:
            conditions.append("p.user_id = %s")
            params.append(user_id)
        if driver_id:
            conditions.append("p.driver_id = %s")
            params.append(driver_id)
            
        if conditions:
            query += " WHERE " + " AND ".join(conditions)
            
        query += " ORDER BY p.created_at DESC"
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute(query, tuple(params))
        pickups = cursor.fetchall()
        cursor.close()
        
        # Convert date column to string for JSON serialization
        for pickup in pickups:
            if pickup.get('date'):
                pickup['date'] = pickup['date'].strftime('%Y-%m-%d')
            if pickup.get('created_at'):
                pickup['created_at'] = pickup['created_at'].strftime('%Y-%m-%d %H:%M:%S')
                
        return jsonify(pickups), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@pickups_bp.route('/', methods=['POST'])
def create_pickup():
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        p_type = data.get('type')
        waste_type = data.get('waste_type')
        p_date = data.get('date')
        time_slot = data.get('time_slot')
        address = data.get('address')
        geotag = data.get('geotag')
        payment_method = data.get('payment_method', 'Cash')
        amount = data.get('amount', 0.0)
        
        if not p_type or not address:
            return jsonify({'error': 'Pickup type and address are required'}), 400
        
        urgency = data.get('urgency', 'Medium')
            
        cursor = mysql.connection.cursor()
        cursor.execute("""
            INSERT INTO pickups (user_id, type, waste_type, date, time_slot, address, geotag, payment_method, amount, urgency, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 'Pending')
        """, (user_id, p_type, waste_type, p_date, time_slot, address, geotag, payment_method, amount, urgency))
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({'message': 'Pickup request created successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@pickups_bp.route('/<int:pickup_id>/assign', methods=['PUT'])
def assign_driver(pickup_id):
    try:
        data = request.get_json()
        driver_id = data.get('driver_id')
        
        if not driver_id:
            return jsonify({'error': 'Driver ID is required'}), 400
            
        cursor = mysql.connection.cursor()
        cursor.execute("""
            UPDATE pickups 
            SET driver_id = %s, status = 'Assigned' 
            WHERE id = %s
        """, (driver_id, pickup_id))
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({'message': 'Driver assigned successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@pickups_bp.route('/<int:pickup_id>/status', methods=['PUT'])
def update_status(pickup_id):
    try:
        data = request.get_json()
        status = data.get('status')
        
        if not status:
            return jsonify({'error': 'Status is required'}), 400
            
        cursor = mysql.connection.cursor()
        cursor.execute("""
            UPDATE pickups 
            SET status = %s 
            WHERE id = %s
        """, (status, pickup_id))
        mysql.connection.commit()
        cursor.close()
        
        return jsonify({'message': 'Pickup status updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@pickups_bp.route('/stats', methods=['GET'])
def get_stats():
    try:
        cursor = mysql.connection.cursor()
        
        # Total Users (citizens)
        cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'user'")
        total_users = cursor.fetchone()[0]
        
        # Total Drivers
        cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'driver'")
        total_drivers = cursor.fetchone()[0]
        
        # Plastic Pickups
        cursor.execute("SELECT COUNT(*) FROM pickups WHERE type = 'plastic'")
        plastic_pickups = cursor.fetchone()[0]
        
        # E-Waste Pickups
        cursor.execute("SELECT COUNT(*) FROM pickups WHERE type = 'ewaste'")
        ewaste_pickups = cursor.fetchone()[0]
        
        # GeoClean Requests
        cursor.execute("SELECT COUNT(*) FROM pickups WHERE type = 'geoclean'")
        geoclean_requests = cursor.fetchone()[0]
        
        # Recent 5 Pickups with joined usernames
        cursor.close()
        
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute("""
            SELECT p.*, u.username as user_name 
            FROM pickups p
            LEFT JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
            LIMIT 5
        """)
        recent_pickups = cursor.fetchall()
        cursor.close()
        
        # Format date for recent pickups
        for p in recent_pickups:
            if p.get('date'):
                p['date'] = p['date'].strftime('%Y-%m-%d')
            if p.get('created_at'):
                p['created_at'] = p['created_at'].strftime('%Y-%m-%d %H:%M:%S')
                
        return jsonify({
            'total_users': total_users,
            'total_drivers': total_drivers,
            'plastic_pickups': plastic_pickups,
            'ewaste_pickups': ewaste_pickups,
            'geoclean_requests': geoclean_requests,
            'recent_pickups': recent_pickups
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

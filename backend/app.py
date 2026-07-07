from flask import Flask
from flask_cors import CORS
from config import Config
from database import mysql, init_db
import os

app = Flask(__name__)
app.config.from_object(Config)
app.url_map.strict_slashes = False
CORS(app)

init_db(app)

# Import routes
from routes.users import users_bp
from routes.products import products_bp
from routes.reports import reports_bp
from routes.pickups import pickups_bp

app.register_blueprint(users_bp, url_prefix='/api/users')
app.register_blueprint(products_bp, url_prefix='/api/products')
app.register_blueprint(reports_bp, url_prefix='/api/reports')
app.register_blueprint(pickups_bp, url_prefix='/api/pickups')

@app.route('/')
def hello():
    return {'message': 'Flask Backend Running'}

if __name__ == '__main__':
    app.run(debug=True, port=5000)
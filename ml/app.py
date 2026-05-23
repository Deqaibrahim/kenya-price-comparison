from flask import Flask, request, jsonify
from flask_cors import CORS
from predict import predict_price
import mysql.connector

app = Flask(__name__)
CORS(app)

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "admin123",
    "database": "pricecompare",
}

@app.route('/')
def home():
    return jsonify({"message": "ML Price Prediction API running"})

@app.route('/predict', methods=['GET'])
def predict():
    product_id = request.args.get('product_id', type=int)
    platform = request.args.get('platform', type=str)
    current_price = request.args.get('current_price', type=float)

    if not product_id or not platform or not current_price:
        return jsonify({"error": "Missing parameters"}), 400

    result = predict_price(product_id, platform, current_price)
    return jsonify(result)

@app.route('/predict/all', methods=['GET'])
def predict_all():
    product_id = request.args.get('product_id', type=int)
    if not product_id:
        return jsonify({"error": "Missing product_id"}), 400

    # Get all prices for this product
    conn = mysql.connector.connect(**DB_CONFIG)
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT platform, price 
        FROM price_history 
        WHERE product_id = %s 
        ORDER BY scraped_at DESC
    """, (product_id,))
    prices = cur.fetchall()
    cur.close()
    conn.close()

    predictions = []
    seen = set()
    for p in prices:
        key = p['platform']
        if key not in seen:
            seen.add(key)
            result = predict_price(product_id, p['platform'], float(p['price']))
            predictions.append(result)

    return jsonify({"predictions": predictions})

if __name__ == "__main__":
    app.run(port=5001, debug=True)
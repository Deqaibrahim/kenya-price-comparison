import mysql.connector
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import joblib
import os
from dotenv import load_dotenv

load_dotenv()

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "admin123",
    "database": "pricecompare",
}

def load_data():
    conn = mysql.connector.connect(**DB_CONFIG)
    df = pd.read_sql("""
        SELECT 
            ph.product_id,
            ph.platform,
            ph.price,
            DAYOFWEEK(ph.scraped_at) AS day_of_week,
            HOUR(ph.scraped_at) AS hour,
            MONTH(ph.scraped_at) AS month,
            DAY(ph.scraped_at) AS day
        FROM price_history ph
        ORDER BY ph.scraped_at
    """, conn)
    conn.close()
    return df

def train():
    print("Loading data from database...")
    df = load_data()

    if df.empty:
        print("No data found! Run the scraper first.")
        return

    print(f"Loaded {len(df)} price records")

    # One-hot encode platform
    df = pd.get_dummies(df, columns=["platform"])

    X = df.drop(["price"], axis=1)
    y = df["price"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print("Training model...")
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Evaluate
    predictions = model.predict(X_test)
    mae = mean_absolute_error(y_test, predictions)
    print(f"Model trained! Mean Absolute Error: KSh {mae:.2f}")

    # Save model and feature names
    os.makedirs("model", exist_ok=True)
    joblib.dump(model, "model/price_model.pkl")
    joblib.dump(list(X.columns), "model/features.pkl")
    print("Model saved to model/price_model.pkl")

if __name__ == "__main__":
    train()
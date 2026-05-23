import joblib
import pandas as pd
import numpy as np
from datetime import datetime

def predict_price(product_id, platform, current_price):
    try:
        model = joblib.load("model/price_model.pkl")
        features = joblib.load("model/features.pkl")
    except FileNotFoundError:
        return {"error": "Model not trained yet. Run train.py first."}

    now = datetime.now()

    input_data = {
        "product_id": product_id,
        "day_of_week": now.weekday(),
        "hour": now.hour,
        "month": now.month,
        "day": now.day,
    }

    # One-hot encode platform
    for f in features:
        if f.startswith("platform_"):
            input_data[f] = 1 if f == f"platform_{platform}" else 0

    df = pd.DataFrame([input_data])
    df = df.reindex(columns=features, fill_value=0)

    predicted_price = model.predict(df)[0]
    predicted_price = round(predicted_price, 2)

    # Calculate difference
    difference = predicted_price - current_price
    percentage = (difference / current_price) * 100

    if percentage < -2:
        signal = "drop"
        message = f"Price likely to drop by KSh {abs(difference):.0f} ({abs(percentage):.1f}%)"
    elif percentage > 2:
        signal = "rise"
        message = f"Price likely to rise by KSh {difference:.0f} ({percentage:.1f}%)"
    else:
        signal = "stable"
        message = "Price is likely to remain stable"

    return {
        "product_id": product_id,
        "platform": platform,
        "current_price": current_price,
        "predicted_price": predicted_price,
        "signal": signal,
        "message": message
    }

if __name__ == "__main__":
    result = predict_price(1, "Jumia Kenya", 8999)
    print(result)
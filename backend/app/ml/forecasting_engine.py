import os
import joblib
import pandas as pd
from xgboost import XGBRegressor
from prophet import Prophet
from sklearn.metrics import mean_absolute_error, mean_squared_error
import numpy as np

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')
os.makedirs(MODEL_DIR, exist_ok=True)

class ForecastingEngine:
    def __init__(self, model_type='xgboost'):
        self.model_type = model_type
        self.model = None
        self.feature_columns = None
        
    def train_model(self, df: pd.DataFrame, product_id: int):
        """
        Train forecasting model on historical sales dataset.
        """
        # We assume df has already been preprocessed and feature engineered
        if self.model_type == 'xgboost':
            return self._train_xgboost(df, product_id)
        elif self.model_type == 'prophet':
            return self._train_prophet(df, product_id)
        else:
            raise ValueError(f"Unsupported model type: {self.model_type}")

    def _train_xgboost(self, df: pd.DataFrame, product_id: int):
        # We drop target and identifier columns to get features
        features = df.drop(columns=['date', 'product_id', 'quantity_sold', 'id'], errors='ignore')
        target = df['quantity_sold']
        self.feature_columns = features.columns.tolist()

        model = XGBRegressor(n_estimators=100, learning_rate=0.1, random_state=42)
        model.fit(features, target)
        self.model = model
        
        # Save model
        path = os.path.join(MODEL_DIR, f'xgboost_{product_id}.joblib')
        joblib.dump(self.model, path)
        return path
        
    def _train_prophet(self, df: pd.DataFrame, product_id: int):
        prophet_df = df[['date', 'quantity_sold']].rename(columns={'date': 'ds', 'quantity_sold': 'y'})
        model = Prophet(daily_seasonality=True)
        model.fit(prophet_df)
        self.model = model
        
        path = os.path.join(MODEL_DIR, f'prophet_{product_id}.joblib')
        joblib.dump(self.model, path)
        return path

    def predict_future_demand(self, product_id: int, days: int = 30, future_features: pd.DataFrame = None):
        """
        Output: Demand forecast for next 30/60/90 days.
        """
        # Load model if not already loaded into instance
        model_path = os.path.join(MODEL_DIR, f'{self.model_type}_{product_id}.joblib')
        if not self.model and os.path.exists(model_path):
            self.model = joblib.load(model_path)
            
        if self.model_type == 'xgboost':
            if future_features is None or future_features.empty:
                # Mock future features for example purposes
                return [0] * days
            predictions = self.model.predict(future_features[self.feature_columns])
            return predictions.tolist()
            
        elif self.model_type == 'prophet':
            future = self.model.make_future_dataframe(periods=days)
            forecast = self.model.predict(future)
            # return the last 'days' prediction
            return forecast['yhat'].tail(days).tolist()

    def evaluate_model(self, X_test, y_test):
        if self.model_type == 'xgboost':
            predictions = self.model.predict(X_test)
            mae = mean_absolute_error(y_test, predictions)
            rmse = np.sqrt(mean_squared_error(y_test, predictions))
            return {"mae": mae, "rmse": rmse}
        return {"error": "Evaluation only configured for xgboost locally"}

def get_engine(model_type='prophet'):
    return ForecastingEngine(model_type=model_type)

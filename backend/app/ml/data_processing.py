import pandas as pd
import numpy as np

def load_sales_data(db_session, product_id=None):
    """
    Load historical sales data from database into a pandas DataFrame.
    If product_id is provided, loads data only for that product.
    """
    # This assumes db_session is a SQLAlchemy session.
    # We would write a real query pulling from SalesData model
    # For now we will create a dummy structural implementation
    query = "SELECT product_id, date, quantity_sold FROM sales_data"
    if product_id:
        query += f" WHERE product_id = {product_id}"
    
    # Example logic using sqlalchemy context:
    # df = pd.read_sql(query, db_session.get_bind())
    
    # Placeholder return:
    return pd.DataFrame()

def preprocess_data(df):
    """
    Handle missing values and sort chronologically. 
    """
    if df.empty:
        return df
        
    # Drop rows without dates
    df = df.dropna(subset=['date'])
    
    # Sort chronologically
    df = df.sort_values(by=['product_id', 'date'])
    
    # Fill missing quantity_sold with 0 or forward fill
    df['quantity_sold'] = df['quantity_sold'].fillna(0)
    
    return df

def feature_engineering(df):
    """
    Generate time-series specific features (e.g., day of week, month, rolling averages).
    """
    if df.empty:
        return df
        
    df['date'] = pd.to_datetime(df['date'])
    df['day_of_week'] = df['date'].dt.dayofweek
    df['month'] = df['date'].dt.month
    df['year'] = df['date'].dt.year
    
    # Example rolling features (would usually be grouped by product)
    df['rolling_7d_avg'] = df.groupby('product_id')['quantity_sold'].transform(lambda x: x.rolling(7, min_periods=1).mean())
    df['lag_1d'] = df.groupby('product_id')['quantity_sold'].shift(1).fillna(0)
    
    return df

def create_timeseries_dataset(df, lookback=30):
    """
    Convert data into time-series format for models like LSTM (X, y pairs).
    or just general sliding window for XGBoost regression.
    """
    # Dummy implementation for general timeseries dataset creation
    X, y = [], []
    for product_id, group in df.groupby('product_id'):
        values = group['quantity_sold'].values
        if len(values) <= lookback:
            continue
        for i in range(len(values) - lookback):
            X.append(values[i:i+lookback])
            y.append(values[i+lookback])
    
    return np.array(X), np.array(y)

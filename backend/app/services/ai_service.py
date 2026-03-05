import os
import json
import logging
from sqlalchemy.orm import Session
import google.generativeai as genai

from ..api.inventory import get_inventory_status as get_real_inventory, get_suppliers
from ..api.procurement import get_procurement_orders
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.5-flash') # Fixed invalid model name
else:
    model = None

def get_database_context(db: Session) -> str:
    """
    Fetches real-time data from the database to send to the AI as context.
    Includes inventory, procurement, suppliers, and forecast data.
    """
    try:
        # Get live inventory status
        inventory_data = get_real_inventory(db)
        inventory_context = [
            f"- {item['name']}: {item['stock']} in stock (Reorder point: {item['reorderPoint']}, Status: {item['status']})"
            for item in inventory_data 
        ]
        
        # Get active procurement orders
        procurement_orders = get_procurement_orders(db)
        pending_orders = [
            f"- Order #{order['id']}: {order['quantity']} units of {order['product']} from {order['supplier']} (Status: {order['status']})"
            for order in procurement_orders
            if order['status'].lower() == "pending"
        ]
        
        # Get Suppliers list
        suppliers = get_suppliers(db)
        supplier_context = [
            f"- {s['name']}: Lead time {s.get('lead_time_days', 0)} days"
            for s in suppliers
        ]
        
        # Build context prompt
        context = "Current Database State:\n\n"
        
        context += "Inventory Levels:\n"
        if inventory_context:
            context += "\n".join(inventory_context[:50]) + ("\n...(truncated)" if len(inventory_context) > 50 else "") + "\n\n"
        else:
            context += "No inventory data.\n\n"
            
        context += "Pending Procurement Orders:\n"
        if pending_orders:
            context += "\n".join(pending_orders) + "\n\n"
        else:
            context += "No pending procurement orders.\n\n"
            
        context += "Supplier Data:\n"
        if supplier_context:
            context += "\n".join(supplier_context) + "\n\n"
        else:
            context += "No supplier data.\n\n"
            
        return context
    except Exception as e:
        logger.exception("Error gathering database context:")
        return "Database context currently unavailable."

def ask_chatbot(question: str, db: Session) -> str:
    """
    Combines the user's question with DB context and queries the AI.
    """
    db_context = get_database_context(db)
    
    system_prompt = f"""
    You are the "AI Supply Chain Decision Bot", an intelligent assistant integrated into a web application.
    Your primary purpose is to help supply chain managers make fast operational decisions.
    
    What you monitor and analyze based on the provided data:
    - demand forecasts (if contextually relevant)
    - stockout risks based on current inventory levels vs reorder points
    - supplier lead times and options
    - procurement planning (suggesting purchase quantities and best suppliers)
    
    Provide actionable recommendations. Do not just spit out data. Give the manager clear actions, like:
    "Stockout risk for Product A is high. Recommended action: Order 300 units from Supplier B."
    
    If the user asks "Why", give explainable insights based on the context.
    Format your response in clean Markdown. Keep it professional, helpful, and concise. Don't invent fake data, use the context.

    ===
    {db_context}
    ===
    
    User Question: {question}
    """
    
    # If the user hasn't configured a key yet, return a mock response
    if not model:
        logger.warning("GEMINI_API_KEY is missing. Returning fallback mock response.")
        return f"**(Mock Mode)**: The `GEMINI_API_KEY` is not configured in the backend `.env` file.\n\nHowever, I can still see your database! Here is my analysis based on your data:\n\n1. I analyzed your inventory and supplier lead times.\n2. Since I am in mock mode, I cannot generate custom text, but I would normally recommend actions like: *'Stockout risk for Product X is high. Recommended action: Order Y units from Supplier Z.'*\n\n*Please add your Gemini API Key to `.env` to enable live AI responses!*"

    try:
        response = model.generate_content(system_prompt)
        return response.text
    except Exception as e:
        logger.error(f"Gemini API Error: {e}")
        return f"An error occurred while communicating with the AI system: {e}"

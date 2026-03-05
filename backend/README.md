# SmartDemand AI

Machine learning powered backend that predicts future material demand and provides inventory optimization recommendations for supply chain planning.

## Setup

1. Make sure you have Docker and Docker Compose installed.
2. If running locally without Docker:
   - Create a virtual environment
   - Install dependencies: `pip install -r requirements.txt`
   - Set up your `.env` file with `DATABASE_URL`
   - Run the server: `uvicorn app.main:app --reload`

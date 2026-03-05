import logging
import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

logger = logging.getLogger(__name__)

# Config
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.example.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", "alerts@smartdemand.ai")
# Toggle this to True if you actually configure SMTP credentials in .env
ENABLE_REAL_EMAIL = os.getenv("ENABLE_REAL_EMAIL", "False").lower() in ["true", "1", "yes"]

def send_low_stock_email(to_email: str, low_stock_items: list):
    """
    Sends an email to the user summarizing their low stock items.
    """
    if not low_stock_items:
        logger.info(f"No low stock items for {to_email}. Skipping email.")
        return

    subject = f"SmartDemand AI Alert: {len(low_stock_items)} Items Require Restocking"
    
    # Build HTML body
    body_html = f"""
    <html>
      <body>
        <h2>SmartDemand AI - Low Stock Alert</h2>
        <p>Hello,</p>
        <p>The following items in your inventory have fallen to or below their recommended reorder points:</p>
        <table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse;">
          <thead>
            <tr>
              <th>ID</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Current Stock</th>
              <th>Reorder Point</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
    """
    
    for item in low_stock_items:
        body_html += f"""
            <tr>
              <td>#{item.get('id', 'N/A')}</td>
              <td><strong>{item.get('name', 'Unknown')}</strong></td>
              <td>{item.get('category', '-')}</td>
              <td style="color: red; font-weight: bold;">{item.get('stock', 0)}</td>
              <td>{item.get('reorderPoint', 0)}</td>
              <td style="color: red;">{item.get('status', 'Low Stock')}</td>
            </tr>
        """
        
    body_html += """
          </tbody>
        </table>
        <p>Please log in to the Dashboard to review these alerts and generate procurement recommendations.</p>
        <p>Best,<br/>SmartDemand AI System</p>
      </body>
    </html>
    """

    if ENABLE_REAL_EMAIL and SMTP_USERNAME and SMTP_PASSWORD:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = SENDER_EMAIL
            msg["To"] = to_email

            part = MIMEText(body_html, "html")
            msg.attach(part)

            with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
                server.starttls()
                server.login(SMTP_USERNAME, SMTP_PASSWORD)
                server.sendmail(SENDER_EMAIL, to_email, msg.as_string())
            logger.info(f"Successfully sent low-stock email alert to {to_email}")
        except Exception as e:
            logger.error(f"Failed to send low-stock email to {to_email}: {e}")
            logger.error(f"Fallback logging content meant for {to_email}: {body_html}")
    else:
        # Development Mode: Log it
        logger.info("="*50)
        logger.info(f"MOCK EMAIL DISPATCH TO: {to_email}")
        logger.info(f"SUBJECT: {subject}")
        logger.info(f"BODY:\n{body_html}")
        logger.info("="*50)

def send_approval_email(to_email: str, order_details: dict):
    """
    Sends an email confirming a procurement order has been approved.
    """
    subject = f"SmartDemand AI: Purchase Order #{order_details.get('id', 'N/A')} Approved"
    
    body_html = f"""
    <html>
      <body>
        <h2>SmartDemand AI - Order Approved</h2>
        <p>Hello,</p>
        <p>A new purchase order has been approved and dispatched to the supplier.</p>
        <table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse;">
          <tr><td><strong>Order ID:</strong></td><td>#{order_details.get('id', 'N/A')}</td></tr>
          <tr><td><strong>Product:</strong></td><td>{order_details.get('product', 'Unknown')}</td></tr>
          <tr><td><strong>Quantity:</strong></td><td>{order_details.get('quantity', 0)}</td></tr>
          <tr><td><strong>Supplier:</strong></td><td>{order_details.get('supplier', 'Unknown')}</td></tr>
          <tr><td><strong>Estimated Cost:</strong></td><td>${order_details.get('cost', 0):.2f}</td></tr>
        </table>
        <p>Best,<br/>SmartDemand AI System</p>
      </body>
    </html>
    """

    if ENABLE_REAL_EMAIL and SMTP_USERNAME and SMTP_PASSWORD:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = SENDER_EMAIL
            msg["To"] = to_email

            part = MIMEText(body_html, "html")
            msg.attach(part)

            with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
                server.starttls()
                server.login(SMTP_USERNAME, SMTP_PASSWORD)
                server.sendmail(SENDER_EMAIL, to_email, msg.as_string())
            logger.info(f"Successfully sent approval email alert to {to_email}")
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")
            logger.error(f"Fallback logging content meant for {to_email}: {body_html}")
    else:
        # Development Mode: Log it
        logger.info("="*50)
        logger.info(f"MOCK EMAIL DISPATCH TO: {to_email}")
        logger.info(f"SUBJECT: {subject}")
        logger.info(f"BODY:\n{body_html}")
        logger.info("="*50)

def send_login_email(to_email: str):
    """
    Sends an email notifying the user of a new login event.
    """
    from datetime import datetime
    
    subject = "SmartDemand AI: New Login Detected"
    time_str = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    
    body_html = f"""
    <html>
      <body>
        <h2>SmartDemand AI - Security Alert</h2>
        <p>Hello,</p>
        <p>A new login was detected on your SmartDemand AI account at <strong>{time_str}</strong>.</p>
        <p>If this was you, you can safely ignore this email.</p>
        <p>If you did not initiate this login, please secure your account immediately.</p>
        <br/>
        <p>Best,<br/>SmartDemand AI Security Team</p>
      </body>
    </html>
    """

    if ENABLE_REAL_EMAIL and SMTP_USERNAME and SMTP_PASSWORD:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = SENDER_EMAIL
            msg["To"] = to_email

            part = MIMEText(body_html, "html")
            msg.attach(part)

            with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
                server.starttls()
                server.login(SMTP_USERNAME, SMTP_PASSWORD)
                server.sendmail(SENDER_EMAIL, to_email, msg.as_string())
            logger.info(f"Successfully sent login email alert to {to_email}")
        except Exception as e:
            logger.error(f"Failed to send login email to {to_email}: {e}")
            logger.error(f"Fallback logging content meant for {to_email}: {body_html}")
    else:
        # Development Mode: Log it
        logger.info("="*50)
        logger.info(f"MOCK EMAIL DISPATCH TO: {to_email}")
        logger.info(f"SUBJECT: {subject}")
        logger.info(f"BODY:\n{body_html}")
        logger.info("="*50)

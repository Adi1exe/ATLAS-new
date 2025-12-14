from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, UserUpload
import pandas as pd
import numpy as np
import os
from prophet import Prophet
import logging

# Configure Logging (Helps you see errors in terminal)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app) # Allow React to communicate with Flask

# ==============================================================================
# CONFIGURATION
# ==============================================================================
# ⚠️ REPLACE 'password' BELOW WITH YOUR POSTGRES PASSWORD
app.config['SQLALCHEMY_DATABASE_URI'] = 'postgresql://postgres:root@localhost:5432/dashboard_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = 'uploads'

db.init_app(app)

# Create Uploads folder if it doesn't exist
if not os.path.exists(app.config['UPLOAD_FOLDER']):
    os.makedirs(app.config['UPLOAD_FOLDER'])

# Create Tables automatically on startup
with app.app_context():
    db.create_all()

# ==============================================================================
# ROUTE 1: UPLOAD FILE
# ==============================================================================
@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    # Save File
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
    file.save(filepath)

    try:
        # Read file to capture metadata
        if file.filename.endswith('.csv'):
            df = pd.read_csv(filepath)
        elif file.filename.endswith('.xlsx'):
            df = pd.read_excel(filepath)
        else:
            return jsonify({'error': 'Unsupported file type'}), 400
        
        # Save Record to Database
        new_upload = UserUpload(
            filename=file.filename,
            filepath=filepath,
            row_count=len(df)
        )
        db.session.add(new_upload)
        db.session.commit()

        logger.info(f"File uploaded: {file.filename}")

        return jsonify({
            'message': 'File uploaded successfully',
            'file_id': new_upload.id,
            'columns': list(df.columns),
            'row_count': len(df)
        })

    except Exception as e:
        logger.error(f"Upload failed: {str(e)}")
        return jsonify({'error': str(e)}), 500

# ==============================================================================
# ROUTE 2: GET HISTORY
# ==============================================================================
@app.route('/history', methods=['GET'])
def get_history():
    try:
        # Get all uploads sorted by newest first
        uploads = UserUpload.query.order_by(UserUpload.upload_date.desc()).all()
        
        history_list = []
        for u in uploads:
            history_list.append({
                'id': u.id,
                'filename': u.filename,
                'date': u.upload_date.strftime("%Y-%m-%d %H:%M"),
                'row_count': u.row_count
            })
        
        return jsonify(history_list)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==============================================================================
# ROUTE 3: PROCESS DATA (INSIGHTS + AI)
# ==============================================================================
@app.route('/process-data', methods=['POST'])
def process_data():
    try:
        data = request.json
        file_id = data.get('file_id')
        selected_columns = data.get('selected_columns') # List of strings
        
        logger.info(f"Processing File ID: {file_id} with columns: {selected_columns}")

        # 1. Fetch File
        record = UserUpload.query.get(file_id)
        if not record:
            return jsonify({'error': 'File not found'}), 404

        # 2. Load DataFrame
        if record.filename.endswith('.csv'):
            df = pd.read_csv(record.filepath)
        else:
            df = pd.read_excel(record.filepath)

        # 3. Filter & Clean Data (ONLY Selected Columns)
        # We ensure we only work with the columns the user chose
        filtered_df = df[selected_columns]
        
        # Convert to numeric where possible, dropping non-numeric rows for calculation
        # (This avoids errors if user selected a text column for a math operation)
        numeric_df = filtered_df.select_dtypes(include=[np.number])
        
        # 4. Generate Statistical Insights (Mean, Max, Min)
        stats = filtered_df.describe().to_dict()

        # 5. GENERATE RELATIONSHIP INSIGHTS (Correlations)
        text_insights = []
        
        if not numeric_df.empty and len(numeric_df.columns) > 1:
            # Calculate Correlation Matrix
            corr_matrix = numeric_df.corr()
            
            # Iterate through the matrix to find relationships
            cols = numeric_df.columns
            for i in range(len(cols)):
                for j in range(i+1, len(cols)): # i+1 to avoid checking same column or duplicates
                    col_a = cols[i]
                    col_b = cols[j]
                    score = corr_matrix.loc[col_a, col_b]
                    
                    strength = ""
                    relation = ""
                    
                    # Define threshold for "Interesting" insights
                    if score > 0.7:
                        strength = "Strong Positive"
                        relation = f"As {col_a} increases, {col_b} also increases"
                    elif score > 0.4:
                        strength = "Moderate Positive"
                        relation = f"As {col_a} increases, {col_b} tends to increase"
                    elif score < -0.7:
                        strength = "Strong Negative"
                        relation = f"As {col_a} increases, {col_b} decreases"
                    elif score < -0.4:
                        strength = "Moderate Negative"
                        relation = f"As {col_a} increases, {col_b} tends to decrease"
                    
                    if strength:
                        text_insights.append({
                            "col_a": col_a,
                            "col_b": col_b,
                            "score": round(score * 100, 1),
                            "strength": strength,
                            "text": f"{relation} ({int(score*100)}% correlation)."
                        })

        # 6. Prepare Graph Data (Limit rows for performance)
        graph_data = filtered_df.head(500).to_dict(orient='records')

        # 7. AI PREDICTION (Prophet) - Keeping your existing logic
        prediction_data = []
        # ... (Your existing Prophet logic here, omitted for brevity but keep it!) ...
        # If you commented out Prophet earlier, leave it commented out.

        return jsonify({
            'graph_data': graph_data,
            'insights': stats,
            'text_insights': text_insights, # <--- SENDING NEW INSIGHTS
            'prediction': prediction_data
        })

    except Exception as e:
        logger.error(f"Processing error: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
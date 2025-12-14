from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

# Initialize the database object
db = SQLAlchemy()

class UserUpload(db.Model):
    __tablename__ = 'user_uploads'

    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(255), nullable=False)
    filepath = db.Column(db.String(255), nullable=False)
    upload_date = db.Column(db.DateTime, default=datetime.utcnow)
    row_count = db.Column(db.Integer, nullable=True)

    def __repr__(self):
        return f'<Upload {self.filename}>'
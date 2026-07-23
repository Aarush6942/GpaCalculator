import os
from flask import Flask, render_template, send_from_directory

# Create the app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "default_secret_key")

@app.route('/')
def index():
    """
    Route to serve the main GPA calculator page
    """
    return send_from_directory('.', 'index.html')

@app.route('/goal')
def goal():
    """
    Route to serve the GPA goal calculator page
    """
    return render_template('goal.html')

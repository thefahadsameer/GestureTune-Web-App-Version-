from flask import Flask, request, jsonify
from flask_cors import CORS
from utils import volume_up, volume_down, brightness_up, brightness_down

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin access from frontend (localhost:5500)

# Optional route for root URL to avoid 404 warnings
@app.route('/')
def home():
    return "GestureTune Backend is Running"

# Main route for gesture actions
@app.route('/gesture', methods=['POST'])
def handle_gesture():
    data = request.get_json()
    gesture = data.get('gesture', '')

    if gesture == "↑ Volume Up":
        volume_up()
    elif gesture == "↓ Volume Down":
        volume_down()
    elif gesture == "↑ Brightness Up":
        brightness_up()
    elif gesture == "↓ Brightness Down":
        brightness_down()
    else:
        return jsonify({"status": "unknown gesture", "received": gesture}), 400

    return jsonify({"status": "success", "gesture": gesture})

if __name__ == '__main__':
    app.run(host='localhost', port=5000, debug=True)

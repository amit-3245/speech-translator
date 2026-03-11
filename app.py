from flask import Flask, request, jsonify, render_template
import whisper
import os
import uuid

app = Flask(__name__)

# -------------------------------
# Configuration
# -------------------------------

UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"wav", "mp3", "m4a", "webm"}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# -------------------------------
# Load Whisper Model
# -------------------------------

print("Loading Whisper Model...")
model = whisper.load_model("tiny")   # best for low RAM
print("Model Loaded Successfully!")

# -------------------------------
# Helper Function
# -------------------------------

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


# -------------------------------
# Routes
# -------------------------------

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/transcribe", methods=["POST"])
def transcribe():

    try:

        if "audio" not in request.files:
            return jsonify({"error": "No audio file uploaded"}), 400

        audio = request.files["audio"]

        if audio.filename == "":
            return jsonify({"error": "Empty filename"}), 400

        if not allowed_file(audio.filename):
            return jsonify({"error": "Unsupported audio format"}), 400

        # create unique filename
        extension = audio.filename.rsplit(".", 1)[1]
        unique_name = f"{uuid.uuid4()}.{extension}"

        filepath = os.path.join(UPLOAD_FOLDER, unique_name)

        audio.save(filepath)

        print("Processing audio...")

        # Transcription
        result = model.transcribe(filepath)

        # Translation to English
        translation = model.transcribe(filepath, task="translate")

        # Remove file after processing (save disk space)
        os.remove(filepath)

        return jsonify({
            "transcription": result.get("text", ""),
            "language": result.get("language", ""),
            "translation": translation.get("text", "")
        })

    except Exception as e:

        print("Error:", str(e))

        return jsonify({
            "error": "Failed to process audio",
            "details": str(e)
        }), 500


# -------------------------------
# Run App
# -------------------------------

if __name__ == "__main__":
    app.run(debug=True)
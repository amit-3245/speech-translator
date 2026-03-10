from flask import Flask, request, jsonify, render_template
import whisper
import os

app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

print("Loading Whisper Model...")
model = whisper.load_model("tiny")
print("Model Loaded Successfully!")

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/transcribe", methods=["POST"])
def transcribe():

    if "audio" not in request.files:
        return jsonify({"error": "No audio file uploaded"})

    audio = request.files["audio"]

    filepath = os.path.join(UPLOAD_FOLDER, audio.filename)
    audio.save(filepath)

    result = model.transcribe(filepath)
    translation = model.transcribe(filepath, task="translate")

    return jsonify({
        "transcription": result["text"],
        "language": result["language"],
        "translation": translation["text"]
    })


if __name__ == "__main__":
    app.run(debug=True)
let mediaRecorder;
let audioChunks = [];


/* -----------------------------
   START RECORDING
----------------------------- */

async function startRecording(){

try{

const stream = await navigator.mediaDevices.getUserMedia({audio:true})

mediaRecorder = new MediaRecorder(stream)

audioChunks = []

mediaRecorder.start()

mediaRecorder.ondataavailable = event=>{
audioChunks.push(event.data)
}

alert("Recording started 🎤")

}catch(error){

alert("Microphone permission required!")

}

}


/* -----------------------------
   STOP RECORDING
----------------------------- */

function stopRecording(){

if(!mediaRecorder){

alert("Recording not started")

return

}

mediaRecorder.stop()

mediaRecorder.onstop = async ()=>{

const audioBlob = new Blob(audioChunks,{type:"audio/webm"})

let formData = new FormData()

formData.append("audio",audioBlob,"recording.webm")

sendAudio(formData)

}

}


/* -----------------------------
   UPLOAD AUDIO
----------------------------- */

async function uploadAudio(){

let fileInput = document.getElementById("audioFile")

if(fileInput.files.length === 0){

alert("Please select an audio file")

return

}

let formData = new FormData()

formData.append("audio",fileInput.files[0])

sendAudio(formData)

}


/* -----------------------------
   SEND AUDIO TO BACKEND
----------------------------- */

async function sendAudio(formData){

document.getElementById("loader").style.display="block"

try{

let response = await fetch("/transcribe",{
method:"POST",
body:formData
})

let data = await response.json()

document.getElementById("loader").style.display="none"

document.getElementById("transcription").innerText = data.transcription
document.getElementById("language").innerText = data.language
document.getElementById("translation").innerText = data.translation

}catch(error){

document.getElementById("loader").style.display="none"

alert("Error processing audio")

}

}


/* -----------------------------
   DOWNLOAD TRANSCRIPTION
----------------------------- */

function downloadText(){

let text = document.getElementById("transcription").innerText

if(text === ""){

alert("No transcription available")

return

}

let blob = new Blob([text],{type:"text/plain"})

let link = document.createElement("a")

link.href = URL.createObjectURL(blob)

link.download = "transcription.txt"

link.click()

}


/* -----------------------------
   DARK MODE
----------------------------- */

function toggleDarkMode(){

document.body.classList.toggle("dark")

}
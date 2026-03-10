let mediaRecorder;
let audioChunks = [];


async function startRecording(){

const stream = await navigator.mediaDevices.getUserMedia({audio:true})

mediaRecorder = new MediaRecorder(stream)

mediaRecorder.start()

audioChunks = []

mediaRecorder.ondataavailable = event=>{
audioChunks.push(event.data)
}

}


function stopRecording(){

mediaRecorder.stop()

mediaRecorder.onstop = async ()=>{

const audioBlob = new Blob(audioChunks,{type:"audio/webm"})

let formData = new FormData()

formData.append("audio",audioBlob,"recording.webm")

sendAudio(formData)

}

}


async function uploadAudio(){

let fileInput = document.getElementById("audioFile")

let formData = new FormData()

formData.append("audio",fileInput.files[0])

sendAudio(formData)

}


async function sendAudio(formData){

document.getElementById("loader").style.display="block"

let response = await fetch("/transcribe",{
method:"POST",
body:formData
})

let data = await response.json()

document.getElementById("loader").style.display="none"

document.getElementById("transcription").innerText=data.transcription
document.getElementById("language").innerText=data.language
document.getElementById("translation").innerText=data.translation

}


function downloadText(){

let text = document.getElementById("transcription").innerText

let blob = new Blob([text],{type:"text/plain"})

let link = document.createElement("a")

link.href = URL.createObjectURL(blob)

link.download = "transcription.txt"

link.click()

}


function toggleDarkMode(){

document.body.classList.toggle("dark")

}
let contacts = JSON.parse(localStorage.getItem("contacts")) || [];

function addContact() {

let name = document.getElementById("contactName").value;
let phone = document.getElementById("contactPhone").value;

contacts.push({name,phone});

localStorage.setItem("contacts",JSON.stringify(contacts));

displayContacts();

}

function displayContacts(){

let list=document.getElementById("contactList");

list.innerHTML="";

contacts.forEach(c=>{

let li=document.createElement("li");

li.innerText=c.name+" - "+c.phone;

list.appendChild(li);

});

}

displayContacts();

function startListening(){

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();

recognition.continuous=true;

recognition.onresult= async function(event){

let text = event.results[event.results.length-1][0].transcript;

document.getElementById("speechText").innerText=text;

let score = await calculateRisk(text);

handleRisk(risk);

};

recognition.start();

}

async function calculateRisk(text){

text = text.toLowerCase();

let score = 0;

const high = ["help","danger","leave me","stop"];

const medium = ["scared","follow","afraid"];

high.forEach(word=>{
    if(text.includes(word)) score += 60;
});

medium.forEach(word=>{
    if(text.includes(word)) score += 30;
});

let tone = await detectTone();

if(tone > 70){
    score += 20;
}

document.getElementById("riskScore").innerText = score + "%";

return score;

}
function handleRisk(score){

if(score>=60){

document.getElementById("status").innerText="HIGH RISK DETECTED";

getLocation((lat,lon,link)=>{

startCamera();

sendAlert(link);

showSafePlaces(lat,lon);

});

}

}
function getLocation(callback){

navigator.geolocation.getCurrentPosition(pos=>{

let lat=pos.coords.latitude;
let lon=pos.coords.longitude;

let link=`https://maps.google.com/?q=${lat},${lon}`;

document.getElementById("location").innerText=link;

callback(lat,lon,link);

});

}
let mediaRecorder;
let recordedChunks = [];

async function startCamera() {

    const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
    });

    document.getElementById("video").srcObject = stream;

    mediaRecorder = new MediaRecorder(stream);

    recordedChunks = [];

    mediaRecorder.ondataavailable = function(event) {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };

    mediaRecorder.onstop = function() {

        const blob = new Blob(recordedChunks, {
            type: "video/webm"
        });

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = "evidence_" + Date.now() + ".webm";

        document.body.appendChild(a);
        a.click();   // automatic download

        URL.revokeObjectURL(url);
    };

    mediaRecorder.start();

    document.getElementById("status").innerText =
        "Recording evidence...";

    // Stop recording after 5 seconds
    setTimeout(() => {
        mediaRecorder.stop();
    }, 5000);
}
function showSafePlaces(lat,lon){

let police=
`https://www.google.com/maps/search/police+station/@${lat},${lon},15z`;

window.open(police);

document.getElementById("guidance").innerText=
"Nearest police stations opened in maps";

}
function findCrowdedPlaces(lat,lon){

let mall =
`https://www.google.com/maps/search/mall/@${lat},${lon},15z`;

window.open(mall);

}
function sendAlert(locationLink){

let numbers = contacts.map(c=>c.phone).join(",");

let message="Emergency detected! Location: "+locationLink;

sendSMS(numbers,message);

}
let audioContext;
let analyser;
let microphone;

async function detectTone(){

const stream = await navigator.mediaDevices.getUserMedia({audio:true});

audioContext = new AudioContext();

microphone = audioContext.createMediaStreamSource(stream);

analyser = audioContext.createAnalyser();

microphone.connect(analyser);

let data = new Uint8Array(analyser.frequencyBinCount);

analyser.getByteFrequencyData(data);

let volume = data.reduce((a,b)=>a+b)/data.length;

return volume;

}
window.onload=function(){

startListening();

};
import { FaceLandmarker, HandLandmarker, PoseLandmarker, ObjectDetector, FilesetResolver, DrawingUtils } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const $ = id => document.getElementById(id);
const video = $("video"), canvas = $("overlay"), ctx = canvas.getContext("2d");
let stream=null, running=false, faceTask=null, handTask=null, poseTask=null, objectTask=null;
let draw=null, recorder=null, recordedChunks=[], startTime=0, sampleCount=0, maxFaces=0, maxObjects=0, lastVideoTime=-1, lastFrameStamp=0;
const samples={labels:[],faces:[],hands:[],objects:[]};
let history=JSON.parse(localStorage.getItem("facevision-history")||"[]");

function log(title, detail="") {
  history.unshift({title,detail,time:new Date().toLocaleString("id-ID")});
  history=history.slice(0,50); localStorage.setItem("facevision-history",JSON.stringify(history)); renderHistory();
}
function renderHistory(){
  const el=$("history-list");
  el.innerHTML=history.length?history.map(x=>`<div class="history-item"><span><b>${escapeHtml(x.title)}</b><br><small>${escapeHtml(x.detail)}</small></span><small>${escapeHtml(x.time)}</small></div>`).join(""):"Belum ada aktivitas.";
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function enabled(id){return $(id).checked;}
async function initModels(){
  $("engine-status").textContent="LOADING MODELS...";
  const vision=await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
  const base=(url)=>({modelAssetPath:url,delegate:"GPU"});
  const attempts=[];
  attempts.push((async()=>{faceTask=await FaceLandmarker.createFromOptions(vision,{baseOptions:base("https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"),runningMode:"VIDEO",numFaces:5,outputFaceBlendshapes:true});})());
  attempts.push((async()=>{handTask=await HandLandmarker.createFromOptions(vision,{baseOptions:base("https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"),runningMode:"VIDEO",numHands:2});})());
  attempts.push((async()=>{poseTask=await PoseLandmarker.createFromOptions(vision,{baseOptions:base("https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"),runningMode:"VIDEO",numPoses:2});})());
  attempts.push((async()=>{objectTask=await ObjectDetector.createFromOptions(vision,{baseOptions:base("https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite"),runningMode:"VIDEO",scoreThreshold:0.45,maxResults:20});})());
  const settled=await Promise.allSettled(attempts);
  const failed=settled.filter(x=>x.status==="rejected");
  if(failed.length) console.warn("Some models failed:",failed.map(x=>x.reason));
  draw=new DrawingUtils(ctx);
  $("engine-status").textContent=failed.length?"PARTIAL READY":"ALL MODELS READY";
  $("notice").textContent=failed.length?"Sebagian model tidak berhasil dimuat. Modul terkait mungkin tidak tersedia; periksa koneksi internet atau coba CPU.":"Semua model berhasil dimuat. Izinkan akses kamera untuk memulai.";
}
async function startCamera(){
  if(running)return;
  $("start").disabled=true;
  try{
    await initModels();
    if(!navigator.mediaDevices?.getUserMedia)throw new Error("Akses kamera memerlukan localhost atau HTTPS.");
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:1280},height:{ideal:720}},audio:false});
    video.srcObject=stream; await new Promise(resolve=>video.onloadedmetadata=resolve); await video.play();
    canvas.width=video.videoWidth;canvas.height=video.videoHeight;video.style.display="block";$("placeholder").style.display="none";
    running=true;startTime=Date.now();lastVideoTime=-1;sampleCount=0;maxFaces=0;maxObjects=0;
    $("camera-stat").textContent="ONLINE";$("camera-stat").style.color="var(--green)";$("camera-sub").textContent=`${video.videoWidth} × ${video.videoHeight}`;
    $("stop").disabled=false;$("snapshot").disabled=false;$("record").disabled=false;
    $("notice").textContent="Kamera aktif. Pemrosesan video dilakukan di browser.";
    log("Kamera diaktifkan","Sesi analisis dimulai");requestAnimationFrame(loop);
  }catch(e){console.error(e);$("notice").textContent="Gagal memulai: "+e.message;$("start").disabled=false;$("engine-status").textContent="MODEL / CAMERA ERROR";}
}
function loop(){
  if(!running)return;
  if(video.readyState>=2&&video.currentTime!==lastVideoTime){
    lastVideoTime=video.currentTime;
    const now=performance.now(); const faces=enabled("face-toggle")&&faceTask?faceTask.detectForVideo(video,now):null;
    const hands=enabled("hand-toggle")&&handTask?handTask.detectForVideo(video,now):null;
    const poses=enabled("body-toggle")&&poseTask?poseTask.detectForVideo(video,now):null;
    const objects=enabled("object-toggle")&&objectTask?objectTask.detectForVideo(video,now):null;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let faceN=faces?.faceLandmarks?.length||0, handN=hands?.landmarks?.length||0, objN=objects?.detections?.length||0;
    if(faces?.faceLandmarks&&enabled("face-toggle"))faces.faceLandmarks.forEach((lm)=>{
      if(enabled("face-toggle"))draw.drawConnectors(lm,FaceLandmarker.FACE_LANDMARKS_TESSELATION,{color:"rgba(73,218,232,.35)",lineWidth:.55});
      draw.drawConnectors(lm,FaceLandmarker.FACE_LANDMARKS_FACE_OVAL,{color:"#7d9cff",lineWidth:1.4});
      draw.drawConnectors(lm,FaceLandmarker.FACE_LANDMARKS_LIPS,{color:"#ff8da2",lineWidth:1.2});
      draw.drawConnectors(lm,FaceLandmarker.FACE_LANDMARKS_LEFT_EYE,{color:"#55e6ff",lineWidth:1.1});
      draw.drawConnectors(lm,FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE,{color:"#55e6ff",lineWidth:1.1});
    });
    if(hands?.landmarks&&enabled("hand-toggle"))hands.landmarks.forEach(lm=>draw.drawConnectors(lm,HandLandmarker.HAND_CONNECTIONS,{color:"#a8ff9c",lineWidth:2}));
    if(poses?.landmarks&&enabled("body-toggle"))poses.landmarks.forEach(lm=>draw.drawConnectors(lm,PoseLandmarker.POSE_CONNECTIONS,{color:"#ffc66e",lineWidth:2}));
    if(objects?.detections&&enabled("object-toggle"))objects.detections.forEach(d=>{
      const b=d.boundingBox;if(!b)return;
      ctx.save();ctx.strokeStyle="#ffc66e";ctx.lineWidth=2;ctx.strokeRect(b.originX,b.originY,b.width,b.height);
      const label=d.categories?.[0]?.categoryName||"object";ctx.font="14px sans-serif";const y=Math.max(18,b.originY-5);
      ctx.fillStyle="#ffc66e";ctx.fillText(`${label} ${Math.round((d.categories?.[0]?.score||0)*100)}%`,b.originX,y);ctx.restore();
    });
    updateUI(faces,hands,poses,objects,faceN,handN,objN);
    sampleCount++;if(sampleCount%12===0)pushSample(faceN,handN,objN);
  }
  requestAnimationFrame(loop);
}
function updateUI(faces,hands,poses,objects,faceN,handN,objN){
  $("face-stat").textContent=faceN;$("hand-stat").textContent=handN;$("object-stat").textContent=objN;
  $("face-landmarks").textContent=(faces?.faceLandmarks||[]).reduce((a,x)=>a+x.length,0);
  $("hand-landmarks").textContent=(hands?.landmarks||[]).reduce((a,x)=>a+x.length,0);
  $("body-landmarks").textContent=(poses?.landmarks||[]).reduce((a,x)=>a+x.length,0);
  $("people-value").textContent=faceN;
  maxFaces=Math.max(maxFaces,faceN);maxObjects=Math.max(maxObjects,objN);
  $("max-faces").textContent=maxFaces;$("max-objects").textContent=maxObjects;$("samples").textContent=sampleCount;
  const dt=performance.now()-lastFrameStamp;if(lastFrameStamp)$("fps").textContent=Math.round(1000/dt);lastFrameStamp=performance.now();
  if(enabled("expression-toggle")&&faces?.faceBlendshapes?.[0]?.categories){
    const top=[...faces.faceBlendshapes[0].categories].filter(x=>x.categoryName!=="_neutral").sort((a,b)=>b.score-a.score)[0];
    $("expression-value").textContent=top?`${top.categoryName} (${Math.round(top.score*100)}%)`:"Netral / belum terbaca";
  }else $("expression-value").textContent="Nonaktif";
  if(enabled("pose-toggle")&&faces?.faceLandmarks?.[0]){
    const lm=faces.faceLandmarks[0], nose=lm[1], left=lm[234],right=lm[454],center=(left.x+right.x)/2;
    const dx=nose.x-center; $("head-value").textContent=Math.abs(dx)<.025?"Menghadap depan":dx>0?"Condong ke kiri":"Condong ke kanan";
    const eyeL=lm[468],eyeR=lm[473];$("gaze-value").textContent=eyeL&&eyeR?"Iris terdeteksi":"Tidak tersedia";
  }else{$("head-value").textContent="—";$("gaze-value").textContent="—";}
  const det=objects?.detections||[];
  $("object-list").innerHTML=det.length?det.map(d=>{const c=d.categories?.[0];return `<span class="object-chip">${escapeHtml(c?.categoryName||"Objek")} · ${Math.round((c?.score||0)*100)}%</span>`}).join(""):"Belum ada objek terdeteksi.";
  $("duration").textContent=formatTime(Math.floor((Date.now()-startTime)/1000));
}
function pushSample(f,h,o){
  const t=new Date().toLocaleTimeString("id-ID");samples.labels.push(t);samples.faces.push(f);samples.hands.push(h);samples.objects.push(o);
  if(samples.labels.length>25){for(const k of Object.keys(samples))samples[k].shift();}
  $("samples").textContent=sampleCount;
  if(window.sessionChart){window.sessionChart.data.labels=samples.labels;window.sessionChart.data.datasets[0].data=samples.faces;window.sessionChart.data.datasets[1].data=samples.hands;window.sessionChart.data.datasets[2].data=samples.objects;window.sessionChart.update("none");}
}
function formatTime(s){return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;}
function stopCamera(){
  running=false;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.style.display="none";ctx.clearRect(0,0,canvas.width,canvas.height);
  $("placeholder").style.display="flex";$("camera-stat").textContent="OFFLINE";$("camera-stat").style.color="var(--red)";$("camera-sub").textContent="Kamera dihentikan";
  $("face-stat").textContent="0";$("hand-stat").textContent="0";$("object-stat").textContent="0";
  $("start").disabled=false;$("stop").disabled=true;$("snapshot").disabled=true;$("record").disabled=true;
  $("notice").textContent="Kamera dihentikan. Tekan Mulai Kamera untuk memulai sesi baru.";log("Kamera dihentikan","Sesi analisis selesai");
  if(recorder&&recorder.state!=="inactive")recorder.stop();
}
function screenshot(){
  const out=document.createElement("canvas");out.width=video.videoWidth;out.height=video.videoHeight;const c=out.getContext("2d");
  c.translate(out.width,0);c.scale(-1,1);c.drawImage(video,0,0,out.width,out.height);c.drawImage(canvas,0,0);
  const a=document.createElement("a");a.download=`facevision-${Date.now()}.png`;a.href=out.toDataURL("image/png");a.click();log("Screenshot disimpan","Hasil visual deteksi diunduh");
}
function startRecording(){
  if(!stream)return;
  recordedChunks=[];recorder=new MediaRecorder(stream);
  recorder.ondataavailable=e=>{if(e.data.size)recordedChunks.push(e.data);};
  recorder.onstop=()=>{const blob=new Blob(recordedChunks,{type:"video/webm"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`facevision-recording-${Date.now()}.webm`;a.click();URL.revokeObjectURL(url);log("Rekaman disimpan","Video WebM berhasil dibuat");};
  recorder.start();$("record").classList.add("hidden");$("stop-record").classList.remove("hidden");$("stop-record").disabled=false;log("Perekaman dimulai","Kamera sedang direkam");
}
function stopRecording(){if(recorder&&recorder.state!=="inactive")recorder.stop();$("record").classList.remove("hidden");$("stop-record").classList.add("hidden");}
function setupChart(){
  const canvas=$("analytics-chart");if(!canvas)return;
  const ctx=canvas.getContext("2d");
  window.sessionChart=new Chart(ctx,{type:"line",data:{labels:[],datasets:[
    {label:"Wajah",data:[],borderColor:"#51d8e7",backgroundColor:"rgba(81,216,231,.1)",tension:.3},
    {label:"Tangan",data:[],borderColor:"#a8ff9c",backgroundColor:"rgba(168,255,156,.1)",tension:.3},
    {label:"Objek",data:[],borderColor:"#ffc66e",backgroundColor:"rgba(255,198,110,.1)",tension:.3}
  ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:"#c5d3e8"}}},scales:{x:{ticks:{color:"#91a2bd"},grid:{color:"#26364e"}},y:{beginAtZero:true,ticks:{color:"#91a2bd",precision:0},grid:{color:"#26364e"}}}}});
}
document.querySelectorAll(".nav").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active"));btn.classList.add("active");
  document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));$("page-"+btn.dataset.page).classList.add("active");
  $("page-title").textContent=btn.textContent.trim();
  if(btn.dataset.page==="analytics"&&!window.sessionChart)setupChart();
}));
$("start").addEventListener("click",startCamera);$("stop").addEventListener("click",stopCamera);$("snapshot").addEventListener("click",screenshot);
$("record").addEventListener("click",startRecording);$("stop-record").addEventListener("click",stopRecording);
$("clear-history").addEventListener("click",()=>{history=[];localStorage.removeItem("facevision-history");renderHistory();});
renderHistory();setupChart();
window.addEventListener("beforeunload",()=>{if(stream)stream.getTracks().forEach(t=>t.stop());});

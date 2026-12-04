/* SONICLAB */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var ctx=null,analyser=null,osc=null,oscGain=null,beatTimer=null,beatCount=0,noiseSrc=null,noiseGain=null;
function ac(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();analyser=ctx.createAnalyser();analyser.fftSize=2048;analyser.connect(ctx.destination);drawScope()}if(ctx.state==='suspended')ctx.resume();return ctx}
function drawScope(){
  var c=$('#scope'),x=c.getContext('2d');
  function loop(){
    requestAnimationFrame(loop);
    var w=c.width=c.clientWidth,h=c.height=c.clientHeight;
    x.fillStyle='#071823';x.fillRect(0,0,w,h);
    x.strokeStyle='rgba(45,212,191,.1)';x.lineWidth=1;
    for(var i=0;i<w;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}
    for(var j=0;j<h;j+=40){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}
    if(analyser){
      var data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteTimeDomainData(data);
      x.strokeStyle='#2dd4bf';x.lineWidth=2;x.beginPath();
      for(var k=0;k<w;k++){var idx=Math.floor(k/w*data.length),v=(data[idx]-128)/128,x0=k,y=h/2+v*h/2.5;if(k===0)x.moveTo(x0,y);else x.lineTo(x0,y)}
      x.stroke();
    }
  }
  loop();
}
$('#scope').width=900;$('#scope').height=180;

// 音调
$('#freq').addEventListener('input',function(){$('#freqVal').textContent=this.value;if(osc)osc.frequency.value=this.value});
$('#oscPlay').addEventListener('click',function(){
  ac();
  if(osc){this.classList.remove('on');this.textContent='▶ 播放';return}
  osc=ctx.createOscillator();oscGain=ctx.createGain();
  osc.type=$('#oscType').value;osc.frequency.value=+$('#freq').value;
  oscGain.gain.value=.15;osc.connect(oscGain);oscGain.connect(analyser);osc.start();
  this.classList.add('on');this.textContent='‖ 停止';$('#scopeLabel').textContent='OSCILLATOR · '+$('#freq').value+'Hz';
});
$('#oscStop').addEventListener('click',function(){if(osc){osc.stop();osc.disconnect();osc=null}$('#oscPlay').classList.remove('on');$('#oscPlay').textContent='▶ 播放';$('#scopeLabel').textContent='READY'});
$('#oscType').addEventListener('change',function(){if(osc)osc.type=this.value});

// 节拍器
$('#bpm').addEventListener('input',function(){$('#bpmVal').textContent=this.value});
function tick(){
  ac();var o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=beatCount===0?1200:800;g.gain.setValueAtTime(.3,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(.01,ctx.currentTime+.08);
  o.connect(g);g.connect(analyser);o.start();o.stop(ctx.currentTime+.08);
  beatCount=(beatCount+1)%parseInt($('#beats').value);
}
$('#beatPlay').addEventListener('click',function(){
  if(beatTimer){clearInterval(beatTimer);beatTimer=null;this.classList.remove('on');this.textContent='▶ 开始';return}
  ac();tick();beatTimer=setInterval(tick,60000/+$('#bpm').value);
  this.classList.add('on');this.textContent='‖ 停止';$('#scopeLabel').textContent='METRONOME · '+$('#bpm').value+'BPM';
});
$('#beatStop').addEventListener('click',function(){if(beatTimer){clearInterval(beatTimer);beatTimer=null}$('#beatPlay').classList.remove('on');$('#beatPlay').textContent='▶ 开始';$('#scopeLabel').textContent='READY'});
$('#bpm').addEventListener('input',function(){if(beatTimer){clearInterval(beatTimer);beatTimer=setInterval(tick,60000/+$('#bpm').value)}});

// 噪音
$('#noiseVol').addEventListener('input',function(){$('#noiseVolVal').textContent=this.value;if(noiseGain)noiseGain.gain.value=this.value/100*.3});
function makeNoise(type){
  var len=ac().sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  if(type==='white'){for(var i=0;i<len;i++)d[i]=Math.random()*2-1}
  else if(type==='pink'){var b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(var i=0;i<len;i++){var w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}}
  else{var last=0;for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.5}}
  return buf;
}
$('#noisePlay').addEventListener('click',function(){
  if(noiseSrc){noiseSrc.stop();noiseSrc=null;this.classList.remove('on');this.textContent='▶ 播放';return}
  ac();noiseSrc=ctx.createBufferSource();noiseGain=ctx.createGain();
  noiseSrc.buffer=makeNoise($('#noiseType').value);noiseSrc.loop=true;
  noiseGain.gain.value=+$('#noiseVol').value/100*.3;
  noiseSrc.connect(noiseGain);noiseGain.connect(analyser);noiseSrc.start();
  this.classList.add('on');this.textContent='‖ 停止';$('#scopeLabel').textContent='NOISE · '+$('#noiseType').value.toUpperCase();
});
$('#noiseStop').addEventListener('click',function(){if(noiseSrc){noiseSrc.stop();noiseSrc=null}$('#noisePlay').classList.remove('on');$('#noisePlay').textContent='▶ 播放';$('#scopeLabel').textContent='READY'});
$('#noiseType').addEventListener('change',function(){if(noiseSrc){noiseSrc.stop();noiseSrc=null;document.querySelector('#noisePlay').click();document.querySelector('#noisePlay').click()}});
})();

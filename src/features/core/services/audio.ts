export function createAudioService(){
 let audio:AudioContext|undefined;
 return {play(){try{audio??=new AudioContext();if(audio.state==='suspended')void audio.resume().catch(()=>{});const osc=audio.createOscillator(),vol=audio.createGain(),now=audio.currentTime;osc.type='sine';osc.frequency.setValueAtTime(420,now);osc.frequency.exponentialRampToValueAtTime(650,now+.09);vol.gain.setValueAtTime(.055,now);vol.gain.exponentialRampToValueAtTime(.0001,now+.1);osc.connect(vol);vol.connect(audio.destination);osc.start();osc.stop(now+.1);}catch{/* Audio is optional. */}},dispose(){if(audio)void audio.close().catch(()=>{});}};
}

// Same audio check for the full player and the standalone story. No network or microphone.
(() => {
  let dialog, ctx, sample, last, removeListeners;
  const key='padh.voz.pt.v1';
  const synth=window.speechSynthesis;
  const available=()=>synth?.getVoices().filter(v=>/^pt([-_]|$)/i.test(v.lang))
    .sort((a,b)=>Number(/^pt[-_]BR/i.test(b.lang))-Number(/^pt[-_]BR/i.test(a.lang)))||[];
  const read=()=>{try{return localStorage.getItem(key)||''}catch{return ''}};
  function cancel(){
    if(sample){sample.onend=sample.onerror=null;sample=null;synth?.cancel()}
  }
  function open(trigger){
    if(dialog?.open)return;
    last=trigger;
    dialog=document.createElement('dialog');
    dialog.setAttribute('aria-labelledby','padh-audio-title');
    dialog.style.cssText='margin:auto;border:1px solid #a18154;border-radius:22px;background:#21162e;color:#fff3d8;max-width:min(420px,94vw);padding:20px;max-height:90dvh;overflow:auto;font:16px/1.45 system-ui;text-align:left';
    dialog.innerHTML=`<style>dialog[aria-labelledby="padh-audio-title"]::backdrop{background:#0f071dd9}
    .pv-test button,.pv-test select{border:1px solid #ae8c5f;background:#291c3b;color:#ffebcb;min-height:45px;width:100%;padding:9px;border-radius:12px;margin:5px 0;cursor:pointer;font:inherit}
    .pv-test p{font:14px/1.5 system-ui;margin:8px 0}.pv-test #pv-close{background:#f6d091;color:#22142d}</style>
    <div class="pv-test"><h2 id="padh-audio-title" style="font:26px Georgia;margin:0 0 12px">Som e voz</h2>
    <button id="pv-beep">1 · Tocar um sinal curto</button>
    <p>Se não ouvir o sinal, aumente o volume de mídia e confira se o áudio está saindo nos fones ou no alto-falante.</p>
    <label for="pv-voice">Voz em português do aparelho</label>
    <select id="pv-voice"></select>
    <small id="pv-list" style="text-transform:none;letter-spacing:0;font-size:13px"></small>
    <button id="pv-say">2 · Testar a voz</button>
    <p id="pv-state" role="status"></p>
    <button id="pv-close">Voltar ao jogo</button></div>`;
    document.body.append(dialog);
    const q=id=>dialog.querySelector('#pv-'+id);
    const say=t=>{q('state').textContent=t};
    function fill(){
      const list=available(), previous=q('voice').value||read();
      q('voice').replaceChildren(new Option('Português automático',''));
      for(const v of list)q('voice').add(new Option(v.name+' · '+v.lang,v.voiceURI));
      if(list.some(v=>v.voiceURI===previous))q('voice').value=previous;
      q('list').textContent=list.length?'A voz escolhida será usada na opção Aparelho.':'O navegador não listou vozes em português. Teste a voz automática. Se falhar, instale uma voz em português no aparelho.';
    }
    fill();
    synth?.addEventListener?.('voiceschanged',fill);
    const hide=()=>{if(document.hidden)cancel()};
    document.addEventListener('visibilitychange',hide);
    removeListeners=()=>{synth?.removeEventListener?.('voiceschanged',fill);document.removeEventListener('visibilitychange',hide)};
    q('voice').onchange=()=>{cancel();try{localStorage.setItem(key,q('voice').value)}catch{say('O navegador não permitiu salvar a voz.')}};
    q('beep').onclick=async()=>{
      cancel();
      try{
        const AudioCtx=window.AudioContext||window.webkitAudioContext;
        ctx=ctx||new AudioCtx();
        await ctx.resume();
        if(!dialog.open)return;
        const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime;
        osc.frequency.value=520;
        vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(.12,t+.035);vol.gain.linearRampToValueAtTime(0,t+.55);
        osc.connect(vol);vol.connect(ctx.destination);osc.start(t);osc.stop(t+.56);
        say('Você ouviu o sinal? Agora teste a voz.');
      }catch{say('Não foi possível iniciar o som neste navegador.')}
    };
    q('say').onclick=()=>{
      cancel();
      const fail=()=>say('A fala não iniciou. Confira a voz em português instalada ou use o Jarvis.');
      if(!synth||!window.SpeechSynthesisUtterance)return fail();
      const list=available();
      const voice=list.find(v=>v.voiceURI===q('voice').value)||list[0];
      const u=new SpeechSynthesisUtterance('Eu ouvi a sua voz. Vamos continuar a história?');
      u.lang=voice?.lang||'pt-BR';if(voice)u.voice=voice;u.rate=.96;
      sample=u;say('Preparando a voz…');
      u.onstart=()=>say('Reproduzindo o teste…');
      u.onend=()=>{sample=null;say('Teste concluído. Para ouvir a história, use a opção Aparelho.')};
      u.onerror=()=>{sample=null;fail()};
      try{if(synth.paused)synth.resume();synth.speak(u)}catch{fail()}
    };
    q('close').onclick=()=>dialog.close();
    dialog.onclose=()=>{cancel();removeListeners();dialog.remove();last?.focus()};
    dialog.showModal();
  }
  document.addEventListener('click',e=>{
    const trigger=e.target.closest?.('[data-padh-som]');
    if(trigger)open(trigger);
  });
})();

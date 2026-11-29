import { useEffect, useRef, useState } from 'react';
import { useAudio } from '../app/AudioContext';
import { speak, stopPlayback } from '../services/audio';
import { adapterReply, help, topicFor, type Topic } from '../services/saathi';
import { SaathiGraphic } from './SaathiGraphic';
import { getPack } from '../content/locales';

export function SaathiPanel({scope, recording}: {scope:string; recording:boolean}) {
  const [open,setOpen]=useState(false), [question,setQuestion]=useState('');
  const [reply,setReply]=useState(help.general.reply), [mode,setMode]=useState('Local help');
  const [useAI,setUseAI]=useState(false), [available,setAvailable]=useState(false), [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState(''), [audio,setAudio]=useState('');
  const dialog=useRef<HTMLDialogElement>(null), trigger=useRef<HTMLButtonElement>(null), field=useRef<HTMLTextAreaElement>(null);
  const pending=useRef<AbortController | null>(null);
  const {blocked}=useAudio();
  const [wave,setWave]=useState(true);
  const [speaking,setSpeaking]=useState(false);
  useEffect(()=>{
    if(audio!==getPack('en-IN').copy.playingEnglishAudioUseStopAudioAtAnyTime || blocked){setSpeaking(false);return;}
    const update=()=>setSpeaking(Boolean(window.speechSynthesis?.speaking && !window.speechSynthesis.paused && !document.hidden));
    update();const timer=setInterval(update,150);return()=>clearInterval(timer);
  },[audio,blocked]);
  const [motion,setMotion]=useState(()=>{try{return localStorage.getItem('saathi-motion')!=='off';}catch{return true;}});
  useEffect(()=>{const timer=setTimeout(()=>setWave(false),1400);return()=>clearTimeout(timer);},[]);
  useEffect(()=>{
    document.documentElement.dataset.saathiMotion=motion?'on':'off';
    try{localStorage.setItem('saathi-motion',motion?'on':'off');}catch{/* Motion preference still works in memory. */}
  },[motion]);
  useEffect(()=>{
    const update=()=>{document.documentElement.dataset.saathiPaused=String(document.hidden);};
    update();document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update);
  },[]);
  useEffect(()=>{
    if(!open) return;
    const viewport=window.visualViewport;
    const update=()=>{
      dialog.current?.style.setProperty('--saathi-vh',`${viewport?.height ?? window.innerHeight}px`);
      dialog.current?.style.setProperty('--saathi-top',`${viewport?.offsetTop ?? 0}px`);
    };
    update(); viewport?.addEventListener('resize',update); viewport?.addEventListener('scroll',update);
    return ()=>{viewport?.removeEventListener('resize',update);viewport?.removeEventListener('scroll',update);};
  },[open]);
  useEffect(()=>{if(open) field.current?.focus();},[open]);
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/saathi',{signal:controller.signal}).then(r=>r.ok?r.json():null).then(d=>setAvailable(d?.adapterConfigured===true)).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  // Clear private chat on role/round/language handoff. Practice state is never touched.
  useEffect(()=>{
    pending.current?.abort(); setBusy(false); setQuestion(''); setReply(help.general.reply); setMode('Local help'); setNotice('');
    if(dialog.current?.open) dialog.current.close();
    setOpen(false);
  },[scope]);
  useEffect(()=>()=>pending.current?.abort(),[]);
  function close() {
    pending.current?.abort(); setBusy(false); stopPlayback(); setAudio('');
    dialog.current?.close(); setOpen(false);
    requestAnimationFrame(()=>trigger.current?.focus());
  }
  async function ask(value:string) {
    const topic:Topic=topicFor(value);
    pending.current?.abort(); stopPlayback(); setAudio(''); setNotice('');
    setReply(help[topic].reply); setMode('Local help');
    if(!useAI || !available || topic==='privacy') return;
    const controller=new AbortController(); pending.current=controller; setBusy(true);
    const timeout=setTimeout(()=>controller.abort(),8000);
    try {
      const id=await adapterReply(topic,controller.signal);
      if(controller.signal.aborted) return;
      setReply(help[id].reply); setMode('AI adapter • approved local guidance');
    } catch {
      if(pending.current===controller && dialog.current?.open) setNotice('Optional AI could not respond. Local help is still available.');
    } finally { clearTimeout(timeout); if(pending.current===controller) setBusy(false); }
  }
  return <>
    <div className="saathi-dock" aria-hidden="true" />
    <button ref={trigger} hidden={open} className="saathi-launcher" aria-haspopup="dialog" aria-controls="saathi-dialog" disabled={recording} onClick={()=>{stopPlayback();setOpen(true);dialog.current?.showModal();field.current?.focus();}}><SaathiGraphic animated wave={wave}/><span className="saathi-name">Ask Saathi</span></button>
    <dialog id="saathi-dialog" ref={dialog} className="saathi-panel" aria-labelledby="saathi-title" onCancel={e=>{e.preventDefault();close();}}>
      {open && <div lang="en" className="saathi-content">
        <div className="section-heading"><SaathiGraphic animated speaking={speaking}/><h2 id="saathi-title">Ask Saathi</h2><button className="secondary" onClick={close}>Close help</button></div>
        <label className="motion-preference"><input type="checkbox" checked={motion} onChange={event=>setMotion(event.target.checked)}/> Animate Saathi</label>
        <p className="small">Practice help in English. Your progress stays in place. I cannot reveal targets or change your practice.</p>
        <p role="status">{mode}{busy?' • Checking optional adapter…':''}</p>
        <p className="small">{available?'Optional server AI is available. Only a help topic is sent; your typed question stays here.':'Optional AI is unavailable or unconfigured. Help works locally without keys.'}</p>
        {available && <label><input type="checkbox" checked={useAI} onChange={e=>setUseAI(e.target.checked)}/> Use optional AI adapter for help topics</label>}
        <div className="saathi-suggestions" aria-label="Suggested questions">{(['start','fraction','audio','clarification','retry'] as Topic[]).map(id=><button className="secondary" key={id} onClick={()=>{setQuestion(help[id].label);void ask(help[id].label);}}>{help[id].label}</button>)}</div>
        <form onSubmit={e=>{e.preventDefault();void ask(question);}}>
          <label htmlFor="saathi-question">Your question</label>
          <textarea id="saathi-question" ref={field} maxLength={500} value={question} onChange={e=>setQuestion(e.target.value)}/>
          <button disabled={!question.trim() || busy}>Ask</button>
        </form>
        <div className="saathi-reply" aria-live="polite" aria-atomic="true"><h3>Saathi’s reply</h3><p>{reply}</p></div>
        {notice && <p role="status">{notice}</p>}
        <div className="actions"><button className="listen-button" disabled={blocked} onClick={()=>speak(reply,setAudio,'en-IN')}>Listen to reply</button><button className="secondary" disabled={blocked} onClick={()=>{stopPlayback();setAudio('Stopped.');}}>Stop reply audio</button></div>
        <p className="small" role="status">{blocked?'Speech is unavailable during recording or Screen reader first mode.':audio || 'Optional speech uses a local English device voice when available.'}</p>
      </div>}
    </dialog>
  </>;
}

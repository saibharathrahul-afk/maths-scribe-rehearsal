import { useEffect, useRef, useState } from 'react';
import { useAudio } from '../app/AudioContext';
import { speak, stopPlayback } from '../services/audio';
import { localReply, suggestions } from '../services/saathi';
import type { Stage } from '../app/session';
import { SaathiGraphic } from './SaathiGraphic';
import { getPack } from '../content/locales';

export function SaathiPanel({scope, stage, recording}: {scope:string; stage:Stage; recording:boolean}) {
  const [open,setOpen]=useState(false), [question,setQuestion]=useState('');
  const [reply,setReply]=useState(''), [audio,setAudio]=useState('');
  const dialog=useRef<HTMLDialogElement>(null), trigger=useRef<HTMLButtonElement>(null), field=useRef<HTMLTextAreaElement>(null);
  const response=useRef<HTMLDivElement>(null);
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
  useEffect(()=>{if(reply) response.current?.scrollIntoView?.({block:'nearest'});},[reply]);
  // Clear private chat on role/round/language handoff. Practice state is never touched.
  useEffect(()=>{
    setQuestion(''); setReply(''); setAudio('');
    if(dialog.current?.open) { stopPlayback(); dialog.current.close(); }
    setOpen(false);
  },[scope]);
  function close() {
    stopPlayback(); setAudio('');
    dialog.current?.close(); setOpen(false);
    requestAnimationFrame(()=>trigger.current?.focus());
  }
  function ask(value:string) {
    stopPlayback(); setAudio('');
    setReply(localReply(value,stage));
  }
  function keepFocus(event: React.KeyboardEvent<HTMLDialogElement>) {
    if(event.key !== 'Tab') return;
    const controls=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), textarea:not(:disabled), input:not(:disabled)'));
    const first=controls[0], last=controls.at(-1);
    if(event.shiftKey && document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus();}
  }
  return <>
    <div className="saathi-dock" aria-hidden="true" />
    <button ref={trigger} hidden={open} className="saathi-launcher" aria-haspopup="dialog" aria-controls="saathi-dialog" disabled={recording} onClick={()=>{stopPlayback();setOpen(true);dialog.current?.showModal();field.current?.focus();}}><SaathiGraphic animated wave={wave}/><span className="saathi-name">Ask Saathi</span></button>
    <dialog id="saathi-dialog" ref={dialog} className="saathi-panel" aria-labelledby="saathi-title" onKeyDown={keepFocus} onCancel={e=>{e.preventDefault();close();}}>
      {open && <div lang="en" className="saathi-content">
        <div className="section-heading"><SaathiGraphic animated speaking={speaking}/><h2 id="saathi-title">Ask Saathi</h2><button className="secondary" onClick={close}>Close</button></div>
        <div className="saathi-body">
        <h3 className="saathi-greeting">Hi! What would you like help with?</h3>
        <p className="small">I can guide you through your practice.</p>
        <div className="saathi-suggestions" aria-label="Suggested questions">{suggestions.map(label=><button className="secondary" key={label} onClick={()=>{setQuestion(label);ask(label);}}>{label}</button>)}</div>
        <div ref={response} className={reply?'saathi-reply':undefined} aria-live="polite" aria-atomic="true">{reply && <><h3>Saathi’s reply</h3><p>{reply}</p></>}</div>
        <div className="actions"><button className="listen-button" disabled={blocked} onClick={()=>speak(reply || 'Hi! What would you like help with? I can guide you through your practice.',setAudio,'en-IN')}>Read aloud</button><button className="secondary" disabled={blocked} onClick={()=>{stopPlayback();setAudio('Stopped.');}}>Stop</button></div>
        <p className="small" role="status">{blocked?'Read aloud is unavailable while recording or in Screen reader first mode.':audio}</p>
        <label className="motion-preference"><input type="checkbox" checked={motion} onChange={event=>setMotion(event.target.checked)}/> Animate Saathi</label>
        </div>
        <form onSubmit={e=>{e.preventDefault();void ask(question);}}>
          <label htmlFor="saathi-question">Ask about using the app</label>
          <textarea id="saathi-question" ref={field} maxLength={500} placeholder="How can I replay my recording?" value={question} onChange={e=>setQuestion(e.target.value)}/>
          <button disabled={!question.trim()}>Send</button>
        </form>
      </div>}
    </dialog>
  </>;
}

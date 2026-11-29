let player, timer, generation = 0;
const status = document.querySelector('#status');
function stop() { generation++; clearTimeout(timer); if (player) { player.pause(); player.removeAttribute('src'); player.load(); player = undefined; } }
document.querySelector('#stop').onclick = () => { stop(); status.textContent = 'Stopped. Play restarts the complete utterance.'; };
function text(parent, tag, value, lang) { const node = document.createElement(tag); node.textContent = value; if (lang) node.lang = lang; parent.append(node); return node; }
async function refresh() {
  stop();
  const rows = await fetch('/status.json').then(r => r.json());
  document.querySelector('#samples').replaceChildren();
  for (const row of rows) {
    const card = document.createElement('article');
    text(card,'h2',`${row.provider} · ${row.language}${row.voiceGender ? ` · ${row.voiceGender}` : ''} · ${row.kind}`);
    text(card,'p',row.text,row.locale);
    text(card,'p',`Intended meaning: ${row.intendedMeaning}`);
    text(card,'p',`${row.model} · ${row.speaker ?? 'Voice candidate awaiting account ID or discovery'}${row.pace ? ` · pace ${row.pace}` : ''} · ${row.generated ? 'Generated' : 'Not generated — run the development generator separately'} · Voice quality: ${row.voiceQualityReview ?? 'pending'} · Text, pronunciation and full-content listening reviews pending`).className='meta';
    const play = text(card,'button',`Play ${row.language} ${row.kind}`);
    play.disabled = !row.generated;
    play.onclick = () => {
      stop(); const current = generation; player = new Audio(row.audioUrl);
      status.textContent = `Loading ${row.language} ${row.kind}…`;
      const fail = () => { if (current !== generation) return; stop(); status.textContent='Audio could not play. Check the generated file and try Play again.'; };
      timer = setTimeout(fail,12000);
      player.onplaying=()=>{if(current===generation){clearTimeout(timer);status.textContent=`Playing ${row.language} ${row.kind}. Review pending.`;}};
      player.onended=()=>{if(current===generation){stop();status.textContent='Playback ended. This does not imply review approval.';}};
      player.onerror=fail; void player.play().catch(fail);
    };
    const details=document.createElement('details');text(details,'summary','Provenance');text(details,'pre',JSON.stringify(row.provenance ?? { audioAvailability:'not-generated', textReview:'pending', pronunciationReview:'pending', listeningReview:'pending', reviewer:null },null,2));card.append(details);
    document.querySelector('#samples').append(card);
  }
  status.textContent=`${rows.filter(x=>x.generated).length} of ${rows.length} entries generated. Three original Kannada samples have user voice-quality approval; matching reused recordings retain that scope. Remaining recordings need listening review.`;
}
document.querySelector('#refresh').onclick=()=>refresh().catch(()=>{status.textContent='Could not load sample manifest. Refresh to retry.';});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();status.textContent='Stopped while page was hidden.';}});
void refresh().catch(()=>{status.textContent='Could not load sample manifest.';});

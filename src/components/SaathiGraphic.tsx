import graphic from '../../public/images/saathi.svg?raw';
// Static, repository-owned SVG only; no user/model markup is accepted.
export function SaathiGraphic({animated=false,wave=false,speaking=false}:{animated?:boolean;wave?:boolean;speaking?:boolean}) {
  return <span aria-hidden="true" className={`saathi-graphic ${animated?'animated':''} ${wave?'entry-wave':''} ${speaking?'is-speaking':''}`} dangerouslySetInnerHTML={{__html:graphic}}/>;
}

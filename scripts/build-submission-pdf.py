"""Build the PDF submission brief from the editable slide manuscript."""
from pathlib import Path
import re
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.lib.colors import HexColor

root = Path(__file__).resolve().parent.parent
text = (root / 'release/SUBMISSION_DECK.md').read_text(encoding='utf-8')
sections = re.split(r'^## ', text, flags=re.M)[1:]
out = root / 'output/pdf/Maths-Scribe-Rehearsal-Submission.pdf'
out.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(out), pagesize=(960, 600))
c.setTitle('Maths Scribe Rehearsal - submission brief')
c.setAuthor('P Sai Bharath; Sai Bharath S; Nitya Malkudkar')
def plain(s):
    for a,b in {'\u2018':"'",'\u2019':"'",'\u201c':'"','\u201d':'"','\u2013':'-','\u2014':'-','\u2192':' / '}.items(): s=s.replace(a,b)
    return s
for index, section in enumerate(sections, 1):
    title, body = section.split('\n',1)
    paragraphs = [p.replace('\n',' ') for p in body.strip().split('\n\n')]
    if index == 8:
        paragraphs = [
            p if not p.startswith('[1]') and not p.startswith('[2]') else
            ('[1] MoSPI / PIB: NSS 76th round, 2018 survey; published 23 November 2019. <link href="https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1593253&amp;lang=2&amp;reg=48">Official report summary</link>.' if p.startswith('[1]') else
             '[2] Cloudflare Pages: free-tier limits and HTTPS product documentation, checked 29 November 2026. <link href="https://developers.cloudflare.com/pages/platform/limits/">Platform limits</link>; <link href="https://www.cloudflare.com/products/pages/">product overview</link>. Compatible fallback, not a verified deployment.')
            for p in paragraphs]
    def markup(p):
        s = plain(p)
        # Only the two authored source links contain markup.
        if '<link ' not in s: s=escape(s)
        s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s)
        s=re.sub(r'`(.+?)`',r'<font name="Courier">\1</font>',s)
        return s
    for size in (18,17,16,15,14):
        style=ParagraphStyle('body',fontName='Helvetica',fontSize=size,leading=size*1.4,textColor=HexColor('#190019'))
        blocks=[Paragraph(markup(p),style) for p in paragraphs]
        heights=[b.wrap(864,1000)[1] for b in blocks]
        if sum(heights)+16*(len(blocks)-1)<=405: break
    else: raise ValueError(f'Content does not fit page {index}')
    c.setFillColor(HexColor('#522B5B'));c.setFont('Helvetica',12)
    c.drawString(48,565,'MATHS SCRIBE REHEARSAL / SUBMISSION BRIEF')
    title_paragraph=Paragraph(escape(plain(title)),ParagraphStyle('title',fontName='Helvetica-Bold',fontSize=28,leading=33,textColor=HexColor('#2B124C')))
    _,h=title_paragraph.wrap(864,80);title_paragraph.drawOn(c,48,538-h)
    y=480
    for block,h in zip(blocks,heights):
        y-=h;block.drawOn(c,48,y);y-=16
    if y<42:raise ValueError(f'Page {index} clips footer')
    c.setStrokeColor(HexColor('#DFB6B2'));c.line(48,35,912,35)
    c.setFillColor(HexColor('#522B5B'));c.setFont('Helvetica',10)
    c.drawString(48,19,'29 November 2026 | Prototype evidence; human review and public audio release pending')
    c.drawRightString(912,19,f'{index} / {len(sections)}')
    c.showPage()
c.save()
print(f'Created {out} ({len(sections)} pages)')

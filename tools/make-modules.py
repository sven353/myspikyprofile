# Stage 37: builds the six modular worksheets for Guide 04 (printable and fillable A4 PDFs) from one content definition.
# Run: python3 tools/make-modules.py   Output: src/downloads/spiky-profile-<slug>-{printable,fillable}.pdf
# Same look as tools/make-worksheet.py. Fillable files carry labelled text fields in reading order. Nothing is sent anywhere.
import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject, DictionaryObject, BooleanObject
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK, MUT, RULE, ORANGE = HexColor("#222625"), HexColor("#62645F"), HexColor("#B9B6AE"), HexColor("#B04A21")
W, H = A4; M = 48
SCALE = "Use the same 1 to 7 scale as the main worksheet: 1 very demanding, 7 very easy. Leave unknown ratings blank."

# item kinds: ("p", text) paragraph | ("b", title, hint, k) ruled block | ("r", label) single labelled line | ("h", text) sub-heading
MODULES = {
 "good-days-demanding-days": ("Good days and demanding days", [
  ("p", "Compare two contexts using the same activities in the same order. This is a reflection, not a test. Treat what you find as possibilities to explore. " + SCALE),
  ("b", "Activities, in the same order for both days", "Copy them from your main worksheet.", 3),
  ("h", "A day you operated well"), ("r", "Date and circumstances"), ("r", "Ease ratings, one per activity, in order"), ("b", "What you noticed", "", 2),
  ("h", "A demanding day"), ("r", "Date and circumstances"), ("r", "Ease ratings, one per activity, in order"), ("b", "What you noticed", "", 2),
  ("b", "What stayed consistent?", "", 2),
  ("b", "What changed?", "Sleep, workload, interruptions, clarity, sensory conditions, recovery.", 3),
  ("b", "Early warning signs and one helpful response for each", "What changes when you approach your limits? These are personal observations, not a clinical classification.", 3),
  ("b", "What do I still not know?", "", 2)]),
 "energy-reflection": ("Energy reflection", [
  ("p", "Four separate questions. Do not infer one answer from another: an activity can help you start and still drain you. For each, record a concrete activity, its circumstances, how you felt during and afterwards, and anything you are unsure about."),
  ("p", "Example: a demanding conversation may be intellectually stimulating and still leave you needing quiet time afterwards."),
  ("b", "1. What helps me get started?", "Activity, circumstances, how I felt during and afterwards, what I am unsure about.", 4),
  ("b", "2. What keeps me engaged?", "Activity, circumstances, how I felt during and afterwards, what I am unsure about.", 4),
  ("b", "3. What drains me?", "Activity, circumstances, how I felt during and afterwards, what I am unsure about.", 4),
  ("b", "4. What helps me recover?", "Activity, circumstances, how I felt during and afterwards, what I am unsure about.", 4),
  ("b", "What do I notice across the four answers?", "Note possibilities, not conclusions.", 3)]),
 "my-non-negotiables": ("My non-negotiables", [
  ("p", "A non-negotiable is a commitment to a need or boundary. It is not a demand that everyone else accommodates you in exactly the same way. Start with three realistic commitments."),
  ("p", "Example: repeated interruptions make it difficult to resume work. I will protect an agreed focus period, explain when I am available and arrange a way to handle urgent requests."),
  *[x for n in (1, 2, 3) for x in (("h", f"Commitment {n}"), ("r", "Pattern I have noticed"), ("r", "Need"), ("r", "Commitment"), ("r", "Implementation"), ("r", "People involved"), ("r", "Fallback"), ("r", "Review date"))]]),
 "through-your-eyes": ("Through Your Eyes", [
  ("p", "A Spiky Profile 360 degree reflection. Ask a few people you trust to describe what they have actually observed. Ask for examples rather than labels. You are not asking them to diagnose you or score your internal experience. Participation is voluntary and any question can be skipped. This is not a validated 360 instrument."),
  ("h", "About the person answering"), ("r", "Their relationship to me"), ("r", "Settings in which we work or spend time together"),
  *[("b", f"{i}. {q}", "Optional: give an example.", 2) for i, q in enumerate([
   "How do you experience me on a good day?", "How do you experience me on a demanding day?", "What do I appear to do exceptionally easily?", "What seems to require considerable effort from me?",
   "Under which conditions do you see me at my best?", "Under which conditions do I appear to struggle?", "What do you notice when I am approaching my limits?",
   "What do I contribute that I might underestimate?", "What could I do differently to make our collaboration easier?", "What would you like me to understand about how you operate?"], 1)],
  ("h", "Voluntary sharing note"), ("p", "Agree before you start how this feedback will be used and who will see it. Keep your self-ratings separate from observer comments. Do not combine them into a score. In workplaces, avoid coercion and performance management use."),
  ("r", "We agreed that this feedback will be used for"), ("r", "It will be shared with")]),
 "understanding-how-others-operate": ("Understanding how others operate", [
  ("p", "Other-regulation here means adapting your own behaviour in response to differences. It does not mean controlling another person or assuming you know their needs from a label. Ask what helps, agree a workable approach and notice whether it improves the interaction. Adaptation should be reciprocal."),
  *[x for n in (1, 2, 3) for x in (("h", f"Situation {n}"), ("r", "Situation"), ("r", "Their stated preference (what they told me)"), ("r", "My response"), ("r", "Agreed experiment"), ("r", "Review date"), ("r", "What happened, and what will we change?"))]]),
 "how-to-work-with-me": ("How to work with me", [
  ("p", "A short personal operating manual. Keep a private version and share only what you choose. Revisit it when your circumstances change."),
  ("b", "What I bring", "", 2), ("b", "What requires effort", "", 2), ("b", "How my experience changes across conditions", "", 2), ("b", "What gives and takes energy", "", 2),
  ("b", "Boundaries I want to protect", "", 2), ("b", "How others can communicate with me", "", 2), ("b", "What I am willing to adapt myself", "", 2)]),
}

def build(path, slug, title, items, fillable, total):
    c = canvas.Canvas(path, pagesize=A4, pageCompression=1)
    c.setTitle(f"{title} ({'fillable' if fillable else 'printable'})"); c.setAuthor("Dr Sven Mulfinger, My Spiky Profile"); c.setSubject("Educational self-reflection worksheet. Not a clinical assessment.")
    st = {"page": 0, "n": 0}
    def new_page():
        if st["page"]: c.showPage()
        st["page"] += 1
        c.setFillColor(ORANGE); c.setFont("Helvetica-Bold", 9); c.drawString(M, H - 40, "MY SPIKY PROFILE  |  GUIDE 04 WORKSHEET")
        c.setFillColor(INK); c.setFont("Helvetica-Bold", 22 if st["page"] == 1 else 14); c.drawString(M, H - (72 if st["page"] == 1 else 64), title if st["page"] == 1 else title + " (continued)")
        c.setStrokeColor(RULE); c.setLineWidth(.6); c.line(M, 46, W - M, 46); c.setFillColor(MUT); c.setFont("Helvetica", 8.5)
        c.drawString(M, 32, "Educational self-reflection only. No diagnosis, normed score or overall capability rating.")
        c.drawRightString(W - M, 32, f"Page {st['page']} of {total}  |  myspikyprofile.com")
        return H - (96 if st["page"] == 1 else 84)
    def field(label, x, y, w, h, multi):
        if not fillable: return
        st["n"] += 1
        c.acroForm.textfield(name=f"f{st['n']:02d}", tooltip=label, x=x, y=y, width=w, height=h, borderWidth=0, fillColor=None, textColor=INK, fontName="Helvetica", fontSize=10.5, fieldFlags="multiline" if multi else "", forceBorder=False, relative=False)
    def wrap(text, font, size, width):
        out, line = [], ""
        for wd in text.split():
            t = (line + " " + wd).strip()
            if c.stringWidth(t, font, size) > width and line: out.append(line); line = wd
            else: line = t
        return out + [line]
    y = new_page()
    for it in items:
        k = it[0]
        if k == "p":
            ls = wrap(it[1], "Helvetica", 10.5, W - 2 * M); need = len(ls) * 14 + 8
            if y - need < 70: y = new_page()
            c.setFillColor(MUT); c.setFont("Helvetica", 10.5)
            for ln in ls: c.drawString(M, y, ln); y -= 14
            y -= 8
        elif k == "h":
            if y - (215 if it[1].startswith(("Commitment", "Situation")) else 110) < 60: y = new_page()
            y -= 18; c.setFillColor(ORANGE); c.setFont("Helvetica-Bold", 11.5); c.drawString(M, y, it[1]); y -= 4
        elif k == "r":
            if y - 30 < 60: y = new_page()
            y -= 20; c.setFillColor(INK); c.setFont("Helvetica", 10); c.drawString(M, y, it[1]); lw = c.stringWidth(it[1], "Helvetica", 10) + 8
            c.setStrokeColor(RULE); c.setLineWidth(.6); c.line(M + lw, y - 3, W - M, y - 3)
            field(it[1], M + lw + 1, y - 5, W - 2 * M - lw - 1, 16, False); y -= 14
        else:
            _, bt, hint, kk = it; need = 14 + (10 if hint else 0) + 14 + kk * 24 + 12
            if y - need < 60: y = new_page()
            y -= 6; c.setFillColor(INK); c.setFont("Helvetica-Bold", 11.5); c.drawString(M, y, bt); y -= 14
            if hint: c.setFont("Helvetica", 9); c.setFillColor(MUT); c.drawString(M, y, hint); y -= 10
            y -= 14; top = y; c.setStrokeColor(RULE); c.setLineWidth(.6)
            for i in range(kk): c.line(M, y - i * 24, W - M, y - i * 24)
            field(f"{bt}. {hint}".strip(), M, y - (kk - 1) * 24, W - 2 * M, kk * 24 - 2, True)
            y -= kk * 24 + 4
    c.save(); return st["page"]

def finish(p):
    r = PdfReader(p); w = PdfWriter(clone_from=r)
    w._root_object[NameObject("/Lang")] = TextStringObject("en-GB")
    w._root_object[NameObject("/ViewerPreferences")] = DictionaryObject({NameObject("/DisplayDocTitle"): BooleanObject(True)})
    for pg in w.pages: pg[NameObject("/Tabs")] = NameObject("/R")
    with open(p, "wb") as fh: w.write(fh)

D = ROOT + "/src/downloads"; os.makedirs(D, exist_ok=True)
for slug, (title, items) in MODULES.items():
    n = build("/tmp/_count.pdf", slug, title, items, False, 0)
    for kind in ("printable", "fillable"):
        p = f"{D}/spiky-profile-{slug}-{kind}.pdf"; build(p, slug, title, items, kind == "fillable", n); finish(p)
    print(slug, n, "pages")

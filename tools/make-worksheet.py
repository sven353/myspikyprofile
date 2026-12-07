# Stage 34: builds the two reflection worksheet PDFs (printable and fillable) from one layout definition.
# Run: python3 tools/make-worksheet.py   Output: src/downloads/spiky-profile-reflection-worksheet-{printable,fillable}.pdf
# Both files carry the same four A4 pages. The fillable file adds labelled form fields in reading order and radio groups for plotting.
import sys, os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK, MUT, RULE, ORANGE = HexColor("#222625"), HexColor("#62645F"), HexColor("#B9B6AE"), HexColor("#B04A21")
W, H = A4; M = 48
ACTS = ["Connecting ideas", "Starting routine tasks", "Exploring a topic deeply", "Returning after interruptions", "Explaining ideas in writing", "Working with unclear expectations"]
def build(path, fillable):
    c = canvas.Canvas(path, pagesize=A4, pageCompression=1)
    c.setTitle("Spiky Profile reflection worksheet" + (" (fillable)" if fillable else " (printable)")); c.setAuthor("Dr Sven Mulfinger, My Spiky Profile"); c.setSubject("Free educational self-reflection worksheet. Not a diagnostic or psychometric instrument."); c.setCreator("myspikyprofile.com"); c.setKeywords("Spiky Profile, worksheet, reflection")
    def head(n, title, sub=None):
        c.setFillColor(ORANGE); c.setFont("Helvetica-Bold", 9); c.drawString(M, H - 40, "MY SPIKY PROFILE  |  REFLECTION WORKSHEET")
        c.setFillColor(INK); c.setFont("Helvetica-Bold", 22); c.drawString(M, H - 72, title)
        y = H - 92
        if sub:
            c.setFont("Helvetica", 10.5); c.setFillColor(MUT)
            for ln in sub: c.drawString(M, y, ln); y -= 14
        return y - 6
    def foot(n, extra=""):
        c.setStrokeColor(RULE); c.setLineWidth(.6); c.line(M, 46, W - M, 46); c.setFillColor(MUT); c.setFont("Helvetica", 8.5)
        c.drawString(M, 32, extra or "Educational self-reflection only. No diagnosis, normed score or overall capability rating.")
        c.drawRightString(W - M, 32, f"Page {n} of 4  |  myspikyprofile.com")
    def lines(y, k, label_prefix=None):
        c.setStrokeColor(RULE); c.setLineWidth(.6)
        for i in range(k): c.line(M, y - i * 24, W - M, y - i * 24)
        return y - k * 24
    def field(name, tip, x, y, w, h, multi=False):
        if not fillable: return
        c.acroForm.textfield(name=name, tooltip=tip, x=x, y=y, width=w, height=h, borderWidth=0, fillColor=None, textColor=INK, fontName="Helvetica", fontSize=10.5, fieldFlags="multiline" if multi else "", forceBorder=False, relative=False)
    def block(y, title, hint, name, k=2):
        c.setFillColor(INK); c.setFont("Helvetica-Bold", 12); c.drawString(M, y, title); y -= 14
        c.setFont("Helvetica", 9.5); c.setFillColor(MUT); c.drawString(M, y, hint); y -= 10
        top = y; y = lines(y - 14, k); field(name, f"{title}. {hint}", M, y + 2 if False else top - k * 24 + 2 - 14 + 24 - 2, W - 2 * M, k * 24 - 2, True) if False else None
        # field covers the ruled area
        field(name, f"{title}. {hint}", M, y + 22 - 24 + 24 - 24 + 2 if False else y + 4, W - 2 * M, k * 24 - 4, True)
        return y - 14
    # ---------- page 1
    y = head(1, "Choose your activities and rate ease")
    c.setFillColor(INK); c.setFont("Helvetica", 10)
    for lab, name, x1 in [("Optional private identifier:", "identifier", M + 150), ("Date:", "date", W - M - 150)]:
        pass
    c.drawString(M, y, "Optional private identifier:"); c.setStrokeColor(RULE); c.line(M + 138, y - 2, M + 300, y - 2); field("identifier", "Optional private identifier", M + 140, y - 4, 160, 16)
    c.drawString(M + 320, y, "Date:"); c.line(M + 352, y - 2, W - M, y - 2); field("date", "Date", M + 354, y - 4, W - M - M - 308, 16)
    y -= 26; c.drawString(M, y, "Reference period and circumstances:"); c.line(M + 188, y - 2, W - M, y - 2); field("reference_period", "Reference period and circumstances", M + 190, y - 4, W - 2 * M - 142, 16)
    y -= 24; c.setFillColor(MUT); c.setFont("Helvetica", 9.5)
    for t in ["1 = very demanding; 4 = neither particularly demanding nor easy; 7 = very easy. Leave unknown ratings blank or write varies.", "Use additional copies for more activities. Choose six to ten everyday activities."]:
        c.drawString(M, y, t); y -= 13
    y -= 14
    for i in range(6):
        c.setFillColor(INK); c.setFont("Helvetica-Bold", 11); c.drawString(M, y, f"{i+1}. Activity:"); c.setStrokeColor(RULE); c.line(M + 78, y - 3, W - M - 120, y - 3); field(f"activity_{i+1}", f"Activity {i+1}", M + 80, y - 5, W - 2 * M - 202, 17)
        c.drawString(W - M - 110, y, "Ease:"); c.rect(W - M - 70, y - 8, 70, 24, stroke=1, fill=0); field(f"ease_{i+1}", f"Ease of activity {i+1}, 1 to 7, or not rated, or varies", W - M - 69, y - 7, 68, 22)
        y -= 30; c.setFont("Helvetica", 9.5); c.setFillColor(MUT); c.drawString(M, y, "Context or uncertainty:"); c.line(M + 112, y - 3, W - M, y - 3); field(f"context_{i+1}", f"Context or uncertainty for activity {i+1}", M + 114, y - 5, W - 2 * M - 114, 17)
        y -= 62
    foot(1); c.showPage()
    # ---------- page 2
    y = head(2, "Draw your profile")
    gx0, dx, rowh = 300, 36, 40
    c.setFillColor(MUT); c.setFont("Helvetica", 9); c.drawString(gx0 - 6, y - 4, "very demanding"); c.drawRightString(gx0 + 6 * dx + 6, y - 4, "very easy")
    y -= 22; c.setFont("Helvetica-Bold", 11); c.setFillColor(INK)
    for v in range(1, 8): c.drawCentredString(gx0 + (v - 1) * dx, y, str(v))
    top = y + 12; y -= 18
    for i in range(6):
        cy = y - i * rowh
        c.setFillColor(INK); c.setFont("Helvetica", 10.5); c.drawString(M, cy - 4, f"{i+1}.")
        c.setStrokeColor(RULE); c.line(M + 18, cy - 14, gx0 - 22, cy - 14); field(f"plot_activity_{i+1}", f"Activity {i+1}, copied from page 1", M + 18, cy - 11, gx0 - 22 - M - 18 - 4, 17)
        c.setStrokeColor(RULE); c.setLineWidth(.6); c.line(gx0, cy, gx0 + 6 * dx, cy)
        for v in range(1, 8):
            x = gx0 + (v - 1) * dx
            c.setStrokeColor(HexColor("#8C8A83") if v == 4 else RULE); c.setLineWidth(.6); c.line(x, cy - 16, x, cy + 16)
            if not fillable: c.setStrokeColor(INK); c.setLineWidth(1); c.circle(x, cy, 8, stroke=1, fill=0)
        if fillable:
            # one radio group per activity: exactly one rating can be chosen, nothing is joined or calculated
            for v in range(1, 8):
                x = gx0 + (v - 1) * dx
                c.acroForm.radio(name=f"plot_{i+1}", tooltip=f"Activity {i+1} rating {v}", value=str(v), selected=False, x=x - 7, y=cy - 7, size=14, buttonStyle="circle", shape="circle", borderColor=INK, fillColor=None, textColor=ORANGE, forceBorder=False, relative=False)
    y = y - 6 * rowh + 8
    c.setFillColor(MUT); c.setFont("Helvetica", 9.5)
    first = "Copy the activity order from page 1. Select one point per row. The line is not drawn for you: print the page to join points by hand." if fillable else "Copy the activity order from page 1. Mark each rating and join neighbouring points only when both are available."
    for t in [first, "Leave a gap where a rating is missing. The darker vertical line marks the midpoint 4, which is not an average."]:
        c.drawString(M, y, t); y -= 13
    y -= 14
    y = block(y, "Which contrast matters most?", "Write the contrast in your own words.", "contrast", 2)
    y = block(y, "What do I still not know?", "Note questions, missing information and varying contexts.", "unknown", 2)
    foot(2); c.showPage()
    # ---------- page 3
    y = head(3, "Explore the five lenses", ["Choose one activity that matters. Repeat this page for other activities if useful."])
    for t, h, n in [("Activity and perceived ease", "Which activity? How does it feel?", "lens_activity"), ("Capability", "What can I achieve? What evidence or feedback do I have?", "lens_capability"), ("Effort", "What deliberate work or concentration does it require?", "lens_effort"), ("Energy", "How do I feel during and afterwards?", "lens_energy"), ("Environment", "Which conditions help or hinder me?", "lens_environment")]:
        y = block(y, t, h, n, 3 if n != "lens_activity" else 2)
    foot(3); c.showPage()
    # ---------- page 4
    y = head(4, "Try one small change")
    for t, h, n, k in [("Activity and current conditions", "Describe the activity and the situation as it is now.", "change_conditions", 2), ("One change I want to try", "Choose a change you can reasonably try.", "change_one", 2), ("What I will keep reasonably similar", "Other conditions to keep steady where possible.", "change_similar", 2), ("What I notice, including no change or unwanted effects", "Record what happened, including when nothing changed.", "change_notice", 3), ("What else may have influenced the experience?", "Sleep, workload, health, practice, expectations.", "change_other", 2), ("What I might do next", "One next decision.", "change_next", 2)]:
        y = block(y, t, h, n, k)
    foot(4, "Keep your notes private unless you choose to share them."); c.setFont("Helvetica", 8.5); c.setFillColor(MUT); c.drawString(M, 20, "Informal observations do not establish causation.")
    c.save()
os.makedirs(ROOT + "/src/downloads", exist_ok=True)
build(ROOT + "/src/downloads/spiky-profile-reflection-worksheet-printable.pdf", False)
build(ROOT + "/src/downloads/spiky-profile-reflection-worksheet-fillable.pdf", True)
# document language, display title and tab order by rows for the fillable file
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject, DictionaryObject, BooleanObject
for f in ("printable", "fillable"):
    p = ROOT + f"/src/downloads/spiky-profile-reflection-worksheet-{f}.pdf"; r = PdfReader(p); w = PdfWriter(clone_from=r)
    w._root_object[NameObject("/Lang")] = TextStringObject("en-GB")
    w._root_object[NameObject("/ViewerPreferences")] = DictionaryObject({NameObject("/DisplayDocTitle"): BooleanObject(True)})
    for pg in w.pages: pg[NameObject("/Tabs")] = NameObject("/R")
    with open(p, "wb") as fh: w.write(fh)
print("ok")

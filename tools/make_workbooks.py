"""Builds the three free workbooks in downloads/.

Needs openpyxl and LibreOffice (which calculates the formulas, so previews show numbers).
Run from the repo root: python3 tools/make_workbooks.py
"""
import datetime as dt, os, random, subprocess, tempfile
from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation

NAVY, SAND, TEAL, MUTE = "1E2A4A", "F1E9DA", "0A8A85", "5A5D69"
AS_OF = dt.date(2026, 12, 23)
MONEY, DATE = '"$"#,##0', "yyyy-mm-dd"
fill = lambda c: PatternFill("solid", fgColor=c)
line = Border(bottom=Side(style="thin", color="DED3BD"))


def intro(ws, title, steps):
    ws.title = "Start here"
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 4
    ws.column_dimensions["B"].width = 96
    ws["B2"], ws["B2"].font = title, Font(name="Arial", size=20, bold=True, color=NAVY)
    for i, s in enumerate(steps, 4):
        ws.cell(i, 2, s).alignment = Alignment(wrap_text=True, vertical="top")
        ws.cell(i, 2).font = Font(name="Arial", size=11)
    c = ws.cell(len(steps) + 5, 2, "Free from adze.one. Copy it, change it, share it.")
    c.font, c.hyperlink = Font(name="Arial", size=10, color=TEAL), "https://adze.one/free/"


def head(ws, row, names, widths, inputs=0):
    """Teal headers mark columns to fill in, navy headers mark formulas."""
    for i, (n, w) in enumerate(zip(names, widths), 1):
        c = ws.cell(row, i, n)
        c.font = Font(name="Arial", bold=True, color="FFFFFF")
        c.fill = fill(TEAL if i <= inputs else NAVY)
        c.alignment = Alignment(wrap_text=True, vertical="center")
        ws.column_dimensions[L(i)].width = w
    ws.row_dimensions[row].height = 32
    ws.freeze_panes = ws.cell(row + 1, 1)


def fmt(ws, col, r1, r2, f):
    for r in range(r1, r2 + 1):
        ws[f"{col}{r}"].number_format = f


def setting(ws, row, label, value, f="General"):
    ws.cell(row, 1, label).font = Font(name="Arial", bold=True)
    c = ws.cell(row, 2, value)
    c.fill, c.number_format, c.alignment = fill(SAND), f, Alignment(horizontal="right")


def quiet():
    N, M = 2000, 300  # order rows, customers
    wb = Workbook()
    intro(wb.active, "Quiet Accounts Finder", [
        "1. On the Orders sheet, clear the sample rows and paste customer, order date and amount. Two years is ideal. It holds 2,000 orders and 300 customers.",
        "2. On the Call list sheet, set the date to the day you exported the orders.",
        "3. Read the Call list. It shows the 20 biggest customers who are past their usual gap between orders.",
        "4. The multiple decides how late counts as quiet. 1.5 means one and a half times the usual gap. Lower it for earlier warnings.",
        "Customers with fewer than three orders are left out, because two orders don't make a rhythm. Teal headers are yours to fill in. Navy headers are formulas.",
        "The sample companies and figures are made up."])
    o, c, q = wb.create_sheet("Orders"), wb.create_sheet("Customers"), wb.create_sheet("Call list", 1)
    head(o, 1, ["Customer", "Order date", "Amount", "Customer no."], [34, 14, 14, 14], 3)
    rnd = random.Random(4)
    rows = []
    for name, gap, quiet_days, amt in [
        ("Sample Co. Alder", 21, 58, 8200), ("Sample Co. Birch", 30, 12, 6400), ("Sample Co. Cedar", 90, 170, 31000),
        ("Sample Co. Dogwood", 14, 6, 2100), ("Sample Co. Elm", 45, 96, 12500), ("Sample Co. Fir", 60, 41, 9800),
        ("Sample Co. Hazel", 30, 49, 4300), ("Sample Co. Juniper", 180, 120, 52000)]:
        d = AS_OF - dt.timedelta(days=quiet_days)
        while d > AS_OF - dt.timedelta(days=700):
            rows.append((name, d, round(amt * rnd.uniform(.8, 1.2), -1)))
            d -= dt.timedelta(days=max(3, round(gap * rnd.uniform(.85, 1.15))))
    rows.append(("Sample Co. Larch", AS_OF - dt.timedelta(days=200), 5000))
    for r, row in enumerate(sorted(rows, key=lambda x: x[1]), 2):
        for i, v in enumerate(row, 1):
            o.cell(r, i, v)
    for r in range(2, N + 2):
        o[f"D{r}"] = f'=IF(A{r}="","",IF(COUNTIF(A$2:A{r},A{r})=1,MAX(D$1:D{r-1})+1,""))'
    fmt(o, "B", 2, N + 1, DATE); fmt(o, "C", 2, N + 1, MONEY)

    head(c, 1, ["Customer", "Orders", "First order", "Last order", "Usual gap (days)", "Days since last", "Past 12 months", "Status", "Rank"],
         [34, 10, 13, 13, 12, 12, 16, 16, 8])
    A, B, C = (f"Orders!${x}$2:${x}${N+1}" for x in "ABC")
    for r in range(2, M + 2):
        c[f"A{r}"] = f'=IFERROR(INDEX({A},MATCH(ROW()-1,Orders!$D$2:$D${N+1},0)),"")'
        c[f"B{r}"] = f'=IF(A{r}="","",COUNTIF({A},A{r}))'
        c[f"C{r}"] = f'=IF(A{r}="","",_xlfn.MINIFS({B},{A},A{r}))'
        c[f"D{r}"] = f'=IF(A{r}="","",_xlfn.MAXIFS({B},{A},A{r}))'
        c[f"E{r}"] = f'=IF(A{r}="","",IF(B{r}<3,"",ROUND((D{r}-C{r})/(B{r}-1),0)))'
        c[f"F{r}"] = f"=IF(A{r}=\"\",\"\",'Call list'!$B$3-D{r})"
        c[f"G{r}"] = f"=IF(A{r}=\"\",\"\",SUMIFS({C},{A},A{r},{B},\">\"&('Call list'!$B$3-365)))"
        c[f"H{r}"] = f"=IF(A{r}=\"\",\"\",IF(E{r}=\"\",\"Too few orders\",IF(F{r}>E{r}*'Call list'!$B$4,\"Quiet\",\"On rhythm\")))"
        c[f"I{r}"] = f'=IF(H{r}="Quiet",COUNTIFS(H$2:H${M+1},"Quiet",G$2:G${M+1},">"&G{r})+COUNTIFS(H$2:H{r},"Quiet",G$2:G{r},G{r}),"")'
    for x in "CD": fmt(c, x, 2, M + 1, DATE)
    fmt(c, "G", 2, M + 1, MONEY)

    q["A1"], q["A1"].font = "Call list", Font(name="Arial", size=18, bold=True, color=NAVY)
    setting(q, 3, "Orders exported on", AS_OF, DATE)
    setting(q, 4, "Quiet after this many usual gaps", 1.5)
    q["A5"], q["B5"] = "Quiet customers", f'=COUNTIF(Customers!H2:H{M+1},"Quiet")'
    q["A6"], q["B6"] = "What they bought in the past 12 months", f'=SUMIFS(Customers!G2:G{M+1},Customers!H2:H{M+1},"Quiet")'
    q["B6"].number_format = MONEY
    head(q, 8, ["Customer", "Past 12 months", "Usual gap (days)", "Days since last", "Last order", "Rep", "What they said"], [40, 16, 12, 12, 14, 20, 50])
    for i in (6, 7): q.cell(8, i).fill = fill(TEAL)
    for r in range(9, 29):
        for col, src in zip("ABCDE", "AGEFD"):
            q[f"{col}{r}"] = f'=IFERROR(INDEX(Customers!${src}$2:${src}${M+1},MATCH(ROW()-8,Customers!$I$2:$I${M+1},0)),"")'
        for col in "ABCDEFG": q[f"{col}{r}"].border = line
    fmt(q, "B", 9, 28, MONEY); fmt(q, "E", 9, 28, DATE)
    return wb


REASONS = [("No decision", "Reopen"), ("Timing", "Reopen"), ("Contact left", "Reopen"), ("Slow follow-up", "Reopen"),
           ("Price", "Review"), ("Poor fit", "Leave")]


def lost():
    N = 500
    wb = Workbook()
    intro(wb.active, "Lost Deal Review", [
        "1. On the Deals sheet, clear the sample rows and paste your biggest lost deals from the past year. Thirty is enough to see a pattern.",
        "2. Fill in the reason your CRM gives, using the dropdown.",
        "3. Read the last five emails and the final call notes. Pick the reason you believe in the next column.",
        "4. The sheet marks each deal Reopen, Review or Leave, based on the reason you found.",
        "5. The Summary sheet puts both sets of reasons side by side. Change what each reason leads to there if your business works differently.",
        "Teal headers are yours to fill in. Navy headers are formulas. The sample deals are made up."])
    s, d = wb.create_sheet("Summary"), wb.create_sheet("Deals", 1)
    head(d, 1, ["Deal", "Owner", "Amount", "Closed on", "Reason in the CRM", "Reason after reading", "What happened, in one line", "Next step"],
         [32, 14, 14, 13, 20, 20, 52, 14], 7)
    for r, row in enumerate([
        ("Sample deal 1", "Rep A", 42000, dt.date(2026, 9, 14), "Price", "No decision", "Stopped replying after the second quote."),
        ("Sample deal 2", "Rep B", 18500, dt.date(2026, 6, 2), "Price", "Price", "Showed us a lower quote for the same scope."),
        ("Sample deal 3", "Rep A", 67000, dt.date(2026, 3, 27), "Timing", "Timing", "Asked us to come back after their January budget."),
        ("Sample deal 4", "Rep C", 25000, dt.date(2026, 8, 5), "Price", "Slow follow-up", "Our quote took 11 days to go out."),
        ("Sample deal 5", "Rep B", 31000, dt.date(2026, 5, 19), "No decision", "Contact left", "The buyer changed jobs in May."),
        ("Sample deal 6", "Rep C", 12000, dt.date(2026, 10, 30), "Poor fit", "Poor fit", "Needed a certification we don't hold.")], 2):
        for i, v in enumerate(row, 1): d.cell(r, i, v)
    for r in range(2, N + 2):
        d[f"H{r}"] = f'=IF(F{r}="","",IFERROR(INDEX(Summary!$B$4:$B$9,MATCH(F{r},Summary!$A$4:$A$9,0)),""))'
    fmt(d, "C", 2, N + 1, MONEY); fmt(d, "D", 2, N + 1, DATE)
    dv = DataValidation(type="list", formula1="Summary!$A$4:$A$9", allow_blank=True)
    d.add_data_validation(dv); dv.add(f"E2:F{N+1}")
    d.conditional_formatting.add(f"H2:H{N+1}", FormulaRule(formula=['$H2="Reopen"'], font=Font(bold=True, color=TEAL)))

    s["A1"], s["A1"].font = "Summary", Font(name="Arial", size=18, bold=True, color=NAVY)
    head(s, 3, ["Reason", "Leads to", "Deals: CRM says", "Deals: you found", "Amount: CRM says", "Amount: you found"], [24, 14, 14, 14, 18, 18], 2)
    for r, (a, b) in enumerate(REASONS, 4):
        s[f"A{r}"], s[f"B{r}"] = a, b
        s[f"C{r}"] = f"=COUNTIF(Deals!$E$2:$E${N+1},A{r})"
        s[f"D{r}"] = f"=COUNTIF(Deals!$F$2:$F${N+1},A{r})"
        s[f"E{r}"] = f"=SUMIFS(Deals!$C$2:$C${N+1},Deals!$E$2:$E${N+1},A{r})"
        s[f"F{r}"] = f"=SUMIFS(Deals!$C$2:$C${N+1},Deals!$F$2:$F${N+1},A{r})"
    s["A10"] = "Total"
    for col in "CDEF":
        s[f"{col}10"] = f"=SUM({col}4:{col}9)"
    for col in "ABCDEF": s[f"{col}10"].font = Font(name="Arial", bold=True)
    for col in "EF": fmt(s, col, 4, 10, MONEY)
    dv2 = DataValidation(type="list", formula1='"Reopen,Review,Leave"'); s.add_data_validation(dv2); dv2.add("B4:B9")
    s["A12"], s["C12"], s["E12"] = "Worth reopening", f'=COUNTIF(Deals!$H$2:$H${N+1},"Reopen")', f'=SUMIFS(Deals!$C$2:$C${N+1},Deals!$H$2:$H${N+1},"Reopen")'
    s["E12"].number_format = MONEY
    for col in "ACE": s[f"{col}12"].font = Font(name="Arial", bold=True, color=TEAL)
    return wb


def monday():
    N, REPS = 1000, 30
    wb = Workbook()
    intro(wb.active, "Monday Sweep", [
        "1. On the Open deals sheet, clear the sample rows and paste your open deals from the CRM.",
        "2. On the By rep sheet, set the date to today and list your reps under Rep, spelled the way the CRM spells them.",
        "3. The Flag column marks deals with no next step, a next step date that has passed, or no activity for 14 days. You can change the 14.",
        "4. Filter the Flag column by rep and send each one their list before the Monday meeting.",
        "Teal headers are yours to fill in. Navy headers are formulas. The sample deals are made up."])
    d, s = wb.create_sheet("Open deals"), wb.create_sheet("By rep")
    head(d, 1, ["Deal", "Rep", "Amount", "Stage", "Next step", "Next step date", "Last activity", "Flag"], [30, 14, 14, 16, 36, 14, 14, 18], 7)
    day = lambda n: AS_OF + dt.timedelta(days=n)
    for r, row in enumerate([
        ("Sample deal 1", "Rep A", 24000, "Proposal", "Call to review quote", day(2), day(-3)),
        ("Sample deal 2", "Rep A", 51000, "Discovery", None, None, day(-6)),
        ("Sample deal 3", "Rep B", 17500, "Proposal", "Send revised terms", day(-9), day(-10)),
        ("Sample deal 4", "Rep B", 38000, "Negotiation", "Contract review", day(5), day(-21)),
        ("Sample deal 5", "Rep C", 9000, "Discovery", "Site visit", day(7), day(-1))], 2):
        for i, v in enumerate(row, 1): d.cell(r, i, v)
    for r in range(2, N + 2):
        d[f"H{r}"] = (f'=IF(A{r}="","",IF(OR(E{r}="",F{r}=""),"No next step",IF(F{r}<\'By rep\'!$B$3,"Date passed",'
                      f'IF(\'By rep\'!$B$3-G{r}>=\'By rep\'!$B$4,"Gone silent","OK"))))')
    fmt(d, "C", 2, N + 1, MONEY)
    for x in "FG": fmt(d, x, 2, N + 1, DATE)
    d.auto_filter.ref = f"A1:H{N+1}"
    d.conditional_formatting.add(f"H2:H{N+1}", FormulaRule(formula=['AND($H2<>"",$H2<>"OK")'], font=Font(bold=True, color="B3261E")))

    s["A1"], s["A1"].font = "By rep", Font(name="Arial", size=18, bold=True, color=NAVY)
    setting(s, 3, "Today", AS_OF, DATE)
    setting(s, 4, "Silent after this many days", 14)
    head(s, 6, ["Rep", "Open deals", "No next step", "Date passed", "Gone silent", "Amount flagged"], [30, 14, 14, 14, 14, 18], 1)
    rng = lambda x: f"'Open deals'!${x}$2:${x}${N+1}"
    for i in range(REPS):
        r = 7 + i
        if i < 3: s[f"A{r}"] = f"Rep {'ABC'[i]}"
        s[f"B{r}"] = f'=IF(A{r}="","",COUNTIF({rng("B")},A{r}))'
        for col, flag in zip("CDE", ("No next step", "Date passed", "Gone silent")):
            s[f"{col}{r}"] = f'=IF(A{r}="","",COUNTIFS({rng("B")},A{r},{rng("H")},"{flag}"))'
        s[f"F{r}"] = f'=IF(A{r}="","",SUMIFS({rng("C")},{rng("B")},A{r})-SUMIFS({rng("C")},{rng("B")},A{r},{rng("H")},"OK"))'
    fmt(s, "F", 7, 6 + REPS, MONEY)
    return wb


if __name__ == "__main__":
    os.makedirs("downloads", exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, make in (("quiet-accounts-finder", quiet), ("lost-deal-review", lost), ("monday-sweep", monday)):
            wb = make()
            for ws in wb:  # one typeface throughout
                for row in ws.iter_rows():
                    for c in row:
                        if c.font.name != "Arial": c.font = Font(name="Arial", size=10)
            wb.save(f"{tmp}/{name}.xlsx")
            subprocess.run(["soffice", "--headless", "--convert-to", "xlsx:Calc MS Excel 2007 XML", "--outdir", "downloads", f"{tmp}/{name}.xlsx"],
                           check=True, stdout=subprocess.DEVNULL)

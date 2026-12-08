"""Build public/onboarding/mastery-onboarding-data-template.xlsx (the TNA data template on the onboarding page).

usage: python3 scripts/make-onboarding-template.py   (needs openpyxl)
"""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parent.parent / "public" / "onboarding" / "mastery-onboarding-data-template.xlsx"
CORAL = PatternFill("solid", fgColor="FF6555")
INK = PatternFill("solid", fgColor="17161B")
CREAM = PatternFill("solid", fgColor="FFF8F1")
THIN = Side(style="thin", color="E6DED6")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
ROWS = 200  # rows prepared with borders / validation

SHEETS = [
    ("الموظفون", "كشف بيانات الموظفين الهيكلية: صف لكل موظف سيُسند له التدريب.",
     [("الاسم", 26), ("الرقم الوظيفي", 16), ("المسمى الوظيفي", 24), ("الإدارة", 20), ("المدير المباشر", 22),
      ("البريد الإلكتروني", 30), ("الجوال", 18), ("تاريخ التعيين", 16), ("المدينة", 16)]),
    ("الوصف الوظيفي", "بطاقة الوصف الوظيفي (Job description): صف لكل مسمى وظيفي.",
     [("المسمى الوظيفي", 24), ("الإدارة", 20), ("الهدف من الوظيفة", 40), ("المهام الرئيسية", 50), ("مؤشرات الأداء", 36)]),
    ("الجدارات", "ملف الجدارات والكفاءات (Competences) المطلوبة لكل وظيفة.",
     [("المسمى الوظيفي", 24), ("الجدارة", 30), ("النوع", 14), ("المستوى المطلوب (1-5)", 20), ("الأولوية", 14)]),
    ("تقييم KPIs (آخر 3 أشهر)", "تقييم الأداء الحالي: مؤشرات الأداء لآخر 3 أشهر لجميع الموظفين.",
     [("الرقم الوظيفي", 16), ("الاسم", 26), ("المؤشر", 30), ("المستهدف", 14), ("الشهر 1", 12), ("الشهر 2", 12),
      ("الشهر 3", 12), ("ملاحظات", 36)]),
]


def build() -> Workbook:
    wb = Workbook()
    wb.remove(wb.active)
    for title, note, cols in SHEETS:
        ws = wb.create_sheet(title)
        ws.sheet_view.rightToLeft = True
        ws.sheet_properties.tabColor = "FF6555"
        last = len(cols)
        ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=last)
        ws["A1"] = f"ماستري أكاديمي | الأعمال · {title}"
        ws["A1"].font = Font(name="Arial", size=14, bold=True, color="FFFFFF")
        ws["A1"].fill = INK
        ws["A1"].alignment = Alignment(horizontal="right", vertical="center")
        ws.row_dimensions[1].height = 30
        ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=last)
        ws["A2"] = f"{note} املؤوا الجدول ابتداءً من الصف 4 وأرسلوا الملف لمسؤول حسابكم."
        ws["A2"].font = Font(name="Arial", size=10, color="5A5A60")
        ws["A2"].fill = CREAM
        ws["A2"].alignment = Alignment(horizontal="right", vertical="center", wrap_text=True)
        ws.row_dimensions[2].height = 34
        for i, (name, width) in enumerate(cols, start=1):
            cell = ws.cell(row=3, column=i, value=name)
            cell.font = Font(name="Arial", size=11, bold=True, color="17161B")
            cell.fill = CORAL
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            cell.border = BORDER
            ws.column_dimensions[cell.column_letter].width = width
            for r in range(4, 4 + ROWS):
                c = ws.cell(row=r, column=i)
                c.border = BORDER
                c.alignment = Alignment(horizontal="right", vertical="top", wrap_text=width >= 36)
        ws.row_dimensions[3].height = 28
        ws.freeze_panes = "A4"
        names = [n for n, _ in cols]
        end = 3 + ROWS

        def col(name: str) -> str:
            return ws.cell(row=3, column=names.index(name) + 1).column_letter

        def add(dv: DataValidation, name: str) -> None:
            dv.add(f"{col(name)}4:{col(name)}{end}")
            ws.add_data_validation(dv)

        if "النوع" in names:
            add(DataValidation(type="list", formula1='"سلوكية,فنية"', allow_blank=True), "النوع")
        if "الأولوية" in names:
            add(DataValidation(type="list", formula1='"عالية,متوسطة,منخفضة"', allow_blank=True), "الأولوية")
        if "المستوى المطلوب (1-5)" in names:
            dv = DataValidation(type="whole", operator="between", formula1="1", formula2="5", allow_blank=True)
            dv.error, dv.errorTitle = "أدخلوا رقمًا من 1 إلى 5", "قيمة غير صحيحة"
            add(dv, "المستوى المطلوب (1-5)")
        if "تاريخ التعيين" in names:
            add(DataValidation(type="date", operator="greaterThan", formula1="1", allow_blank=True), "تاريخ التعيين")
            for r in range(4, end + 1):
                ws[f"{col('تاريخ التعيين')}{r}"].number_format = "yyyy-mm-dd"
        if "البريد الإلكتروني" in names:
            add(DataValidation(type="custom", formula1=f'ISNUMBER(FIND("@",{col("البريد الإلكتروني")}4))', allow_blank=True), "البريد الإلكتروني")
    return wb


if __name__ == "__main__":
    OUT.parent.mkdir(parents=True, exist_ok=True)
    build().save(OUT)
    print(OUT)

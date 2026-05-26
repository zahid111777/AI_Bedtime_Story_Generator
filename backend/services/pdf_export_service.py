import json
import io
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.units import inch, mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Frame, PageTemplate
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY


class PDFExportService:
    THEME_COLORS = {
        "adventure": "#F59E0B",
        "fantasy": "#7C3AED",
        "animals": "#10B981",
        "friendship": "#EC4899",
        "space": "#3B82F6",
        "underwater": "#06B6D4",
        "magic": "#8B5CF6",
        "mystery": "#6366F1",
        "humor": "#F97316",
    }

    @staticmethod
    def generate_pdf(story_data: dict) -> io.BytesIO:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A5,
            topMargin=20 * mm,
            bottomMargin=20 * mm,
            leftMargin=15 * mm,
            rightMargin=15 * mm,
        )

        theme_color = PDFExportService.THEME_COLORS.get(story_data.get("theme", ""), "#7C3AED")
        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            "StoryTitle",
            parent=styles["Title"],
            fontName="Times-Bold",
            fontSize=22,
            textColor=HexColor(theme_color),
            alignment=TA_CENTER,
            spaceAfter=12,
        )

        subtitle_style = ParagraphStyle(
            "Subtitle",
            parent=styles["Normal"],
            fontName="Times-Italic",
            fontSize=12,
            textColor=HexColor("#666666"),
            alignment=TA_CENTER,
            spaceAfter=6,
        )

        moral_style = ParagraphStyle(
            "Moral",
            parent=styles["Normal"],
            fontName="Times-Italic",
            fontSize=11,
            textColor=HexColor(theme_color),
            alignment=TA_CENTER,
            spaceAfter=20,
        )

        scene_style = ParagraphStyle(
            "Scene",
            parent=styles["Normal"],
            fontName="Times-Italic",
            fontSize=9,
            textColor=HexColor("#888888"),
            alignment=TA_CENTER,
            spaceAfter=10,
            borderWidth=1,
            borderColor=HexColor(theme_color),
            borderPadding=6,
        )

        body_style = ParagraphStyle(
            "StoryBody",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=11,
            leading=16,
            alignment=TA_JUSTIFY,
            spaceAfter=8,
        )

        page_num_style = ParagraphStyle(
            "PageNum",
            parent=styles["Normal"],
            fontName="Times-Roman",
            fontSize=9,
            textColor=HexColor("#999999"),
            alignment=TA_CENTER,
        )

        footer_style = ParagraphStyle(
            "Footer",
            parent=styles["Normal"],
            fontName="Times-Italic",
            fontSize=9,
            textColor=HexColor(theme_color),
            alignment=TA_CENTER,
        )

        elements = []

        # Title Page
        elements.append(Spacer(1, 40))
        elements.append(Paragraph(story_data.get("title", "A Bedtime Story"), title_style))
        elements.append(Spacer(1, 10))

        child_name = story_data.get("child_name", "a special child")
        elements.append(Paragraph(f"A story created just for {child_name}", subtitle_style))
        elements.append(Spacer(1, 10))
        elements.append(Paragraph(f"Moral: {story_data.get('moral_lesson', '')}", moral_style))
        elements.append(Spacer(1, 10))

        # Parse pages
        pages = story_data.get("pages", [])
        if isinstance(pages, str):
            try:
                pages = json.loads(pages)
            except json.JSONDecodeError:
                pages = [{"page_number": 1, "text": story_data.get("full_text", ""), "scene_description": ""}]

        for page in pages:
            elements.append(Spacer(1, 15))

            scene_desc = page.get("scene_description", "")
            if scene_desc:
                elements.append(Paragraph(f"~ {scene_desc} ~", scene_style))

            text = page.get("text", "")
            paragraphs = text.split("\n\n")
            for para in paragraphs:
                para = para.strip()
                if para:
                    # Escape XML special chars for reportlab
                    para = para.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                    elements.append(Paragraph(para, body_style))

            page_num = page.get("page_number", "")
            elements.append(Paragraph(f"— {page_num} —", page_num_style))

        # Footer
        elements.append(Spacer(1, 30))
        elements.append(Paragraph(f"A story created just for {child_name} 🌙", footer_style))

        doc.build(elements)
        buffer.seek(0)
        return buffer

from io import BytesIO
from typing import Any, Dict, List

from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract text from uploaded PDF resume bytes using pypdf."""
    reader = PdfReader(BytesIO(pdf_bytes))
    chunks: List[str] = []
    for page in reader.pages:
        text = page.extract_text() or ""
        if text.strip():
            chunks.append(text.strip())
    return "\n\n".join(chunks)


def generate_resume_pdf(resume: Dict[str, Any]) -> bytes:
    """Generate an ATS-friendly multi-template PDF resume using ReportLab."""
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=LETTER,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.55 * inch,
        bottomMargin=0.55 * inch,
    )

    template_id = resume.get("template_id", "executive_navy")
    if template_id == "modern_linear":
        accent = colors.HexColor("#4F46E5")
        heading_color = colors.HexColor("#1E1B4B")
    elif template_id == "ats_classic":
        accent = colors.HexColor("#111827")
        heading_color = colors.HexColor("#111827")
    else:  # executive_navy
        accent = colors.HexColor("#0F172A")
        heading_color = colors.HexColor("#1D4ED8")

    styles = getSampleStyleSheet()
    name_style = ParagraphStyle(
        "NameStyle",
        parent=styles["Heading1"],
        fontSize=20,
        leading=24,
        textColor=accent,
        spaceAfter=4,
    )
    contact_style = ParagraphStyle(
        "ContactStyle",
        parent=styles["Normal"],
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor("#475569"),
        spaceAfter=10,
    )
    section_style = ParagraphStyle(
        "SectionStyle",
        parent=styles["Heading2"],
        fontSize=11,
        leading=14,
        textColor=heading_color,
        spaceBefore=10,
        spaceAfter=4,
    )
    body_style = ParagraphStyle(
        "BodyStyle",
        parent=styles["Normal"],
        fontSize=9.8,
        leading=13.5,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=4,
    )
    subhead_style = ParagraphStyle(
        "SubheadStyle",
        parent=styles["Normal"],
        fontSize=10,
        leading=13.5,
        textColor=colors.HexColor("#0F172A"),
        spaceBefore=4,
        spaceAfter=2,
    )

    story: List[Any] = []
    full_name = resume.get("full_name") or "Candidate Name"
    contact_parts = [
        p for p in [resume.get("email"), resume.get("phone"), resume.get("location")] if p
    ]
    story.append(Paragraph(full_name, name_style))
    story.append(Paragraph("  |  ".join(contact_parts) or "TalentOrbit AI Candidate Profile", contact_style))
    story.append(HRFlowable(width="100%", thickness=1.2, color=accent, spaceAfter=8))

    if resume.get("career_objective"):
        story.append(Paragraph("PROFESSIONAL SUMMARY", section_style))
        story.append(Paragraph(resume["career_objective"], body_style))

    tech_skills = resume.get("technical_skills") or []
    soft_skills = resume.get("soft_skills") or []
    if tech_skills or soft_skills:
        story.append(Paragraph("SKILLS", section_style))
        if tech_skills:
            story.append(Paragraph(f"<b>Technical:</b> {', '.join(tech_skills)}", body_style))
        if soft_skills:
            story.append(Paragraph(f"<b>Soft Skills:</b> {', '.join(soft_skills)}", body_style))

    experience = (resume.get("work_experience") or []) + (resume.get("internships") or [])
    if experience:
        story.append(Paragraph("EXPERIENCE & INTERNSHIPS", section_style))
        for item in experience:
            if not isinstance(item, dict):
                continue
            title = item.get("role") or item.get("title") or "Role"
            org = item.get("company") or item.get("organization") or ""
            period = item.get("duration") or item.get("period") or ""
            header = f"<b>{title}</b>" + (f" — {org}" if org else "") + (f" ({period})" if period else "")
            story.append(Paragraph(header, subhead_style))
            if item.get("description"):
                story.append(Paragraph(f"• {item['description']}", body_style))

    projects = resume.get("projects") or []
    if projects:
        story.append(Paragraph("KEY PROJECTS", section_style))
        for proj in projects:
            if not isinstance(proj, dict):
                continue
            p_title = proj.get("title") or "Project"
            stack = ", ".join(proj.get("tech_stack") or []) if isinstance(proj.get("tech_stack"), list) else proj.get("tech_stack", "")
            header = f"<b>{p_title}</b>" + (f" | <i>{stack}</i>" if stack else "")
            story.append(Paragraph(header, subhead_style))
            if proj.get("description"):
                story.append(Paragraph(f"• {proj['description']}", body_style))

    education = resume.get("education") or []
    if education:
        story.append(Paragraph("EDUCATION", section_style))
        for edu in education:
            if not isinstance(edu, dict):
                continue
            deg = edu.get("degree") or "Degree"
            inst = edu.get("institution") or edu.get("college") or ""
            yr = edu.get("graduation_year") or edu.get("year") or ""
            story.append(Paragraph(f"<b>{deg}</b> — {inst} ({yr})", body_style))

    certs = resume.get("certifications") or []
    if certs:
        story.append(Paragraph("CERTIFICATIONS", section_style))
        story.append(Paragraph("• " + "<br/>• ".join(str(c) for c in certs), body_style))

    achievements = resume.get("achievements") or []
    if achievements:
        story.append(Paragraph("ACHIEVEMENTS", section_style))
        story.append(Paragraph("• " + "<br/>• ".join(str(a) for a in achievements), body_style))

    story.append(Spacer(1, 6))
    doc.build(story)
    return buffer.getvalue()

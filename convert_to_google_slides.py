#!/usr/bin/env python3
"""
سكريبت لتحويل PRESENTATION.md إلى Google Slides
يستخدم Google Slides API لإنشاء العرض تلقائياً
"""

import re
import os
from typing import List, Dict
import json

def parse_markdown_slides(md_file: str) -> List[Dict[str, str]]:
    """
    تحليل ملف Markdown واستخراج الشرائح
    """
    with open(md_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    slides = []
    
    # البحث عن جميع الشرائح باستخدام نمط "### Slide X:"
    slide_pattern = r'### Slide (\d+):\s*(.*?)(?=### Slide \d+:|$)'
    matches = re.finditer(slide_pattern, content, re.DOTALL)
    
    for match in matches:
        slide_num = int(match.group(1))
        slide_title = match.group(2).strip().split('\n')[0] if match.group(2) else f"Slide {slide_num}"
        slide_content = match.group(2).strip()
        
        # تنظيف المحتوى من Markdown syntax
        cleaned_content = clean_markdown(slide_content)
        
        slides.append({
            'number': slide_num,
            'title': slide_title,
            'content': cleaned_content,
            'raw_content': slide_content
        })
    
    return slides

def clean_markdown(text: str) -> str:
    """
    تنظيف النص من Markdown syntax وتحويله إلى نص عادي
    """
    # إزالة العناوين
    text = re.sub(r'^#+\s*', '', text, flags=re.MULTILINE)
    
    # إزالة Bold/Italic markers
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)
    text = re.sub(r'\*(.*?)\*', r'\1', text)
    
    # إزالة code blocks
    text = re.sub(r'```[\s\S]*?```', '', text)
    
    # إزالة links
    text = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', text)
    
    # تنظيف الأسطر الفارغة
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    return text.strip()

def create_google_slides_script(slides: List[Dict[str, str]], output_file: str = 'create_slides.py'):
    """
    إنشاء سكريبت Python يستخدم Google Slides API
    """
    script_content = f'''#!/usr/bin/env python3
"""
سكريبت لإنشاء Google Slides من الشرائح المحللة
يتطلب: pip install google-api-python-client google-auth-httplib2 google-auth-oauthlib
"""

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
import json

# بيانات الشرائح
SLIDES_DATA = {json.dumps(slides, ensure_ascii=False, indent=2)}

def create_slides_presentation():
    """
    إنشاء عرض Google Slides جديد
    """
    # TODO: إعداد OAuth credentials
    # راجع: https://developers.google.com/slides/quickstart/python
    
    try:
        # إنشاء خدمة Google Slides
        # service = build('slides', 'v1', credentials=creds)
        
        # إنشاء عرض جديد
        # presentation = service.presentations().create(body={{
        #     'title': 'Sila - نظام إدارة مشاريع التخرج الجامعية'
        # }}).execute()
        
        # presentation_id = presentation.get('presentationId')
        
        print("=" * 60)
        print("تعليمات إنشاء Google Slides:")
        print("=" * 60)
        print("\\n1. افتح: https://developers.google.com/slides/quickstart/python")
        print("2. اضغط 'Enable the Google Slides API'")
        print("3. أنشئ OAuth 2.0 credentials")
        print("4. حمّل credentials.json في نفس المجلد")
        print("5. شغّل: python {output_file}")
        print("\\nأو استخدم الطريقة اليدوية أدناه...")
        print("=" * 60)
        
        # طباعة الشرائح للنسخ اليدوي
        print("\\n" + "=" * 60)
        print("محتوى الشرائح للنسخ اليدوي:")
        print("=" * 60)
        
        for slide in SLIDES_DATA:
            print(f"\\n--- Slide {{slide['number']}}: {{slide['title']}} ---")
            print(slide['content'])
            print("\\n" + "-" * 60)
        
    except Exception as e:
        print(f"خطأ: {{e}}")
        print("\\nاستخدم الطريقة اليدوية أدناه")

if __name__ == '__main__':
    create_slides_presentation()
'''
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(script_content)
    
    print(f"✅ تم إنشاء سكريبت: {output_file}")

def create_manual_guide(slides: List[Dict[str, str]], output_file: str = 'GOOGLE_SLIDES_GUIDE.md'):
    """
    إنشاء دليل للتحويل اليدوي
    """
    guide = f"""# دليل تحويل العرض إلى Google Slides

## الطريقة السريعة (الموصى بها)

### الخطوة 1: استخدام Marp (الأسهل)

```bash
# تثبيت Marp
npm install -g @marp-team/marp-cli

# تحويل إلى PDF
marp PRESENTATION.md --pdf --allow-local-files

# أو تحويل إلى HTML
marp PRESENTATION.md --html --allow-local-files
```

ثم:
1. افتح PDF/HTML في Google Drive
2. اضغط بزر الماوس الأيمن → Open with → Google Slides
3. سيتم تحويله تلقائياً

---

## الطريقة اليدوية (للتحكم الكامل)

### الخطوة 1: إنشاء عرض جديد
1. افتح https://slides.google.com
2. اضغط "Blank" لإنشاء عرض جديد
3. اسم العرض: "Sila - نظام إدارة مشاريع التخرج الجامعية"

### الخطوة 2: إضافة الشرائح

"""
    
    for slide in slides:
        guide += f"""
#### Slide {slide['number']}: {slide['title']}

**العنوان الرئيسي:**
{slide['title']}

**المحتوى:**
{slide['content'][:500]}...

---

"""
    
    guide += """
### الخطوة 3: إضافة المخططات

للمخططات Mermaid:
1. افتح https://mermaid.live/
2. انسخ كود Mermaid من PRESENTATION.md
3. اضغط "Actions" → "Download PNG"
4. أضف الصورة إلى الشريحة المناسبة

---

## نصائح مهمة

1. **التنسيق**: استخدم Themes في Google Slides للحصول على مظهر احترافي
2. **الخطوط**: تأكد من دعم الخطوط العربية
3. **المخططات**: أضف المخططات كصور من mermaid.live
4. **الألوان**: استخدم ألوان متناسقة مع هوية المشروع

---

## عدد الشرائح: """ + str(len(slides)) + """

تم إعداد هذا الدليل تلقائياً من PRESENTATION.md
"""
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(guide)
    
    print(f"✅ تم إنشاء دليل: {output_file}")

def create_html_version(slides: List[Dict[str, str]], output_file: str = 'presentation.html'):
    """
    إنشاء نسخة HTML يمكن استيرادها
    """
    html_content = """<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sila - نظام إدارة مشاريع التخرج الجامعية</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .slide {
            background: white;
            margin: 20px auto;
            padding: 40px;
            max-width: 1200px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            page-break-after: always;
        }
        .slide h1 {
            color: #1a73e8;
            border-bottom: 3px solid #1a73e8;
            padding-bottom: 10px;
        }
        .slide h2 {
            color: #34a853;
            margin-top: 30px;
        }
        .slide h3 {
            color: #ea4335;
        }
        .slide ul, .slide ol {
            line-height: 1.8;
        }
        .slide-number {
            position: absolute;
            top: 20px;
            right: 20px;
            color: #999;
            font-size: 14px;
        }
        @media print {
            .slide {
                page-break-after: always;
            }
        }
    </style>
</head>
<body>
"""
    
    for slide in slides:
        html_content += f"""
    <div class="slide">
        <div class="slide-number">Slide {slide['number']}</div>
        <h1>{slide['title']}</h1>
        <div class="content">
{format_slide_content(slide['raw_content'])}
        </div>
    </div>
"""
    
    html_content += """
</body>
</html>
"""
    
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(html_content)
    
    print(f"✅ تم إنشاء نسخة HTML: {output_file}")
    print("   يمكنك فتحها في المتصفح ثم طباعتها كـ PDF")

def format_slide_content(content: str) -> str:
    """
    تنسيق محتوى الشريحة للـ HTML
    """
    # تحويل Markdown إلى HTML بسيط
    html = content
    
    # العناوين
    html = re.sub(r'^# (.*?)$', r'<h1>\1</h1>', html, flags=re.MULTILINE)
    html = re.sub(r'^## (.*?)$', r'<h2>\1</h2>', html, flags=re.MULTILINE)
    html = re.sub(r'^### (.*?)$', r'<h3>\1</h3>', html, flags=re.MULTILINE)
    
    # Bold
    html = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', html)
    
    # Lists
    html = re.sub(r'^- (.*?)$', r'<li>\1</li>', html, flags=re.MULTILINE)
    html = re.sub(r'^(\d+)\. (.*?)$', r'<li>\2</li>', html, flags=re.MULTILINE)
    
    # Paragraphs
    lines = html.split('\n')
    formatted_lines = []
    in_list = False
    
    for line in lines:
        if line.strip().startswith('<li>'):
            if not in_list:
                formatted_lines.append('<ul>')
                in_list = True
            formatted_lines.append(line)
        elif line.strip() and not line.strip().startswith('<'):
            if in_list:
                formatted_lines.append('</ul>')
                in_list = False
            formatted_lines.append(f'<p>{line.strip()}</p>')
        else:
            if in_list and not line.strip():
                formatted_lines.append('</ul>')
                in_list = False
            formatted_lines.append(line)
    
    if in_list:
        formatted_lines.append('</ul>')
    
    return '\n'.join(formatted_lines)

def main():
    """
    الدالة الرئيسية
    """
    md_file = 'PRESENTATION.md'
    
    if not os.path.exists(md_file):
        print(f"❌ ملف {md_file} غير موجود!")
        return
    
    print("🔄 جاري تحليل ملف PRESENTATION.md...")
    slides = parse_markdown_slides(md_file)
    
    print(f"✅ تم العثور على {len(slides)} شريحة")
    
    # إنشاء الملفات المختلفة
    print("\n📝 جاري إنشاء الملفات...")
    create_manual_guide(slides)
    create_html_version(slides)
    create_google_slides_script(slides)
    
    print("\n✅ تم الانتهاء!")
    print("\nالملفات المُنشأة:")
    print("  1. GOOGLE_SLIDES_GUIDE.md - دليل التحويل اليدوي")
    print("  2. presentation.html - نسخة HTML")
    print("  3. create_slides.py - سكريبت Python (يتطلب إعداد API)")
    print("\n💡 الطريقة الأسهل: استخدم presentation.html")

if __name__ == '__main__':
    main()




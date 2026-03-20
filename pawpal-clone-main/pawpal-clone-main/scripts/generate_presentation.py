import os
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_PARAGRAPH_ALIGNMENT
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / 'outputs'
IMAGES_DIR = OUT_DIR / 'images'
OUT_DIR.mkdir(parents=True, exist_ok=True)
IMAGES_DIR.mkdir(parents=True, exist_ok=True)

# Helper to draw a simple box with text
def draw_boxed_diagram(path: Path, boxes, arrows, size=(1200, 700), bg=(255,255,255)):
    img = Image.new('RGB', size, color=bg)
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.load_default()
    except Exception:
        font = None

    for b in boxes:
        x,y,w,h,label = b
        draw.rectangle([x,y,x+w,y+h], outline='black', width=2)
        if font:
            draw.text((x+8,y+8), label, fill='black', font=font)
        else:
            draw.text((x+8,y+8), label, fill='black')

    for a in arrows:
        (x1,y1),(x2,y2) = a
        draw.line([x1,y1,x2,y2], fill='black', width=3)
        # arrow head
        # simple triangle
        draw.polygon([(x2,y2),(x2-8,y2-10),(x2+8,y2-10)], fill='black')

    img.save(path)

# Create architecture diagram
arch_path = IMAGES_DIR / 'architecture_diagram.png'
boxes = [
    (50,50,300,100,'Browser (React + Vite)'),
    (400,50,300,100,'AuthContext\nProtectedRoute'),
    (50,200,300,120,'UI Components\ncomponents/* pages/*'),
    (400,200,300,120,'Firebase\nAuth / Firestore / Storage'),
]
arrows = [((200,150),(400,100)), ((200,260),(400,260)), ((550,150),(400,150))]
# arrows expected as pairs
arrows = [((350,100),(400,100)), ((200,150),(200,200)), ((550,200),(400,260))]
# draw
draw_boxed_diagram(arch_path, boxes, arrows)

# Create component map
comp_path = IMAGES_DIR / 'component_map.png'
boxes = [
    (50,50,200,80,'Entry\nmain.tsx'),
    (300,50,300,120,'App.tsx\nRouting + Theme + QueryClient'),
    (50,180,240,120,'contexts/\nAuthContext'),
    (320,200,260,120,'lib/\nfirebase.ts\nposts.ts\nstorage.ts'),
    (50,340,220,80,'pages/\nIndex/Profile/Discover'),
    (320,360,260,80,'components/\nfeed / auth / post-creation'),
]
arrows = [((150,130),(300,110)), ((150,260),(320,260)), ((450,240),(420,260))]
draw_boxed_diagram(comp_path, boxes, arrows)

# Build presentation
prs = Presentation()

# Title slide
slide_layout = prs.slide_layouts[0]
slide = prs.slides.add_slide(slide_layout)
slide.shapes.title.text = 'PawPal — Mini Project Architecture'
subtitle = slide.placeholders[1]
subtitle.text = 'React + TypeScript + Firebase (Auth/Firestore/Storage)'
slide.notes_slide.notes_text_frame.text = 'Intro: quick one-line summary and goal of the presentation.'

# Slide helper to add bullets and speaker notes
def add_bullet_slide(title, bullets, notes=None, image_path=None):
    layout = prs.slide_layouts[1]
    s = prs.slides.add_slide(layout)
    s.shapes.title.text = title
    body = s.shapes.placeholders[1].text_frame
    body.clear()
    for i, b in enumerate(bullets):
        p = body.add_paragraph() if i>0 else body.paragraphs[0]
        p.text = b
        p.level = 0
        p.font.size = Pt(16)
    if notes:
        s.notes_slide.notes_text_frame.text = notes
    if image_path and image_path.exists():
        left = Inches(5.5)
        top = Inches(1)
        pic = s.shapes.add_picture(str(image_path), left, top, width=Inches(4))

# Tech stack slide
add_bullet_slide(
    'Tech stack',
    ['TypeScript, React, Vite', 'Material-UI (MUI)', 'Firebase: Auth/Firestore/Storage', '@tanstack/react-query'],
    notes='Mention reasons: Firebase for rapid dev + realtime features.'
)

# Architecture slide with image
add_bullet_slide(
    'High-level architecture',
    ['Client SPA with protected routes', 'AuthContext centralizes user state', 'Firestore + Storage for data and media'],
    notes='Walk through login -> create post -> feed update',
    image_path=arch_path
)

# Component map
add_bullet_slide(
    'Component map',
    ['Entry: main.tsx -> App.tsx', 'Contexts: AuthContext, ColorMode', 'Libs: src/lib for firebase helpers'],
    notes='Point to code: src/App.tsx, src/contexts/AuthContext.tsx, src/lib/posts.ts',
    image_path=comp_path
)

# Data flows slide
add_bullet_slide(
    'Data flows',
    ['Auth state -> ProtectedRoute gating', 'createPost: upload to Storage -> add Firestore doc', 'Feed: subscribeFeedPosts for realtime updates'],
    notes='Explain subscribe vs fetch and timestamp conversion (toDate)'
)

# Dev workflow
add_bullet_slide(
    'Dev workflow',
    ['npm install', 'npm run dev (Vite)', 'npx tsc --noEmit + npm run lint'],
    notes='Show where env vars are validated: src/lib/firebase.ts'
)

# Demo plan
add_bullet_slide(
    'Demo plan',
    ['Sign in (email or Google)', 'Create a post (image+caption)', 'Like/comment and view profile'],
    notes='Steps to reproduce demo – ensure env vars are set and Firebase configured'
)

# Next steps
add_bullet_slide(
    'Next steps & extensions',
    ['Messaging, Push notifications, Map-based search', 'Add tests + CI, Firestore security rules'],
    notes='Pick 1-2 items for your mini project extension and estimate effort'
)

# Add image-only slide for diagrams
slide = prs.slides.add_slide(prs.slide_layouts[5])
if arch_path.exists():
    slide.shapes.add_picture(str(arch_path), Inches(0.5), Inches(1), width=Inches(9))
    slide.notes_slide.notes_text_frame.text = 'Architecture diagram: boxes show major subsystems and their relationships.'

slide = prs.slides.add_slide(prs.slide_layouts[5])
if comp_path.exists():
    slide.shapes.add_picture(str(comp_path), Inches(0.5), Inches(1), width=Inches(9))
    slide.notes_slide.notes_text_frame.text = 'Component map: file-level mapping to responsibilities.'

out_path = OUT_DIR / 'PawPal_Presentation.pptx'
prs.save(str(out_path))
print('Created presentation:', out_path)

This folder contains a small utility to generate a presentation and simple architecture diagrams for the PawPal project.

Requirements
- Python 3.8+
- pip
- The script uses `python-pptx` and `Pillow`.

Install dependencies
```powershell
python -m pip install python-pptx Pillow
```

Run
```powershell
python scripts/generate_presentation.py
```

Output
- `outputs/PawPal_Presentation.pptx`
- `outputs/images/architecture_diagram.png`
- `outputs/images/component_map.png`

Notes
- The generated diagrams are simple box-and-arrow PNGs for use in slides; you may replace them with hand-drawn or designer assets.

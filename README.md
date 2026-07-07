# 🔗 Interactive SVG Flowchart Builder & Diagram Studio

> Vector flowchart diagram builder. Reposition elements cards on canvas via mouse drag, customize fill colors and text labels, connect parent nodes paths, and export raw XML SVG blocks.

**Flowchart Studio** is a zero-dependency, pure client-side utility designed to handle diagramming. It manages dynamic SVG elements lists (Process boxes, Decision diamonds, capsule Terminators), draws connect path coordinates links, overlays active outline selections highlights, and serializes clean SVG files.

---

## ⭐ Why Star This Project?
If you're mapping processes workflows, drafting database diagrams, or compiling clean inline SVG flowcharts, **please give it a star!** Your star helps show appreciation and keeps the repository active.

---

## ✨ Features

- 🔗 **Interactive Vector Drawing Canvas**: Click to add Process steps (rect), Decision logs (polygon), or Terminators cap capsules (rounded rect).
- ⚙️ **Draggable Node Handles**: Reposition flowchart boxes coordinates directly inside coordinate grid bounds.
- 🚀 **Dynamic Connection Links**: Click connector tool, click starting node A, then target node B to draw linking lines indicators automatically.
- 📋 **SVG Code Exporter**: One-click action to copy serialized, clean `<svg>` blocks.
- 🔒 **100% Client-Side**: Safe details parameters. All coordinates math runs inside the browser viewports.

---

## 🚀 Quick Start (Run Locally)

Since Flowchart Studio is a static single-page app, you can run it locally in seconds:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/bruh74392-collab/svg-flowchart-builder.git
   cd svg-flowchart-builder
   ```

2. **Open in browser**:
   Simply open `index.html` directly in your browser:
   ```bash
   # On macOS
   open index.html
   ```

3. **Or run with a local server (Optional)**:
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000`.

---

## 🛠️ Built With

- **HTML5 native SVG namespace APIs (`createElementNS`)**: Vector element graphs creation.
- **Vanilla ES6+ JavaScript**: Client mouse coordinates listeners.

---

## 📄 License

MIT License. Feel free to modify and share!

// App State
let state = {
  nodes: [
    { id: 'n1', type: 'terminator', label: 'START', x: 110, y: 30, color: '#3b82f6' },
    { id: 'n2', type: 'process', label: 'Process Steps', x: 100, y: 120, color: '#10b981' },
    { id: 'n3', type: 'terminator', label: 'END', x: 110, y: 220, color: '#3b82f6' }
  ],
  connections: [
    { from: 'n1', to: 'n2' },
    { from: 'n2', to: 'n3' }
  ],
  selectedId: null,
  isConnecting: false,
  connectFromId: null
};

// DOM Elements
const btnAddRect = document.getElementById('btn-add-rect');
const btnAddDiamond = document.getElementById('btn-add-diamond');
const btnAddCircle = document.getElementById('btn-add-circle');
const btnAddConnection = document.getElementById('btn-add-connection');

const inspectorFields = document.getElementById('inspector-fields');
const lblInspectorTitle = document.getElementById('lbl-inspector-title');
const inpNodeLabel = document.getElementById('inp-node-label');
const inpNodeColor = document.getElementById('inp-node-color');
const btnDeleteNode = document.getElementById('btn-delete-node');

const svgCanvas = document.getElementById('svg-canvas');
const connectionsGroup = document.getElementById('connections-group');
const shapesGroup = document.getElementById('shapes-group');

const codeOutput = document.getElementById('code-output');
const btnCopy = document.getElementById('btn-copy');

const copyToast = document.getElementById('copy-toast');
const githubLink = document.getElementById('github-link');

// Set GitHub Link dynamically
if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
  const parts = window.location.pathname.split('/');
  if (parts.length >= 2) {
    const repoName = parts[1];
    githubLink.href = `https://github.com/${window.location.hostname.split('.')[0]}/${repoName}`;
  }
}

// Initialize
initListeners();
rebuildAll();

function initListeners() {
  // Add Shapes
  btnAddRect.addEventListener('click', () => addNode('process', 'New Process'));
  btnAddDiamond.addEventListener('click', () => addNode('decision', 'Decision?'));
  btnAddCircle.addEventListener('click', () => addNode('terminator', 'Terminator'));

  // Link Connector tool
  btnAddConnection.addEventListener('click', () => {
    state.isConnecting = true;
    state.connectFromId = null;
    btnAddConnection.textContent = 'Select Source Node...';
    btnAddConnection.classList.add('active');
  });

  // Inspector inputs
  inpNodeLabel.addEventListener('input', (e) => {
    if (state.selectedId) {
      const node = state.nodes.find(n => n.id === state.selectedId);
      if (node) {
        node.label = e.target.value;
        rebuildAll();
      }
    }
  });

  inpNodeColor.addEventListener('input', (e) => {
    if (state.selectedId) {
      const node = state.nodes.find(n => n.id === state.selectedId);
      if (node) {
        node.color = e.target.value;
        rebuildAll();
      }
    }
  });

  btnDeleteNode.addEventListener('click', () => {
    if (state.selectedId) {
      state.nodes = state.nodes.filter(n => n.id !== state.selectedId);
      // Remove links associated
      state.connections = state.connections.filter(c => c.from !== state.selectedId && c.to !== state.selectedId);
      state.selectedId = null;
      rebuildAll();
    }
  });

  btnCopy.addEventListener('click', copySnippetCode);
}

function addNode(type, label) {
  const nextId = 'n' + (state.nodes.length > 0 ? Math.max(...state.nodes.map(n => parseInt(n.id.replace('n', '')))) + 1 : 1);
  state.nodes.push({
    id: nextId,
    type: type,
    label: label,
    x: 100,
    y: 100,
    color: type === 'process' ? '#10b981' : type === 'decision' ? '#f59e0b' : '#3b82f6'
  });
  state.selectedId = nextId;
  rebuildAll();
}

// Complete builder
function rebuildAll() {
  renderCanvas();
  updateInspector();
  compileSnippet();
}

function updateInspector() {
  if (state.selectedId) {
    const node = state.nodes.find(n => n.id === state.selectedId);
    if (node) {
      lblInspectorTitle.textContent = `Editing Element ${node.id.toUpperCase()}`;
      inpNodeLabel.value = node.label;
      inpNodeColor.value = node.color;
      inspectorFields.classList.remove('hidden');
      return;
    }
  }
  
  lblInspectorTitle.textContent = 'No element selected';
  inspectorFields.classList.add('hidden');
}

function renderCanvas() {
  shapesGroup.innerHTML = '';
  connectionsGroup.innerHTML = '';
  
  // 1. Render Connections links
  state.connections.forEach(c => {
    const nFrom = state.nodes.find(n => n.id === c.from);
    const nTo = state.nodes.find(n => n.id === c.to);
    
    if (nFrom && nTo) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      
      // Calculate center offsets coordinates based on shape geometries
      const offsetFrom = getShapeDimensions(nFrom);
      const offsetTo = getShapeDimensions(nTo);
      
      const fx = nFrom.x + offsetFrom.cx;
      const fy = nFrom.y + offsetFrom.cy;
      const tx = nTo.x + offsetTo.cx;
      const ty = nTo.y + offsetTo.cy;
      
      // Basic straight connection line
      path.setAttribute('d', `M ${fx} ${fy} L ${tx} ${ty}`);
      path.setAttribute('stroke', '#3b82f6');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('fill', 'none');
      path.setAttribute('marker-end', 'url(#arrow)');
      
      connectionsGroup.appendChild(path);
    }
  });

  // 2. Render Nodes
  state.nodes.forEach(node => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute('class', `flowchart-element ${state.selectedId === node.id ? 'active' : ''}`);
    g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
    
    const dims = getShapeDimensions(node);
    
    // Add shape element
    let shape = null;
    if (node.type === 'process') {
      shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      shape.setAttribute('width', dims.w);
      shape.setAttribute('height', dims.h);
      shape.setAttribute('rx', '6');
    } else if (node.type === 'decision') {
      shape = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      shape.setAttribute('points', `60,0 120,25 60,50 0,25`);
    } else if (node.type === 'terminator') {
      shape = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      shape.setAttribute('width', dims.w);
      shape.setAttribute('height', dims.h);
      shape.setAttribute('rx', '18');
    }
    
    if (shape) {
      shape.setAttribute('class', 'shape-graphic');
      shape.setAttribute('fill', node.color);
      shape.setAttribute('stroke', '#1e1e30');
      shape.setAttribute('stroke-width', '1.5');
      g.appendChild(shape);
    }
    
    // Add Text label element
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute('x', dims.cx);
    text.setAttribute('y', dims.cy);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('fill', '#ffffff');
    text.setAttribute('style', 'font-family: sans-serif; font-size: 11px; font-weight: 600; pointer-events: none; user-select: none;');
    text.textContent = node.label;
    g.appendChild(text);
    
    // Mouse dragging and selection triggers
    g.addEventListener('mousedown', (e) => {
      e.preventDefault();
      
      // Node selection check
      if (state.isConnecting) {
        if (!state.connectFromId) {
          state.connectFromId = node.id;
          btnAddConnection.textContent = 'Select Target Node...';
        } else if (state.connectFromId !== node.id) {
          // Add connection
          state.connections.push({ from: state.connectFromId, to: node.id });
          state.isConnecting = false;
          state.connectFromId = null;
          btnAddConnection.textContent = '🔗 Add Link Connector';
          btnAddConnection.classList.remove('active');
          rebuildAll();
        }
        return;
      }
      
      state.selectedId = node.id;
      updateInspector();
      
      // Active outline
      document.querySelectorAll('.flowchart-element').forEach(el => el.classList.remove('active'));
      g.classList.add('active');
      
      const startX = e.clientX;
      const startY = e.clientY;
      const initX = node.x;
      const initY = node.y;
      
      function handleMouseMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        
        // Limits within 400x400 canvas bounds
        let newX = Math.round(initX + dx);
        let newY = Math.round(initY + dy);
        
        node.x = Math.max(0, Math.min(320 - dims.w, newX));
        node.y = Math.max(0, Math.min(320 - dims.h, newY));
        
        g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
        
        // Dynamic connections lines redraw
        renderCanvasConnectionsOnly();
      }
      
      function handleMouseUp() {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        rebuildAll();
      }
      
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    });
    
    shapesGroup.appendChild(g);
  });
}

// Redraw connections only during mouse drags to optimize performance
function renderCanvasConnectionsOnly() {
  connectionsGroup.innerHTML = '';
  state.connections.forEach(c => {
    const nFrom = state.nodes.find(n => n.id === c.from);
    const nTo = state.nodes.find(n => n.id === c.to);
    
    if (nFrom && nTo) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      
      const offsetFrom = getShapeDimensions(nFrom);
      const offsetTo = getShapeDimensions(nTo);
      
      const fx = nFrom.x + offsetFrom.cx;
      const fy = nFrom.y + offsetFrom.cy;
      const tx = nTo.x + offsetTo.cx;
      const ty = nTo.y + offsetTo.cy;
      
      path.setAttribute('d', `M ${fx} ${fy} L ${tx} ${ty}`);
      path.setAttribute('stroke', '#3b82f6');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('fill', 'none');
      path.setAttribute('marker-end', 'url(#arrow)');
      
      connectionsGroup.appendChild(path);
    }
  });
}

function getShapeDimensions(node) {
  if (node.type === 'process') return { w: 120, h: 40, cx: 60, cy: 20 };
  if (node.type === 'decision') return { w: 120, h: 50, cx: 60, cy: 25 };
  return { w: 100, h: 36, cx: 50, cy: 18 }; // terminator capsule
}

function compileSnippet() {
  // Serializes SVG contents into clean copyable code block
  const svgCopy = `<svg width="360" height="360" viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6"/>
    </marker>
  </defs>
  <!-- Connection Paths -->
  ${connectionsGroup.innerHTML.replace(/\s+/g, ' ')}
  <!-- Flowchart Elements -->
  ${shapesGroup.innerHTML.replace(/\s+/g, ' ')}
</svg>`;

  codeOutput.textContent = svgCopy;
}

// Copy Code
function copySnippetCode() {
  const code = codeOutput.textContent;
  if (code && !code.startsWith('Gen')) {
    navigator.clipboard.writeText(code).then(() => {
      copyToast.classList.add('show');
      setTimeout(() => {
        copyToast.classList.remove('show');
      }, 2500);
    });
  }
}

// Escape strings utility
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* ==========================================================================
   BLENDER — DOMINA EL ENTORNO 3D
   Lógica de Fase 01: Anticipación (Canvas 3D interactivo, esquema y retos)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. MOTOR 3D INTERACTIVO EN CANVAS PARA EL VIEWPORT INICIAL
     ------------------------------------------------------------------------ */
  function initHero3DViewport() {
    const stage = document.getElementById('hero-3d-stage');
    const canvas = document.getElementById('hero-3d-canvas');
    if (!stage || !canvas) return;

    const ctx = canvas.getContext('2d');
    let rotX = -0.52;
    let rotY = 0.68;
    let zoom = 1;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let currentMesh = 'cube';
    let shadingMode = 'solid';
    let showAxes = true;
    let autoSpin = true;

    function buildMesh(type) {
      const vertices = [];
      const faces = [];

      if (type === 'cube') {
        const s = 1.1;
        const pts = [
          [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
          [-s, -s, s],  [s, -s, s],  [s, s, s],  [-s, s, s]
        ];
        pts.forEach((p) => vertices.push(p));
        faces.push(
          [0, 3, 2, 1],
          [4, 5, 6, 7],
          [0, 1, 5, 4],
          [1, 2, 6, 5],
          [2, 3, 7, 6],
          [3, 0, 4, 7]
        );
      } else if (type === 'octa') {
        const r = 1.45;
        vertices.push([r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]);
        faces.push(
          [0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4],
          [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]
        );
      } else {
        const segU = 14;
        const segV = 8;
        const R = 1.1;
        const r = 0.42;
        for (let i = 0; i < segU; i++) {
          const u = (i / segU) * Math.PI * 2;
          for (let j = 0; j < segV; j++) {
            const v = (j / segV) * Math.PI * 2;
            const x = (R + r * Math.cos(v)) * Math.cos(u);
            const y = (R + r * Math.cos(v)) * Math.sin(u);
            const z = r * Math.sin(v);
            vertices.push([x, y, z]);
          }
        }
        for (let i = 0; i < segU; i++) {
          const nextI = (i + 1) % segU;
          for (let j = 0; j < segV; j++) {
            const nextJ = (j + 1) % segV;
            const a = i * segV + j;
            const b = nextI * segV + j;
            const c = nextI * segV + nextJ;
            const d = i * segV + nextJ;
            faces.push([a, b, c, d]);
          }
        }
      }

      return { vertices, faces };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(240, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Proyección Z-Up estilo Blender (X derecha, Y profundidad, Z arriba)
    function project(pt, w, h) {
      const [x, y, z] = pt;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY - y * sinY;
      const y1 = x * sinY + y * cosY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y1 * cosX - z * sinX;
      const z2 = y1 * sinX + z * cosX;

      const dist = 5.4 / zoom;
      const scale = Math.min(w, h) * 0.62 / (dist - y2);
      return {
        sx: w * 0.5 + x1 * scale,
        sy: h * 0.52 - z2 * scale,
        depth: y2
      };
    }

    function render() {
      const rect = stage.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      if (autoSpin && !dragging) {
        rotY += 0.004;
      }

      // Grilla de suelo Blender (plano XY)
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        const p1 = project([i * 0.65, -2.6, -1.15], w, h);
        const p2 = project([i * 0.65, 2.6, -1.15], w, h);
        ctx.strokeStyle = i === 0 ? 'rgba(59, 130, 246, 0.35)' : 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();

        const q1 = project([-2.6, i * 0.65, -1.15], w, h);
        const q2 = project([2.6, i * 0.65, -1.15], w, h);
        ctx.strokeStyle = i === 0 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.moveTo(q1.sx, q1.sy);
        ctx.lineTo(q2.sx, q2.sy);
        ctx.stroke();
      }

      // Ejes XYZ
      if (showAxes) {
        const origin = project([0, 0, 0], w, h);
        const axes = [
          { vec: [2.1, 0, 0], color: '#ef4444', label: 'X' },
          { vec: [0, 2.1, 0], color: '#22c55e', label: 'Y' },
          { vec: [0, 0, 2.1], color: '#3b82f6', label: 'Z' }
        ];
        axes.forEach((ax) => {
          const end = project(ax.vec, w, h);
          ctx.strokeStyle = ax.color;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(origin.sx, origin.sy);
          ctx.lineTo(end.sx, end.sy);
          ctx.stroke();

          ctx.fillStyle = ax.color;
          ctx.font = '600 12px "JetBrains Mono", monospace';
          ctx.fillText(ax.label, end.sx + 5, end.sy + 4);
        });
      }

      const mesh = buildMesh(currentMesh);
      const projected = mesh.vertices.map((v) => project(v, w, h));

      const sortedFaces = mesh.faces
        .map((indices) => {
          const avgDepth = indices.reduce((acc, idx) => acc + projected[idx].depth, 0) / indices.length;
          // Normal aproximada para sombreado direccional
          const p0 = mesh.vertices[indices[0]];
          const p1 = mesh.vertices[indices[1]];
          const p2 = mesh.vertices[indices[2]];
          const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
          const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
          const nx = ay * bz - az * by;
          const ny = az * bx - ax * bz;
          const nz = ax * by - ay * bx;
          const len = Math.hypot(nx, ny, nz) || 1;
          const light = Math.max(0.2, Math.min(1, (nx * 0.4 - ny * 0.55 + nz * 0.72) / len * 0.5 + 0.55));
          return { indices, avgDepth, light };
        })
        .sort((a, b) => a.avgDepth - b.avgDepth);

      sortedFaces.forEach((face) => {
        ctx.beginPath();
        face.indices.forEach((idx, i) => {
          const pt = projected[idx];
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        });
        ctx.closePath();

        if (shadingMode === 'solid') {
          const shade = Math.round(48 + face.light * 96);
          ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 12})`;
          ctx.fill();
          ctx.strokeStyle = 'rgba(234, 118, 0, 0.75)';
          ctx.lineWidth = 1.25;
          ctx.stroke();
        } else if (shadingMode === 'xray') {
          ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.72)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#ea7600';
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
      });

      // Punto de origen del objeto (naranja clásico de Blender)
      const orgPt = project([0, 0, 0], w, h);
      ctx.fillStyle = '#ea7600';
      ctx.beginPath();
      ctx.arc(orgPt.sx, orgPt.sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0a0c10';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Etiqueta discreta de modo dentro del canvas
      ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(`Modo: ${shadingMode.toUpperCase()} · Arrastra para orbitar`, 14, 24);

      requestAnimationFrame(render);
    }

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      autoSpin = false;
      lastX = e.clientX;
      lastY = e.clientY;
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rotY += dx * 0.01;
      rotX = Math.max(-1.45, Math.min(1.45, rotX - dy * 0.01));
      lastX = e.clientX;
      lastY = e.clientY;
    });

    stage.addEventListener('pointerup', () => {
      dragging = false;
    });

    document.querySelectorAll('[data-mesh]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentMesh = btn.getAttribute('data-mesh');
        document.querySelectorAll('[data-mesh]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      });
    });

    document.querySelectorAll('[data-shading]').forEach((btn) => {
      btn.addEventListener('click', () => {
        shadingMode = btn.getAttribute('data-shading');
        document.querySelectorAll('[data-shading]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      });
    });

    const toggleAxesBtn = document.getElementById('toggle-axes-btn');
    if (toggleAxesBtn) {
      toggleAxesBtn.addEventListener('click', () => {
        showAxes = !showAxes;
        toggleAxesBtn.textContent = showAxes ? 'Ejes Z-Up: Activos' : 'Ejes Z-Up: Ocultos';
      });
    }

    const resetBtn = document.getElementById('reset-orbit-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        rotX = -0.52;
        rotY = 0.68;
        zoom = 1;
        autoSpin = true;
      });
    }

    window.addEventListener('resize', resize);
    resize();
    render();
  }

  /* ------------------------------------------------------------------------
     2. ESQUEMA INTERACTIVO DE ÁREAS DE BLENDER
     ------------------------------------------------------------------------ */
  function initWorkspaceSchematic() {
    const zoneData = {
      topbar: {
        tag: 'Barra superior · Topbar',
        shortcut: 'Ctrl + RePag / AvPag',
        title: 'Topbar y Espacios de Trabajo',
        desc: 'Contiene el menú Archivo/Edición y las pestañas de Workspaces (Layout, Modeling, Sculpting, UV Editing, Shading, Geometry Nodes) para adaptar la interfaz a cada tarea.',
        tip: 'Cada área en Blender puede dividirse arrastrando su esquina o cambiando su tipo desde el menú superior izquierdo.'
      },
      toolbar: {
        tag: 'Panel izquierdo · Toolbar',
        shortcut: 'Tecla T',
        title: 'Barra de Herramientas (Toolbar)',
        desc: 'Agrupa las herramientas activas del Viewport: Seleccionar, Cursor 3D, Mover, Rotar, Escalar y Transformar en Modo Objeto, y añade Extruir, Insertar y Biselar en Modo Edición.',
        tip: 'Si necesitas más espacio visual en pantalla, presiona la tecla T para ocultar o mostrar esta barra al instante.'
      },
      viewport: {
        tag: 'Área central · 3D Viewport',
        shortcut: 'Botón central ratón / Numpad',
        title: 'Viewport 3D',
        desc: 'Espacio principal de interacción espacial donde visualizas, seleccionas, transformas y modelas tus objetos 3D en tiempo real bajo distintos modos de sombreado.',
        tip: 'En Blender el eje vertical de altura es Z (azul), diferente de otros programas que usan Y hacia arriba.'
      },
      outliner: {
        tag: 'Panel superior derecho · Outliner',
        shortcut: 'Clic / Tecla M para colecciones',
        title: 'Outliner (Organizador de escena)',
        desc: 'Muestra la jerarquía completa de objetos, cámaras, luces y colecciones de la escena. Permite ocultar elementos en el Viewport o en el render final.',
        tip: 'Agrupar objetos en colecciones (tecla M) mantiene limpios los proyectos complejos y facilita aplicar booleanas o instanciado.'
      },
      properties: {
        tag: 'Panel inferior derecho · Properties',
        shortcut: 'Pestañas verticales con iconos',
        title: 'Editor de Propiedades (Properties)',
        desc: 'Concentra los ajustes técnicos del motor de render, escena, transformaciones del objeto, pila de Modificadores (llave inglesa), materiales y física.',
        tip: 'La pestaña azul con icono de llave inglesa es donde se añaden, reordenan y aplican los modificadores Generate.'
      },
      timeline: {
        tag: 'Franja inferior · Timeline',
        shortcut: 'Barra espaciadora (Play/Pause)',
        title: 'Timeline (Línea de tiempo)',
        desc: 'Controla la reproducción de fotogramas, la creación de keyframes (tecla I) y la visualización temporal de modificadores animados como Build.',
        tip: 'Aunque estés modelando objetos estáticos, la Timeline permite comprobar animaciones de cámara o deformaciones por fotograma.'
      }
    };

    const buttons = document.querySelectorAll('.ui-zone[data-zone]');
    const tagEl = document.getElementById('zone-tag');
    const shortcutEl = document.getElementById('zone-shortcut');
    const titleEl = document.getElementById('zone-title');
    const descEl = document.getElementById('zone-desc');
    const tipEl = document.getElementById('zone-tip');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-zone');
        const info = zoneData[key];
        if (!info) return;

        buttons.forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');

        tagEl.textContent = info.tag;
        shortcutEl.textContent = info.shortcut;
        titleEl.textContent = info.title;
        descEl.textContent = info.desc;
        tipEl.textContent = ' ' + info.tip;
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. PREGUNTAS INICIALES Y DESAFÍOS DE OBSERVACIÓN
     ------------------------------------------------------------------------ */
  function initPriorQuestions() {
    const container = document.getElementById('anticipation-questions');
    if (!container) return;

    const items = [
      {
        kind: 'Conocimiento previo · Sistema de ejes',
        prompt: 'Observando el objeto 3D de arriba, ¿qué eje representa la altura vertical estándar en Blender?',
        options: [
          'Eje X (línea roja)',
          'Eje Y (línea verde)',
          'Eje Z (línea azul)'
        ],
        correct: 2,
        explanation: 'Blender utiliza un sistema de coordenadas Z-Up: el eje Z (azul) apunta hacia arriba y abajo, mientras que X (rojo) e Y (verde) forman el plano horizontal.'
      },
      {
        kind: 'Conocimiento previo · Malla poligonal',
        prompt: 'Si necesitas modificar la forma de una esquina concreta de un cubo convirtiéndola en punta, ¿qué elemento interno de la malla debes mover?',
        options: [
          'Un vértice en Modo Edición',
          'La cámara del Viewport',
          'La posición global de la escena'
        ],
        correct: 0,
        explanation: 'Las mallas están compuestas por vértices (puntos), aristas (líneas) y caras (superficies). Para alterar una esquina individual se edita su vértice en Modo Edición.'
      },
      {
        kind: 'Desafío de observación · Modos de visualización',
        prompt: 'En el Viewport interactivo, si activas el modo "Wireframe", ¿qué característica observas inmediatamente?',
        options: [
          'El objeto desaparece de la escena',
          'Se muestran únicamente las aristas y estructura de alambre sin relleno opaco',
          'Se aplican texturas metálicas finales'
        ],
        correct: 1,
        explanation: 'El modo Wireframe muestra la estructura interna de aristas de la malla, permitiendo revisar la topología y seleccionar vértices traseros fácilmente.'
      },
      {
        kind: 'Desafío de observación · Flujo no destructivo',
        prompt: 'Imagina que necesitas 12 copias idénticas de un peldaño de escalera que puedan cambiar su separación después. ¿Qué estrategia es más eficiente?',
        options: [
          'Usar un modificador Generate como Array sin destruir la malla base',
          'Modelar manualmente 12 cubos distintos desde cero',
          'Mover el Cursor 3D doce veces sin usar herramientas'
        ],
        correct: 0,
        explanation: 'Los modificadores Generate calculan geometría nueva de forma procedural y no destructiva: cambias un parámetro y todas las copias se actualizan al instante.'
      }
    ];

    container.innerHTML = '';
    items.forEach((item, qIdx) => {
      const card = document.createElement('article');
      card.className = 'question-card';

      const kicker = document.createElement('span');
      kicker.className = 'section-kicker';
      kicker.style.marginBottom = '0';
      kicker.textContent = item.kind;

      const title = document.createElement('h3');
      title.textContent = `${qIdx + 1}. ${item.prompt}`;

      const stack = document.createElement('div');
      stack.className = 'option-stack';

      const feedback = document.createElement('div');
      feedback.className = 'feedback-banner';
      feedback.style.display = 'none';

      item.options.forEach((optText, optIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.textContent = optText;

        btn.addEventListener('click', () => {
          const allBtns = stack.querySelectorAll('button');
          allBtns.forEach((b, idx) => {
            b.disabled = true;
            if (idx === item.correct) {
              b.classList.add('is-correct');
            } else if (idx === optIdx && idx !== item.correct) {
              b.classList.add('is-wrong');
            }
          });

          const isRight = optIdx === item.correct;
          feedback.style.display = 'block';
          feedback.className = 'feedback-banner ' + (isRight ? 'is-success' : 'is-error');
          feedback.innerHTML = `<strong>${isRight ? '✓ Correcto:' : '✕ Revisa este concepto:'}</strong> ${item.explanation}`;
        });

        stack.appendChild(btn);
      });

      card.appendChild(kicker);
      card.appendChild(title);
      card.appendChild(stack);
      card.appendChild(feedback);
      container.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     4. ACTIVIDAD DE IDENTIFICACIÓN DE ELEMENTOS DEL ENTORNO
     ------------------------------------------------------------------------ */
  function initElementMatching() {
    const grid = document.getElementById('element-match-grid');
    const progressEl = document.getElementById('match-progress');
    const scoreEl = document.getElementById('match-score');
    const summaryEl = document.getElementById('match-summary');
    const resetBtn = document.getElementById('reset-match-btn');
    if (!grid) return;

    const choices = [
      'Viewport 3D',
      'Outliner',
      'Properties (Modificadores)',
      'Toolbar (Tecla T)',
      'Cursor 3D',
      'Origen del Objeto'
    ];

    const prompts = [
      {
        clue: 'Punto circular rojo y blanco que define dónde aparecerán los nuevos objetos añadidos y puede actuar como pivote.',
        answer: 'Cursor 3D'
      },
      {
        clue: 'Panel lateral con el icono de llave inglesa azul donde se apilan efectos como Mirror, Array o Subdivision Surface.',
        answer: 'Properties (Modificadores)'
      },
      {
        clue: 'Pequeño punto naranja dentro de un objeto seleccionado que representa su centro matemático de rotación y escala.',
        answer: 'Origen del Objeto'
      },
      {
        clue: 'Lista jerárquica en la esquina superior derecha donde organizas colecciones, luces, cámaras y visibilidad.',
        answer: 'Outliner'
      },
      {
        clue: 'Lienzo espacial principal donde orbitas la cámara y manipulas los objetos en ejes X, Y y Z.',
        answer: 'Viewport 3D'
      },
      {
        clue: 'Barra lateral izquierda con iconos para elegir Seleccionar, Mover, Rotar o Escalar con el ratón.',
        answer: 'Toolbar (Tecla T)'
      }
    ];

    let answeredCount = 0;
    let scoreCount = 0;

    function renderActivity() {
      answeredCount = 0;
      scoreCount = 0;
      progressEl.textContent = '0 / 6';
      scoreEl.textContent = '0';
      summaryEl.style.display = 'none';
      grid.innerHTML = '';

      prompts.forEach((item, index) => {
        const box = document.createElement('div');
        box.className = 'surface-card';
        box.style.background = 'var(--bg-elevated)';
        box.style.display = 'flex';
        box.style.flexDirection = 'column';
        box.style.gap = '0.85rem';

        const label = document.createElement('label');
        label.setAttribute('for', `match-select-${index}`);
        label.style.fontWeight = '600';
        label.style.color = 'var(--text-primary)';
        label.textContent = `${index + 1}. ${item.clue}`;

        const select = document.createElement('select');
        select.id = `match-select-${index}`;
        select.className = 'text-input';

        const defaultOpt = document.createElement('option');
        defaultOpt.value = '';
        defaultOpt.textContent = 'Selecciona el elemento correcto…';
        select.appendChild(defaultOpt);

        choices.forEach((choice) => {
          const opt = document.createElement('option');
          opt.value = choice;
          opt.textContent = choice;
          select.appendChild(opt);
        });

        const status = document.createElement('div');
        status.style.fontSize = '0.86rem';
        status.style.minHeight = '1.3rem';

        select.addEventListener('change', () => {
          if (!select.value) return;
          select.disabled = true;
          answeredCount += 1;

          if (select.value === item.answer) {
            scoreCount += 1;
            status.style.color = '#6ee7b7';
            status.textContent = `✓ Correcto: ${item.answer}`;
          } else {
            status.style.color = '#fca5a5';
            status.textContent = `✕ Respuesta correcta: ${item.answer}`;
          }

          progressEl.textContent = `${answeredCount} / 6`;
          scoreEl.textContent = String(scoreCount);

          if (answeredCount === prompts.length) {
            summaryEl.style.display = 'block';
            summaryEl.className = 'feedback-banner ' + (scoreCount >= 4 ? 'is-success' : 'is-info');
            summaryEl.innerHTML = `<strong>Actividad completada (${scoreCount}/6):</strong> Ya reconoces las piezas esenciales de la interfaz de Blender. Estás listo para avanzar a la Fase 02: Construcción.`;
            if (window.BlenderPlatform) {
              window.BlenderPlatform.saveProgress('anticipation_score', scoreCount);
            }
          }
        });

        box.appendChild(label);
        box.appendChild(select);
        box.appendChild(status);
        grid.appendChild(box);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', renderActivity);
    }

    renderActivity();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHero3DViewport();
    initWorkspaceSchematic();
    initPriorQuestions();
    initElementMatching();
  });
})();

/* ==========================================================================
   BLENDER — DOMINA EL ENTORNO 3D
   Lógica de Fase 02: Construcción (Simulador 3D, 6 herramientas y 19 Generate)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     ICONOS SVG TÉCNICOS COMPARTIDOS
     ------------------------------------------------------------------------ */
  const TOOL_ICONS = {
    select: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="12" height="12" stroke-dasharray="3 2"/><path d="M13 13l7 3-3 1.5L15.5 21 13 13z" fill="currentColor" stroke="none"/></svg>`,
    cursor: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="6" stroke-dasharray="3 2"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>`,
    move: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>`,
    rotate: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>`,
    scale: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="10" height="10" rx="1"/><path d="M14 10l6-6M15 4h5v5"/></svg>`,
    transform: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><rect x="10.5" y="10.5" width="3" height="3" fill="currentColor" stroke="none"/></svg>`
  };

  /* ------------------------------------------------------------------------
     DATOS DE LAS 6 HERRAMIENTAS DEL VIEWPORT
     ------------------------------------------------------------------------ */
  const VIEWPORT_TOOLS = [
    {
      id: 'select',
      name: 'Seleccionar (Select Box)',
      shortcut: 'W / B',
      icon: TOOL_ICONS.select,
      object: {
        tech: 'Marca uno o varios objetos activos en la escena mediante clic directo o caja rectangular de selección.',
        scope: 'Selecciona el objeto completo (su contorno se ilumina en naranja) y define cuál es el objeto activo para operar o emparentar.',
        example: 'Arrastrar un recuadro sobre tres sillas de una escena para agruparlas en una colección con la tecla M.'
      },
      edit: {
        tech: 'Aísla componentes individuales dentro de la malla abierta según el modo activo: Vértice (1), Arista (2) o Cara (3).',
        diff: 'En Modo Objeto selecciona todo el bloque; en Modo Edición permite seleccionar solo un polígono, un borde o un punto específico.',
        elements: 'Vértices, Aristas y Caras',
        example: 'Presionar 3 para activar selección de caras y marcar únicamente la tapa superior de un cilindro antes de extruir.'
      }
    },
    {
      id: 'cursor',
      name: 'Cursor 3D',
      shortcut: 'Shift + Clic Der.',
      icon: TOOL_ICONS.cursor,
      object: {
        tech: 'Posiciona un marcador tridimensional de referencia en cualquier punto del espacio del Viewport.',
        scope: 'Determina dónde aparecerán los nuevos objetos al pulsar Shift + A y funciona como punto de pivote alternativo para rotar o escalar.',
        example: 'Colocar el Cursor 3D en la bisagra de una puerta para reubicar su Origen y que gire correctamente desde el marco.'
      },
      edit: {
        tech: 'Sitúa un pivote exacto adherido a vértices o caras seleccionadas (Shift + S) dentro de la malla.',
        diff: 'Mientras en Modo Objeto ubica nuevas primitivas en la escena, en Modo Edición sirve de centro geométrico para operaciones como Spin o rotación localizada.',
        elements: 'Pivote sobre Vértices, Aristas o Caras',
        example: 'Alinear el Cursor 3D a un vértice extremo mediante Shift + S → Cursor to Selected para girar una pestaña con precisión.'
      }
    },
    {
      id: 'move',
      name: 'Mover (Move / Grab)',
      shortcut: 'G',
      icon: TOOL_ICONS.move,
      object: {
        tech: 'Traslada las coordenadas de ubicación (Location X, Y, Z) sin alterar la rotación ni la proporción.',
        scope: 'Desplaza el objeto entero y su punto de Origen a lo largo de la escena o restringido a un eje (G + X/Y/Z).',
        example: 'Mover una lámpara completa 2 metros sobre el eje Z (G → Z → 2) para posicionarla sobre una mesa.'
      },
      edit: {
        tech: 'Desplaza únicamente los elementos seleccionados deformando la topología respecto al resto de la malla.',
        diff: 'El punto de Origen del objeto permanece inmóvil en la escena; solo cambia la distancia interna de esos vértices.',
        elements: 'Vértices, Aristas o Caras seleccionadas',
        example: 'Seleccionar la arista superior de un prisma y moverla en Z para convertirlo en un tejado inclinado.'
      }
    },
    {
      id: 'rotate',
      name: 'Rotar (Rotate)',
      shortcut: 'R',
      icon: TOOL_ICONS.rotate,
      object: {
        tech: 'Aplica una rotación angular (en grados) alrededor del punto de pivote activo.',
        scope: 'Gira el objeto íntegro modificando sus propiedades Rotation X, Y, Z en el panel Transform.',
        example: 'Rotar una rueda 90 grados sobre el eje X (R → X → 90) para colocarla vertical respecto al chasis.'
      },
      edit: {
        tech: 'Inclina o torsiona un conjunto parcial de geometría manteniendo conectadas las caras adyacentes.',
        diff: 'No cambia los ángulos externos del objeto en el panel Object Properties, sino que remodela físicamente la dirección de la malla.',
        elements: 'Vértices, Aristas o Caras (crea giros e inclinaciones)',
        example: 'Seleccionar la cara frontal de una tubería y rotarla 30° en Y para generar una sección en codo.'
      }
    },
    {
      id: 'scale',
      name: 'Escalar (Scale)',
      shortcut: 'S',
      icon: TOOL_ICONS.scale,
      object: {
        tech: 'Multiplica o reduce las dimensiones proporcionales respecto al pivote.',
        scope: 'Modifica el factor Scale (1.0 por defecto) de todo el objeto; exige Ctrl + A → Scale antes de biselar o texturizar.',
        example: 'Aplastar una esfera completa en Z (S → Z → 0.5) para convertirla en un cojín elíptico.'
      },
      edit: {
        tech: 'Redimensiona una selección interna (como un bucle de aristas) acercando o alejando sus vértices entre sí.',
        diff: 'Al escalar dentro del Modo Edición, la escala externa del objeto se mantiene limpia en (1.0, 1.0, 1.0), evitando distorsiones en modificadores como Bevel.',
        elements: 'Vértices, Aristas o Caras (estrecha o ensancha secciones)',
        example: 'Escalar hacia adentro el anillo superior de un cilindro (S → 0.6) para darle forma de cono truncado o vaso.'
      }
    },
    {
      id: 'transform',
      name: 'Transformar (Gizmo combinado)',
      shortcut: 'Shift + Space, T',
      icon: TOOL_ICONS.transform,
      object: {
        tech: 'Unifica en pantalla las flechas de Mover, los arcos de Rotar y los cubos de Escalar en un único gizmo visual.',
        scope: 'Permite ajustar posición, inclinación y tamaño de un objeto completo de forma visual sin cambiar de herramienta.',
        example: 'Ubicar, girar y ajustar rápidamente la escala de rocas decorativas al componer un entorno.'
      },
      edit: {
        tech: 'Muestra el gizmo combinado sobre el centro medio de los vértices, aristas o caras activas.',
        diff: 'A diferencia del Modo Objeto, el gizmo aparece en el centroide de la selección geométrica actual y no necesariamente en el Origen del objeto.',
        elements: 'Vértices, Aristas o Caras simultáneamente',
        example: 'Ajustar la altura, inclinación y anchura de una ventana modelada directamente sobre la pared sin soltar el ratón.'
      }
    }
  ];

  /* ------------------------------------------------------------------------
     CATÁLOGO OFICIAL DE 19 MODIFICADORES GENERATE (BLENDER 4.2 LTS)
     ------------------------------------------------------------------------ */
  const GENERATE_MODIFIERS = [
    {
      name: 'Subdivision Surface',
      category: 'modelado',
      catLabel: 'Modelado',
      version: 'Clásico · Catmull-Clark / Simple',
      desc: 'Divide cada cara poligonal en subcaras más pequeñas siguiendo un algoritmo suavizador (Catmull-Clark) o plano (Simple).',
      effect: 'Aumenta exponencialmente la densidad de vértices y suaviza siluetas angulosas de forma no destructiva.',
      example: 'Convertir un bloque poligonal de baja resolución en la carrocería curva de un vehículo o personaje.'
    },
    {
      name: 'Bevel',
      category: 'modelado',
      catLabel: 'Modelado',
      version: 'Clásico · Perfil y Limit Method',
      desc: 'Genera chaflanes planos o redondeados en las aristas y vértices de la malla según ángulos o pesos.',
      effect: 'Sustituye aristas afiladas por múltiples segmentos biselados que capturan reflejos realistas.',
      example: 'Suavizar los bordes metálicos de un gabinete electrónico o pieza mecánica para evitar filos irreales.'
    },
    {
      name: 'Solidify',
      category: 'modelado',
      catLabel: 'Modelado',
      version: 'Simple y Complex (2.82+)',
      desc: 'Extruye toda la superficie abierta de una malla a lo largo de sus normales para otorgarle grosor físico.',
      effect: 'Duplica las caras con un desplazamiento controlado (Thickness) y conecta los bordes abiertos.',
      example: 'Dar grosor real a una capa de tela, a las paredes de una taza o a muros arquitectónicos.'
    },
    {
      name: 'Mirror',
      category: 'modelado',
      catLabel: 'Modelado',
      version: 'Clásico · X / Y / Z + Bisect',
      desc: 'Refleja automáticamente la geometría a través de los ejes locales del objeto o respecto a un objeto espejo.',
      effect: 'Duplica de forma simétrica la malla en tiempo real, fusionando vértices centrales mediante Clipping y Merge.',
      example: 'Modelar únicamente la mitad derecha de una aeronave o rostro mientras la mitad izquierda se genera sola.'
    },
    {
      name: 'Skin',
      category: 'modelado',
      catLabel: 'Modelado',
      version: 'Clásico · Radio por vértice (Ctrl+A)',
      desc: 'Envuelve una estructura lineal de vértices y aristas (esqueleto de alambre) con una piel poligonal cerrada.',
      effect: 'Genera mallas base volumétricas a partir de líneas simples permitiendo variar el grosor en cada vértice.',
      example: 'Crear rápidamente el tronco y las ramas de un árbol o el cuerpo base para escultura digital.'
    },
    {
      name: 'Boolean',
      category: 'geometria',
      catLabel: 'Geometría y estructura',
      version: 'Solvers Fast y Exact (2.91+)',
      desc: 'Ejecuta operaciones booleanas constructivas (Difference, Union, Intersect) entre la malla activa y otro objeto o colección.',
      effect: 'Corta, perfora o fusiona volúmenes sólidos cerrados recalculando las intersecciones topológicas.',
      example: 'Perforar rejillas de ventilación y huecos de tornillos en un chasis industrial con cilindros cortadores.'
    },
    {
      name: 'Remesh',
      category: 'geometria',
      catLabel: 'Geometría y estructura',
      version: 'Voxel / Sharp / Smooth / Blocks',
      desc: 'Reconstruye por completo la topología de un objeto generando una nueva malla uniforme basada en su volumen.',
      effect: 'Elimina triángulos estirados o cortes desordenados y produce una rejilla limpia (voxel o bloques).',
      example: 'Preparar una escultura compleja o un modelo de bloques estilo voxel con distribución uniforme de caras.'
    },
    {
      name: 'Decimate',
      category: 'geometria',
      catLabel: 'Geometría y estructura',
      version: 'Collapse / Un-Subdivide / Planar',
      desc: 'Reduce la cantidad de vértices y polígonos manteniendo la silueta visual general lo más fiel posible.',
      effect: 'Colapsa aristas o fusiona caras coplanares para aligerar el peso geométrico de la escena.',
      example: 'Optimizar un modelo escaneado en 3D de 500,000 caras a 15,000 para integrarlo en un videojuego.'
    },
    {
      name: 'Triangulate',
      category: 'geometria',
      catLabel: 'Geometría y estructura',
      version: 'Clásico · Métodos Quad/N-gon',
      desc: 'Divide todas las caras cuadrangulares (quads) y polígonos de más de cuatro lados (n-gons) en triángulos.',
      effect: 'Fija de forma explícita y reproducible la triangulación final de cada cara.',
      example: 'Garantizar que un asset exportado a Unreal o Unity mantenga exactamente el mismo sombreado y horneado de mapas normales.'
    },
    {
      name: 'Edge Split',
      category: 'geometria',
      catLabel: 'Geometría y estructura',
      version: 'Clásico · Complementado por Smooth by Angle en 4.1+',
      desc: 'Duplica y separa físicamente las aristas que superan un umbral angular o que fueron marcadas como Sharp.',
      effect: 'Corta la continuidad de normales entre caras adyacentes creando un filo visual nítido.',
      example: 'Mantener tapas planas con bordes marcados en un cilindro suavizado (en Blender 4.1+ suele combinarse con Smooth by Angle).'
    },
    {
      name: 'Weld',
      category: 'geometria',
      catLabel: 'Geometría y estructura',
      version: 'Introducido en Blender 2.82',
      desc: 'Fusiona automáticamente vértices cercanos que estén por debajo de una distancia umbral especificada.',
      effect: 'Limpia vértices duplicados o grietas generadas por otros modificadores previos sin destruir la malla.',
      example: 'Soldar uniones tras aplicar un Array circular o un Screw para que la malla quede completamente estanca.'
    },
    {
      name: 'Multiresolution',
      category: 'geometria',
      catLabel: 'Geometría y estructura',
      version: 'Clásico · Escultura multinivel',
      desc: 'Subdivide la malla de forma similar a Subdivision Surface, pero almacena desplazamientos de escultura por cada nivel.',
      effect: 'Permite alternar entre baja resolución para animación y millones de polígonos para esculpir poros o arrugas.',
      example: 'Esculpir detalles finos en el rostro de un personaje conservando el nivel 0 limpio para riggear y hornear Normal Maps.'
    },
    {
      name: 'Array',
      category: 'repeticion',
      catLabel: 'Repetición y construcción',
      version: 'Clásico · Relative / Constant / Object Offset',
      desc: 'Genera múltiples copias secuenciales del objeto base con desplazamientos relativos, constantes, por objeto o ajustados a curva.',
      effect: 'Multiplica la geometría en patrones lineales, radiales o helicoidales controlados desde un solo panel.',
      example: 'Construir los escalones de una escalera, eslabones de una cadena o postes de una cerca modular.'
    },
    {
      name: 'Screw',
      category: 'repeticion',
      catLabel: 'Repetición y construcción',
      version: 'Clásico · Torno y hélice',
      desc: 'Gira un perfil de vértices o aristas alrededor de un eje, con opción de desplazamiento axial simultáneo.',
      effect: 'Genera superficies de revolución (tipo torno) o espirales helicoidales continuas.',
      example: 'Modelar la rosca de un tornillo, un resorte metálico o la silueta perfecta de una copa a partir de un perfil 2D.'
    },
    {
      name: 'Wireframe',
      category: 'repeticion',
      catLabel: 'Repetición y construcción',
      version: 'Clásico · Grosor y Boundary',
      desc: 'Elimina el relleno sólido de las caras y transforma cada arista de la malla en barras poligonales con espesor.',
      effect: 'Convierte cualquier superficie cerrada en una celosía o jaula estructural 3D.',
      example: 'Crear cúpulas geodésicas, rejillas metálicas, jaulas de protección o torres de celosía.'
    },
    {
      name: 'Geometry Nodes',
      category: 'repeticion',
      catLabel: 'Repetición y construcción',
      version: 'Introducido en 2.92 · Principal en menú 4.0+',
      desc: 'Ejecuta un árbol nodal programable que crea, distribuye, instancia y transforma geometría procedural.',
      effect: 'Funciona como un sistema generativo completo dentro de la pila de modificadores (categoría Generate/Procedural en 4.0+).',
      example: 'Distribuir miles de rocas y vegetación adaptadas a un terreno o generar edificios paramétricos por altura.'
    },
    {
      name: 'Build',
      category: 'efectos',
      catLabel: 'Efectos y otros usos',
      version: 'Clásico · Animación por fotograma',
      desc: 'Hace aparecer o desaparecer progresivamente las caras de una malla a lo largo de un rango de fotogramas.',
      effect: 'Anima la construcción gradual del objeto polígono por polígono sin keyframes manuales en cada cara.',
      example: 'Animar un edificio ensamblándose pieza por pieza en una presentación arquitectónica o motion graphics.'
    },
    {
      name: 'Mask',
      category: 'efectos',
      catLabel: 'Efectos y otros usos',
      version: 'Clásico · Vertex Group / Armature',
      desc: 'Oculta dinámicamente los vértices y caras pertenecientes a un Grupo de Vértices (o su inverso).',
      effect: 'Recorta visualmente regiones de la malla en Viewport y render sin eliminar los vértices reales.',
      example: 'Ocultar el torso de un personaje debajo de una chaqueta cerrada para evitar que la piel atraviese la ropa al animar.'
    },
    {
      name: 'Volume to Mesh',
      category: 'efectos',
      catLabel: 'Efectos y otros usos',
      version: 'Introducido en Blender 2.91',
      desc: 'Convierte datos volumétricos (objetos Volume / OpenVDB o resultado de Mesh to Volume) en una superficie poligonal.',
      effect: 'Extrae una malla sólida continua a partir de una nube de densidad volumétrica según un umbral.',
      example: 'Convertir nubes estilizadas, fluidos o bloques fusionados orgánicamente en geometría poligonal editable.'
    }
  ];

  /* ------------------------------------------------------------------------
     1. SIMULADOR INTERACTIVO MODO OBJETO VS MODO EDICIÓN
     ------------------------------------------------------------------------ */
  function initModeSandbox() {
    const stage = document.getElementById('sandbox-stage');
    const canvas = document.getElementById('sandbox-canvas');
    if (!stage || !canvas) return;

    const ctx = canvas.getContext('2d');
    let mode = 'object'; // 'object' | 'edit'
    let activeTool = 'select';
    let moveX = 0;
    let rotZ = 0;
    let scaleVal = 1;
    let cursorPos = [0.75, 0.4, 0.85];

    const moveSlider = document.getElementById('sim-move-x');
    const rotSlider = document.getElementById('sim-rot-z');
    const scaleSlider = document.getElementById('sim-scale');
    const valMoveX = document.getElementById('val-move-x');
    const valRotZ = document.getElementById('val-rot-z');
    const valScale = document.getElementById('val-scale');
    const modeLabel = document.getElementById('sandbox-mode-label');
    const explainTitle = document.getElementById('sandbox-explain-title');
    const explainDesc = document.getElementById('sandbox-explain-desc');
    const telOrigin = document.getElementById('tel-origin');
    const telScale = document.getElementById('tel-scale');
    const telTarget = document.getElementById('tel-target');
    const labelMoveX = document.getElementById('label-move-x');
    const labelRotZ = document.getElementById('label-rot-z');
    const labelScale = document.getElementById('label-scale');

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(220, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function project(pt, w, h) {
      const [x, y, z] = pt;
      const yaw = 0.65;
      const pitch = -0.48;
      const x1 = x * Math.cos(yaw) - y * Math.sin(yaw);
      const y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
      const y2 = y1 * Math.cos(pitch) - z * Math.sin(pitch);
      const z2 = y1 * Math.sin(pitch) + z * Math.cos(pitch);
      const scale = Math.min(w, h) * 0.56 / (5.2 - y2);
      return {
        sx: w * 0.5 + x1 * scale,
        sy: h * 0.54 - z2 * scale,
        depth: y2
      };
    }

    function rotateZPoint(pt, angleRad) {
      const c = Math.cos(angleRad);
      const s = Math.sin(angleRad);
      return [pt[0] * c - pt[1] * s, pt[0] * s + pt[1] * c, pt[2]];
    }

    function draw() {
      const rect = stage.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Grilla base
      for (let i = -3; i <= 3; i++) {
        const a = project([i * 0.8, -2.4, -0.9], w, h);
        const b = project([i * 0.8, 2.4, -0.9], w, h);
        ctx.strokeStyle = i === 0 ? 'rgba(59,130,246,0.35)' : 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();

        const c = project([-2.4, i * 0.8, -0.9], w, h);
        const d = project([2.4, i * 0.8, -0.9], w, h);
        ctx.strokeStyle = i === 0 ? 'rgba(239,68,68,0.35)' : 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(c.sx, c.sy);
        ctx.lineTo(d.sx, d.sy);
        ctx.stroke();
      }

      const s = 0.85;
      const baseVerts = [
        [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
        [-s, -s, s],  [s, -s, s],  [s, s, s],  [-s, s, s]
      ];
      const angleRad = (rotZ * Math.PI) / 180;
      let originPos = [0, 0, 0];

      const finalVerts = baseVerts.map((v, idx) => {
        if (mode === 'object') {
          // Todo el objeto + su origen se transforman
          const scaled = [v[0] * scaleVal, v[1] * scaleVal, v[2] * scaleVal];
          const rotated = rotateZPoint(scaled, angleRad);
          return [rotated[0] + moveX, rotated[1], rotated[2]];
        }
        // En Modo Edición solo se modifica la cara superior (índices 4..7); el origen queda fijo
        if (idx >= 4) {
          const scaledTop = [v[0] * scaleVal, v[1] * scaleVal, v[2]];
          const rotatedTop = rotateZPoint(scaledTop, angleRad);
          return [rotatedTop[0] + moveX, rotatedTop[1], rotatedTop[2]];
        }
        return v;
      });

      if (mode === 'object') {
        originPos = [moveX, 0, 0];
      }

      const faces = [
        { idx: [0, 3, 2, 1], top: false },
        { idx: [4, 5, 6, 7], top: true },
        { idx: [0, 1, 5, 4], top: false },
        { idx: [1, 2, 6, 5], top: false },
        { idx: [2, 3, 7, 6], top: false },
        { idx: [3, 0, 4, 7], top: false }
      ];

      const projected = finalVerts.map((v) => project(v, w, h));
      const sorted = faces
        .map((f) => ({
          ...f,
          depth: f.idx.reduce((acc, i) => acc + projected[i].depth, 0) / f.idx.length
        }))
        .sort((a, b) => a.depth - b.depth);

      sorted.forEach((face) => {
        ctx.beginPath();
        face.idx.forEach((vi, i) => {
          const pt = projected[vi];
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        });
        ctx.closePath();

        if (mode === 'edit' && face.top) {
          ctx.fillStyle = 'rgba(59, 130, 246, 0.35)';
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 2;
        } else {
          ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
          ctx.strokeStyle = mode === 'object' ? '#ea7600' : 'rgba(148, 163, 184, 0.7)';
          ctx.lineWidth = mode === 'object' ? 1.8 : 1.1;
        }
        ctx.fill();
        ctx.stroke();
      });

      // Vértices visibles en Modo Edición
      if (mode === 'edit') {
        projected.forEach((pt, idx) => {
          ctx.fillStyle = idx >= 4 ? '#60a5fa' : '#475569';
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, idx >= 4 ? 4.2 : 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Dibujar Gizmo según herramienta activa
      const gizmoCenterWorld = mode === 'object'
        ? originPos
        : [moveX, 0, s];
      const gc = project(gizmoCenterWorld, w, h);

      if (activeTool === 'move' || activeTool === 'transform') {
        const gx = project([gizmoCenterWorld[0] + 1.1, gizmoCenterWorld[1], gizmoCenterWorld[2]], w, h);
        const gy = project([gizmoCenterWorld[0], gizmoCenterWorld[1] + 1.1, gizmoCenterWorld[2]], w, h);
        const gz = project([gizmoCenterWorld[0], gizmoCenterWorld[1], gizmoCenterWorld[2] + 1.1], w, h);
        [
          { end: gx, color: '#ef4444' },
          { end: gy, color: '#22c55e' },
          { end: gz, color: '#3b82f6' }
        ].forEach((axis) => {
          ctx.strokeStyle = axis.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(gc.sx, gc.sy);
          ctx.lineTo(axis.end.sx, axis.end.sy);
          ctx.stroke();
        });
      }

      if (activeTool === 'rotate' || activeTool === 'transform') {
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(gc.sx, gc.sy, 38, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (activeTool === 'scale' || activeTool === 'transform') {
        const sxEnd = project([gizmoCenterWorld[0] + 0.85, gizmoCenterWorld[1], gizmoCenterWorld[2]], w, h);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(gc.sx, gc.sy);
        ctx.lineTo(sxEnd.sx, sxEnd.sy);
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sxEnd.sx - 4, sxEnd.sy - 4, 8, 8);
      }

      // Cursor 3D rojo/blanco
      const curPt = project(cursorPos, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(curPt.sx, curPt.sy, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(curPt.sx, curPt.sy, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Punto de Origen (naranja)
      const org = project(originPos, w, h);
      ctx.fillStyle = '#ea7600';
      ctx.beginPath();
      ctx.arc(org.sx, org.sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0a0c10';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Etiqueta de lectura
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      const label = mode === 'object'
        ? `MODO OBJETO · Herramienta: ${activeTool.toUpperCase()} · Origen se mueve`
        : `MODO EDICIÓN (Cara superior) · Herramienta: ${activeTool.toUpperCase()} · Origen fijo`;
      ctx.fillText(label, 14, 24);
    }

    function updateTelemetry() {
      valMoveX.textContent = moveX.toFixed(2);
      valRotZ.textContent = `${rotZ}°`;
      valScale.textContent = `${scaleVal.toFixed(2)}×`;

      if (mode === 'object') {
        telOrigin.textContent = `${moveX.toFixed(2)}, 0.00`;
        telScale.textContent = `${scaleVal.toFixed(2)} × ${scaleVal.toFixed(2)}`;
        telTarget.textContent = 'Objeto completo';
      } else {
        telOrigin.textContent = '0.00, 0.00 (Fijo)';
        telScale.textContent = '1.00 × 1.00 (Obj)';
        telTarget.textContent = '4 Vértices sup.';
      }
    }

    function syncModeUI(newMode) {
      mode = newMode;
      document.querySelectorAll('[data-switch-mode]').forEach((tab) => {
        const active = tab.getAttribute('data-switch-mode') === mode;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (mode === 'object') {
        modeLabel.textContent = 'Modo Objeto · Objeto completo';
        modeLabel.style.color = 'var(--accent-orange)';
        explainTitle.textContent = 'Transformación global del objeto';
        explainDesc.textContent = 'En Modo Objeto las herramientas mueven, rotan o escalan todo el contenedor junto con su punto de Origen. La forma interna de los vértices no se deforma.';
        labelMoveX.textContent = 'Traslación en eje X del Objeto (m)';
        labelRotZ.textContent = 'Rotación en Z del Objeto (°)';
        labelScale.textContent = 'Escala externa del Objeto';
      } else {
        modeLabel.textContent = 'Modo Edición · Cara superior seleccionada';
        modeLabel.style.color = 'var(--accent-blue)';
        explainTitle.textContent = 'Edición directa de la geometría interna';
        explainDesc.textContent = 'En Modo Edición el Origen permanece fijo en (0,0,0) y las herramientas deforman únicamente los 4 vértices de la cara superior sin alterar la escala externa del objeto.';
        labelMoveX.textContent = 'Desplazar cara superior en X (m)';
        labelRotZ.textContent = 'Torsionar cara superior en Z (°)';
        labelScale.textContent = 'Escalar cara superior (cono/embudo)';
      }

      updateTelemetry();
      draw();
    }

    // Permitir hacer clic en el canvas cuando la herramienta Cursor 3D está activa
    stage.addEventListener('click', (e) => {
      if (activeTool !== 'cursor') return;
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 3.2;
      const nz = -((e.clientY - rect.top) / rect.height - 0.5) * 2.2;
      cursorPos = [nx, 0.2, nz];
      draw();
    });

    document.querySelectorAll('[data-switch-mode]').forEach((tab) => {
      tab.addEventListener('click', () => {
        syncModeUI(tab.getAttribute('data-switch-mode'));
      });
    });

    document.querySelectorAll('[data-sim-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTool = btn.getAttribute('data-sim-tool');
        document.querySelectorAll('[data-sim-tool]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        draw();
      });
    });

    moveSlider.addEventListener('input', () => {
      moveX = parseFloat(moveSlider.value);
      updateTelemetry();
      draw();
    });

    rotSlider.addEventListener('input', () => {
      rotZ = parseFloat(rotSlider.value);
      updateTelemetry();
      draw();
    });

    scaleSlider.addEventListener('input', () => {
      scaleVal = parseFloat(scaleSlider.value);
      updateTelemetry();
      draw();
    });

    document.getElementById('sandbox-reset-btn').addEventListener('click', () => {
      moveX = 0;
      rotZ = 0;
      scaleVal = 1;
      moveSlider.value = '0';
      rotSlider.value = '0';
      scaleSlider.value = '1';
      cursorPos = [0.75, 0.4, 0.85];
      updateTelemetry();
      draw();
    });

    window.addEventListener('resize', resize);
    resize();
    updateTelemetry();
  }

  /* ------------------------------------------------------------------------
     2. TARJETAS EXPANDIBLES DE LAS 6 HERRAMIENTAS + TABLA COMPARATIVA
     ------------------------------------------------------------------------ */
  function initViewportToolCards() {
    const grid = document.getElementById('viewport-tools-grid');
    const heading = document.getElementById('tools-section-heading');
    const lead = document.getElementById('tools-section-lead');
    const tableBody = document.getElementById('comparison-table-body');
    if (!grid) return;

    let currentCardMode = 'object';

    function renderCards(mode) {
      currentCardMode = mode;
      grid.innerHTML = '';

      if (mode === 'object') {
        heading.textContent = 'Seis herramientas principales en Modo Objeto';
        lead.textContent = 'Haz clic en cada herramienta para explorar su función técnica, su efecto sobre un objeto completo y un ejemplo práctico.';
      } else {
        heading.textContent = 'Las seis herramientas aplicadas al Modo Edición';
        lead.textContent = 'Observa cómo cambian las mismas seis herramientas al operar sobre vértices, aristas o caras individuales de la malla.';
      }

      VIEWPORT_TOOLS.forEach((tool, idx) => {
        const card = document.createElement('article');
        card.className = 'tool-card';
        card.setAttribute('data-mode', mode);
        card.setAttribute('data-expanded', idx === 0 ? 'true' : 'false');

        const data = mode === 'object' ? tool.object : tool.edit;

        const detailsHtml = mode === 'object'
          ? `
            <div class="tool-detail-list">
              <div class="tool-detail-item">
                <strong>Función técnica</strong>
                <span>${data.tech}</span>
              </div>
              <div class="tool-detail-item">
                <strong>Qué permite hacer sobre un objeto completo</strong>
                <span>${data.scope}</span>
              </div>
              <div class="tool-detail-item">
                <strong>Ejemplo práctico</strong>
                <span>${data.example}</span>
              </div>
            </div>
          `
          : `
            <div class="tool-detail-list">
              <div class="tool-detail-item">
                <strong>Función técnica en geometría</strong>
                <span>${data.tech}</span>
              </div>
              <div class="tool-detail-item">
                <strong>Diferencia respecto al Modo Objeto</strong>
                <span>${data.diff}</span>
              </div>
              <div class="tool-detail-item">
                <strong>Elementos que modifica</strong>
                <span style="color:var(--accent-blue);font-weight:600;">${data.elements}</span>
              </div>
              <div class="tool-detail-item">
                <strong>Ejemplo práctico</strong>
                <span>${data.example}</span>
              </div>
            </div>
          `;

        card.innerHTML = `
          <button type="button" class="tool-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
            <div class="tool-head-left">
              <div class="tool-icon-box">${tool.icon}</div>
              <div>
                <h3 style="font-size:1.05rem;">${tool.name}</h3>
                <div class="meta-line" style="margin-top:0.25rem;font-size:0.8rem;">
                  <kbd>${tool.shortcut}</kbd>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span>${mode === 'object' ? 'Modo Objeto' : 'Modo Edición'}</span>
                </div>
              </div>
            </div>
            <svg class="tool-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <div class="tool-body">${detailsHtml}</div>
        `;

        const trigger = card.querySelector('.tool-trigger');
        trigger.addEventListener('click', () => {
          const isOpen = card.getAttribute('data-expanded') === 'true';
          card.setAttribute('data-expanded', isOpen ? 'false' : 'true');
          trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        });

        grid.appendChild(card);
      });
    }

    document.querySelectorAll('[data-cards-mode]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.getAttribute('data-cards-mode');
        document.querySelectorAll('[data-cards-mode]').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderCards(mode);
      });
    });

    document.getElementById('expand-all-tools-btn').addEventListener('click', () => {
      grid.querySelectorAll('.tool-card').forEach((c) => {
        c.setAttribute('data-expanded', 'true');
        c.querySelector('.tool-trigger').setAttribute('aria-expanded', 'true');
      });
    });

    document.getElementById('collapse-all-tools-btn').addEventListener('click', () => {
      grid.querySelectorAll('.tool-card').forEach((c) => {
        c.setAttribute('data-expanded', 'false');
        c.querySelector('.tool-trigger').setAttribute('aria-expanded', 'false');
      });
    });

    // Tabla comparativa de las 6 herramientas
    if (tableBody) {
      tableBody.innerHTML = '';
      VIEWPORT_TOOLS.forEach((tool) => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td><strong style="color:var(--text-primary);">${tool.name}</strong></td>
          <td><kbd>${tool.shortcut}</kbd></td>
          <td>${tool.object.scope}</td>
          <td>${tool.edit.diff}</td>
          <td style="color:var(--accent-blue);font-weight:500;">${tool.edit.elements}</td>
        `;
        tableBody.appendChild(row);
      });
    }

    renderCards(currentCardMode);
  }

  /* ------------------------------------------------------------------------
     3. PREVISUALIZADOR CANVAS EN VIVO PARA MODIFICADORES GENERATE
     ------------------------------------------------------------------------ */
  function initModifierPreview() {
    const stage = document.getElementById('mod-preview-stage');
    const canvas = document.getElementById('mod-preview-canvas');
    if (!stage || !canvas) return;

    const ctx = canvas.getContext('2d');
    const titleEl = document.getElementById('mod-sim-title');
    const descEl = document.getElementById('mod-sim-desc');
    const noteEl = document.getElementById('mod-sim-note');
    const slider = document.getElementById('mod-param-slider');
    const labelEl = document.getElementById('mod-param-label');
    const valEl = document.getElementById('mod-param-value');

    let currentMod = 'array';
    let param = 4;

    const modSpecs = {
      array: {
        title: 'Array — Repetición en cadena',
        desc: 'Replica el bloque base a lo largo del eje X manteniendo un desplazamiento relativo constante.',
        note: ' Mientras el modificador esté activo en la pila, la malla base conserva sus vértices originales.',
        label: 'Cantidad de copias (Count)',
        min: 1, max: 6, step: 1, def: 4
      },
      mirror: {
        title: 'Mirror — Simetría en tiempo real',
        desc: 'Refleja la geometría al otro lado del eje X respecto al punto de origen central.',
        note: ' Activar Clipping evita que los vértices crucen el plano central de simetría.',
        label: 'Separación desde el eje central',
        min: 1, max: 5, step: 1, def: 3
      },
      bevel: {
        title: 'Bevel — Chaflán de aristas',
        desc: 'Bisela las esquinas rectas añadiendo segmentos curvos o angulares que suavizan el contorno.',
        note: ' Requiere que el objeto tenga su escala aplicada (Ctrl+A) para lograr biseles uniformes.',
        label: 'Segmentos de bisel (Segments)',
        min: 1, max: 6, step: 1, def: 3
      },
      subsurf: {
        title: 'Subdivision Surface — Suavizado orgánico',
        desc: 'Interpola las aristas rectas de un polígono base generando una curva suave tipo Catmull-Clark.',
        note: ' Cuantos más niveles (Levels Viewport), mayor suavidad y consumo de polígonos.',
        label: 'Niveles de subdivisión',
        min: 0, max: 4, step: 1, def: 2
      },
      solidify: {
        title: 'Solidify — Espesor de pared',
        desc: 'Otorga grosor medible a una silueta plana creando caras internas y externas conectadas.',
        note: ' Indispensable para preparar láminas abiertas antes de exportar para impresión 3D.',
        label: 'Grosor (Thickness)',
        min: 1, max: 5, step: 1, def: 3
      },
      wireframe: {
        title: 'Wireframe — Celosía estructural',
        desc: 'Reemplaza las caras sólidas por barras tubulares alrededor de cada arista de la malla.',
        note: ' Combina muy bien después de Subdivision Surface o Triangulate para crear domos.',
        label: 'Grosor de barra',
        min: 1, max: 5, step: 1, def: 2
      }
    };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(280, Math.floor(rect.width * dpr));
      canvas.height = Math.max(200, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      const rect = stage.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.54;

      // Eje base de referencia
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(24, cy + 56);
      ctx.lineTo(w - 24, cy + 56);
      ctx.stroke();

      if (currentMod === 'array') {
        const count = Math.round(param);
        const boxW = 42;
        const gap = 16;
        const totalW = count * boxW + (count - 1) * gap;
        const startX = cx - totalW / 2;
        for (let i = 0; i < count; i++) {
          const x = startX + i * (boxW + gap);
          ctx.fillStyle = i === 0 ? 'rgba(234, 118, 0, 0.25)' : 'rgba(139, 92, 246, 0.22)';
          ctx.strokeStyle = i === 0 ? '#ea7600' : '#8b5cf6';
          ctx.lineWidth = 1.8;
          ctx.fillRect(x, cy - 32, boxW, 64);
          ctx.strokeRect(x, cy - 32, boxW, 64);
        }
      } else if (currentMod === 'mirror') {
        const offset = param * 18;
        // Eje central de simetría
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, 32);
        ctx.lineTo(cx, h - 24);
        ctx.stroke();
        ctx.setLineDash([]);

        // Original izquierda
        ctx.fillStyle = 'rgba(234, 118, 0, 0.25)';
        ctx.strokeStyle = '#ea7600';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - offset, cy - 44);
        ctx.lineTo(cx - offset - 52, cy - 16);
        ctx.lineTo(cx - offset - 42, cy + 44);
        ctx.lineTo(cx - offset, cy + 44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Reflejo derecha
        ctx.fillStyle = 'rgba(59, 130, 246, 0.22)';
        ctx.strokeStyle = '#3b82f6';
        ctx.beginPath();
        ctx.moveTo(cx + offset, cy - 44);
        ctx.lineTo(cx + offset + 52, cy - 16);
        ctx.lineTo(cx + offset + 42, cy + 44);
        ctx.lineTo(cx + offset, cy + 44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (currentMod === 'bevel') {
        const r = param * 6;
        const bw = 130;
        const bh = 110;
        const x = cx - bw / 2;
        const y = cy - bh / 2;
        ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + bw - r, y);
        ctx.quadraticCurveTo(x + bw, y, x + bw, y + r);
        ctx.lineTo(x + bw, y + bh - r);
        ctx.quadraticCurveTo(x + bw, y + bh, x + bw - r, y + bh);
        ctx.lineTo(x + r, y + bh);
        ctx.quadraticCurveTo(x, y + bh, x, y + bh - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Jaula original en puntos
        ctx.strokeStyle = 'rgba(234, 118, 0, 0.45)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x, y, bw, bh);
        ctx.setLineDash([]);
      } else if (currentMod === 'subsurf') {
        const level = Math.round(param);
        const sides = 4 * Math.pow(2, level);
        const radius = 64;
        // Jaula base cuadrada
        ctx.strokeStyle = 'rgba(234, 118, 0, 0.45)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(59, 130, 246, 0.24)';
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
          const ang = (i / sides) * Math.PI * 2 + Math.PI / 4;
          const r = level === 0 ? radius * 1.15 : radius * (0.94 + 0.06 / level);
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (currentMod === 'solidify') {
        const thick = param * 6;
        ctx.strokeStyle = '#ea7600';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy + 12, 68, Math.PI * 0.12, Math.PI * 0.88);
        ctx.stroke();

        ctx.fillStyle = 'rgba(139, 92, 246, 0.25)';
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = thick;
        ctx.beginPath();
        ctx.arc(cx, cy + 12, 68, Math.PI * 0.12, Math.PI * 0.88);
        ctx.stroke();
      } else {
        const barW = 2 + param * 1.4;
        const pts = [
          [cx - 66, cy + 44], [cx, cy - 60], [cx + 66, cy + 44],
          [cx - 42, cy - 10], [cx + 42, cy - 10], [cx, cy + 44]
        ];
        const edges = [[0, 1], [1, 2], [2, 0], [3, 4], [3, 5], [4, 5], [0, 3], [2, 4], [1, 3], [1, 4]];
        ctx.strokeStyle = '#ea7600';
        ctx.lineCap = 'round';
        ctx.lineWidth = barW;
        edges.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(pts[a][0], pts[a][1]);
          ctx.lineTo(pts[b][0], pts[b][1]);
          ctx.stroke();
        });
      }

      ctx.fillStyle = 'rgba(241, 245, 249, 0.82)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(`GENERATE: ${currentMod.toUpperCase()} · Valor = ${param}`, 14, 24);
    }

    function applyModSelection(modKey) {
      currentMod = modKey;
      const spec = modSpecs[modKey];
      titleEl.textContent = spec.title;
      descEl.textContent = spec.desc;
      noteEl.textContent = spec.note;
      labelEl.textContent = spec.label;
      slider.min = String(spec.min);
      slider.max = String(spec.max);
      slider.step = String(spec.step);
      slider.value = String(spec.def);
      param = spec.def;
      valEl.textContent = String(param);
      draw();
    }

    document.querySelectorAll('[data-preview-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-preview-mod]').forEach((b) => b.classList.toggle('is-active', b === btn));
        applyModSelection(btn.getAttribute('data-preview-mod'));
      });
    });

    slider.addEventListener('input', () => {
      param = parseFloat(slider.value);
      valEl.textContent = String(param);
      draw();
    });

    window.addEventListener('resize', resize);
    resize();
    applyModSelection('array');
  }

  /* ------------------------------------------------------------------------
     4. CATÁLOGO FILTRABLE DE LOS 19 MODIFICADORES GENERATE
     ------------------------------------------------------------------------ */
  function initModifiersCatalog() {
    const grid = document.getElementById('modifiers-catalog-grid');
    const countEl = document.getElementById('modifier-visible-count');
    const emptyEl = document.getElementById('modifiers-empty-state');
    const searchInput = document.getElementById('modifier-search');
    if (!grid) return;

    let activeCategory = 'all';
    let searchTerm = '';

    function getModifierIcon(cat) {
      if (cat === 'modelado') {
        return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`;
      }
      if (cat === 'geometria') {
        return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>`;
      }
      if (cat === 'repeticion') {
        return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="6" width="5" height="12" rx="1"/><rect x="10" y="6" width="5" height="12" rx="1"/><rect x="17" y="6" width="4" height="12" rx="1"/></svg>`;
      }
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 17l6-6 4 4 6-8"/></svg>`;
    }

    function renderCatalog() {
      grid.innerHTML = '';
      let visibleCount = 0;

      GENERATE_MODIFIERS.forEach((mod) => {
        const matchesCat = activeCategory === 'all' || mod.category === activeCategory;
        const q = searchTerm.trim().toLowerCase();
        const matchesSearch = !q
          || mod.name.toLowerCase().includes(q)
          || mod.desc.toLowerCase().includes(q)
          || mod.example.toLowerCase().includes(q);

        const show = matchesCat && matchesSearch;
        if (show) visibleCount += 1;

        const card = document.createElement('article');
        card.className = 'modifier-card' + (show ? '' : ' is-hidden');

        card.innerHTML = `
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.75rem;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              <div class="tool-icon-box" style="width:40px;height:40px;background:var(--accent-violet-soft);color:var(--accent-violet);">
                ${getModifierIcon(mod.category)}
              </div>
              <div>
                <h3 style="font-size:1.05rem;">${mod.name}</h3>
                <div class="meta-line" style="font-size:0.78rem;margin-top:0.15rem;">
                  <span>${mod.catLabel}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span>${mod.version}</span>
                </div>
              </div>
            </div>
          </div>

          <p style="font-size:0.9rem;">${mod.desc}</p>

          <div style="border-top:1px solid var(--border-hairline);padding-top:0.75rem;display:flex;flex-direction:column;gap:0.5rem;font-size:0.86rem;">
            <div>
              <strong style="color:var(--text-primary);">Efecto en la geometría:</strong>
              <span style="color:var(--text-secondary);"> ${mod.effect}</span>
            </div>
            <div>
              <strong style="color:var(--accent-orange);">Ejemplo práctico:</strong>
              <span style="color:var(--text-secondary);"> ${mod.example}</span>
            </div>
          </div>
        `;

        grid.appendChild(card);
      });

      if (countEl) countEl.textContent = String(visibleCount);
      if (emptyEl) emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    document.querySelectorAll('[data-mod-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-mod-filter');
        document.querySelectorAll('[data-mod-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCatalog();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchTerm = searchInput.value;
        renderCatalog();
      });
    }

    renderCatalog();
  }

  /* ------------------------------------------------------------------------
     5. ACTIVIDADES DE CONSTRUCCIÓN CON RETROALIMENTACIÓN INMEDIATA
     ------------------------------------------------------------------------ */
  function initConstructionActivities() {
    const container = document.getElementById('construction-activities');
    if (!container) return;

    const tasks = [
      {
        kicker: 'Caso práctico 1 · Selección de modificador',
        prompt: 'Tienes un plano sin grosor que representa la tela de una carpa y necesitas imprimirlo en 3D con un espesor de 3 mm. ¿Qué modificador Generate debes añadir?',
        options: ['Wireframe', 'Solidify', 'Decimate'],
        correct: 1,
        feedback: 'Solidify añade grosor uniforme (Thickness) extruyendo la superficie en sus normales para cerrar el volumen.'
      },
      {
        kicker: 'Caso práctico 2 · Modo Objeto vs. Modo Edición',
        prompt: 'Escalaste una caja en Modo Objeto a (1, 1, 3) y al aplicar un Bevel notas que el chaflán sale estirado y desigual. ¿Por qué ocurre y cómo se soluciona?',
        options: [
          'Porque la escala del objeto no está en (1,1,1); se soluciona aplicando escala con Ctrl + A → Scale.',
          'Porque Bevel solo funciona si borras el modificador Mirror.',
          'Porque el Cursor 3D está desplazado del origen mundial.'
        ],
        correct: 0,
        feedback: 'Escalar en Modo Objeto cambia el multiplicador externo Scale y distorsiona los cálculos de Bevel. Aplicar la escala (Ctrl + A) restablece el factor a (1,1,1).'
      },
      {
        kicker: 'Caso práctico 3 · Orden en la pila de modificadores',
        prompt: 'Si modelas medio casco simétrico y quieres bordes biselados limpios antes de suavizar la superficie, ¿cuál es el orden recomendado arriba hacia abajo?',
        options: [
          'Subdivision Surface → Mirror → Bevel',
          'Mirror → Bevel → Subdivision Surface',
          'Decimate → Wireframe → Mirror'
        ],
        correct: 1,
        feedback: 'Primero Mirror une ambas mitades en el centro, luego Bevel crea aristas de soporte y finalmente Subdivision Surface suaviza todo el conjunto de manera continua.'
      },
      {
        kicker: 'Caso práctico 4 · Clasificación oficial Blender',
        prompt: '¿Cuál de estos modificadores pertenece realmente a la categoría Generate en Blender 4.2 LTS?',
        options: [
          'Shrinkwrap (adherir malla a otra superficie)',
          'Displace (deformar por textura)',
          'Screw (revolución y hélice)'
        ],
        correct: 2,
        feedback: 'Screw pertenece a Generate porque crea geometría nueva a partir de un perfil. Shrinkwrap y Displace pertenecen a la categoría Deform.'
      }
    ];

    container.innerHTML = '';
    tasks.forEach((task, i) => {
      const card = document.createElement('article');
      card.className = 'question-card';

      const kicker = document.createElement('span');
      kicker.className = 'section-kicker';
      kicker.style.marginBottom = '0';
      kicker.textContent = task.kicker;

      const title = document.createElement('h3');
      title.textContent = `${i + 1}. ${task.prompt}`;

      const stack = document.createElement('div');
      stack.className = 'option-stack';

      const fb = document.createElement('div');
      fb.className = 'feedback-banner';
      fb.style.display = 'none';

      task.options.forEach((opt, optIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.textContent = opt;

        btn.addEventListener('click', () => {
          stack.querySelectorAll('button').forEach((b, idx) => {
            b.disabled = true;
            if (idx === task.correct) b.classList.add('is-correct');
            else if (idx === optIdx && idx !== task.correct) b.classList.add('is-wrong');
          });
          const ok = optIdx === task.correct;
          fb.style.display = 'block';
          fb.className = 'feedback-banner ' + (ok ? 'is-success' : 'is-error');
          fb.innerHTML = `<strong>${ok ? '✓ Excelente:' : '✕ Ten en cuenta:'}</strong> ${task.feedback}`;
        });

        stack.appendChild(btn);
      });

      card.appendChild(kicker);
      card.appendChild(title);
      card.appendChild(stack);
      card.appendChild(fb);
      container.appendChild(card);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initModeSandbox();
    initViewportToolCards();
    initModifierPreview();
    initModifiersCatalog();
    initConstructionActivities();
  });
})();

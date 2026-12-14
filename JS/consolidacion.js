/* ==========================================================================
   BLENDER — DOMINA EL ENTORNO 3D
   Lógica de Fase 03: Consolidación (Cuestionario 15 preguntas, Calificación y PDF)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     BANCO DE 15 PREGUNTAS (5 VIEWPORT · 5 MODOS · 5 GENERATE)
     Tipos: Selección múltiple, Verdadero/Falso, Identificación visual,
            Relación concepto-función y Situaciones prácticas.
     ------------------------------------------------------------------------ */
  const QUESTION_BANK = [
    // --- BLOQUE 1: 5 PREGUNTAS SOBRE HERRAMIENTAS DEL VIEWPORT ---
    {
      category: 'Herramientas del Viewport',
      typeLabel: 'Selección múltiple',
      prompt: '¿Qué atajo de teclado activa directamente la herramienta Mover (Grab) en el Viewport 3D de Blender?',
      options: ['Tecla M', 'Tecla G', 'Tecla T', 'Tecla V'],
      correct: 1,
      explanation: 'G (de Grab) mueve el objeto o los elementos seleccionados; M abre el menú de Colecciones y T muestra/oculta la barra lateral Toolbar.'
    },
    {
      category: 'Herramientas del Viewport',
      typeLabel: 'Identificación de herramienta',
      svgIcon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#ea7600" stroke-width="1.8"><circle cx="12" cy="12" r="6" stroke-dasharray="3 2"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>`,
      prompt: 'Observa el icono de retícula circular con mira en cruz. ¿Qué herramienta del Viewport representa y cuál es su función principal?',
      options: [
        'Cursor 3D: marca el punto donde nacen nuevos objetos y puede actuar como pivote.',
        'Rotar: gira la vista de la cámara alrededor de la escena.',
        'Escalar: ajusta el grosor de las aristas de un objeto.'
      ],
      correct: 0,
      explanation: 'El Cursor 3D (Shift + Clic derecho) define el punto de inserción de nuevas primitivas (Shift + A) y sirve como pivote geométrico de precisión.'
    },
    {
      category: 'Herramientas del Viewport',
      typeLabel: 'Verdadero o falso',
      prompt: 'Verdadero o falso: La herramienta Transformar (Transform) combina simultáneamente los controles visuales de Mover, Rotar y Escalar en un solo gizmo.',
      options: ['Verdadero', 'Falso'],
      correct: 0,
      explanation: 'Verdadero. El gizmo Transformar muestra flechas de traslación, arcos de rotación y cubos de escala al mismo tiempo.'
    },
    {
      category: 'Herramientas del Viewport',
      typeLabel: 'Situación práctica',
      prompt: 'Necesitas girar una rueda exactamente 90 grados alrededor del eje X sin usar el ratón libremente. ¿Qué secuencia de teclado es la más precisa?',
      options: [
        'Pulsar S → X → 90 → Enter',
        'Pulsar R → X → 90 → Enter',
        'Pulsar G → Z → 90 → Enter'
      ],
      correct: 1,
      explanation: 'R activa Rotar, X restringe la rotación al eje X y escribir 90 fija el ángulo exacto en grados.'
    },
    {
      category: 'Herramientas del Viewport',
      typeLabel: 'Relación concepto-función',
      prompt: 'Relaciona cada atajo del Viewport con su herramienta correcta: [1] W/B · [2] S · [3] R',
      options: [
        '1: Seleccionar (Box) · 2: Escalar · 3: Rotar',
        '1: Rotar · 2: Seleccionar · 3: Escalar',
        '1: Escalar · 2: Mover · 3: Cursor 3D'
      ],
      correct: 0,
      explanation: 'W alterna modos de selección (B inicia Box Select), S corresponde a Scale (Escalar) y R a Rotate (Rotar).'
    },

    // --- BLOQUE 2: 5 PREGUNTAS SOBRE MODO OBJETO Y MODO EDICIÓN ---
    {
      category: 'Modo Objeto y Modo Edición',
      typeLabel: 'Selección múltiple',
      prompt: '¿Qué tecla permite alternar rápidamente entre Modo Objeto y Modo Edición cuando tienes un objeto de malla seleccionado?',
      options: ['Barra espaciadora', 'Tabulador (Tab)', 'Ctrl + Z', 'Shift + A'],
      correct: 1,
      explanation: 'La tecla Tab cambia al instante entre Object Mode y Edit Mode sobre el objeto activo.'
    },
    {
      category: 'Modo Objeto y Modo Edición',
      typeLabel: 'Verdadero o falso',
      prompt: 'Verdadero o falso: Cuando mueves todos los vértices dentro de Modo Edición, el punto naranja de Origen del objeto se desplaza automáticamente junto con ellos.',
      options: ['Verdadero', 'Falso'],
      correct: 1,
      explanation: 'Falso. En Modo Edición mueves la geometría interna respecto al origen, pero el punto de Origen permanece fijo en su coordenada del Modo Objeto.'
    },
    {
      category: 'Modo Objeto y Modo Edición',
      typeLabel: 'Situación práctica',
      prompt: 'Escalaste un cubo en Modo Objeto y ahora su escala marca (1.0, 1.0, 4.0). ¿Qué problema provoca esto y cómo se corrige?',
      options: [
        'Provoca biseles (Bevel) y extrusiones desproporcionadas; se corrige aplicando Scale con Ctrl + A en Modo Objeto.',
        'Impide abrir el panel de propiedades; se corrige ocultando la grilla.',
        'Convierte la malla en triángulos automáticamente; se corrige pulsando Tab.'
      ],
      correct: 0,
      explanation: 'Los modificadores y herramientas calculan sobre la malla sin escalar; aplicar Scale (Ctrl + A) restablece la escala a (1, 1, 1) transfiriendo la dimensión a la geometría.'
    },
    {
      category: 'Modo Objeto y Modo Edición',
      typeLabel: 'Selección múltiple',
      prompt: 'Dentro del Modo Edición, ¿qué teclas numéricas superiores (fila alfanumérica) seleccionan respectivamente Vértices, Aristas y Caras?',
      options: ['1, 2 y 3', 'F1, F2 y F3', '7, 8 y 9', 'Q, W y E'],
      correct: 0,
      explanation: 'En Modo Edición: 1 = Vértice, 2 = Arista (Edge) y 3 = Cara (Face).'
    },
    {
      category: 'Modo Objeto y Modo Edición',
      typeLabel: 'Relación concepto-función',
      prompt: 'Identifica la diferencia exacta entre ambos modos al usar la herramienta Escalar (S):',
      options: [
        'En Modo Objeto escala todo el objeto y cambia su propiedad Scale; en Modo Edición escala solo los vértices/aristas/caras elegidos manteniendo Scale en (1,1,1).',
        'En Modo Objeto solo escala el eje Z; en Modo Edición solo escala el eje X.',
        'No existe ninguna diferencia: ambos modifican únicamente la escala de la cámara.'
      ],
      correct: 0,
      explanation: 'Modo Objeto actúa sobre el contenedor completo en la escena, mientras que Modo Edición transforma la topología interna seleccionada.'
    },

    // --- BLOQUE 3: 5 PREGUNTAS SOBRE MODIFICADORES GENERATE ---
    {
      category: 'Modificadores Generate',
      typeLabel: 'Selección múltiple',
      prompt: 'Según la documentación oficial de Blender 4.2 LTS, ¿cuál de los siguientes modificadores pertenece realmente a la categoría Generate?',
      options: ['Shrinkwrap', 'Displace', 'Solidify', 'Simple Deform'],
      correct: 2,
      explanation: 'Solidify pertenece a Generate porque genera caras nuevas para dar espesor. Shrinkwrap, Displace y Simple Deform pertenecen a Deform.'
    },
    {
      category: 'Modificadores Generate',
      typeLabel: 'Situación práctica',
      prompt: 'Estás modelando la mitad derecha de una nave espacial y necesitas que la mitad izquierda se construya en espejo fusionando el centro. ¿Qué modificador y opción utilizas?',
      options: [
        'Modificador Mirror con Clipping activo',
        'Modificador Decimate en modo Planar',
        'Modificador Build con duración de 100 frames'
      ],
      correct: 0,
      explanation: 'Mirror refleja la malla sobre el eje elegido y Clipping impide que los vértices del plano central se separen o crucen.'
    },
    {
      category: 'Modificadores Generate',
      typeLabel: 'Identificación de modificador',
      svgIcon: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" stroke-width="1.8"><rect x="3" y="6" width="5" height="12" rx="1"/><rect x="10" y="6" width="5" height="12" rx="1"/><rect x="17" y="6" width="4" height="12" rx="1"/></svg>`,
      prompt: '¿Qué modificador de la categoría Generate replica una pieza en serie lineal o radial (como los escalones de una escalera o eslabones)?',
      options: ['Weld', 'Array', 'Mask', 'Triangulate'],
      correct: 1,
      explanation: 'Array genera múltiples copias secuenciales controladas por desplazamiento relativo, constante o por un objeto Empty de referencia.'
    },
    {
      category: 'Modificadores Generate',
      typeLabel: 'Verdadero o falso',
      prompt: 'Verdadero o falso: En Blender 4.2 LTS, el modificador Boolean permite perforar o fusionar volúmenes mediante las operaciones Difference, Union e Intersect.',
      options: ['Verdadero', 'Falso'],
      correct: 0,
      explanation: 'Verdadero. Boolean realiza operaciones constructivas de sólidos (Difference, Union, Intersect) con los solvers Fast y Exact.'
    },
    {
      category: 'Modificadores Generate',
      typeLabel: 'Relación concepto-función',
      prompt: 'Asocia correctamente el modificador Generate con su función oficial en Blender:',
      options: [
        'Screw: revoluciona un perfil en torno o hélice · Wireframe: convierte aristas en barras · Weld: fusiona vértices cercanos',
        'Screw: reduce polígonos · Wireframe: oculta vértices · Weld: subdivide caras suavemente',
        'Screw: añade grosor a planos · Wireframe: perfora sólidos · Weld: convierte volúmenes OpenVDB'
      ],
      correct: 0,
      explanation: 'Screw crea tornos y espirales, Wireframe transforma las aristas en celosía tubular 3D y Weld fusiona vértices por distancia umbral (desde Blender 2.82).'
    }
  ];

  /* ------------------------------------------------------------------------
     ESTADO DEL CUESTIONARIO
     ------------------------------------------------------------------------ */
  let shuffledQuestions = [];
  let currentIndex = 0;
  let answeredCount = 0;
  let hitsCount = 0;
  let errorsCount = 0;
  let currentQuestionAnswered = false;
  let lastEvaluationResult = null;

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatGrade(correct, total) {
    const raw = (correct / total) * 10;
    return Number.isInteger(raw) ? raw.toFixed(2) : raw.toFixed(2);
  }

  function getFeedbackByGrade(gradeNum) {
    if (gradeNum >= 9) {
      return 'Dominio sobresaliente: comprendes con precisión las herramientas del Viewport, la frontera entre Modo Objeto y Edición, y el uso no destructivo de los modificadores Generate.';
    }
    if (gradeNum >= 7) {
      return 'Buen desempeño (Aprobado): manejas los fundamentos de Blender y sus modificadores principales. Repasa los detalles puntuales de versión y atajos para alcanzar la excelencia.';
    }
    if (gradeNum >= 5) {
      return 'En progreso: identificas conceptos básicos, pero conviene volver a practicar el simulador de Modo Objeto/Edición y revisar las fichas de modificadores Generate en la Fase 02.';
    }
    return 'Necesita refuerzo: te recomendamos recorrer nuevamente la Fase 01 (Anticipación) y la Fase 02 (Construcción) antes de repetir esta evaluación.';
  }

  function formatSpanishDate(dateObj) {
    return dateObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  function startQuiz() {
    shuffledQuestions = shuffleArray(QUESTION_BANK);
    currentIndex = 0;
    answeredCount = 0;
    hitsCount = 0;
    errorsCount = 0;
    currentQuestionAnswered = false;
    lastEvaluationResult = null;

    document.getElementById('final-results-section').style.display = 'none';
    document.getElementById('quiz-shell').style.display = 'block';
    updateQuizHeader();
    renderCurrentQuestion();
  }

  function updateQuizHeader() {
    document.getElementById('quiz-current-num').textContent = String(Math.min(currentIndex + 1, shuffledQuestions.length));
    document.getElementById('quiz-answered-count').textContent = `${answeredCount} / ${shuffledQuestions.length}`;
    document.getElementById('quiz-hits-count').textContent = String(hitsCount);
    document.getElementById('quiz-errors-count').textContent = String(errorsCount);

    const pct = (answeredCount / shuffledQuestions.length) * 100;
    document.getElementById('quiz-progress-bar').style.width = `${pct.toFixed(1)}%`;
  }

  function renderCurrentQuestion() {
    const stage = document.getElementById('quiz-question-stage');
    const nextBtn = document.getElementById('quiz-next-btn');
    const catLabel = document.getElementById('quiz-category-label');
    const q = shuffledQuestions[currentIndex];

    currentQuestionAnswered = false;
    nextBtn.disabled = true;
    nextBtn.textContent = currentIndex === shuffledQuestions.length - 1
      ? 'Ver calificación final →'
      : 'Siguiente pregunta →';
    catLabel.textContent = `Categoría: ${q.category} · ${q.typeLabel}`;

    stage.innerHTML = '';

    const headerRow = document.createElement('div');
    headerRow.style.display = 'flex';
    headerRow.style.alignItems = 'flex-start';
    headerRow.style.gap = '1rem';
    headerRow.style.marginBottom = '1.15rem';

    if (q.svgIcon) {
      const iconBox = document.createElement('div');
      iconBox.className = 'tool-icon-box';
      iconBox.style.width = '52px';
      iconBox.style.height = '52px';
      iconBox.innerHTML = q.svgIcon;
      headerRow.appendChild(iconBox);
    }

    const title = document.createElement('h3');
    title.style.fontSize = '1.22rem';
    title.textContent = `${currentIndex + 1}. ${q.prompt}`;
    headerRow.appendChild(title);
    stage.appendChild(headerRow);

    const stack = document.createElement('div');
    stack.className = 'option-stack';

    const fb = document.createElement('div');
    fb.className = 'feedback-banner';
    fb.style.display = 'none';
    fb.style.marginTop = '1.1rem';

    q.options.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.textContent = optText;

      btn.addEventListener('click', () => {
        if (currentQuestionAnswered) return;
        currentQuestionAnswered = true;
        answeredCount += 1;

        const isCorrect = optIdx === q.correct;
        if (isCorrect) hitsCount += 1;
        else errorsCount += 1;

        stack.querySelectorAll('button').forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.correct) b.classList.add('is-correct');
          else if (idx === optIdx && !isCorrect) b.classList.add('is-wrong');
        });

        fb.style.display = 'block';
        fb.className = 'feedback-banner ' + (isCorrect ? 'is-success' : 'is-error');
        fb.innerHTML = `<strong>${isCorrect ? '✓ Respuesta correcta:' : '✕ Respuesta incorrecta:'}</strong> ${q.explanation}`;

        nextBtn.disabled = false;
        updateQuizHeader();
      });

      stack.appendChild(btn);
    });

    stage.appendChild(stack);
    stage.appendChild(fb);
  }

  function showFinalResults() {
    const total = shuffledQuestions.length;
    const incorrect = total - hitsCount;
    const pct = ((hitsCount / total) * 100).toFixed(1);
    const gradeStr = formatGrade(hitsCount, total);
    const gradeNum = parseFloat(gradeStr);
    const approved = gradeNum >= 7.0;
    const todayStr = formatSpanishDate(new Date());
    const feedbackMsg = getFeedbackByGrade(gradeNum);

    lastEvaluationResult = {
      total,
      correct: hitsCount,
      incorrect,
      percentage: pct,
      gradeStr,
      gradeNum,
      approved,
      dateStr: todayStr,
      feedbackMsg
    };

    document.getElementById('report-date-text').textContent = `Fecha: ${todayStr}`;
    document.getElementById('report-total-q').textContent = String(total);
    document.getElementById('report-correct-q').textContent = String(hitsCount);
    document.getElementById('report-incorrect-q').textContent = String(incorrect);
    document.getElementById('report-percent').textContent = `${pct}%`;
    document.getElementById('report-grade-value').textContent = `${gradeStr} / 10`;

    const statusEl = document.getElementById('report-status-text');
    statusEl.textContent = approved ? '✓ APROBADO' : '✕ NO APROBADO · REQUIERE REFUERZO';
    statusEl.style.color = approved ? 'var(--status-success)' : 'var(--status-error)';

    document.getElementById('report-feedback-text').textContent = ' ' + feedbackMsg;

    const resultsSec = document.getElementById('final-results-section');
    resultsSec.style.display = 'block';
    resultsSec.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (window.BlenderPlatform) {
      window.BlenderPlatform.saveProgress('final_grade', lastEvaluationResult);
    }
  }

  /* ------------------------------------------------------------------------
     SISTEMA DE CALIFICACIÓN + EXPORTACIÓN REAL EN PDF (jsPDF A4) E IMPRESIÓN
     ------------------------------------------------------------------------ */
  function initReportAndPDF() {
    const nameInput = document.getElementById('student-name-input');
    const nameDisplay = document.getElementById('report-student-name');
    const validationMsg = document.getElementById('name-validation-msg');
    const applyNameBtn = document.getElementById('apply-name-btn');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    const printBtn = document.getElementById('print-results-btn');

    function syncStudentName() {
      const val = nameInput.value.trim();
      nameDisplay.textContent = val || 'Pendiente de ingresar';
      if (val) {
        validationMsg.style.display = 'none';
      }
      return val;
    }

    nameInput.addEventListener('input', syncStudentName);
    applyNameBtn.addEventListener('click', syncStudentName);

    function validateStudentName() {
      const val = syncStudentName();
      if (!val) {
        validationMsg.style.display = 'block';
        nameInput.focus();
        return null;
      }
      return val;
    }

    printBtn.addEventListener('click', () => {
      if (!validateStudentName()) return;
      window.print();
    });

    downloadPdfBtn.addEventListener('click', () => {
      const studentName = validateStudentName();
      if (!studentName || !lastEvaluationResult) return;

      const jspdfLib = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : window.jsPDF;
      if (!jspdfLib) {
        validationMsg.style.display = 'block';
        validationMsg.innerHTML = '<strong>Error al cargar el generador PDF:</strong> Usa el botón "Imprimir resultados" y selecciona Guardar como PDF.';
        return;
      }

      const doc = new jspdfLib({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const res = lastEvaluationResult;
      const pageW = 210;
      const margin = 18;
      const contentW = pageW - margin * 2;

      // Encabezado superior estilo Blender Studio
      doc.setFillColor(19, 22, 30);
      doc.rect(0, 0, pageW, 38, 'F');

      doc.setFillColor(234, 118, 0);
      doc.rect(0, 38, pageW, 2, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(17);
      doc.text('Evaluación de conocimientos sobre Blender', margin, 18);

      doc.setTextColor(203, 213, 225);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('Tema evaluado: Blender — Domina el entorno 3D (Viewport, Modos y Modificadores Generate)', margin, 27);

      // Bloque de identificación del estudiante
      let y = 54;
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(margin, y, contentW, 32, 3, 3, 'FD');

      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('ESTUDIANTE EVALUADO', margin + 6, y + 9);
      doc.text('FECHA DE EVALUACIÓN', pageW - margin - 52, y + 9);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(studentName, margin + 6, y + 17);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(res.dateStr, pageW - margin - 52, y + 17);

      doc.setTextColor(71, 85, 105);
      doc.setFontSize(9);
      doc.text('Referencia técnica: Blender 4.2 LTS · Plataforma educativa interactiva', margin + 6, y + 26);

      // Bloque de Nota Final y Estado de Aprobación
      y += 42;
      doc.setDrawColor(234, 118, 0);
      doc.setFillColor(255, 247, 237);
      doc.roundedRect(margin, y, contentW, 36, 3, 3, 'FD');

      doc.setTextColor(154, 52, 18);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('NOTA FINAL SOBRE 10 PUNTOS', margin + 8, y + 11);

      doc.setTextColor(234, 118, 0);
      doc.setFontSize(26);
      doc.text(`${res.gradeStr} / 10`, margin + 8, y + 25);

      // Estado de aprobación a la derecha
      const statusColor = res.approved ? [5, 150, 105] : [220, 38, 38];
      doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(res.approved ? 'ESTADO: APROBADO' : 'ESTADO: NO APROBADO', pageW - margin - 68, y + 18);

      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('Criterio mínimo de aprobación: 7.00 / 10', pageW - margin - 68, y + 26);

      // Tabla de métricas de rendimiento
      y += 46;
      const colW = contentW / 4;
      const metrics = [
        { label: 'Total de preguntas', value: String(res.total) },
        { label: 'Respuestas correctas', value: String(res.correct) },
        { label: 'Respuestas incorrectas', value: String(res.incorrect) },
        { label: 'Porcentaje obtenido', value: `${res.percentage}%` }
      ];

      metrics.forEach((m, idx) => {
        const x = margin + idx * colW;
        doc.setDrawColor(226, 232, 240);
        doc.setFillColor(255, 255, 255);
        doc.rect(x, y, colW - 2, 24, 'FD');

        doc.setTextColor(100, 116, 139);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.text(m.label, x + 4, y + 8);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text(m.value, x + 4, y + 18);
      });

      // Retroalimentación
      y += 34;
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(margin, y, contentW, 42, 3, 3, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text('Mensaje de retroalimentación:', margin + 6, y + 10);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const splitFeedback = doc.splitTextToSize(res.feedbackMsg, contentW - 12);
      doc.text(splitFeedback, margin + 6, y + 18);

      // Temario evaluado y fórmula
      y += 52;
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text('Áreas evaluadas en el instrumento:', margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('1. Herramientas del Viewport 3D (Seleccionar, Cursor 3D, Mover, Rotar, Escalar, Transformar)', margin, y + 7);
      doc.text('2. Modo Objeto vs. Modo Edición (Vértices, Aristas, Caras, Origen y Aplicar Escala)', margin, y + 13);
      doc.text('3. Modificadores oficiales de la categoría Generate en Blender 4.2 LTS', margin, y + 19);
      doc.text('Fórmula aplicada: Nota = (Respuestas correctas / Total de preguntas) × 10', margin, y + 28);

      // Pie de documento A4
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, 272, pageW - margin, 272);
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(8.5);
      doc.text('Blender — Domina el Entorno 3D · Certificado generado automáticamente', margin, 279);
      doc.text('Página 1 / 1', pageW - margin - 18, 279);

      const safeFile = studentName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');

      doc.save(`calificacion_blender_${safeFile || 'estudiante'}.pdf`);
    });
  }

  /* ------------------------------------------------------------------------
     TARJETAS DE MEMORIA (FLASHCARDS 3D)
     ------------------------------------------------------------------------ */
  function initFlashcards() {
    const cards = [
      { topic: 'Atajo esencial', front: 'Tecla Tab', back: 'Alterna entre Modo Objeto (objeto completo) y Modo Edición (vértices, aristas y caras).' },
      { topic: 'Modo Edición', front: 'Teclas 1, 2 y 3', back: 'Cambian el tipo de selección en Modo Edición: 1 = Vértice, 2 = Arista, 3 = Cara.' },
      { topic: 'Transformación limpia', front: 'Ctrl + A → Scale', back: 'Aplica la escala actual restableciéndola a (1,1,1) para que Bevel o Solidify funcionen sin distorsión.' },
      { topic: 'Generate · Modelado', front: 'Modificador Mirror', back: 'Duplica la geometría simétricamente sobre X, Y o Z. Activa Clipping para unir el eje central.' },
      { topic: 'Generate · Modelado', front: 'Modificador Solidify', back: 'Añade espesor real a mallas planas o superficies abiertas creando paredes interna y externa.' },
      { topic: 'Generate · Repetición', front: 'Modificador Array', back: 'Genera múltiples copias lineales o por Object Offset de manera no destructiva.' },
      { topic: 'Generate · Estructura', front: 'Modificador Weld (2.82+)', back: 'Fusiona vértices que estén más cerca de un umbral de distancia sin editar la malla base.' },
      { topic: 'Generate · Estructura', front: 'Modificador Boolean', back: 'Ejecuta Difference, Union o Intersect entre volúmenes sólidos con solvers Fast o Exact.' }
    ];

    let idx = 0;
    const stage = document.getElementById('flashcard-stage');
    const topicEl = document.getElementById('flashcard-topic');
    const frontEl = document.getElementById('flashcard-front');
    const backEl = document.getElementById('flashcard-back');
    const counterEl = document.getElementById('flashcard-counter');

    function render() {
      stage.classList.remove('is-flipped');
      const card = cards[idx];
      topicEl.textContent = card.topic;
      frontEl.textContent = card.front;
      backEl.textContent = card.back;
      counterEl.textContent = `${idx + 1} / ${cards.length}`;
    }

    function toggleFlip() {
      stage.classList.toggle('is-flipped');
    }

    stage.addEventListener('click', toggleFlip);
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });
    document.getElementById('flip-flashcard-btn').addEventListener('click', toggleFlip);
    document.getElementById('prev-flashcard-btn').addEventListener('click', () => {
      idx = (idx - 1 + cards.length) % cards.length;
      render();
    });
    document.getElementById('next-flashcard-btn').addEventListener('click', () => {
      idx = (idx + 1) % cards.length;
      render();
    });

    render();
  }

  /* ------------------------------------------------------------------------
     RETO RÁPIDO DE IDENTIFICACIÓN DE HERRAMIENTAS Y MODIFICADORES
     ------------------------------------------------------------------------ */
  function initSpeedChallenge() {
    const challenges = [
      {
        icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>`,
        clue: 'Tecla G: traslada el objeto completo en Modo Objeto o desplaza vértices seleccionados en Modo Edición.',
        options: ['Mover (Move / Grab)', 'Rotar (Rotate)', 'Cursor 3D'],
        correct: 0
      },
      {
        icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>`,
        clue: 'Tecla R: gira un objeto alrededor de su origen o inclina una cara seleccionada.',
        options: ['Escalar (Scale)', 'Rotar (Rotate)', 'Seleccionar (Select Box)'],
        correct: 1
      },
      {
        icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>`,
        clue: 'Modificador Generate que perfora o fusiona volúmenes sólidos usando Difference, Union o Intersect.',
        options: ['Boolean', 'Decimate', 'Skin'],
        correct: 0
      },
      {
        icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/></svg>`,
        clue: 'Modificador Generate que suaviza mallas poligonales con el algoritmo Catmull-Clark.',
        options: ['Triangulate', 'Subdivision Surface', 'Edge Split'],
        correct: 1
      }
    ];

    let idx = 0;
    let streak = 0;
    const iconBox = document.getElementById('speed-icon-box');
    const clueEl = document.getElementById('speed-clue');
    const optionsEl = document.getElementById('speed-options');
    const fbEl = document.getElementById('speed-feedback');
    const streakEl = document.getElementById('speed-streak');

    function renderChallenge() {
      const ch = challenges[idx];
      iconBox.innerHTML = ch.icon;
      clueEl.textContent = ch.clue;
      fbEl.style.display = 'none';
      optionsEl.innerHTML = '';

      ch.options.forEach((opt, optIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          optionsEl.querySelectorAll('button').forEach((b, i) => {
            b.disabled = true;
            if (i === ch.correct) b.classList.add('is-correct');
            else if (i === optIdx && i !== ch.correct) b.classList.add('is-wrong');
          });
          const ok = optIdx === ch.correct;
          streak = ok ? streak + 1 : 0;
          streakEl.textContent = String(streak);
          fbEl.style.display = 'block';
          fbEl.className = 'feedback-banner ' + (ok ? 'is-success' : 'is-error');
          fbEl.textContent = ok
            ? `✓ ¡Correcto! Racha actual: ${streak}.`
            : `✕ Era "${ch.options[ch.correct]}".`;
        });
        optionsEl.appendChild(btn);
      });
    }

    document.getElementById('next-speed-btn').addEventListener('click', () => {
      idx = (idx + 1) % challenges.length;
      renderChallenge();
    });

    renderChallenge();
  }

  document.addEventListener('DOMContentLoaded', () => {
    startQuiz();
    initReportAndPDF();
    initFlashcards();
    initSpeedChallenge();

    document.getElementById('quiz-next-btn').addEventListener('click', () => {
      if (!currentQuestionAnswered) return;
      if (currentIndex < shuffledQuestions.length - 1) {
        currentIndex += 1;
        updateQuizHeader();
        renderCurrentQuestion();
      } else {
        showFinalResults();
      }
    });

    document.getElementById('restart-quiz-btn').addEventListener('click', startQuiz);
    document.getElementById('retry-from-results-btn').addEventListener('click', () => {
      startQuiz();
      document.getElementById('quiz-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

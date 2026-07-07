'use strict';

const STORAGE_KEY = 'mision_contact_center_participaciones_v1';
const ADMIN_PIN = '2026';
const AUTO_RESET_SECONDS = 25;
const IDLE_RESET_SECONDS = 90;
const POINTS_CORRECT = 10;
const POINTS_PARTIAL = 5;

const participantsLabel = document.getElementById('savedCount');
const app = document.getElementById('app');
const adminDialog = document.getElementById('adminDialog');
const adminButton = document.getElementById('adminButton');
const brandButton = document.getElementById('brandButton');
const pinSection = document.getElementById('pinSection');
const adminContent = document.getElementById('adminContent');
const adminPin = document.getElementById('adminPin');
const pinError = document.getElementById('pinError');

const profiles = {
  experto: {
    name: 'Agente Experto',
    badge: 'EX',
    description: 'Tenés muy buena capacidad para escuchar, responder con claridad y resolver situaciones de atención. Sabés combinar empatía, rapidez y comunicación efectiva.'
  },
  empatico: {
    name: 'Agente Empático',
    badge: 'EM',
    description: 'Tu mayor fortaleza es entender al cliente y generar una experiencia cordial. Sabés que una buena atención empieza por escuchar.'
  },
  resolutivo: {
    name: 'Agente Resolutivo',
    badge: 'RS',
    description: 'Te enfocás en resolver el problema de forma práctica. Buscás respuestas claras y acciones concretas para ayudar al cliente.'
  },
  entrenamiento: {
    name: 'Agente en Entrenamiento',
    badge: 'TR',
    description: 'Tenés potencial para seguir mejorando tus habilidades de atención. Con práctica, empatía y conocimiento de procesos, podés brindar una excelente experiencia al cliente.'
  }
};

const questions = [
  {
    category: 'Inicio de atención',
    customerLine: 'Hola, llamo porque hace varios minutos que estoy esperando y nadie me da una respuesta.',
    text: '¿Cómo deberías iniciar la atención?',
    answers: [
      { text: 'Dígame rápido qué necesita.', points: 0, traits: {} },
      { text: 'Hola, gracias por comunicarse. Entiendo la espera, voy a ayudarte.', points: 10, traits: { empatia: 2, comunicacion: 1 }, correct: true },
      { text: 'No sé si puedo ayudarle.', points: 0, traits: {} },
      { text: 'Tiene que llamar más tarde.', points: 0, traits: {} }
    ],
    feedback: 'Una buena atención comienza con cordialidad, empatía y disposición para ayudar.'
  },
  {
    category: 'Manejo de molestia',
    customerLine: 'Estoy bastante molesto. Ya expliqué mi problema dos veces y sigo sin una solución.',
    text: '¿Qué deberías hacer primero?',
    answers: [
      { text: 'Decirle que no es tu culpa.', points: 0, traits: {} },
      { text: 'Escucharlo, pedir disculpas por la espera y ofrecer ayuda.', points: 10, traits: { empatia: 2, comunicacion: 1 }, correct: true },
      { text: 'Pasarlo a otra área sin explicación.', points: 0, traits: {} },
      { text: 'Cortar la llamada.', points: 0, traits: {} }
    ],
    feedback: 'Escuchar y reconocer la situación baja la tensión y abre el camino a una solución.'
  },
  {
    category: 'Resolución de problemas',
    customerLine: 'Necesito saber ahora si mi trámite quedó aprobado, pero en la pantalla no aparece el estado final.',
    text: 'Si no tenés la solución inmediata, ¿qué es lo más correcto?',
    answers: [
      { text: 'Inventar una respuesta para terminar rápido.', points: 0, traits: {} },
      { text: 'Ignorar el problema.', points: 0, traits: {} },
      { text: 'Informar con claridad, registrar el caso y derivarlo correctamente.', points: 10, traits: { resolucion: 2, comunicacion: 1 }, correct: true },
      { text: 'Finalizar la llamada sin explicación.', points: 0, traits: {} }
    ],
    feedback: 'Cuando no hay respuesta inmediata, la claridad y el seguimiento protegen la experiencia del cliente.'
  },
  {
    category: 'Uso de sistemas',
    customerLine: 'La grabación me pidió marcar una opción y después me derivó con ustedes. ¿Eso para qué sirve?',
    text: '¿Cuál sería la explicación correcta sobre el IVR?',
    answers: [
      { text: 'Para bloquear llamadas.', points: 0, traits: {} },
      { text: 'Para organizar y dirigir al cliente según su necesidad.', points: 10, traits: { tecnologia: 2 }, correct: true },
      { text: 'Para reemplazar por completo a todos los agentes.', points: 5, traits: { tecnologia: 1 }, partial: true },
      { text: 'Para cortar llamadas automáticamente.', points: 0, traits: {} }
    ],
    feedback: 'El IVR ordena el ingreso de consultas y ayuda a llevar al cliente al flujo o equipo correcto.'
  },
  {
    category: 'Indicadores',
    customerLine: 'Ayer llamé y estuve mucho tiempo en línea antes de que me atendieran. ¿Ustedes miden eso?',
    text: '¿Qué indicador permite medir cuánto espera un cliente antes de ser atendido?',
    answers: [
      { text: 'Tiempo de espera.', points: 10, traits: { tecnologia: 1, resolucion: 1 }, correct: true },
      { text: 'Nombre del cliente.', points: 0, traits: {} },
      { text: 'Color de la pantalla.', points: 0, traits: {} },
      { text: 'Cantidad de teclas presionadas.', points: 0, traits: {} }
    ],
    feedback: 'El tiempo de espera ayuda a detectar demoras y mejorar la operación.'
  },
  {
    category: 'Comunicación clara',
    customerLine: 'No entiendo los pasos que tengo que hacer. Me hablaron con palabras técnicas y quedé igual.',
    text: '¿Cuál es la mejor forma de explicar la solución?',
    answers: [
      { text: 'Usar palabras técnicas sin explicación.', points: 0, traits: {} },
      { text: 'Hablar rápido para terminar antes.', points: 0, traits: {} },
      { text: 'Explicar paso a paso con lenguaje claro.', points: 10, traits: { comunicacion: 2 }, correct: true },
      { text: 'Decirle que busque la información solo.', points: 0, traits: {} }
    ],
    feedback: 'Una explicación clara reduce errores, repreguntas y frustración.'
  },
  {
    category: 'Verificación de datos',
    customerLine: 'Quiero cambiar el correo de contacto de mi cuenta. ¿Puede hacerlo ahora?',
    text: '¿Qué deberías hacer antes de modificar datos del cliente?',
    answers: [
      { text: 'Cambiarlo sin validar nada para ahorrar tiempo.', points: 0, traits: {} },
      { text: 'Pedirle que llame otro día.', points: 0, traits: {} },
      { text: 'Validar su identidad según el procedimiento y confirmar el dato nuevo.', points: 10, traits: { resolucion: 1, comunicacion: 1, tecnologia: 1 }, correct: true },
      { text: 'Anotar el correo en un papel y seguir con otro llamado.', points: 0, traits: {} }
    ],
    feedback: 'Antes de cambiar información sensible hay que validar identidad, seguir el proceso y confirmar el dato actualizado.'
  },
  {
    category: 'Derivación responsable',
    customerLine: 'Me pasaron con tres personas distintas y nadie me explica por qué. No quiero volver a contar todo.',
    text: '¿Cómo deberías manejar una derivación?',
    answers: [
      { text: 'Transferirlo rápido sin avisar.', points: 0, traits: {} },
      { text: 'Explicar el motivo, resumir el caso y derivar al área correcta.', points: 10, traits: { comunicacion: 1, resolucion: 2 }, correct: true },
      { text: 'Decirle que no hay otra opción.', points: 0, traits: {} },
      { text: 'Dejarlo en espera hasta que corte.', points: 0, traits: {} }
    ],
    feedback: 'Una derivación responsable reduce la frustración y evita que el cliente repita información innecesariamente.'
  },
  {
    category: 'Seguimiento',
    customerLine: 'Me dijeron que me iban a contactar y nunca recibí novedades. ¿Cómo sé que esta vez sí van a responder?',
    text: '¿Cuál es la mejor respuesta?',
    answers: [
      { text: 'No puedo prometerle nada.', points: 0, traits: {} },
      { text: 'Registrar el caso, informar el plazo de respuesta y confirmar el canal de contacto.', points: 10, traits: { resolucion: 2, comunicacion: 1 }, correct: true },
      { text: 'Pedirle que vuelva a llamar hasta que alguien sepa.', points: 0, traits: {} },
      { text: 'Decirle que espere sin darle más información.', points: 0, traits: {} }
    ],
    feedback: 'El seguimiento necesita registro, plazos claros y un canal confirmado para que el cliente sepa qué esperar.'
  },
  {
    category: 'Cierre de llamada',
    customerLine: 'Bueno, entonces quedamos en que mi reclamo fue registrado y me responden por correo.',
    text: 'Antes de finalizar la llamada, ¿qué deberías hacer?',
    answers: [
      { text: 'Cortar apenas se resuelva el problema.', points: 0, traits: {} },
      { text: 'Confirmar si el cliente necesita algo más.', points: 10, traits: { empatia: 1, comunicacion: 1 }, correct: true },
      { text: 'Dejar al cliente en silencio.', points: 0, traits: {} },
      { text: 'Transferirlo sin avisar.', points: 0, traits: {} }
    ],
    feedback: 'El cierre confirma que la necesidad quedó cubierta y deja una última impresión positiva.'
  }
];

const maxScore = questions.length * POINTS_CORRECT;

const state = {
  screen: 'welcome',
  participant: emptyParticipant(),
  currentQuestion: 0,
  score: 0,
  traits: emptyTraits(),
  answers: [],
  startedAt: null,
  questionStartedAt: null,
  result: null,
  autoTimer: null,
  idleTimer: null,
  callTimer: null,
  callSeconds: 0
};

function emptyParticipant() {
  return { nombre: '', empresa: '', correo: '', telefono: '' };
}

function emptyTraits() {
  return { empatia: 0, resolucion: 0, comunicacion: 0, tecnologia: 0 };
}

function getRecords() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  updateSavedCount();
}

function updateSavedCount() {
  const count = getRecords().length;
  participantsLabel.textContent = `${count} ${count === 1 ? 'participación' : 'participaciones'}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function resetState() {
  stopTimers();
  Object.assign(state, {
    screen: 'welcome',
    participant: emptyParticipant(),
    currentQuestion: 0,
    score: 0,
    traits: emptyTraits(),
    answers: [],
    startedAt: null,
    questionStartedAt: null,
    result: null,
    autoTimer: null,
    idleTimer: null,
    callTimer: null,
    callSeconds: 0
  });
  render();
}

function stopTimers() {
  if (state.autoTimer) clearInterval(state.autoTimer);
  if (state.idleTimer) clearTimeout(state.idleTimer);
  if (state.callTimer) clearInterval(state.callTimer);
}

function armIdleReset() {
  if (state.idleTimer) clearTimeout(state.idleTimer);
  if (state.screen === 'welcome' || state.screen === 'result') return;
  state.idleTimer = setTimeout(resetState, IDLE_RESET_SECONDS * 1000);
}

function render() {
  stopTimers();
  if (state.screen === 'welcome') renderWelcome();
  if (state.screen === 'participant') renderParticipant();
  if (state.screen === 'incoming') renderIncomingCall();
  if (state.screen === 'quiz') renderQuestion();
  if (state.screen === 'result') renderResult();
  armIdleReset();
}

function renderWelcome() {
  app.innerHTML = `
    <section class="screen mission-home">
      <div class="hero-panel">
        <div class="hero-copy">
          <p class="eyebrow">Experiencia interactiva</p>
          <h1>Misión Contact Center</h1>
          <p class="lead">Atendé la llamada entrante, resolvé el desafío y descubrí tu perfil de agente.</p>
          <button class="primary-button xl" id="startButton" type="button">Comenzar</button>
        </div>
        <div class="contact-visual" aria-hidden="true">
          <div class="phone-frame">
            <div class="phone-speaker"></div>
            <div class="call-card-mini">
              <span>Llamada entrante</span>
              <strong>Mariana Rodríguez</strong>
              <small>Consulta de servicio</small>
            </div>
            <div class="agent-lines">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  document.getElementById('startButton').addEventListener('click', () => {
    state.screen = 'participant';
    render();
  });
}

function renderParticipant() {
  app.innerHTML = `
    <section class="screen">
      <div class="card form-grid">
        <div>
          <p class="eyebrow">Datos del participante</p>
          <h2>Antes de atender</h2>
          <p class="lead">Ingresá tu nombre para recibir la llamada.</p>
        </div>
        <div class="fields-grid single-field">
          <label>
            <span class="field-label">Nombre *</span>
            <input class="text-input" id="nombre" type="text" maxlength="60" autocomplete="name" placeholder="Tu nombre" value="${escapeHtml(state.participant.nombre)}" />
          </label>
        </div>
        <p class="error-text" id="participantError" hidden>Ingresá un nombre para continuar.</p>
        <div class="action-row">
          <button class="secondary-button" id="backButton" type="button">Volver</button>
          <button class="primary-button" id="continueButton" type="button">Continuar</button>
        </div>
      </div>
    </section>`;

  const nombre = document.getElementById('nombre');
  nombre.focus();

  document.getElementById('backButton').addEventListener('click', resetState);
  document.getElementById('continueButton').addEventListener('click', () => {
    state.participant = {
      nombre: nombre.value.trim(),
      empresa: '',
      correo: '',
      telefono: ''
    };
    if (state.participant.nombre.length < 2) {
      document.getElementById('participantError').hidden = false;
      return;
    }
    state.screen = 'incoming';
    render();
  });
}

function renderIncomingCall() {
  const messages = [
    'El cliente sigue esperando...',
    'Tocá para atender la llamada',
    'Tu misión está por comenzar',
    '¿Podés resolver la consulta?'
  ];

  app.innerHTML = `
    <section class="screen incoming-screen">
      <div class="incoming-card">
        <p class="eyebrow">Llamada entrante</p>
        <div class="ring-visual" aria-hidden="true">
          <div class="ring-circle"></div>
          <div class="phone-icon">TEL</div>
        </div>
        <h2>Mariana Rodríguez</h2>
        <p class="lead centered">Necesita ayuda con una consulta de servicio.</p>
        <div class="wait-status">
          <span id="waitMessage">${messages[0]}</span>
          <strong id="waitTimer">00:00</strong>
        </div>
        <p class="help-text">La llamada seguirá disponible hasta que toques atender.</p>
        <button class="answer-call-button" id="answerCall" type="button">Atender llamada</button>
      </div>
    </section>`;

  const waitMessage = document.getElementById('waitMessage');
  const waitTimer = document.getElementById('waitTimer');
  state.callSeconds = 0;
  state.callTimer = setInterval(() => {
    state.callSeconds += 1;
    const minutes = String(Math.floor(state.callSeconds / 60)).padStart(2, '0');
    const seconds = String(state.callSeconds % 60).padStart(2, '0');
    waitTimer.textContent = `${minutes}:${seconds}`;
    waitMessage.textContent = messages[Math.floor(state.callSeconds / 5) % messages.length];
  }, 1000);

  document.getElementById('answerCall').addEventListener('click', () => {
    state.startedAt = new Date();
    state.currentQuestion = 0;
    state.score = 0;
    state.answers = [];
    state.traits = emptyTraits();
    state.screen = 'quiz';
    render();
  });
}

function renderQuestion() {
  const q = questions[state.currentQuestion];
  const progress = Math.round((state.currentQuestion / questions.length) * 100);
  state.questionStartedAt = new Date();
  app.innerHTML = `
    <section class="screen">
      <div class="quiz-header">
        <div class="progress-row">
          <span>Pregunta ${state.currentQuestion + 1} de ${questions.length}</span>
          <span>${state.score}/${maxScore} puntos</span>
        </div>
        <div class="progress-track"><div class="progress-bar" style="width:${progress}%"></div></div>
      </div>
      <div class="card question-card">
        <p class="eyebrow">${escapeHtml(q.category)}</p>
        <p class="client-message"><strong>Cliente:</strong> ${escapeHtml(q.customerLine)}</p>
        <h2 class="question-text">${escapeHtml(q.text)}</h2>
        <div class="answers-grid">
          ${q.answers.map((answer, index) => `
            <button class="answer-button" type="button" data-index="${index}">
              <span>${String.fromCharCode(65 + index)}</span>
              ${escapeHtml(answer.text)}
            </button>`).join('')}
        </div>
      </div>
    </section>`;

  document.querySelectorAll('.answer-button').forEach(button => {
    button.addEventListener('click', () => chooseAnswer(Number(button.dataset.index)));
  });
}

function chooseAnswer(answerIndex) {
  const question = questions[state.currentQuestion];
  const answer = question.answers[answerIndex];
  const seconds = Math.max(1, Math.round((new Date() - state.questionStartedAt) / 1000));

  state.score += answer.points;
  Object.entries(answer.traits).forEach(([trait, value]) => {
    state.traits[trait] += value;
  });
  state.answers.push({
    numero: state.currentQuestion + 1,
    categoria: question.category,
    pregunta: question.text,
    respuesta: answer.text,
    puntos: answer.points,
    correcta: Boolean(answer.correct),
    parcial: Boolean(answer.partial),
    tiempo_segundos: seconds,
    feedback: question.feedback
  });

  state.currentQuestion += 1;
  if (state.currentQuestion < questions.length) {
    state.screen = 'quiz';
    render();
    return;
  }
  finishQuiz();
}

function answerStatus(answer) {
  if (answer.correcta) return 'Correcto';
  if (answer.parcial) return 'Parcialmente correcto';
  return 'Incorrecto';
}

function answerStatusClass(answer) {
  if (answer.correcta) return 'positive';
  if (answer.parcial) return 'partial';
  return 'negative';
}

function getResultInsight(result) {
  if (result.porcentaje >= 86) {
    return 'Excelente cierre: combinaste buen trato, claridad y resolución durante la simulación.';
  }
  if (result.porcentaje >= 70) {
    return 'Buen resultado: resolviste la mayoría de las situaciones y tenés una base sólida para atender clientes.';
  }
  if (result.porcentaje >= 55) {
    return 'Vas bien: ya tenés buenas respuestas, pero hay oportunidades claras para mejorar la consistencia.';
  }
  return 'Buen punto de partida: reforzar procesos y comunicación te va a ayudar a responder con más seguridad.';
}

function getCategorySummary(responses) {
  const grouped = responses.reduce((summary, answer) => {
    if (!summary[answer.categoria]) {
      summary[answer.categoria] = { category: answer.categoria, score: 0, max: POINTS_CORRECT };
    }
    summary[answer.categoria].score += answer.puntos;
    return summary;
  }, {});

  return Object.values(grouped)
    .map(item => ({
      ...item,
      percentage: Math.round((item.score / item.max) * 100)
    }))
    .sort((a, b) => b.percentage - a.percentage || a.category.localeCompare(b.category, 'es'));
}

function renderFinalFeedback(responses) {
  const summary = getCategorySummary(responses);
  const strongest = summary[0];
  const weakest = summary[summary.length - 1];
  const hasFocusItems = summary.some(item => item.percentage < 100);
  const focusItems = summary
    .filter(item => item.percentage < 100)
    .slice(-3)
    .reverse();

  return `
    <div class="final-feedback-simple" aria-label="Resumen de feedback">
      <article>
        <span>Mejor desempeño</span>
        <strong>${escapeHtml(strongest.category)}</strong>
        <p>${strongest.percentage}% de efectividad en esta habilidad.</p>
      </article>
      <article>
        <span>${hasFocusItems ? 'Para reforzar' : 'A mantener'}</span>
        <strong>${escapeHtml(hasFocusItems ? weakest.category : 'Consistencia general')}</strong>
        <p>${hasFocusItems ? 'Repasar este punto puede mejorar la atención en próximas llamadas.' : 'Respondiste con criterio sólido durante toda la experiencia.'}</p>
      </article>
    </div>
    <div class="focus-panel">
      <div>
        <h3>${hasFocusItems ? 'Próximos focos' : 'Habilidades destacadas'}</h3>
        <p>${hasFocusItems ? 'Una guía breve para seguir mejorando sin revisar cada respuesta una por una.' : 'Tus mejores resultados de la simulación, resumidos por habilidad.'}</p>
      </div>
      <ul>
        ${(hasFocusItems ? focusItems : summary.slice(0, 3)).map(item => `
          <li>
            <span>${escapeHtml(item.category)}</span>
            <strong>${item.percentage}%</strong>
          </li>`).join('')}
      </ul>
    </div>`;
}

function finishQuiz() {
  const percentage = Math.round((state.score / maxScore) * 100);
  const profileKey = resolveProfile(percentage);
  const completedAt = new Date();
  const record = {
    id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    fecha_iso: completedAt.toISOString(),
    fecha_local: completedAt.toLocaleString('es-UY'),
    nombre: state.participant.nombre,
    empresa: state.participant.empresa,
    correo: state.participant.correo,
    telefono: state.participant.telefono,
    puntaje: state.score,
    puntaje_maximo: maxScore,
    porcentaje: percentage,
    perfil: profiles[profileKey].name,
    perfil_key: profileKey,
    fortalezas: { ...state.traits },
    duracion_segundos: Math.max(1, Math.round((completedAt - state.startedAt) / 1000)),
    respuestas: state.answers.map(item => ({ ...item }))
  };

  const records = getRecords();
  records.push(record);
  saveRecords(records);
  state.result = record;
  state.screen = 'result';
  render();
}

function resolveProfile(percentage) {
  if (percentage >= 86) return 'experto';
  if (percentage < 55) return 'entrenamiento';
  if (state.traits.resolucion > state.traits.empatia) return 'resolutivo';
  return 'empatico';
}

function renderResult() {
  const result = state.result;
  const profile = profiles[result.perfil_key];
  app.innerHTML = `
    <section class="screen">
      <div class="result-card">
        <div class="result-layout">
          <div class="result-badge">
            <div class="profile-badge">${profile.badge}</div>
            <p class="eyebrow">Resultado final</p>
            <h2>${escapeHtml(result.nombre)}, tu perfil es:<br>${escapeHtml(profile.name)}</h2>
            <strong class="final-score">${result.puntaje}/${result.puntaje_maximo}</strong>
          </div>
          <div>
            <p class="lead">${escapeHtml(profile.description)}</p>
            <p class="result-insight">${escapeHtml(getResultInsight(result))}</p>
            <div class="summary-grid">
              <div><span>Correctas</span><strong>${result.respuestas.filter(item => item.correcta).length}</strong></div>
              <div><span>Porcentaje</span><strong>${result.porcentaje}%</strong></div>
              <div><span>Duración</span><strong>${result.duracion_segundos}s</strong></div>
            </div>
            <div class="thanks-box">
              <strong>Gracias por participar.</strong>
              <span>Los datos quedaron guardados localmente en este dispositivo.</span>
            </div>
            <div class="final-feedback-list">
              <div class="final-feedback-title">
                <h3>Resumen del feedback</h3>
                <span>${result.respuestas.length} preguntas</span>
              </div>
              ${renderFinalFeedback(result.respuestas)}
            </div>
            <div class="action-row">
              <button class="primary-button" id="playAgain" type="button">Jugar de nuevo</button>
              <button class="secondary-button" id="finishButton" type="button">Finalizar</button>
            </div>
            <p class="help-text" id="countdownText"></p>
          </div>
        </div>
      </div>
    </section>`;

  document.getElementById('playAgain').addEventListener('click', resetState);
  document.getElementById('finishButton').addEventListener('click', resetState);

  let remaining = AUTO_RESET_SECONDS;
  const countdown = document.getElementById('countdownText');
  countdown.textContent = `La pantalla se reiniciará automáticamente en ${remaining} segundos.`;
  state.autoTimer = setInterval(() => {
    remaining -= 1;
    countdown.textContent = `La pantalla se reiniciará automáticamente en ${remaining} segundos.`;
    if (remaining <= 0) resetState();
  }, 1000);
}

function openAdmin() {
  pinSection.hidden = false;
  adminContent.hidden = true;
  adminPin.value = '';
  pinError.hidden = true;
  adminDialog.showModal();
  setTimeout(() => adminPin.focus(), 50);
}

function unlockAdmin() {
  if (adminPin.value !== ADMIN_PIN) {
    pinError.hidden = false;
    return;
  }
  pinSection.hidden = true;
  adminContent.hidden = false;
  renderAdminData();
}

function renderAdminData() {
  const records = getRecords();
  const totalScore = records.reduce((sum, item) => sum + Number(item.puntaje || 0), 0);
  const averageScore = records.length ? Math.round(totalScore / records.length) : 0;
  const profileCounts = records.reduce((acc, item) => {
    acc[item.perfil] = (acc[item.perfil] || 0) + 1;
    return acc;
  }, {});
  const topProfile = Object.entries(profileCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Sin datos';

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card"><span>Total</span><strong>${records.length}</strong></div>
    <div class="stat-card"><span>Puntaje promedio</span><strong>${averageScore}/${maxScore}</strong></div>
    <div class="stat-card"><span>Perfil más obtenido</span><strong>${escapeHtml(topProfile)}</strong></div>
    <div class="stat-card"><span>Duración media</span><strong>${averageDuration(records)}s</strong></div>
    <div class="stat-card"><span>Expertos</span><strong>${profileCounts['Agente Experto'] || 0}</strong></div>
    <div class="stat-card"><span>Empáticos</span><strong>${profileCounts['Agente Empático'] || 0}</strong></div>
    <div class="stat-card"><span>Resolutivos</span><strong>${profileCounts['Agente Resolutivo'] || 0}</strong></div>
    <div class="stat-card"><span>En entrenamiento</span><strong>${profileCounts['Agente en Entrenamiento'] || 0}</strong></div>`;

  const tbody = document.getElementById('recordsTableBody');
  tbody.innerHTML = records.length
    ? records.slice().reverse().map(record => `
        <tr>
          <td>${escapeHtml(record.fecha_local)}</td>
          <td>${escapeHtml(record.nombre)}</td>
          <td>${escapeHtml(record.perfil)} · ${escapeHtml(record.puntaje)}/${escapeHtml(record.puntaje_maximo)}</td>
        </tr>`).join('')
    : '<tr><td colspan="3">Todavía no hay participaciones guardadas.</td></tr>';
}

function averageDuration(records) {
  if (!records.length) return 0;
  return Math.round(records.reduce((sum, item) => sum + Number(item.duracion_segundos || 0), 0) / records.length);
}

function csvEscape(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

function exportCsv() {
  const records = getRecords();
  if (!records.length) {
    alert('No hay participaciones para exportar.');
    return;
  }

  const headers = [
    'ID', 'Fecha', 'Nombre', 'Empresa', 'Correo', 'Telefono', 'Puntaje', 'Puntaje maximo', 'Porcentaje',
    'Perfil', 'Duracion segundos',
    ...questions.map((_, index) => `Pregunta ${index + 1}`),
    ...questions.map((_, index) => `Respuesta ${index + 1}`),
    ...questions.map((_, index) => `Puntos ${index + 1}`),
    ...questions.map((_, index) => `Tiempo ${index + 1}`),
    ...questions.map((_, index) => `Feedback ${index + 1}`)
  ];

  const rows = records.map(record => [
    record.id,
    record.fecha_local,
    record.nombre,
    record.empresa,
    record.correo,
    record.telefono,
    record.puntaje,
    record.puntaje_maximo,
    record.porcentaje,
    record.perfil,
    record.duracion_segundos,
    ...questions.map((_, index) => record.respuestas?.[index]?.pregunta ?? ''),
    ...questions.map((_, index) => record.respuestas?.[index]?.respuesta ?? ''),
    ...questions.map((_, index) => record.respuestas?.[index]?.puntos ?? ''),
    ...questions.map((_, index) => record.respuestas?.[index]?.tiempo_segundos ?? ''),
    ...questions.map((_, index) => record.respuestas?.[index]?.feedback ?? '')
  ]);

  const csv = '\uFEFF' + [headers, ...rows].map(row => row.map(csvEscape).join(';')).join('\r\n');
  downloadFile(csv, `mision_contact_center_${dateStamp()}.csv`, 'text/csv;charset=utf-8');
}

function exportJson() {
  const records = getRecords();
  if (!records.length) {
    alert('No hay participaciones para exportar.');
    return;
  }
  downloadFile(JSON.stringify(records, null, 2), `respaldo_mision_contact_center_${dateStamp()}.json`, 'application/json');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function dateStamp() {
  const now = new Date();
  const pad = value => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}`;
}

function clearData() {
  const records = getRecords();
  if (!records.length) return;
  const confirmation = prompt(`Hay ${records.length} participaciones. Escribí BORRAR para eliminarlas:`);
  if (confirmation !== 'BORRAR') return;
  localStorage.removeItem(STORAGE_KEY);
  updateSavedCount();
  renderAdminData();
}

['click', 'touchstart'].forEach(eventName => {
  window.addEventListener(eventName, armIdleReset, { passive: true });
});
window.addEventListener('keydown', armIdleReset);

adminButton.addEventListener('click', openAdmin);
brandButton.addEventListener('click', resetState);
brandButton.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    resetState();
  }
});
document.getElementById('unlockAdmin').addEventListener('click', unlockAdmin);
document.getElementById('exportCsv').addEventListener('click', exportCsv);
document.getElementById('exportJson').addEventListener('click', exportJson);
document.getElementById('clearData').addEventListener('click', clearData);
adminPin.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    unlockAdmin();
  }
});
window.addEventListener('keydown', event => {
  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'e') openAdmin();
});

updateSavedCount();
render();

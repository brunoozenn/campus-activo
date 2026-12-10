/* =========================================================
   ESTADO INICIAL DE LA APLICACIÓN (SIMULACIÓN EN MEMORIA)
========================================================= */
const state = {
  studentPoints: 120,
  activities: [
    { id: 1, title: "Básquetbol Recreativo", slot: "tarde", schedule: "Hoy · 14:00 - 15:30", place: "Gimnasio Central", joined: false },
    { id: 2, title: "Natación Libre", slot: "manana", schedule: "Mañana · 09:00 - 10:00", place: "Piscina Temperada", joined: false },
    { id: 3, title: "Fútbol 7 Mixto", slot: "tarde", schedule: "Jueves · 16:30 - 18:00", place: "Cancha Sintética 2", joined: false }
  ],
  buddies: [
    { id: 1, sport: "Trote Suave Campus", time: "Hoy · 17:30", members: "3/4 cupos", joined: false },
    { id: 2, sport: "Vóley Playa", time: "Viernes · 13:00", members: "5/6 cupos", joined: false }
  ],
  routines: [
    { id: 1, name: "Calentamiento articular + 15 min elíptica", done: true },
    { id: 2, name: "Fuerza tren superior (Press + Remo 4x10)", done: true },
    { id: 3, name: "Series de velocidad 6x200m", done: false }
  ],
  facilities: [
    { id: 1, name: "Pista Atlética", status: "Disponible", occupancy: "30%", reserved: false },
    { id: 2, name: "Sala de Musculación", status: "Media", occupancy: "65%", reserved: false },
    { id: 3, name: "Cancha Techada", status: "Disponible", occupancy: "20%", reserved: false }
  ],
  sessions: [
    { id: 1, title: "Resistencia Aeróbica", slot: "Hoy · 17:00 · Pista Atlética" },
    { id: 2, title: "Técnica de Relevo 4x100", slot: "Jueves · 16:30 · Cancha Norte" }
  ],
  roster: [
    { id: 1, name: "Camila Torres", performance: "94% (Óptimo)", alert: false, present: true },
    { id: 2, name: "Mateo Silva", performance: "88% (Fatiga leve)", alert: true, present: true },
    { id: 3, name: "Valeria Rojas", performance: "91% (Óptimo)", alert: false, present: true },
    { id: 4, name: "Diego Paredes", performance: "79% (Fatiga alta)", alert: true, present: false }
  ]
};

/* =========================================================
   SISTEMA DE RETROALIMENTACIÓN (TOASTS ACCESIBLES)
========================================================= */
function showToast(message) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3500);
}

/* =========================================================
   NAVEGACIÓN ENTRE LOS 3 SEGMENTOS SIN RECARGAR
========================================================= */
const roleTabs = document.querySelectorAll(".role-tab");
const roleViews = document.querySelectorAll(".role-view");

roleTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetId = tab.dataset.target;

    roleTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    roleViews.forEach((view) => {
      if (view.id === targetId) {
        view.classList.remove("hidden");
      } else {
        view.classList.add("hidden");
      }
    });
  });
});

/* =========================================================
   CONTROL GLOBAL DE FUNCIONES DE IA (PRIVACIDAD Y AUTONOMÍA)
========================================================= */
const aiMasterToggle = document.getElementById("ai-master-toggle");
const aiBoxes = document.querySelectorAll(".ai-card");

aiMasterToggle.addEventListener("change", (e) => {
  const enabled = e.target.checked;
  aiBoxes.forEach((box) => {
    box.classList.toggle("hidden", !enabled);
  });
  showToast(
    enabled
      ? "Sugerencias inteligentes activadas. Mantienes el control total."
      : "Sugerencias inteligentes pausadas por el usuario."
  );
});

/* Manejo de Acciones IA: Aceptar, Modificar, Rechazar */
document.querySelectorAll("[data-ai-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.aiAction;
    const role = btn.dataset.role;
    const box = document.getElementById(`ai-box-${role}`);
    const editArea = document.getElementById(`ai-edit-${role}`);

    if (action === "modify") {
      editArea.classList.toggle("hidden");
      return;
    }

    if (action === "reject") {
      box.classList.add("hidden");
      showToast("Sugerencia descartada. No se realizaron cambios.");
      return;
    }

    if (action === "accept") {
      if (role === "estudiantes") {
        const text = document.getElementById("ai-text-estudiantes").innerText;
        state.activities.unshift({
          id: Date.now(),
          title: text.includes("Tenis") ? "Tenis de Mesa (IA)" : text.includes("Yoga") ? "Yoga Activo (IA)" : "Funcional Express (IA)",
          slot: "tarde",
          schedule: "Confirmado por ti",
          place: "Campus Deportivo",
          joined: true
        });
        updateStudentPoints(30);
        renderActivities();
        showToast("Actividad añadida a tu agenda (+30 pts).");
      } else if (role === "deportistas") {
        const customRoutine = document.getElementById("ai-input-deportistas").value;
        state.routines.push({ id: Date.now(), name: `${customRoutine} [IA]`, done: false });
        renderRoutines();
        showToast("Rutina recomendada agregada a tu lista de hoy.");
      } else if (role === "entrenadores") {
        const customNote = document.getElementById("ai-input-entrenadores").value;
        state.sessions.unshift({
          id: Date.now(),
          title: `Ajuste IA: ${customNote}`,
          slot: "Aplicado a la sesión de hoy"
        });
        renderSessions();
        showToast("Ajuste aplicado al plan de entrenamiento del equipo.");
      }
      box.classList.add("hidden");
    }
  });
});

/* Guardado de edición en módulos IA */
document.getElementById("ai-save-estudiantes").addEventListener("click", () => {
  const val = document.getElementById("ai-select-estudiantes").value;
  document.getElementById("ai-text-estudiantes").innerHTML = `Sugerencia ajustada por ti: <strong>${val}</strong> (+30 pts).`;
  document.getElementById("ai-edit-estudiantes").classList.add("hidden");
  showToast("Preferencia horaria actualizada.");
});

document.getElementById("ai-save-deportistas").addEventListener("click", () => {
  const val = document.getElementById("ai-input-deportistas").value.trim();
  if (val) {
    document.getElementById("ai-text-deportistas").innerHTML = `Rutina personalizada: <strong>${val}</strong>.`;
    document.getElementById("ai-edit-deportistas").classList.add("hidden");
    showToast("Parámetros de rutina actualizados.");
  }
});

document.getElementById("ai-save-entrenadores").addEventListener("click", () => {
  const val = document.getElementById("ai-input-entrenadores").value.trim();
  if (val) {
    document.getElementById("ai-text-entrenadores").innerHTML = `Ajuste editado: <strong>${val}</strong>.`;
    document.getElementById("ai-edit-entrenadores").classList.add("hidden");
    showToast("Nota táctica actualizada.");
  }
});

/* =========================================================
   VISTA 1: LÓGICA DE ESTUDIANTES
========================================================= */
function updateStudentPoints(delta) {
  state.studentPoints += delta;
  document.getElementById("student-points").textContent = `${state.studentPoints} pts`;

  const maxPoints = 200;
  const pct = Math.min(100, Math.round((state.studentPoints / maxPoints) * 100));
  document.getElementById("reward-status-text").textContent = `${state.studentPoints} / ${maxPoints} pts`;
  document.getElementById("reward-progress-fill").style.width = `${pct}%`;
  document.getElementById("reward-progress-bar").setAttribute("aria-valuenow", state.studentPoints);
}

function renderActivities(filter = "all") {
  const container = document.getElementById("activities-list");
  container.innerHTML = "";

  const filtered = filter === "all" ? state.activities : state.activities.filter((a) => a.slot === filter);

  filtered.forEach((act) => {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <div class="list-item-info">
        <strong>${act.title}</strong>
        <span>${act.schedule} · ${act.place}</span>
      </div>
      <button type="button" class="btn btn-sm ${act.joined ? "btn-ghost" : "btn-primary"}" ${act.joined ? "disabled" : ""}>
        ${act.joined ? "Inscrito ✓" : "Inscribirme"}
      </button>
    `;

    item.querySelector("button").addEventListener("click", () => {
      act.joined = true;
      updateStudentPoints(20);
      renderActivities(document.getElementById("filter-schedule").value);
      showToast(`Te inscribiste en ${act.title} (+20 pts).`);
    });

    container.appendChild(item);
  });
}

document.getElementById("filter-schedule").addEventListener("change", (e) => {
  renderActivities(e.target.value);
});

function renderBuddies() {
  const container = document.getElementById("buddies-list");
  container.innerHTML = "";

  state.buddies.forEach((buddy) => {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <div class="list-item-info">
        <strong>${buddy.sport}</strong>
        <span>${buddy.time} · ${buddy.members}</span>
      </div>
      <button type="button" class="btn btn-sm ${buddy.joined ? "btn-ghost" : "btn-secondary"}" ${buddy.joined ? "disabled" : ""}>
        ${buddy.joined ? "Unido ✓" : "Unirme"}
      </button>
    `;

    item.querySelector("button").addEventListener("click", () => {
      buddy.joined = true;
      updateStudentPoints(15);
      renderBuddies();
      showToast(`Te uniste al grupo de ${buddy.sport} (+15 pts).`);
    });

    container.appendChild(item);
  });
}

document.getElementById("new-buddy-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const sportInput = document.getElementById("buddy-sport");
  const timeInput = document.getElementById("buddy-time");

  state.buddies.unshift({
    id: Date.now(),
    sport: sportInput.value.trim(),
    time: timeInput.value.trim(),
    members: "1/4 cupos",
    joined: true
  });

  sportInput.value = "";
  timeInput.value = "";
  renderBuddies();
  showToast("Grupo publicado. Otros estudiantes ya pueden unirse.");
});

/* =========================================================
   VISTA 2: LÓGICA DE DEPORTISTAS
========================================================= */
function renderRoutines() {
  const container = document.getElementById("routines-list");
  container.innerHTML = "";

  state.routines.forEach((routine) => {
    const item = document.createElement("div");
    item.className = `list-item ${routine.done ? "completed" : ""}`;
    item.innerHTML = `
      <div class="list-item-info">
        <strong>${routine.name}</strong>
        <span>${routine.done ? "Completado" : "Pendiente"}</span>
      </div>
      <button type="button" class="btn btn-sm ${routine.done ? "btn-ghost" : "btn-primary"}">
        ${routine.done ? "Deshacer" : "Completar"}
      </button>
    `;

    item.querySelector("button").addEventListener("click", () => {
      routine.done = !routine.done;
      renderRoutines();
      showToast(routine.done ? "Ejercicio marcado como completado." : "Ejercicio marcado como pendiente.");
    });

    container.appendChild(item);
  });

  const doneCount = state.routines.filter((r) => r.done).length;
  const total = state.routines.length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  document.getElementById("routine-counter").textContent = `${doneCount}/${total} completadas`;
  document.getElementById("athlete-completion").textContent = `${pct}%`;
}

document.getElementById("new-routine-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("routine-name");
  state.routines.push({ id: Date.now(), name: input.value.trim(), done: false });
  input.value = "";
  renderRoutines();
  showToast("Ejercicio añadido a tu rutina de hoy.");
});

function renderFacilities() {
  const container = document.getElementById("facilities-list");
  container.innerHTML = "";

  state.facilities.forEach((fac) => {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <div class="list-item-info">
        <strong>${fac.name}</strong>
        <span>Estado: ${fac.status} (Ocupación ${fac.occupancy})</span>
      </div>
      <button type="button" class="btn btn-sm ${fac.reserved ? "btn-ghost" : "btn-primary"}" ${fac.reserved ? "disabled" : ""}>
        ${fac.reserved ? "Reservado ✓" : "Reservar"}
      </button>
    `;

    item.querySelector("button").addEventListener("click", () => {
      fac.reserved = true;
      renderFacilities();
      showToast(`Cupo reservado en ${fac.name} por 60 minutos.`);
    });

    container.appendChild(item);
  });
}

/* =========================================================
   VISTA 3: LÓGICA DE ENTRENADORES
========================================================= */
function renderSessions() {
  const container = document.getElementById("sessions-list");
  container.innerHTML = "";

  state.sessions.forEach((session) => {
    const item = document.createElement("div");
    item.className = "list-item";
    item.innerHTML = `
      <div class="list-item-info">
        <strong>${session.title}</strong>
        <span>${session.slot}</span>
      </div>
      <span class="badge badge-success">Activa</span>
    `;
    container.appendChild(item);
  });
}

document.getElementById("new-session-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const titleInput = document.getElementById("session-title");
  const slotInput = document.getElementById("session-slot");

  state.sessions.unshift({
    id: Date.now(),
    title: titleInput.value.trim(),
    slot: slotInput.value.trim()
  });

  titleInput.value = "";
  slotInput.value = "";
  renderSessions();
  showToast("Nueva sesión programada y notificada al equipo.");
});

function renderRoster() {
  const tbody = document.getElementById("roster-table-body");
  tbody.innerHTML = "";

  state.roster.forEach((athlete) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${athlete.name}</strong></td>
      <td>${athlete.performance}</td>
      <td>
        <span class="badge ${athlete.alert ? "badge-warning" : "badge-success"}">
          ${athlete.alert ? "Revisar carga" : "Apto"}
        </span>
      </td>
      <td>
        <button type="button" class="btn btn-sm ${athlete.present ? "btn-primary" : "btn-ghost"}">
          ${athlete.present ? "Presente ✓" : "Ausente"}
        </button>
      </td>
    `;

    tr.querySelector("button").addEventListener("click", () => {
      athlete.present = !athlete.present;
      renderRoster();
      showToast(`Asistencia de ${athlete.name}: ${athlete.present ? "Presente" : "Ausente"}.`);
    });

    tbody.appendChild(tr);
  });

  const presentCount = state.roster.filter((a) => a.present).length;
  const rate = Math.round((presentCount / state.roster.length) * 100);
  document.getElementById("coach-attendance-rate").textContent = `${rate}%`;
}

/* =========================================================
   INICIALIZACIÓN DE TODAS LAS VISTAS
========================================================= */
renderActivities();
renderBuddies();
renderRoutines();
renderFacilities();
renderSessions();
renderRoster();

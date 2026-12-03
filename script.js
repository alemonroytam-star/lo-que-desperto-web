
// LO QUE DESPERTÓ — WEB 4.2
"use strict";

const $ = id => document.getElementById(id);
const asset = name => `assets/${name}`;

let soundEnabled = false;
let scaresEnabled = false;
let intensity = "narrativo";
let volume = 0.45;
let reducedMotion = false;

// ==========================================
// SISTEMA DE AUDIO MP3
// ==========================================

const audioNames = [
  "ambiente", "criatura", "emergencia",
  "estatica", "golpes", "horda",
  "infectado", "latidos", "musica",
  "respiracion-infect", "susto", "tension"
];

const sounds = {};

audioNames.forEach(name => {
  const audio = new Audio(
    `assets/audio/${name}.mp3`
  );

  audio.preload = "auto";
  audio.volume = volume;
  sounds[name] = audio;

  audio.addEventListener("error", () => {
    console.warn("No se pudo cargar:", name);
  });
});

function playSound(name, loop = false, level = 1) {
  if (!soundEnabled || !sounds[name]) return;

  const audio = sounds[name];

  audio.pause();
  audio.currentTime = 0;
  audio.loop = loop;
  audio.volume = Math.min(1, volume * level);

  audio.play().catch(error => {
    console.warn("Audio:", name, error);

    const status = $("audio-status");

    if (status) {
      status.textContent =
        "No se pudo reproducir " + name +
        ". Revisa la carpeta assets/audio.";
    }
  });
}

function stopSound(name) {
  if (!sounds[name]) return;

  sounds[name].pause();
  sounds[name].currentTime = 0;
}

function stopAllSounds() {
  audioNames.forEach(stopSound);
}

function startAmbient() {
  playSound("ambiente", true, 0.65);
}

function setSound(enabled) {
  soundEnabled = enabled;

  $("sound").checked = enabled;
  $("settings-sound").checked = enabled;

  if (enabled) {
    startAmbient();
  } else {
    stopAllSounds();
  }
}

// ==========================================
// CONTROLES DE EXPERIENCIA
// ==========================================

const introPreferences =
  document.querySelector(".preferences");

introPreferences.insertAdjacentHTML(
  "beforeend",
  `
  <label for="horror-mode">
    Intensidad de la experiencia
  </label>

  <select id="horror-mode">
    <option value="narrativo">
      Narrativo
    </option>
    <option value="supervivencia">
      Supervivencia
    </option>
    <option value="pesadilla">
      Pesadilla
    </option>
  </select>

  <label for="master-volume">
    Volumen
  </label>

  <input id="master-volume"
    type="range"
    min="0"
    max="100"
    value="45">

  <button id="test-audio" type="button">
    Probar sonido
  </button>

  <small id="audio-status"></small>
  `
);

$("master-volume").addEventListener(
  "input",
  event => {
    volume = Number(event.target.value) / 100;

    Object.values(sounds).forEach(audio => {
      audio.volume = volume;
    });
  }
);

$("test-audio").addEventListener("click", () => {
  soundEnabled = true;
  $("sound").checked = true;

  const audio = sounds.musica;

  audio.currentTime = 0;
  audio.volume = volume;

  audio.play().then(() => {
    $("audio-status").textContent =
      "Audio funcionando correctamente.";

    setTimeout(() => {
      stopSound("musica");
    }, 5000);

  }).catch(() => {
    $("audio-status").textContent =
      "Error: revisa assets/audio/musica.mp3";
  });
});

$("horror-mode").addEventListener(
  "change",
  event => {
    intensity = event.target.value;
    $("scares").checked =
      intensity !== "narrativo";
  }
);

$("settings-sound").addEventListener(
  "change",
  event => setSound(event.target.checked)
);

$("settings-scares").addEventListener(
  "change",
  event => {
    scaresEnabled = event.target.checked;

    intensity = scaresEnabled
      ? "supervivencia"
      : "narrativo";
  }
);

$("settings-motion").addEventListener(
  "change",
  event => {
    reducedMotion = event.target.checked;

    document.body.classList.toggle(
      "reduced-motion",
      reducedMotion
    );
  }
);

// ==========================================
// INTRODUCCIÓN CINEMATOGRÁFICA
// ==========================================

$("enter").addEventListener("click", () => {
  soundEnabled = $("sound").checked;
  scaresEnabled = $("scares").checked;
  intensity = $("horror-mode").value;

  $("settings-sound").checked = soundEnabled;
  $("settings-scares").checked = scaresEnabled;

  stopAllSounds();

  if (soundEnabled) {
    playSound("latidos", true, 0.65);
    playSound("tension", true, 0.45);
  }

  $("intro").style.display = "none";

  const cinematic = document.createElement("div");

  cinematic.id = "cinematic-opening";

  cinematic.style.cssText = `
    position:fixed;
    inset:0;
    z-index:99999;
    background:#000;
    color:white;
    display:flex;
    align-items:flex-end;
    justify-content:center;
    overflow:hidden;
  `;

  cinematic.innerHTML = `
    <img id="opening-image"
      src="assets/despertar.png"
      style="
        position:absolute;
        inset:0;
        width:100%;
        height:100%;
        object-fit:cover;
        opacity:.65;
      "
      alt="Despertar de Riley">

    <div style="
      position:relative;
      z-index:2;
      padding:40px;
      text-align:center;
      background:linear-gradient(
        transparent,#000
      );
      width:100%;
    ">
      <p id="opening-text"
        style="font-size:24px">
        ¿Dónde estoy?
      </p>

      <button id="skip-opening">
        Omitir introducción
      </button>
    </div>
  `;

  document.body.appendChild(cinematic);

  const scenes = [
    ["despertar.png", "¿Dónde estoy?"],
    ["habitacion-riley.png",
      "Algo no está bien."],
    ["pasillo-1.png",
      "No se escucha a nadie."],
    ["silueta.png",
      "Pero no estoy sola."],
    ["horda.png",
      "LO QUE DESPERTÓ"]
  ];

  let scene = 0;

  const timer = setInterval(() => {
    scene++;

    if (scene >= scenes.length) {
      finishOpening();
      return;
    }

    $("opening-image").src =
      asset(scenes[scene][0]);

    $("opening-text").textContent =
      scenes[scene][1];

    if (scene === 2) {
      playSound("golpes", false, 0.5);
    }

    if (scene === 3 && scaresEnabled) {
      playSound("respiracion-infect", false, 0.5);
    }

  }, 2400);

  function finishOpening() {
    clearInterval(timer);

    cinematic.remove();

    stopSound("latidos");
    stopSound("tension");
    stopSound("respiracion-infect");

    startAmbient();

    window.scrollTo(0, 0);
  }

  $("skip-opening").addEventListener(
    "click",
    finishOpening
  );
});

// ==========================================
// NAVEGACIÓN
// ==========================================

$("menu-toggle").addEventListener("click", () => {
  $("navigation").classList.toggle("open");
});

document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", () => {
    $("navigation").classList.remove("open");
  });
});

// ==========================================
// HISTORIA
// ==========================================

const chapters = [
  {
    number: "PRÓLOGO",
    title: "Antes del silencio",
    image: "exploracion-exterior.png",
    description:
      "La vida cotidiana desapareció cuando una amenaza desconocida transformó el mundo. Las calles quedaron vacías y los supervivientes tuvieron que aprender a vivir entre el miedo y la incertidumbre.",
    quote: "Todo cambió sin previo aviso."
  },
  {
    number: "CAPÍTULO I",
    title: "El despertar",
    image: "habitacion-riley.png",
    description:
      "Riley despierta en una habitación de hospital sin comprender qué ha sucedido. Debe explorar su entorno y encontrar una manera de sobrevivir.",
    quote: "¿Dónde estoy?"
  },
  {
    number: "CAPÍTULO II",
    title: "Entre las sombras",
    image: "pasillo-1.png",
    description:
      "Los pasillos esconden rastros del incidente. Cada habitación puede contener recursos, respuestas o una amenaza inesperada.",
    quote: "El silencio también puede ser una advertencia."
  },
  {
    number: "CAPÍTULO III",
    title: "Compañeros inesperados",
    image: "encuentro-canelo.png",
    description:
      "El encuentro con Parrish y Canelo representa una oportunidad para recuperar la confianza. Sobrevivir deja de ser una tarea individual.",
    quote: "No tenemos que hacerlo solos."
  },
  {
    number: "CAPÍTULO IV",
    title: "Una razón para continuar",
    image: "dialogo-maria-ellie.png",
    description:
      "María y la pequeña Ellie recuerdan a Riley que todavía existen personas que necesitan protección. Ethan representa otra esperanza en medio de la incertidumbre.",
    quote: "Todavía queda algo por proteger."
  },
  {
    number: "CAPÍTULO V",
    title: "Más allá del hospital",
    image: "exploracion-exterior.png",
    description:
      "La exploración exterior abre nuevas posibilidades para la historia. El grupo deberá buscar recursos y descubrir qué queda del mundo.",
    quote: "Salir no significa estar a salvo."
  },
  {
    number: "CAPÍTULO VI",
    title: "Una nueva huella",
    image: "encuentro-negra.png",
    description:
      "Negra representa un nuevo vínculo dentro del universo narrativo. La compañía y la lealtad adquieren especial importancia en un mundo destruido.",
    quote: "Algunas familias se encuentran en el camino."
  },
  {
    number: "CAPÍTULO VII",
    title: "Lo que queda de nosotros",
    image: "escena-final-grupo.png",
    description:
      "La visión futura del proyecto propone una historia donde las decisiones, los vínculos y las pérdidas transforman la experiencia de cada superviviente.",
    quote: "Sobrevivir nunca fue suficiente."
  }
];

let currentChapter = 0;

function renderChapter() {
  const chapter = chapters[currentChapter];

  $("chapter-number").textContent = chapter.number;
  $("chapter-title").textContent = chapter.title;
  $("chapter-description").textContent =
    chapter.description;
  $("chapter-quote").textContent = chapter.quote;

  $("chapter-scene").style.backgroundImage =
    `linear-gradient(90deg,
      rgba(0,0,0,.88),
      rgba(0,0,0,.15)),
      url("${asset(chapter.image)}")`;

  $("chapter-prev").disabled =
    currentChapter === 0;

  $("chapter-next").disabled =
    currentChapter === chapters.length - 1;

  document.querySelectorAll(
    "#chapter-buttons button"
  ).forEach((button, index) => {
    button.classList.toggle(
      "active",
      index === currentChapter
    );
  });
}

chapters.forEach((chapter, index) => {
  const button = document.createElement("button");

  button.textContent = index === 0
    ? "Prólogo"
    : String(index).padStart(2, "0");

  button.addEventListener("click", () => {
    currentChapter = index;
    renderChapter();
  });

  $("chapter-buttons").appendChild(button);
});

$("chapter-prev").onclick = () => {
  if (currentChapter > 0) currentChapter--;
  renderChapter();
};

$("chapter-next").onclick = () => {
  if (currentChapter < chapters.length - 1) {
    currentChapter++;
  }

  renderChapter();
};

renderChapter();

// ==========================================
// PERSONAJES
// ==========================================

const characters = [
  {
    name: "Riley",
    role: "La protagonista",
    image: "riley-origin.png",
    description:
      "Una superviviente que despierta en un hospital. Su historia gira alrededor del miedo, la esperanza y las decisiones que deberá tomar."
  },
  {
    name: "Canelo",
    role: "Compañero incondicional",
    image: "canelo-origin.png",
    description:
      "Inspirado en Aníbal. Su presencia representa lealtad y protección. La visión futura incluye órdenes, detección de amenazas y apoyo durante la exploración."
  },
  {
    name: "Parrish",
    role: "Protección y experiencia",
    image: "parrish-origin.png",
    description:
      "Un policía que acompaña a Riley durante la supervivencia. Representa experiencia, cooperación y apoyo frente al peligro."
  },
  {
    name: "Ethan",
    role: "Superviviente",
    image: "ethan-origin.png",
    description:
      "Un joven que ha tenido que aprender a defenderse en circunstancias difíciles. Su historia combina vulnerabilidad y valentía."
  },
  {
    name: "María",
    role: "Esperanza y protección",
    image: "maria-origin.png",
    description:
      "Una superviviente cuya prioridad es proteger a Ellie y encontrar seguridad."
  },
  {
    name: "Ellie",
    role: "El futuro",
    image: "ellie-origin.png",
    description:
      "Una pequeña bebé que representa la inocencia y la esperanza dentro de un mundo devastado."
  },
  {
    name: "Marta",
    role: "Apoyo médico",
    image: "marta-origin.png",
    description:
      "Un personaje de la visión narrativa ampliada, relacionado con el cuidado y la protección de los supervivientes."
  },
  {
    name: "Negra",
    role: "Una nueva compañera",
    image: "negra-origin.png",
    description:
      "Una perrita que representa un nuevo vínculo emocional y la posibilidad de construir una familia en medio del caos."
  },
  {
    name: "David",
    role: "Superviviente",
    image: "david-origin.png",
    description:
      "Parte del universo narrativo ampliado del proyecto."
  },
  {
    name: "Gabriel",
    role: "Comunicaciones",
    image: "gabriel-origin.png",
    description:
      "Personaje conceptual relacionado con la tecnología y las comunicaciones."
  }
];

function openModal(image, title, description) {
  $("modal-image").src = asset(image);
  $("modal-image").alt = title;
  $("modal-title").textContent = title;
  $("modal-description").textContent =
    description;

  $("image-modal").showModal();
}

$("modal-close").onclick = () => {
  $("image-modal").close();
};

$("image-modal").addEventListener(
  "click",
  event => {
    if (event.target === $("image-modal")) {
      $("image-modal").close();
    }
  }
);

characters.forEach(character => {
  const card = document.createElement("article");

  card.className = "character-card";

  card.innerHTML = `
    <img src="${asset(character.image)}"
      alt="${character.name}"
      loading="lazy">

    <div class="character-info">
      <span>${character.role}</span>
      <h3>${character.name}</h3>
      <p>${character.description}</p>
      <button>Ver expediente</button>
    </div>
  `;

  card.querySelector("button").onclick = () => {
    openModal(
      character.image,
      character.name,
      character.description
    );
  };

  $("character-grid").appendChild(card);
});

// ==========================================
// SISTEMA DE SUSTOS
// ==========================================

let scareActive = false;
let lastScare = 0;
let scareTimer;

function triggerScare(
  image = "susto.png",
  audio = "susto",
  force = false
) {
  if (!force && !scaresEnabled) return;
  if (scareActive) return;

  const cooldown =
    intensity === "pesadilla" ? 7000 : 20000;

  if (!force &&
      Date.now() - lastScare < cooldown) {
    return;
  }

  scareActive = true;
  lastScare = Date.now();

  const overlay = $("scare-overlay");

  overlay.querySelector("img").src = asset(image);

  overlay.hidden = false;

  overlay.style.cssText = `
    position:fixed;
    inset:0;
    z-index:999999;
    background:#000;
    display:flex;
    align-items:center;
    justify-content:center;
  `;

  const img = overlay.querySelector("img");

  img.style.cssText = `
    width:100%;
    height:100%;
    object-fit:cover;
  `;

  $("close-scare").style.cssText = `
    position:absolute;
    bottom:24px;
    right:24px;
    z-index:3;
  `;

  playSound(audio, false, 0.85);

  scareTimer = setTimeout(closeScare, 1800);
}

function closeScare() {
  clearTimeout(scareTimer);

  $("scare-overlay").hidden = true;
  $("scare-overlay").style.display = "none";

  scareActive = false;
}

$("close-scare").onclick = closeScare;

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeScare();
  }
});

const settingsPanel =
  document.querySelector(".accessibility-panel");

const testScare = document.createElement("button");

testScare.textContent = "Probar aparición de terror";

testScare.onclick = () => {
  triggerScare("susto.png", "susto", true);
};

settingsPanel.appendChild(testScare);

// ==========================================
// CÁMARAS DE VIGILANCIA
// ==========================================

const cameras = [
  ["Habitación de Riley", "habitacion-riley.png"],
  ["Pasillo principal", "pasillo-1.png"],
  ["Morgue", "morgue.png"],
  ["Laboratorio", "laboratorio.png"],
  ["Pediatría", "pediatria.png"],
  ["Farmacia", "farmacia.png"],
  ["Pasillo secundario", "pasillo-2.png"],
  ["Exterior", "exploracion-exterior.png"]
];

let currentCamera = 0;
let scans = 0;
let nightVision = false;
let flashlight = false;

const cameraVisits = Array(8).fill(0);

function selectCamera(index) {
  currentCamera = index;

  cameraVisits[index]++;

  $("camera-label").textContent =
    `CAM ${String(index + 1).padStart(2, "0")}
     / ${cameras[index][0]}`;

  $("camera-image").src =
    asset(cameras[index][1]);

  $("signal-lost").hidden = true;

  $("camera-message").textContent =
    "Conexión establecida.";

  document.querySelectorAll(
    "#camera-buttons button"
  ).forEach((button, i) => {
    button.classList.toggle("active", i === index);
  });

  if (index === 1 && cameraVisits[index] === 2) {
    $("camera-image").src = asset("silueta.png");

    $("camera-message").textContent =
      "Movimiento desconocido detectado.";

    playSound("golpes", false, 0.6);
  }

  if (index === 6 && cameraVisits[index] === 2) {
    $("camera-image").src =
      asset("infectado-1.png");

    playSound("infectado");

    if (intensity === "pesadilla") {
      triggerScare("susto.png", "susto");
    }
  }

  if (index === 2 && cameraVisits[index] === 3) {
    playSound("respiracion-infect");
  }
}

cameras.forEach((camera, index) => {
  const button = document.createElement("button");

  button.textContent =
    `CAM ${String(index + 1).padStart(2, "0")}
     — ${camera[0]}`;

  button.onclick = () => selectCamera(index);

  $("camera-buttons").appendChild(button);
});

function updateCameraFilter() {
  let filter = "brightness(.75) contrast(1.15)";

  if (nightVision) {
    filter =
      "grayscale(1) sepia(1) hue-rotate(65deg) " +
      "saturate(2) brightness(1.2)";
  }

  if (flashlight) {
    filter += " brightness(1.6)";
  }

  $("camera-image").style.filter = filter;
}

$("night-vision").onclick = () => {
  nightVision = !nightVision;

  $("night-vision").classList.toggle(
    "active",
    nightVision
  );

  updateCameraFilter();
};

$("flashlight").onclick = () => {
  flashlight = !flashlight;

  $("flashlight").classList.toggle(
    "active",
    flashlight
  );

  updateCameraFilter();

  if (flashlight && currentCamera === 6) {
    $("camera-image").src = asset("silueta.png");

    playSound("criatura");

    if (intensity === "pesadilla") {
      triggerScare("infectado-1.png", "infectado");
    }
  }
};

$("scan").onclick = () => {
  scans++;

  const event = scans % 6;

  switch (event) {
    case 1:
      $("camera-message").textContent =
        "Analizando imagen. Sin amenazas visibles.";

      playSound("estatica", false, 0.35);
      break;

    case 2:
      $("camera-image").src = asset("silueta.png");

      $("camera-message").textContent =
        "Presencia desconocida detectada.";

      playSound("golpes");
      break;

    case 3:
      $("signal-lost").hidden = false;

      $("camera-message").textContent =
        "ERROR: pérdida de conexión.";

      playSound("estatica");
      break;

    case 4:
      $("signal-lost").hidden = true;

      $("camera-image").src =
        asset("infectado-1.png");

      $("camera-message").textContent =
        "ALERTA: amenaza dentro del edificio.";

      playSound("infectado");

      triggerScare("susto.png", "susto");
      break;

    case 5:
      $("camera-image").src = asset("horda.png");

      $("camera-message").textContent =
        "ALERTA: múltiples presencias detectadas.";

      playSound("horda");

      if (intensity === "pesadilla") {
        triggerScare("horda.png", "horda");
      }
      break;

    default:
      selectCamera(currentCamera);

      $("camera-message").textContent =
        "Mensaje recuperado: busca la frecuencia 96.7.";
  }
};

setInterval(() => {
  $("camera-clock").textContent =
    new Date().toLocaleTimeString("es-CO", {
      hour12: false
    });
}, 1000);

selectCamera(0);

// ==========================================
// HUELLAS — SISTEMA DE DECISIONES
// ==========================================

const decisions = [
  {
    title: "Una voz detrás de la puerta",
    text:
      "Escuchas a alguien pidiendo ayuda. No sabes si es una persona herida o una amenaza.",
    options: [
      ["Abrir y ayudar", [2, 0, 1],
        "Decides confiar en tu humanidad."],
      ["Observar antes de actuar", [1, 2, 1],
        "La prudencia puede salvar vidas."],
      ["Alejarte", [0, 2, -1],
        "Priorizas tu propia seguridad."]
    ]
  },
  {
    title: "La advertencia de Canelo",
    text:
      "Canelo se detiene y comienza a gruñir frente a un pasillo aparentemente vacío.",
    options: [
      ["Confiar en Canelo", [1, 1, 2],
        "El vínculo entre ambos se fortalece."],
      ["Explorar con Parrish", [0, 2, 1],
        "Decides actuar en equipo."],
      ["Continuar sola", [0, 1, -1],
        "Asumes el riesgo por tu cuenta."]
    ]
  },
  {
    title: "Recursos limitados",
    text:
      "Encuentras suministros médicos y alimentos. María y Ellie necesitan ayuda.",
    options: [
      ["Entregarlos a María", [2, 0, 2],
        "La protección de los demás es tu prioridad."],
      ["Repartir los recursos", [1, 2, 1],
        "Buscas un equilibrio para el grupo."],
      ["Guardarlos", [0, 2, -1],
        "Conservas los recursos para sobrevivir."]
    ]
  },
  {
    title: "La última transmisión",
    text:
      "Una voz desconocida pide ayuda a través de la radio.",
    options: [
      ["Responder", [2, 0, 2],
        "Decides que todavía vale la pena confiar."],
      ["Solicitar coordenadas", [1, 2, 1],
        "Buscas información antes de actuar."],
      ["Apagar la radio", [0, 2, -1],
        "Evitas comprometer al grupo."]
    ]
  }
];

let decisionIndex = 0;
let stats = [0, 0, 0];
let answered = false;

function updateStats() {
  $("empathy").textContent = stats[0];
  $("survival").textContent = stats[1];
  $("trust").textContent = stats[2];
}

function renderDecision() {
  answered = false;

  $("decision-options").innerHTML = "";
  $("decision-result").textContent = "";
  $("decision-next").hidden = true;

  if (decisionIndex >= decisions.length) {
    $("decision-number").textContent =
      "RESULTADO FINAL";

    let profile = "Superviviente estratégico";

    if (stats[0] >= 6) {
      profile = "Guardián de la esperanza";
    } else if (stats[2] >= 5) {
      profile = "Protector del grupo";
    } else if (stats[2] < 0) {
      profile = "Superviviente solitario";
    }

    $("decision-title").textContent = profile;

    $("decision-text").textContent =
      "Tus elecciones revelan cómo enfrentarías " +
      "un mundo donde sobrevivir también significa " +
      "decidir en quién confiar.";

    return;
  }

  const decision = decisions[decisionIndex];

  $("decision-number").textContent =
    `DECISIÓN ${decisionIndex + 1} / 4`;

  $("decision-title").textContent = decision.title;
  $("decision-text").textContent = decision.text;

  decision.options.forEach(option => {
    const button = document.createElement("button");

    button.textContent = option[0];

    button.onclick = () => {
      if (answered) return;

      answered = true;

      stats = stats.map(
        (value, index) => value + option[1][index]
      );

      updateStats();

      $("decision-result").textContent = option[2];

      document.querySelectorAll(
        "#decision-options button"
      ).forEach(btn => {
        btn.disabled = true;
      });

      button.classList.add("active");

      $("decision-next").hidden = false;
    };

    $("decision-options").appendChild(button);
  });
}

$("decision-next").onclick = () => {
  decisionIndex++;
  renderDecision();
};

$("decision-reset").onclick = () => {
  decisionIndex = 0;
  stats = [0, 0, 0];

  updateStats();
  renderDecision();
};

renderDecision();

// ==========================================
// RADIO — NUEVE FRECUENCIAS CON AUDIO
// ==========================================

const stations = [
  {
    frequency: 88.3,
    name: "Señal desconocida",
    audio: "respiracion-infect",
    message:
      "Se escucha una respiración detrás de las interferencias."
  },
  {
    frequency: 90.5,
    name: "Estación abandonada",
    audio: "musica",
    message:
      "Una melodía continúa sonando. Nadie responde."
  },
  {
    frequency: 92.1,
    name: "Alerta de emergencia",
    audio: "emergencia",
    message:
      "Transmisión de emergencia recuperada."
  },
  {
    frequency: 94.6,
    name: "Interferencia",
    audio: "golpes",
    message:
      "Hay golpes repetidos al otro lado de la señal."
  },
  {
    frequency: 96.7,
    name: "Ethan",
    audio: "estatica",
    message:
      "¿Alguien me escucha? Soy Ethan. Necesito ayuda. No sé cuánto tiempo podré permanecer aquí."
  },
  {
    frequency: 99.3,
    name: "Última emisión",
    audio: "tension",
    message:
      "La transmisión permanece activa, aunque su operador ha desaparecido."
  },
  {
    frequency: 102.8,
    name: "Señal comprometida",
    audio: "infectado",
    message:
      "Se detectan sonidos que no parecen humanos."
  },
  {
    frequency: 105.4,
    name: "Archivo confidencial",
    audio: "criatura",
    message:
      "Acceso restringido. Identificación requerida: RILEY."
  },
  {
    frequency: 107.9,
    name: "NO RESPONDAS",
    audio: "horda",
    message:
      "La señal no procede de una estación conocida."
  }
];

let radioAudio = null;
let radioTimer;

function stopRadio() {
  clearTimeout(radioTimer);

  if (radioAudio) {
    stopSound(radioAudio);
  }

  radioAudio = null;

  stopSound("estatica");
}

$("frequency").addEventListener("input", event => {
  $("frequency-display").textContent =
    Number(event.target.value).toFixed(1);

  $("radio-message").textContent =
    "Ajustando frecuencia...";

  $("radio-transmission").hidden = true;

  stopRadio();

  playSound("estatica", false, 0.35);
});

$("radio-search").onclick = () => {
  stopRadio();

  const frequency = Number($("frequency").value);

  const station = stations.find(item =>
    Math.abs(item.frequency - frequency) < 0.06
  );

  $("radio-transmission").hidden = true;

  if (!station) {
    $("radio-message").textContent =
      "Sin señal. Continúa buscando.";

    playSound("estatica", false, 0.45);
    return;
  }

  stopSound("ambiente");

  radioAudio = station.audio;

  $("radio-message").textContent =
    `SEÑAL ENCONTRADA / ${station.name}`;

  $("radio-transmission").hidden = false;

  $("transmission-text").textContent =
    station.message;

  playSound(station.audio, false, 0.8);

  if (station.frequency === 107.9) {
    radioTimer = setTimeout(() => {
      triggerScare("horda.png", "susto");
    }, 3500);
  }
};

const radioControls = document.createElement("div");

radioControls.innerHTML = `
  <button id="radio-stop">
    Apagar radio
  </button>

  <button id="radio-stations">
    Buscar siguiente estación
  </button>
`;

$("radio-search").after(radioControls);

$("radio-stop").onclick = () => {
  stopRadio();

  $("radio-message").textContent =
    "Radio desconectada.";

  $("radio-transmission").hidden = true;

  startAmbient();
};

$("radio-stations").onclick = () => {
  const current = Number($("frequency").value);

  const next = stations.find(
    station => station.frequency > current + 0.01
  ) || stations[0];

  $("frequency").value = next.frequency;

  $("frequency-display").textContent =
    next.frequency.toFixed(1);

  $("radio-search").click();
};

// ==========================================
// ARCHIVOS SECRETOS
// ==========================================

const dossiers = [
  ["Expediente de Riley", "riley-origin.png"],
  ["Registro de Canelo", "canelo-origin.png"],
  ["Expediente de Ethan", "ethan-origin.png"],
  ["Registro hospitalario", "archivo-clinico.png"],
  ["Zona de aislamiento", "laboratorio.png"],
  ["Morgue", "morgue.png"],
  ["Farmacia", "farmacia.png"],
  ["Pediatría", "pediatria.png"],
  ["Registro de María", "maria-origin.png"],
  ["Registro de Ellie", "ellie-origin.png"],
  ["Registro de Marta", "marta-origin.png"],
  ["Supervivientes", "encuentro-personas.png"],
  ["Evidencia desconocida", "silueta.png"]
];

let wrongPasswords = 0;

$("unlock-form").addEventListener(
  "submit",
  event => {
    event.preventDefault();

    const password =
      $("password").value.trim().toUpperCase();

    if (password === "RILEY") {
      $("terminal-message").textContent =
        "> ACCESO AUTORIZADO.";

      $("secret-files").hidden = false;

      playSound("tension", false, 0.45);
    } else {
      wrongPasswords++;

      $("terminal-message").textContent =
        wrongPasswords >= 2
          ? "> ACCESO DENEGADO. NO ESTÁS SOLA."
          : "> CÓDIGO INCORRECTO.";

      playSound("golpes");

      if (wrongPasswords >= 2) {
        triggerScare("infectado-1.png", "criatura");
      }
    }
  }
);

dossiers.forEach((dossier, index) => {
  const card = document.createElement("article");

  card.className = "dossier-card";

  card.innerHTML = `
    <img src="${asset(dossier[1])}"
      alt="${dossier[0]}"
      loading="lazy">

    <h3>${dossier[0]}</h3>

    <button>Abrir archivo</button>
  `;

  card.querySelector("button").onclick = () => {
    openModal(
      dossier[1],
      dossier[0],
      "Archivo visual del universo Lo que despertó."
    );

    if (index === 12) {
      playSound("respiracion-infect");

      if (intensity === "pesadilla") {
        setTimeout(() => {
          triggerScare("susto.png", "susto");
        }, 1800);
      }
    }
  };

  $("dossier-grid").appendChild(card);
});

$("second-form").addEventListener(
  "submit",
  event => {
    event.preventDefault();

    const password =
      $("second-password").value
        .trim().toUpperCase();

    if (password === "CANELO") {
      $("second-message").textContent =
        "> TRANSMISIÓN FINAL RECUPERADA.";

      $("transmission").hidden = false;

      $("transmission").innerHTML = `
        <img src="assets/escena-final-canelo.png"
          alt="Riley y Canelo">

        <h3>NO TODO ESTÁ PERDIDO</h3>

        <p>
          Sobrevivir nunca fue suficiente.
          Teníamos que encontrar una razón
          para seguir viviendo.
        </p>

        <strong>CONTINUARÁ...</strong>
      `;

      stopAllSounds();

      playSound("musica", false, 0.65);
    } else {
      $("second-message").textContent =
        "> IDENTIFICACIÓN INCORRECTA.";

      playSound("estatica");
    }
  }
);

// ==========================================
// GALERÍA DEL PROTOTIPO
// ==========================================

const gallery = [
  ["menu.png", "Menú principal", "interfaz"],
  ["despertar.png", "El despertar", "narrativa"],
  ["habitacion-riley.png", "Habitación de Riley",
    "exploracion"],
  ["habitacion.png", "Habitación hospitalaria",
    "exploracion"],
  ["habitacion-2.png", "Habitación secundaria",
    "exploracion"],
  ["pasillo-1.png", "Pasillo principal",
    "exploracion"],
  ["pasillo-2.png", "Pasillo secundario",
    "exploracion"],
  ["laboratorio.png", "Laboratorio",
    "exploracion"],
  ["morgue.png", "Morgue", "exploracion"],
  ["farmacia.png", "Farmacia", "exploracion"],
  ["pediatria.png", "Pediatría", "exploracion"],
  ["almacenamiento.png", "Almacenamiento",
    "exploracion"],
  ["archivo-clinico.png", "Archivo clínico",
    "exploracion"],
  ["encuentro-canelo.png", "Encuentro con Canelo",
    "narrativa"],
  ["encuentro-parrish.png", "Encuentro con Parrish",
    "narrativa"],
  ["encuentro-negra.png", "Encuentro con Negra",
    "narrativa"],
  ["encuentro-personas.png", "Supervivientes",
    "narrativa"],
  ["dialogo-ethan.png", "Diálogo con Ethan",
    "narrativa"],
  ["dialogo-maria-ellie.png", "María y Ellie",
    "narrativa"],
  ["interaccion-canelo.png", "Interacción con Canelo",
    "interfaz"],
  ["interaccion-objetos.png", "Interacción con objetos",
    "interfaz"],
  ["interaccion-desconocidos.png",
    "Interacción con personajes", "interfaz"],
  ["controles.png", "Controles", "interfaz"],
  ["riley.png", "Riley", "interfaz"],
  ["zombi.png", "Infectado", "exploracion"],
  ["zombi-2.png", "Amenaza", "exploracion"],
  ["exploracion-exterior.png", "Exterior",
    "exploracion"],
  ["escena-final-canelo.png", "Riley y Canelo",
    "narrativa"],
  ["escena-final-grupo.png", "El grupo",
    "narrativa"],
  ["menu-final.png", "Menú final", "interfaz"],
  ["pantalla-final.png", "Pantalla final",
    "interfaz"]
];

function renderGallery(filter = "all") {
  $("gallery-grid").innerHTML = "";

  gallery.filter(item =>
    filter === "all" || item[2] === filter
  ).forEach(item => {
    const card = document.createElement("article");

    card.className = "gallery-card";

    card.innerHTML = `
      <img src="${asset(item[0])}"
        alt="${item[1]}"
        loading="lazy">

      <div>
        <h3>${item[1]}</h3>
        <small>${item[2]}</small>
      </div>
    `;

    card.tabIndex = 0;

    card.onclick = () => {
      openModal(
        item[0],
        item[1],
        "Captura del proyecto Lo que despertó."
      );
    };

    card.onkeydown = event => {
      if (event.key === "Enter") {
        card.click();
      }
    };

    $("gallery-grid").appendChild(card);
  });
}

document.querySelectorAll(
  "[data-filter]"
).forEach(button => {
  button.onclick = () => {
    document.querySelectorAll(
      "[data-filter]"
    ).forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    renderGallery(button.dataset.filter);
  };
});

renderGallery();

// ==========================================
// EVENTOS DE TERROR AMBIENTAL
// ==========================================

let ambientEvents = 0;

setInterval(() => {
  if (!scaresEnabled) return;
  if ($("intro").style.display !== "none") return;
  if ($("cinematic-opening")) return;
  if (document.hidden || scareActive) return;

  ambientEvents++;

  if (intensity === "supervivencia") {
    if (ambientEvents % 3 === 0) {
      playSound("golpes", false, 0.4);
    }
  }

  if (intensity === "pesadilla") {
    const events = [
      () => playSound("golpes", false, 0.6),
      () => playSound("respiracion-infect", false, 0.5),
      () => triggerScare("silueta.png", "criatura"),
      () => playSound("horda", false, 0.5),
      () => triggerScare("infectado-1.png", "susto"),
      () => playSound("latidos", false, 0.5)
    ];

    events[ambientEvents % events.length]();
  }
}, 35000);

// ==========================================
// LIMPIEZA DE MANOS ARTIFICIALES
// ==========================================

document.querySelectorAll(
  ".bloody-hand, .blood-hand, .handprint, " +
  ".blood-handprint, .horror-hand"
).forEach(element => element.remove());

// ==========================================
// INICIO REALISTA
// ==========================================

$("intro").style.backgroundImage = `
  linear-gradient(
    90deg,
    rgba(0,0,0,.94),
    rgba(0,0,0,.35)
  ),
  url("assets/menu-web.png")
`;

$("intro").style.backgroundSize = "cover";
$("intro").style.backgroundPosition = "center";
$("intro").style.overflowY = "auto";

const hero = document.querySelector(".hero");

hero.style.backgroundImage = `
  linear-gradient(
    90deg,
    rgba(0,0,0,.90),
    rgba(0,0,0,.25)
  ),
  url("assets/horda.png")
`;

hero.style.backgroundSize = "cover";
hero.style.backgroundPosition = "center";

// ==========================================
// CRÉDITOS DE AUDIO
// ==========================================

const audioCredits = document.createElement("p");

audioCredits.textContent =
  "Recursos sonoros: Pixabay. Música y efectos " +
  "integrados con fines académicos.";

document.querySelector("footer")
  .appendChild(audioCredits);

console.log("LO QUE DESPERTÓ — WEB 4.2");
console.log("Sistema de audio MP3 inicializado.");

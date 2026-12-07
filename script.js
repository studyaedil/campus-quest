
/* =========================================
   CAMPUS QUEST 2.6
   AL FATEH GAME STUDIO
   COMPLETE SCRIPT — MOBILE READY
========================================= */

const $ = id => document.getElementById(id);

/* 1. DOM ELEMENTS */

const homeScreen = $("home-screen");
const gameScreen = $("game-screen");
const startButton = $("start-button");
const exitButton = $("exit-button");

const viewport = $("game-viewport");
const world = $("world");
const buildingsLayer = $("buildings");
const decorLayer = $("campus-decor");
const pathsLayer = $("flower-paths");
const petalsLayer = $("flower-petals");
const zoneLayer = $("zone-layer");
const playerElement = $("player");

const locationName = $("location-name");
const progressBar = $("explore-progress");
const exploreCount = $("explore-count");

const dialogueBox = $("dialogue-box");
const dialogueName = $("dialogue-name");
const dialogueText = $("dialogue-text");
const closeDialogueButton = $("close-dialogue");

const interiorScreen = $("interior-screen");
const interiorTitle = $("interior-title");
const interiorDescription = $("interior-description");
const interiorMap = $("interior-map");
const roomPlayer = $("room-player");
const roomSign = $("room-sign");
const roomNpc = $("room-npc");
const quickList = $("quick-access-list");

/* 2. WORLD SETTINGS */

const WORLD_WIDTH = 3200;
const WORLD_HEIGHT = 2400;
const CENTER_X = 1600;
const CENTER_Y = 1200;
const CAMPUS_RADIUS = 1080;
const PLAYER_SPEED = 250;
const PLAYER_RADIUS = 15;
const ROOM_PLAYER_SPEED = 170;

let player = { x: 2660, y: 1200 };
let camera = { x: 0, y: 0 };

let lastFrame = 0;
let gameRunning = false;
let dialogueOpen = false;
let currentRoom = null;

let roomPlayerPos = { x: 50, y: 82 };
let nearbyTarget = null;

const keys = {};
const exploredBlocks = new Set();

const blockObjects = [];
const facilityObjects = [];
const dormObjects = [];

let roomObjects = [];

let previousInteract = false;
let previousClose = false;

/* MOBILE INPUT */

const mobileInput = {
  x: 0,
  y: 0
};

/* 3. CAMPUS DATA */

const petals = [
  {
    name: "PETALS OF TRUST",
    blocks: ["Darul Ehsan", "Darul Aman", "Darul Iman"],
    angle: -90
  },
  {
    name: "PETALS OF LOYALTY",
    blocks: ["Darul Makmur", "Darul Ridzuan"],
    angle: -18
  },
  {
    name: "PETALS OF CONSTITUTION",
    blocks: ["Darul Naim", "Darul Ta'zim"],
    angle: 54
  },
  {
    name: "PETALS OF OBEDIENCE",
    blocks: ["Darul Khusus", "Indera Kayangan"],
    angle: 126
  },
  {
    name: "PETALS OF POLITENESS & DECENCY",
    blocks: ["Pulau Mutiara", "Bandaraya Bersejarah"],
    angle: 198
  }
];

const roofColors = [
  "#b94d4d", "#477bb0", "#4c9569", "#d18a38",
  "#805db1", "#bd6592", "#3c9b9a", "#8b744d",
  "#5975b7", "#bd7650", "#6b8c48"
];

const facilityNames = [
  {
    name: "PSS / PERPUSTAKAAN",
    detail: "PUSAT SUMBER",
    roof: "#5278a7",
    x: 1570,
    y: 270
  },
  {
    name: "BILIK PRS",
    detail: "PUSAT KAUNSELING",
    roof: "#488e83",
    x: 2260,
    y: 650
  },
  {
    name: "SURAU KIAF",
    detail: "PUSAT IBADAH",
    roof: "#548c65",
    x: 2310,
    y: 1580
  },
  {
    name: "KANTIN",
    detail: "PUSAT MAKANAN",
    roof: "#bd8b42",
    x: 1570,
    y: 2070
  },
  {
    name: "PEJABAT SEKOLAH",
    detail: "PENTADBIRAN",
    roof: "#647ba8",
    x: 2500,
    y: 900
  },
  {
    name: "BILIK GURU",
    detail: "WARGA PENDIDIK",
    roof: "#806c9f",
    x: 2500,
    y: 1370
  }
];

const dormNames = [
  { name: "Sultan Muzaffar Shah", side: "PUTERA", x: 540, y: 475 },
  { name: "Sultan Mansur Shah", side: "PUTERA", x: 755, y: 475 },
  { name: "Sultan Alauddin Riayat Shah", side: "PUTERA", x: 540, y: 610 },
  { name: "Sultan Abu Bakar", side: "PUTERA", x: 755, y: 610 },
  { name: "Khadijah", side: "PUTERI", x: 540, y: 1685 },
  { name: "Aisyah", side: "PUTERI", x: 755, y: 1685 },
  { name: "Fatimah Az-Zahra", side: "PUTERI", x: 540, y: 1820 },
  { name: "Maryam", side: "PUTERI", x: 755, y: 1820 }
];

/* 4. PETALS */

function makePetals() {
  const petalRadius = 470;

  petals.forEach(petal => {
    const rad = petal.angle * Math.PI / 180;
    const cx = CENTER_X + Math.cos(rad) * petalRadius;
    const cy = CENTER_Y + Math.sin(rad) * petalRadius;

    const shape = document.createElement("div");
    shape.className = "petal-shape";
    shape.style.left = `${cx - 220}px`;
    shape.style.top = `${cy - 140}px`;
    shape.style.transform = `rotate(${petal.angle}deg)`;
    petalsLayer.appendChild(shape);

    const label = document.createElement("div");
    label.className = "petal-label";
    label.textContent = petal.name;
    label.style.left = `${cx - 130}px`;
    label.style.top = `${cy - 12}px`;
    petalsLayer.appendChild(label);
  });
}

/* 5. ACADEMIC BUILDINGS */

function createBuildings() {
  let index = 0;
  const petalRadius = 470;

  petals.forEach(petal => {
    const rad = petal.angle * Math.PI / 180;

    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const tx = -uy;
    const ty = ux;

    const cx = CENTER_X + ux * petalRadius;
    const cy = CENTER_Y + uy * petalRadius;

    const offsets = petal.blocks.length === 3
      ? [[175, 0], [30, -88], [30, 88]]
      : [[0, -72], [0, 72]];

    petal.blocks.forEach((name, j) => {
      const [along, tangent] = offsets[j];

      const centerX = cx + ux * along + tx * tangent;
      const centerY = cy + uy * along + ty * tangent;

      const x = centerX - 80;
      const y = centerY - 52.5;

      const el = document.createElement("button");
      el.type = "button";
      el.className = "building";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--roof", roofColors[index]);

      el.innerHTML = `
        <span class="building-type">
          BLOK AKADEMIK ${String(index + 1).padStart(2, "0")}
        </span>
        <span class="building-name">${name}</span>
      `;

      const target = {
        name,
        kind: "academic",
        index,
        description: `${name} ialah salah satu daripada 11 blok akademik KIAF.`
      };

      el.addEventListener("click", () => {
        if (gameRunning && !currentRoom) enterRoom(target);
      });

      buildingsLayer.appendChild(el);

      blockObjects.push({
        ...target,
        x: centerX,
        y: centerY,
        element: el,
        rect: { x, y, width: 160, height: 105 },
        petal: petal.name
      });

      index++;
    });
  });
}

/* 6. FACILITIES */

function createFacilities() {
  facilityNames.forEach(item => {
    const leaf = document.createElement("div");
    leaf.className = "leaf-shape";
    leaf.style.left = `${item.x - 30}px`;
    leaf.style.top = `${item.y - 25}px`;

    const angle = Math.atan2(
      item.y + 50 - CENTER_Y,
      item.x + 77.5 - CENTER_X
    ) * 180 / Math.PI;

    leaf.style.transform = `rotate(${angle}deg)`;
    petalsLayer.appendChild(leaf);

    const el = document.createElement("button");
    el.type = "button";
    el.className = "facility";
    el.style.left = `${item.x}px`;
    el.style.top = `${item.y}px`;
    el.style.setProperty("--facility-roof", item.roof);

    el.innerHTML = `
      ${item.name}
      <small>${item.detail}</small>
    `;

    const target = {
      name: item.name,
      kind: "facility",
      description: `Anda berada di ${item.name} — ${item.detail.toLowerCase()} KIAF.`
    };

    el.addEventListener("click", () => {
      if (gameRunning && !currentRoom) enterRoom(target);
    });

    buildingsLayer.appendChild(el);

    facilityObjects.push({
      ...target,
      x: item.x + 77.5,
      y: item.y + 50,
      element: el,
      rect: {
        x: item.x,
        y: item.y,
        width: 155,
        height: 100
      }
    });
  });
}

/* 7. DORMITORIES */

function createDormitories() {
  const zones = [
    {
      name: "KOMPLEKS ASRAMA PUTERA",
      x: 500, y: 420, w: 460, h: 350
    },
    {
      name: "KOMPLEKS ASRAMA PUTERI",
      x: 500, y: 1630, w: 460, h: 350
    }
  ];

  zones.forEach(zone => {
    const wall = document.createElement("div");
    wall.className = "zone-wall";
    wall.style.position = "absolute";
    wall.style.left = `${zone.x}px`;
    wall.style.top = `${zone.y}px`;
    wall.style.width = `${zone.w}px`;
    wall.style.height = `${zone.h}px`;
    wall.style.boxSizing = "border-box";
    wall.style.border = "8px solid #d7c99f";
    wall.style.borderRadius = "24px";
    wall.style.background = "#ffffff12";
    wall.style.pointerEvents = "none";
    zoneLayer.appendChild(wall);

    const label = document.createElement("div");
    label.textContent = zone.name;
    label.style.position = "absolute";
    label.style.left = `${zone.x + 15}px`;
    label.style.top = `${zone.y + 12}px`;
    label.style.color = "#ffffff";
    label.style.fontWeight = "bold";
    label.style.fontSize = "13px";
    label.style.zIndex = "5";
    zoneLayer.appendChild(label);
  });

  dormNames.forEach((dorm, index) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "building dorm-building";
    el.style.position = "absolute";
    el.style.left = `${dorm.x}px`;
    el.style.top = `${dorm.y}px`;
    el.style.width = "160px";
    el.style.height = "100px";

    el.style.setProperty(
      "--roof",
      dorm.side === "PUTERA" ? "#547ba8" : "#a66c91"
    );

    el.innerHTML = `
      <span class="building-type">ASRAMA ${dorm.side}</span>
      <span class="building-name">${dorm.name}</span>
    `;

    const target = {
      name: dorm.name,
      kind: "dorm",
      side: dorm.side,
      description: `Blok ${dorm.name} merupakan sebahagian daripada Kompleks Asrama ${dorm.side.toLowerCase()} KIAF.`
    };

    el.addEventListener("click", () => {
      if (gameRunning && !currentRoom) enterRoom(target);
    });

    buildingsLayer.appendChild(el);

    dormObjects.push({
      ...target,
      x: dorm.x + 80,
      y: dorm.y + 50,
      element: el,
      rect: {
        x: dorm.x,
        y: dorm.y,
        width: 160,
        height: 100
      },
      index
    });
  });
}

/* 8. CAMPUS PATHS */

function addPath(x1, y1, x2, y2, width = 65) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  const degrees = Math.atan2(dy, dx) * 180 / Math.PI;

  const path = document.createElement("div");
  path.className = "path";
  path.style.left = `${x1}px`;
  path.style.top = `${y1 - width / 2}px`;
  path.style.width = `${length}px`;
  path.style.height = `${width}px`;
  path.style.transformOrigin = "0 50%";
  path.style.transform = `rotate(${degrees}deg)`;

  const dash = document.createElement("div");
  dash.className = "path-inner";
  path.appendChild(dash);
  pathsLayer.appendChild(path);
}

function createPaths() {
  const ring = document.createElement("div");
  ring.className = "ring-path";
  pathsLayer.appendChild(ring);

  petals.forEach(petal => {
    const angle = petal.angle * Math.PI / 180;

    addPath(
      CENTER_X + Math.cos(angle) * 300,
      CENTER_Y + Math.sin(angle) * 300,
      CENTER_X + Math.cos(angle) * 780,
      CENTER_Y + Math.sin(angle) * 780,
      58
    );
  });

  addPath(1870, 1200, 2720, 1200, 75);
  addPath(1050, 720, 920, 680, 55);
  addPath(1050, 1680, 920, 1720, 55);
  addPath(1400, 627.5, 1800, 627.5, 24);
}

/* 9. DECORATIONS */

function createDecorations() {
  const positions = [
    [1050,380], [1280,350], [1850,350],
    [2100,470], [2460,850], [2500,1450],
    [2100,1900], [1850,2100], [1280,2100],
    [1030,1900], [1080,1050], [2480,1100],
    [1450,780], [1770,780], [1450,1620],
    [1770,1620], [900,900], [900,1450],
    [2400,1000], [2400,1350], [1300,600],
    [1900,600], [1300,1800], [1900,1800]
  ];

  positions.forEach(([x, y]) => {
    const tree = document.createElement("div");
    tree.className = "tree";
    tree.style.left = `${x}px`;
    tree.style.top = `${y}px`;
    decorLayer.appendChild(tree);
  });

  const benches = [
    [1190,1120], [2010,1120], [1190,1430],
    [2010,1430], [1480,820], [1720,1580]
  ];

  benches.forEach(([x, y]) => {
    const bench = document.createElement("div");
    bench.className = "bench";
    bench.style.left = `${x}px`;
    bench.style.top = `${y}px`;
    decorLayer.appendChild(bench);
  });
}

/* 10. BUILD CAMPUS */

makePetals();
createBuildings();
createFacilities();
createDormitories();
createPaths();
createDecorations();

/* 11. INTERIOR ROOM DATA */

const roomLayouts = {
  academic: {
    description: "Bilik pembelajaran KIAF. Lengkap dengan meja murid, meja guru dan papan putih.",
    objects: [
      { label: "PAPAN PUTIH", x: 35, y: 15, w: 30, h: 8, type: "white" },
      { label: "MEJA GURU", x: 40, y: 27, w: 20, h: 10, type: "wood" },
      { label: "MEJA 1", x: 17, y: 45, w: 17, h: 10, type: "wood" },
      { label: "MEJA 2", x: 42, y: 45, w: 17, h: 10, type: "wood" },
      { label: "MEJA 3", x: 67, y: 45, w: 17, h: 10, type: "wood" },
      { label: "MEJA 4", x: 17, y: 65, w: 17, h: 10, type: "wood" },
      { label: "MEJA 5", x: 42, y: 65, w: 17, h: 10, type: "wood" },
      { label: "MEJA 6", x: 67, y: 65, w: 17, h: 10, type: "wood" },
      { label: "TINGKAP", x: 5, y: 25, w: 7, h: 35, type: "window" }
    ]
  },

  pss: {
    description: "Pusat Sumber Sekolah KIAF. Ruang bacaan, koleksi buku dan kaunter pinjaman.",
    objects: [
      { label: "RAK BUKU A", x: 8, y: 20, w: 13, h: 30, type: "green" },
      { label: "RAK BUKU B", x: 79, y: 20, w: 13, h: 30, type: "green" },
      { label: "KAUNTER PINJAMAN", x: 35, y: 17, w: 30, h: 12, type: "wood" },
      { label: "MEJA BACAAN", x: 27, y: 48, w: 20, h: 13, type: "wood" },
      { label: "MEJA BACAAN", x: 55, y: 48, w: 20, h: 13, type: "wood" },
      { label: "KOMPUTER", x: 38, y: 72, w: 24, h: 10, type: "blue" }
    ]
  },

  prs: {
    description: "Bilik Pembimbing Rakan Sebaya. Ruang perbincangan, sokongan dan bimbingan murid.",
    objects: [
      { label: "PAPAN INFO PRS", x: 35, y: 15, w: 30, h: 9, type: "green" },
      { label: "SOFA", x: 12, y: 35, w: 25, h: 14, type: "blue" },
      { label: "SOFA", x: 63, y: 35, w: 25, h: 14, type: "blue" },
      { label: "MEJA PERBINCANGAN", x: 37, y: 45, w: 26, h: 15, type: "wood" },
      { label: "MEJA KAUNSELING", x: 36, y: 72, w: 28, h: 10, type: "wood" }
    ]
  },

  canteen: {
    description: "Kantin KIAF. Ruang penyediaan makanan dan tempat murid menjamu selera.",
    objects: [
      { label: "KAUNTER MAKANAN", x: 25, y: 16, w: 50, h: 13, type: "red" },
      { label: "MEJA 1", x: 12, y: 43, w: 22, h: 13, type: "wood" },
      { label: "MEJA 2", x: 40, y: 43, w: 22, h: 13, type: "wood" },
      { label: "MEJA 3", x: 68, y: 43, w: 22, h: 13, type: "wood" },
      { label: "MEJA 4", x: 25, y: 68, w: 22, h: 13, type: "wood" },
      { label: "MEJA 5", x: 55, y: 68, w: 22, h: 13, type: "wood" }
    ]
  },

  dorm: {
    description: "Ruang penginapan pelajar KIAF. Setiap penghuni mempunyai tempat tidur, loker dan ruang belajar.",
    objects: [
      { label: "KATIL 1", x: 10, y: 20, w: 22, h: 17, type: "blue" },
      { label: "KATIL 2", x: 10, y: 48, w: 22, h: 17, type: "blue" },
      { label: "KATIL 3", x: 68, y: 20, w: 22, h: 17, type: "blue" },
      { label: "KATIL 4", x: 68, y: 48, w: 22, h: 17, type: "blue" },
      { label: "LOKER", x: 38, y: 20, w: 22, h: 10, type: "grey" },
      { label: "MEJA BELAJAR", x: 38, y: 70, w: 22, h: 10, type: "wood" }
    ]
  },

  surau: {
    description: "Surau KIAF. Ruang ibadah dan aktiviti kerohanian warga kolej.",
    objects: [
      { label: "MIHRAB", x: 40, y: 15, w: 20, h: 13, type: "green" },
      { label: "RUANG SOLAT", x: 18, y: 38, w: 64, h: 30, type: "floor" },
      { label: "RAK AL-QURAN", x: 8, y: 20, w: 12, h: 18, type: "wood" },
      { label: "RAK AL-QURAN", x: 80, y: 20, w: 12, h: 18, type: "wood" }
    ]
  },

  office: {
    description: "Pejabat pentadbiran Kolej Iman Al-Fateh.",
    objects: [
      { label: "KAUNTER PERTANYAAN", x: 30, y: 20, w: 40, h: 12, type: "wood" },
      { label: "MEJA PEGAWAI", x: 15, y: 48, w: 25, h: 14, type: "wood" },
      { label: "MEJA PEGAWAI", x: 60, y: 48, w: 25, h: 14, type: "wood" },
      { label: "FAIL", x: 40, y: 70, w: 20, h: 12, type: "grey" }
    ]
  },

  staff: {
    description: "Bilik guru KIAF. Ruang kerja dan persediaan para pendidik.",
    objects: [
      { label: "MEJA GURU 1", x: 12, y: 25, w: 23, h: 13, type: "wood" },
      { label: "MEJA GURU 2", x: 40, y: 25, w: 23, h: 13, type: "wood" },
      { label: "MEJA GURU 3", x: 68, y: 25, w: 23, h: 13, type: "wood" },
      { label: "KOMPUTER", x: 15, y: 55, w: 20, h: 12, type: "blue" },
      { label: "RAK FAIL", x: 65, y: 55, w: 22, h: 15, type: "grey" }
    ]
  },

  facility: {
    description: "Kemudahan utama Kolej Iman Al-Fateh.",
    objects: [
      { label: "KAUNTER", x: 35, y: 22, w: 30, h: 13, type: "wood" },
      { label: "MEJA", x: 17, y: 50, w: 22, h: 13, type: "wood" },
      { label: "MEJA", x: 61, y: 50, w: 22, h: 13, type: "wood" },
      { label: "RAK", x: 8, y: 22, w: 12, h: 25, type: "green" }
    ]
  }
};

/* 12. ROOM TEMPLATE */

function getRoomTemplate(target) {
  if (target.kind === "academic") return roomLayouts.academic;
  if (target.kind === "dorm") return roomLayouts.dorm;

  const name = target.name.toLowerCase();

  if (name.includes("pss") || name.includes("perpustakaan")) return roomLayouts.pss;
  if (name.includes("prs")) return roomLayouts.prs;
  if (name.includes("kantin")) return roomLayouts.canteen;
  if (name.includes("surau")) return roomLayouts.surau;
  if (name.includes("pejabat")) return roomLayouts.office;
  if (name.includes("guru")) return roomLayouts.staff;

  return roomLayouts.facility;
}

/* 13. RENDER INTERIOR */

function renderRoom(target) {
  const template = getRoomTemplate(target);

  interiorMap.querySelectorAll(".room-object").forEach(el => el.remove());

  interiorMap
    .querySelectorAll(".room-wall, .room-furniture")
    .forEach(el => el.classList.add("hidden"));

  roomObjects = [];

  template.objects.forEach(item => {
    const el = document.createElement("div");
    el.className = `room-object ${item.type}`;
    el.textContent = item.label;
    el.style.left = `${item.x}%`;
    el.style.top = `${item.y}%`;
    el.style.width = `${item.w}%`;
    el.style.height = `${item.h}%`;

    interiorMap.appendChild(el);
    roomObjects.push({ ...item, element: el });
  });

  interiorDescription.textContent = template.description;

  roomNpc.classList.remove("hidden");
  roomNpc.style.left = "50%";
  roomNpc.style.top = "35%";
}

/* 14. ROOM COLLISION */

function roomPositionBlocked(x, y) {
  const mapWidth = interiorMap.clientWidth;
  const mapHeight = interiorMap.clientHeight;

  const playerX = x / 100 * mapWidth;
  const playerY = y / 100 * mapHeight;
  const radius = 12;

  return roomObjects.some(item => {
    const left = item.x / 100 * mapWidth;
    const top = item.y / 100 * mapHeight;
    const width = item.w / 100 * mapWidth;
    const height = item.h / 100 * mapHeight;

    const closestX = Math.max(left, Math.min(playerX, left + width));
    const closestY = Math.max(top, Math.min(playerY, top + height));

    return Math.hypot(playerX - closestX, playerY - closestY) < radius;
  });
}

/* 15. CAMPUS COLLISION */

function circleInsideCampus(x, y) {
  return Math.hypot(x - CENTER_X, y - CENTER_Y) <= CAMPUS_RADIUS;
}

function circleTouchesRect(x, y, radius, rect) {
  const closestX = Math.max(rect.x, Math.min(x, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(y, rect.y + rect.height));

  return (
    (x - closestX) ** 2 +
    (y - closestY) ** 2
  ) < radius ** 2;
}

function canMoveTo(x, y) {
  if (
    x < 500 ||
    x > 2700 ||
    y < 130 ||
    y > 2270 ||
    !circleInsideCampus(x, y)
  ) {
    return false;
  }

  const obstacles = [
    ...blockObjects,
    ...facilityObjects,
    ...dormObjects
  ];

  return !obstacles.some(item =>
    circleTouchesRect(x, y, PLAYER_RADIUS, item.rect)
  );
}

/* 16. DIALOGUE */

function openDialogue(name, message) {
  dialogueName.textContent = name;
  dialogueText.textContent = message;
  dialogueBox.classList.remove("hidden");
  dialogueOpen = true;
}

function closeDialogue() {
  dialogueBox.classList.add("hidden");
  dialogueOpen = false;
}

closeDialogueButton.addEventListener("click", closeDialogue);

/* 17. PROGRESS */

function updateProgress() {
  const count = exploredBlocks.size;

  progressBar.style.width = `${count / 11 * 100}%`;
  exploreCount.textContent = `${count} / 11 blok akademik diterokai`;
}

/* 18. NEAREST TARGET */

function getNearestTarget() {
  const targets = [
    ...blockObjects,
    ...facilityObjects,
    ...dormObjects,
    {
      name: "Cikgu Ahmad",
      x: 1615,
      y: 1545,
      kind: "npc"
    }
  ];

  let closest = null;
  let closestDistance = 105;

  targets.forEach(target => {
    const distance = Math.hypot(
      player.x - target.x,
      player.y - target.y
    );

    if (distance < closestDistance) {
      closest = target;
      closestDistance = distance;
    }
  });

  return closest;
}

/* 19. ENTER BUILDING */

function enterRoom(target) {
  if (!gameRunning || currentRoom) return;

  if (target.kind === "academic") {
    exploredBlocks.add(target.index);
    updateProgress();
  }

  currentRoom = target;
  interiorTitle.textContent = target.name;

  roomSign.textContent =
    target.kind === "dorm"
      ? `ASRAMA ${target.side}`
      : target.kind === "academic"
        ? "BLOK AKADEMIK"
        : "KEMUDAHAN KIAF";

  renderRoom(target);

  roomPlayerPos = { x: 50, y: 82 };

  roomPlayer.style.left = `${roomPlayerPos.x}%`;
  roomPlayer.style.top = `${roomPlayerPos.y}%`;

  interiorScreen.classList.remove("hidden");
  playerElement.classList.add("hidden");

  locationName.textContent = target.name;
}

/* 20. LEAVE BUILDING */

function leaveRoom() {
  interiorScreen.classList.add("hidden");
  playerElement.classList.remove("hidden");

  currentRoom = null;
  roomObjects = [];

  closeDialogue();
  updateLocation();
}

$("back-campus").addEventListener("click", leaveRoom);

/* 21. ROOM INTERACTIONS */

function interactWithRoom() {
  if (!currentRoom) return;

  const name = currentRoom.name.toLowerCase();

  if (name.includes("pss") || name.includes("perpustakaan")) {
    openDialogue(
      "PUSAT SUMBER KIAF",
      "Selamat datang ke PSS! Di sini terdapat koleksi buku, ruang bacaan dan kemudahan komputer."
    );

  } else if (name.includes("prs")) {
    openDialogue(
      "BILIK PRS",
      "Selamat datang ke Bilik PRS. Pembimbing Rakan Sebaya sentiasa bersedia untuk mendengar dan membantu warga KIAF."
    );

  } else if (name.includes("kantin")) {
    openDialogue(
      "KANTIN KIAF",
      "Waktu rehat! Inilah tempat warga KIAF berkumpul untuk menikmati makanan."
    );

  } else if (name.includes("surau")) {
    openDialogue(
      "SURAU KIAF",
      "Ruang ibadah dan pengisian rohani untuk warga Kolej Iman Al-Fateh."
    );

  } else if (currentRoom.kind === "dorm") {
    openDialogue(
      "ASRAMA KIAF",
      `Anda berada di blok ${currentRoom.name}. Jaga kebersihan dan hormati penghuni lain.`
    );

  } else if (currentRoom.kind === "academic") {
    openDialogue(
      "BLOK AKADEMIK",
      `Anda sedang berada di ${currentRoom.name}. Teruskan usaha menuntut ilmu!`
    );

  } else if (name.includes("pejabat")) {
    openDialogue(
      "PEJABAT SEKOLAH",
      "Selamat datang ke pejabat pentadbiran KIAF."
    );

  } else if (name.includes("guru")) {
    openDialogue(
      "BILIK GURU",
      "Ruang kerja para pendidik Kolej Iman Al-Fateh."
    );

  } else {
    openDialogue(
      "WARGA KIAF",
      `Anda sedang berada di ${currentRoom.name}. Teruskan penerokaan!`
    );
  }
}

/* 22. PLAYER INTERACTION */

function interact() {
  if (!gameRunning) return;

  if (dialogueOpen) {
    closeDialogue();
    return;
  }

  if (currentRoom) {
    interactWithRoom();
    return;
  }

  const target = getNearestTarget();
  if (!target) return;

  if (target.kind === "npc") {
    openDialogue(
      "CIKGU AHMAD",
      "Assalamualaikum! Selamat datang ke Kolej Iman Al-Fateh. Jelajahi lima kelopak akademik, enam kemudahan utama dan kedua-dua kompleks asrama KIAF."
    );
  } else {
    enterRoom(target);
  }
}

/* 23. QUICK ACCESS */

function setMode(mode) {
  $("explore-mode").classList.toggle("active", mode === "explore");
  $("quick-mode").classList.toggle("active", mode === "quick");
  quickList.classList.toggle("hidden", mode !== "quick");
}

$("explore-mode").addEventListener("click", () => setMode("explore"));
$("quick-mode").addEventListener("click", () => setMode("quick"));

function addQuickGroup(label, items) {
  const heading = document.createElement("div");
  heading.className = "quick-group";
  heading.textContent = label;
  quickList.appendChild(heading);

  items.forEach(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quick-item";
    button.textContent = item.name;

    button.addEventListener("click", () => {
      enterRoom(item);
    });

    quickList.appendChild(button);
  });
}

function buildQuickAccess() {
  addQuickGroup(
    "BLOK AKADEMIK",
    blockObjects.map(block => ({
      name: block.name,
      kind: "academic",
      index: block.index,
      description: `${block.name} ialah salah satu daripada 11 blok akademik KIAF.`
    }))
  );

  addQuickGroup(
    "ASRAMA PUTERA",
    dormObjects
      .filter(dorm => dorm.side === "PUTERA")
      .map(dorm => ({
        name: dorm.name,
        kind: "dorm",
        side: dorm.side,
        description: `Blok asrama putera ${dorm.name}.`
      }))
  );

  addQuickGroup(
    "ASRAMA PUTERI",
    dormObjects
      .filter(dorm => dorm.side === "PUTERI")
      .map(dorm => ({
        name: dorm.name,
        kind: "dorm",
        side: dorm.side,
        description: `Blok asrama puteri ${dorm.name}.`
      }))
  );

  addQuickGroup(
    "KEMUDAHAN",
    facilityObjects.map(facility => ({
      name: facility.name,
      kind: "facility",
      description: `Kemudahan ${facility.name} di KIAF.`
    }))
  );
}

buildQuickAccess();

/* 24. KEYBOARD */

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if ([
    "arrowup",
    "arrowdown",
    "arrowleft",
    "arrowright",
    " "
  ].includes(key)) {
    event.preventDefault();
  }

  keys[key] = true;

  if ((key === "e" || key === "enter") && !event.repeat) {
    interact();
  }

  if (key === "escape") {
    if (dialogueOpen) {
      closeDialogue();
    } else if (currentRoom) {
      leaveRoom();
    }
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

/* 25. PS4 CONTROLLER */

function readController() {
  const pads = navigator.getGamepads
    ? navigator.getGamepads()
    : [];

  const pad = Array.from(pads).find(Boolean);

  if (!pad) {
    return {
      x: 0,
      y: 0,
      interact: false,
      close: false
    };
  }

  let x = pad.axes[0] || 0;
  let y = pad.axes[1] || 0;

  if (Math.abs(x) < 0.2) x = 0;
  if (Math.abs(y) < 0.2) y = 0;

  if (pad.buttons[14]?.pressed) x = -1;
  if (pad.buttons[15]?.pressed) x = 1;
  if (pad.buttons[12]?.pressed) y = -1;
  if (pad.buttons[13]?.pressed) y = 1;

  return {
    x,
    y,
    interact: !!pad.buttons[0]?.pressed,
    close: !!pad.buttons[1]?.pressed
  };
}

/* 26. LOCATION DISPLAY */

function updateLocation() {
  if (currentRoom) {
    locationName.textContent = currentRoom.name;
    return;
  }

  nearbyTarget = getNearestTarget();

  if (nearbyTarget) {
    locationName.textContent = nearbyTarget.name;
    return;
  }

  const distance = Math.hypot(
    player.x - CENTER_X,
    player.y - CENTER_Y
  );

  if (distance < 330) {
    locationName.textContent = "Zon Utama KIAF";
  } else if (player.x > 2350) {
    locationName.textContent = "Laluan Timur";
  } else if (player.x < 1050 && player.y < 1200) {
    locationName.textContent = "Kompleks Asrama Putera";
  } else if (player.x < 1050) {
    locationName.textContent = "Kompleks Asrama Puteri";
  } else {
    locationName.textContent = "Kawasan Kampus";
  }
}

/* 27. CAMERA */

function updateCamera() {
  const viewWidth = viewport.clientWidth;
  const viewHeight = viewport.clientHeight;

  camera.x = Math.max(
    0,
    Math.min(WORLD_WIDTH - viewWidth, player.x - viewWidth / 2)
  );

  camera.y = Math.max(
    0,
    Math.min(WORLD_HEIGHT - viewHeight, player.y - viewHeight / 2)
  );

  world.style.transform =
    `translate(${-camera.x}px, ${-camera.y}px)`;
}

/* 28. INTERIOR MOVEMENT */

function moveRoom(dx, dy, delta) {
  if (!currentRoom) return;

  const nextX = Math.max(
    5,
    Math.min(
      95,
      roomPlayerPos.x +
      dx * ROOM_PLAYER_SPEED * delta /
      interiorMap.clientWidth * 100
    )
  );

  const nextY = Math.max(
    12,
    Math.min(
      88,
      roomPlayerPos.y +
      dy * ROOM_PLAYER_SPEED * delta /
      interiorMap.clientHeight * 100
    )
  );

  if (!roomPositionBlocked(nextX, roomPlayerPos.y)) {
    roomPlayerPos.x = nextX;
  }

  if (!roomPositionBlocked(roomPlayerPos.x, nextY)) {
    roomPlayerPos.y = nextY;
  }

  roomPlayer.style.left = `${roomPlayerPos.x}%`;
  roomPlayer.style.top = `${roomPlayerPos.y}%`;
}

/* 29. MOBILE CONTROLS */

const mobileControls = document.createElement("div");
mobileControls.id = "mobile-controls";

mobileControls.innerHTML = `
  <div id="mobile-joystick" class="mobile-joystick">
    <div class="joystick-base">
      <div id="joystick-knob" class="joystick-knob"></div>
    </div>
  </div>

  <div class="mobile-actions">
    <button type="button" id="mobile-back"
      class="mobile-action back-action">BACK</button>

    <button type="button" id="mobile-interact"
      class="mobile-action interact-action">INTERACT</button>
  </div>
`;

const gameFrame = document.querySelector(".game-frame");
gameFrame.appendChild(mobileControls);

const joystick = $("mobile-joystick");
const joystickKnob = $("joystick-knob");
const interactButton = $("mobile-interact");
const backButton = $("mobile-back");

let joystickPointer = null;

function updateJoystick(event) {
  const rect = joystick.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const maxDistance = rect.width * 0.32;
  const distance = Math.hypot(dx, dy);

  if (distance > maxDistance) {
    dx = dx / distance * maxDistance;
    dy = dy / distance * maxDistance;
  }

  mobileInput.x = dx / maxDistance;
  mobileInput.y = dy / maxDistance;

  joystickKnob.style.transform =
    `translate(${dx}px, ${dy}px)`;
}

function resetJoystick(event) {
  if (
    joystickPointer !== null &&
    event.pointerId !== joystickPointer
  ) return;

  joystickPointer = null;
  mobileInput.x = 0;
  mobileInput.y = 0;

  joystickKnob.style.transform = "translate(0, 0)";
}

joystick.addEventListener("pointerdown", event => {
  event.preventDefault();

  joystickPointer = event.pointerId;
  joystick.setPointerCapture(event.pointerId);

  updateJoystick(event);
});

joystick.addEventListener("pointermove", event => {
  if (event.pointerId !== joystickPointer) return;

  event.preventDefault();
  updateJoystick(event);
});

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);
joystick.addEventListener("lostpointercapture", resetJoystick);

/* Mobile INTERACT: trigger once per tap */

interactButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  interactButton.setPointerCapture(event.pointerId);
  interact();
});

/* Mobile BACK: close dialogue or leave room */

backButton.addEventListener("pointerdown", event => {
  event.preventDefault();
  backButton.setPointerCapture(event.pointerId);

  if (dialogueOpen) {
    closeDialogue();
  } else if (currentRoom) {
    leaveRoom();
  }
});

/* Prevent accidental page scrolling while using controls */

mobileControls.addEventListener("contextmenu", event => {
  event.preventDefault();
});

/* 30. MAIN GAME LOOP */

function gameLoop(timestamp) {
  if (!gameRunning) return;

  const delta = Math.min(
    (timestamp - lastFrame) / 1000 || 0,
    0.04
  );

  lastFrame = timestamp;

  const pad = readController();

  if (!dialogueOpen) {
    let moveX = 0;
    let moveY = 0;

    if (keys.w || keys.arrowup) moveY -= 1;
    if (keys.s || keys.arrowdown) moveY += 1;
    if (keys.a || keys.arrowleft) moveX -= 1;
    if (keys.d || keys.arrowright) moveX += 1;

    /* Keyboard + PS4 + mobile joystick */
    moveX += pad.x + mobileInput.x;
    moveY += pad.y + mobileInput.y;

    const magnitude = Math.hypot(moveX, moveY);

    if (magnitude > 1) {
      moveX /= magnitude;
      moveY /= magnitude;
    }

    if (currentRoom) {
      moveRoom(moveX, moveY, delta);
    } else {
      const nextX = player.x + moveX * PLAYER_SPEED * delta;
      const nextY = player.y + moveY * PLAYER_SPEED * delta;

      if (canMoveTo(nextX, player.y)) {
        player.x = nextX;
      }

      if (canMoveTo(player.x, nextY)) {
        player.y = nextY;
      }
    }
  }

  if (pad.interact && !previousInteract) {
    interact();
  }

  if (pad.close && !previousClose) {
    if (dialogueOpen) {
      closeDialogue();
    } else if (currentRoom) {
      leaveRoom();
    }
  }

  previousInteract = pad.interact;
  previousClose = pad.close;

  playerElement.style.left = `${player.x}px`;
  playerElement.style.top = `${player.y}px`;

  updateLocation();
  updateCamera();

  requestAnimationFrame(gameLoop);
}

/* 31. START GAME */

startButton.addEventListener("click", () => {
  homeScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  player = { x: 2660, y: 1200 };

  lastFrame = 0;
  gameRunning = true;

  playerElement.classList.remove("hidden");
  playerElement.style.left = `${player.x}px`;
  playerElement.style.top = `${player.y}px`;

  updateCamera();

  requestAnimationFrame(gameLoop);
});

/* 32. EXIT GAME */

exitButton.addEventListener("click", () => {
  gameRunning = false;

  gameScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");

  closeDialogue();

  if (currentRoom) {
    leaveRoom();
  }

  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

  mobileInput.x = 0;
  mobileInput.y = 0;

  previousInteract = false;
  previousClose = false;
});

/* 33. WINDOW VISIBILITY */

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    Object.keys(keys).forEach(key => {
      keys[key] = false;
    });

    mobileInput.x = 0;
    mobileInput.y = 0;
    joystickKnob.style.transform = "translate(0, 0)";
  }
});

/* 34. INITIAL STATE */

updateProgress();

playerElement.style.left = `${player.x}px`;
playerElement.style.top = `${player.y}px`;

console.log(
  "CAMPUS QUEST 2.6 — KIAF HIBISCUS CAMPUS — MOBILE READY"
);

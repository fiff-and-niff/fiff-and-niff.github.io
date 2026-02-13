import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js";

// ═══════════════════════════════════════════════════════════════
// CONFIG & DATA
// ═══════════════════════════════════════════════════════════════

const config = {
  memories: [
    {
      src: "assets/photos/photo1.jpeg",
      caption: "An airport trip that left me smiling and feeling so lucky to be with you."
    },
    {
      src: "assets/photos/photo2.jpeg",
      caption: "Blurry... but honestly, one of my favorite photos of us. I love how it captures our vibe."
    },
    {
      src: "assets/photos/photo3.jpeg",
      caption: "Museum day (or surprise day?) that was one of my favorite plans which came to fruition."
    }
  ]
};

// More human, casual, subtly flirty text
const tokenCatalog = {
  word: {
    id: "word",
    label: "Words",
    tag: "the sappy part",
    title: "Okay here goes",
    lead: "I could write a whole novel but here's me trying to keep it short and sweet.",
    type: "quote",
    quote: "Hi Nitya :) I hope you know just how grateful I am for you. For how kind you are, for how much you care, for your presence. I just want you to remember that, always. Your smile, your stories, your cute shyness, your ultra focus, your amazing, complete self. I hope you feel as loved as you make me feel. I love youuuuu.",
    camera: { x: -0.62, y: 0.72, z: 5.64 }
  },
  flower: {
    id: "flower",
    label: "Flower",
    tag: "the one that doesn't die",
    title: "A forever flower",
    lead: "Real flowers are nice but they ghost you after a week. This one's stuck with you.",
    type: "text",
    text: "No water needed. No sad wilting phase. Just floating here being pretty, like someone I know.",
    camera: { x: 0.82, y: 0.4, z: 5.2 }
  },
  moment: {
    id: "moment",
    label: "Moments",
    tag: "us being us",
    title: "A few favorites",
    lead: "Memories that made me smile.",
    type: "memories",
    camera: { x: -0.36, y: 0.38, z: 5.28 }
  }
};

const staticCamera = {
  start: { x: 0, y: 0.56, z: 6.0 },
  final: { x: 0.22, y: 0.56, z: 5.24 }
};

// ═══════════════════════════════════════════════════════════════
// DOM ELEMENTS
// ═══════════════════════════════════════════════════════════════

const portalIntro = document.querySelector("#portalIntro");
const enterDimensionBtn = document.querySelector("#enterDimension");
const travelStatus = document.querySelector("#travelStatus");
const roomStage = document.querySelector("#roomStage");
const warpFlash = document.querySelector("#warpFlash");

const musicToggle = document.querySelector("#musicToggle");
const musicIcon = document.querySelector("#musicIcon");
const timeline = document.querySelector("#timeline");
const timelineDots = Array.from(document.querySelectorAll(".timeline-dot"));

const cornerPipe = document.querySelector("#cornerPipe");
const cornerLuigi = document.querySelector("#cornerLuigi");

const rooms = Array.from(document.querySelectorAll(".room"));
const tokenRooms = Array.from(document.querySelectorAll(".token-room"));

const tokenWordBtn = document.querySelector("#tokenWord");
const tokenFlowerBtn = document.querySelector("#tokenFlower");
const tokenMomentBtn = document.querySelector("#tokenMoment");
const tokenHint = document.querySelector("#tokenHint");

const prevRoomBtn = document.querySelector("#prevRoom");
const nextRoomBtn = document.querySelector("#nextRoom");
const roomCounter = document.querySelector("#roomCounter");

const yesBtn = document.querySelector("#yesBtn");
const noBtn = document.querySelector("#noBtn");
const answerText = document.querySelector("#answerText");
const replayBtn = document.querySelector("#replayBtn");

// ═══════════════════════════════════════════════════════════════
// AUDIO
// ═══════════════════════════════════════════════════════════════

const bgMusic = new Audio("assets/audio/music/lounge-loop.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.3;

const portalWhoosh = new Audio("assets/audio/sfx/portal-whoosh.mp3");
const tapClick = new Audio("assets/audio/sfx/tap-click.mp3");
const chimeSoft = new Audio("assets/audio/sfx/chime-soft.mp3");

let musicPlaying = false;

function toggleMusic() {
  if (musicPlaying) {
    bgMusic.pause();
    musicToggle.classList.remove("is-playing");
    musicIcon.textContent = "♪";
  } else {
    bgMusic.play().catch(() => {});
    musicToggle.classList.add("is-playing");
    musicIcon.textContent = "♫";
  }
  musicPlaying = !musicPlaying;
}

musicToggle.addEventListener("click", toggleMusic);

// ═══════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════

let currentRoomIndex = 0;
let tokenOrder = ["word", "flower", "moment"];
let chosenToken = null;
let isTransitioningRoom = false;
let secretUsed = false;
let pipeRevealTimeout = null;
let roomVisits = 0;

const directions = ["right", "up", "left", "down"];

const introTravel = {
  active: false,
  startedAt: 0,
  durationMs: 3300,
  targetZ: 6.0,
  startZ: 13.2
};

const roomTransport = {
  active: false,
  startedAt: 0,
  durationMs: 900,
  from: { ...staticCamera.start },
  to: { ...staticCamera.start },
  direction: 1
};

let cameraGoal = { ...staticCamera.start };

// ═══════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════

function safePlay(audio, volume = 0.7) {
  try {
    audio.currentTime = 0;
    audio.volume = volume;
    void audio.play();
  } catch {
    // Ignore autoplay/decode issues
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

// ═══════════════════════════════════════════════════════════════
// CELEBRATION (snails, goats, deer + hearts + sparkles)
// ═══════════════════════════════════════════════════════════════

const celebrationAnimals = ["🐌", "🐐", "🦌", "🐌", "🦌", "🐐", "🐌", "🦌"];

function launchCelebration() {
  // Hearts
  for (let i = 0; i < 15; i++) {
    setTimeout(() => {
      const heart = document.createElement("span");
      heart.className = "heart";
      heart.textContent = "♥";
      heart.style.left = `${Math.random() * 90 + 5}vw`;
      heart.style.animationDelay = `${Math.random() * 0.2}s`;
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 2500);
    }, i * 80);
  }
  
  // Animals (snails, goats, deer)
  celebrationAnimals.forEach((animal, i) => {
    setTimeout(() => {
      const el = document.createElement("span");
      el.className = "celebration-animal";
      el.textContent = animal;
      el.style.left = `${15 + Math.random() * 70}vw`;
      el.style.bottom = "-30px";
      el.style.animationDelay = `${Math.random() * 0.3}s`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }, 200 + i * 150);
  });
  
  // Sparkles around the button
  const rect = yesBtn.getBoundingClientRect();
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const sparkle = document.createElement("div");
      sparkle.className = "sparkle";
      sparkle.style.left = `${rect.left + rect.width / 2 + (Math.random() - 0.5) * 100}px`;
      sparkle.style.top = `${rect.top + rect.height / 2 + (Math.random() - 0.5) * 60}px`;
      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 1200);
    }, i * 50);
  }
}

// ═══════════════════════════════════════════════════════════════
// TIMELINE
// ═══════════════════════════════════════════════════════════════

function updateTimeline() {
  timelineDots.forEach((dot, index) => {
    dot.classList.remove("active", "completed");
    if (index < currentRoomIndex) {
      dot.classList.add("completed");
    } else if (index === currentRoomIndex) {
      dot.classList.add("active");
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// FLOWER PRESENTATION
// ═══════════════════════════════════════════════════════════════

const flowerPresentation = document.querySelector("#flowerPresentation");
const flowerCanvas = document.querySelector("#flowerCanvas");
const flowerSparkles = document.querySelector("#flowerSparkles");
const flowerClose = document.querySelector("#flowerClose");

let flowerScene, flowerCamera, flowerRenderer, presentationFlower;
let flowerAnimationId = null;

function initFlowerPresentation() {
  // Setup Three.js for the flower presentation
  flowerRenderer = new THREE.WebGLRenderer({ 
    canvas: flowerCanvas, 
    antialias: true, 
    alpha: true 
  });
  flowerRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  flowerRenderer.setSize(300, 400);
  
  flowerScene = new THREE.Scene();
  flowerCamera = new THREE.PerspectiveCamera(32, 300 / 400, 0.1, 100);
  flowerCamera.position.set(0, 3.6, 2.2);
  flowerCamera.lookAt(0, 0.2, 0);
  
  // Lighting - soft and even for a beautiful bloom
  flowerScene.add(new THREE.AmbientLight(0xfff5f8, 1.0));
  
  const topLight = new THREE.DirectionalLight(0xffffff, 0.8);
  topLight.position.set(0, 5, 2);
  flowerScene.add(topLight);
  
  const fillLight = new THREE.DirectionalLight(0xffeef5, 0.5);
  fillLight.position.set(2, 2, 2);
  flowerScene.add(fillLight);
  
  const pinkGlow = new THREE.PointLight(0xffaacc, 0.6, 8);
  pinkGlow.position.set(0, 1, 0);
  flowerScene.add(pinkGlow);
  
  // Create presentation flower
  presentationFlower = new THREE.Group();
  const bloomHead = new THREE.Group();
  
  // Rose petal materials - gradient from deep pink center to soft pink outer
  const innerPetalMat = new THREE.MeshStandardMaterial({
    color: 0xee8899,
    roughness: 0.55,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  
  const midPetalMat = new THREE.MeshStandardMaterial({
    color: 0xffaabb,
    roughness: 0.5,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  
  const outerPetalMat = new THREE.MeshStandardMaterial({
    color: 0xffccdd,
    roughness: 0.45,
    metalness: 0.01,
    side: THREE.DoubleSide
  });
  
  // Create curved petal geometry with 3D curvature
  function createCurvedPetal(width, height, curl) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(width * 0.6, height * 0.15, width * 0.7, height * 0.5, width * 0.3, height);
    shape.bezierCurveTo(0, height * 1.1, 0, height * 1.1, -width * 0.3, height);
    shape.bezierCurveTo(-width * 0.7, height * 0.5, -width * 0.6, height * 0.15, 0, 0);
    
    const geometry = new THREE.ShapeGeometry(shape, 8);
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      const y = positions[i + 1];
      const normalizedY = y / height;
      positions[i + 2] = Math.pow(normalizedY, 1.5) * curl;
      const x = positions[i];
      positions[i + 2] += Math.abs(x) * normalizedY * curl * 0.3;
    }
    geometry.computeVertexNormals();
    
    return geometry;
  }
  
  // Create petals in concentric layers - all originating from center
  function addPetalLayer(count, radius, tiltAngle, yPos, scale, curl, material, angleOffset = 0) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + angleOffset;
      
      const petalGeo = createCurvedPetal(0.35 * scale, 0.8 * scale, curl);
      const petal = new THREE.Mesh(petalGeo, material);
      
      petal.position.set(
        Math.cos(angle) * radius,
        yPos,
        Math.sin(angle) * radius
      );
      
      petal.rotation.order = 'YXZ';
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = tiltAngle;
      petal.rotation.z = (Math.random() - 0.5) * 0.1;
      
      bloomHead.add(petal);
    }
  }
  
  // 6 layers of petals - all bases at center
  addPetalLayer(5, 0.0, 0.15, 0.04, 0.3, 0.12, innerPetalMat, 0);
  addPetalLayer(5, 0.0, 0.35, 0.035, 0.42, 0.15, innerPetalMat, Math.PI / 5);
  addPetalLayer(7, 0.0, 0.55, 0.03, 0.52, 0.18, midPetalMat, 0.2);
  addPetalLayer(8, 0.0, 0.75, 0.025, 0.6, 0.22, midPetalMat, Math.PI / 8);
  addPetalLayer(10, 0.0, 0.95, 0.02, 0.68, 0.26, outerPetalMat, 0.15);
  addPetalLayer(12, 0.0, 1.1, 0.015, 0.75, 0.3, outerPetalMat, Math.PI / 12);
  
  // Glowing center dome
  const centerGeo = new THREE.SphereGeometry(0.12, 16, 16);
  const centerMat = new THREE.MeshStandardMaterial({
    color: 0xfff0dd,
    emissive: 0xffeecc,
    emissiveIntensity: 0.6,
    roughness: 0.3
  });
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.position.y = 0.04;
  center.scale.y = 0.5;
  bloomHead.add(center);
  
  presentationFlower.add(bloomHead);
  
  // Stem - extended length with natural curve
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(0.03, -0.7, 0.02),
    new THREE.Vector3(-0.02, -1.4, 0),
    new THREE.Vector3(0.01, -2.0, -0.01),
    new THREE.Vector3(0, -2.6, 0.01)
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 20, 0.035, 8, false);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3d6b4a, roughness: 0.8 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  presentationFlower.add(stem);
  
  // Leaves
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.15, 0.1, 0.2, 0.35, 0, 0.55);
  leafShape.bezierCurveTo(-0.2, 0.35, -0.15, 0.1, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x4a7a55,
    roughness: 0.7,
    side: THREE.DoubleSide
  });
  
  const leaf1 = new THREE.Mesh(leafGeo, leafMat);
  leaf1.position.set(0.12, -1.1, 0.05);
  leaf1.rotation.set(-0.4, 0.8, 0.2);
  leaf1.scale.set(0.7, 0.7, 1);
  presentationFlower.add(leaf1);
  
  const leaf2 = new THREE.Mesh(leafGeo, leafMat);
  leaf2.position.set(-0.1, -1.5, -0.03);
  leaf2.rotation.set(-0.3, -0.6, -0.15);
  leaf2.scale.set(0.55, 0.55, 1);
  presentationFlower.add(leaf2);
  
  // Sepals (green bits under the bloom)
  const sepalShape = new THREE.Shape();
  sepalShape.moveTo(0, 0);
  sepalShape.bezierCurveTo(0.06, 0.05, 0.08, 0.15, 0, 0.25);
  sepalShape.bezierCurveTo(-0.08, 0.15, -0.06, 0.05, 0, 0);
  const sepalGeo = new THREE.ShapeGeometry(sepalShape);
  
  for (let i = 0; i < 5; i++) {
    const sepal = new THREE.Mesh(sepalGeo, leafMat);
    const angle = (i / 5) * Math.PI * 2;
    sepal.position.set(
      Math.cos(angle) * 0.08,
      -0.08,
      Math.sin(angle) * 0.08
    );
    sepal.rotation.order = 'YXZ';
    sepal.rotation.y = -angle + Math.PI / 2;
    sepal.rotation.x = 1.8;
    sepal.scale.set(0.8, 0.8, 1);
    presentationFlower.add(sepal);
  }
  
  presentationFlower.position.y = 0.3;
  presentationFlower.scale.set(0, 0, 0); // Start scaled down
  flowerScene.add(presentationFlower);
  
  // Store center material for animation
  presentationFlower.userData.centerMat = centerMat;
  presentationFlower.userData.pinkGlow = pinkGlow;
  
  // Add sparkles to the DOM
  createFlowerSparkles();
}

function createFlowerSparkles() {
  flowerSparkles.innerHTML = '';
  for (let i = 0; i < 20; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'flower-sparkle';
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${Math.random() * 2}s`;
    sparkle.style.animationDuration = `${1.5 + Math.random() * 1.5}s`;
    flowerSparkles.appendChild(sparkle);
  }
}

function showFlowerPresentation() {
  if (!flowerRenderer) initFlowerPresentation();
  
  flowerPresentation.classList.add('active');
  presentationFlower.scale.set(0, 0, 0);
  presentationFlower.rotation.y = 0;
  
  // Animate flower appearing
  const startTime = performance.now();
  const duration = 1500;
  const centerMat = presentationFlower.userData.centerMat;
  const pinkGlow = presentationFlower.userData.pinkGlow;
  
  function animateFlower() {
    const elapsed = performance.now() - startTime;
    const t = elapsed * 0.001;
    const progress = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - progress, 3); // Ease out cubic
    
    // Scale up with bounce
    const scale = eased * 1.1 - Math.sin(progress * Math.PI) * 0.1 * (1 - progress);
    presentationFlower.scale.set(scale, scale, scale);
    
    // Gentle rotation and floating
    presentationFlower.rotation.y = t * 0.8;
    presentationFlower.position.y = 0.3 + Math.sin(t * 0.8) * 0.04;
    presentationFlower.rotation.x = -0.15 + Math.sin(t * 0.5) * 0.02;
    presentationFlower.rotation.z = Math.cos(t * 0.4) * 0.01;
    
    // Pulsing center glow
    if (centerMat) centerMat.emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.2;
    if (pinkGlow) pinkGlow.intensity = 0.5 + Math.sin(t * 1.5) * 0.15;
    
    flowerRenderer.render(flowerScene, flowerCamera);
    flowerAnimationId = requestAnimationFrame(animateFlower);
  }
  
  animateFlower();
  safePlay(chimeSoft, 0.4);
  
  // Reveal the secret pipe after receiving the flower
  setTimeout(() => {
    document.body.classList.add("pipe-ready");
  }, 2000);
}

function hideFlowerPresentation() {
  flowerPresentation.classList.remove('active');
  if (flowerAnimationId) {
    cancelAnimationFrame(flowerAnimationId);
    flowerAnimationId = null;
  }
}

flowerClose.addEventListener('click', hideFlowerPresentation);
flowerPresentation.addEventListener('click', (e) => {
  if (e.target === flowerPresentation) hideFlowerPresentation();
});

// ═══════════════════════════════════════════════════════════════
// TOKEN ROOMS
// ═══════════════════════════════════════════════════════════════

function buildMemoryMarkup() {
  return config.memories
    .map(
      (memory) => `
      <article class="token-image">
        <img src="${memory.src}" alt="${memory.caption}" loading="lazy" />
        <p>${memory.caption}</p>
      </article>
    `
    )
    .join("");
}

function renderTokenBody(host, token) {
  if (token.type === "quote") {
    host.innerHTML = `<p class="token-quote">"${token.quote}"</p>`;
    return;
  }

  if (token.type === "text") {
    // Flower token - add the "receive your flower" button
    host.innerHTML = `
      <p class="token-quote">${token.text}</p>
      <button class="btn btn-primary flower-reveal-btn" style="margin-top: 1.2rem;">
        ✿ Receive your flower
      </button>
    `;
    // Add click handler
    const btn = host.querySelector('.flower-reveal-btn');
    if (btn) {
      btn.addEventListener('click', showFlowerPresentation);
    }
    return;
  }

  if (token.type === "memories") {
    host.innerHTML = `<div class="token-image-grid">${buildMemoryMarkup()}</div>`;
  }
}

function renderTokenRooms() {
  tokenRooms.forEach((room, index) => {
    const token = tokenCatalog[tokenOrder[index]];

    room.querySelector(".js-token-tag").textContent = token.tag;
    room.querySelector(".js-token-title").textContent = token.title;
    room.querySelector(".js-token-lead").textContent = token.lead;

    renderTokenBody(room.querySelector(".js-token-body"), token);
  });
}

function setTokenOrder(firstTokenId) {
  chosenToken = firstTokenId;
  tokenOrder = [
    firstTokenId,
    ...Object.keys(tokenCatalog).filter((key) => key !== firstTokenId)
  ];

  tokenWordBtn.classList.toggle("btn-primary", firstTokenId === "word");
  tokenFlowerBtn.classList.toggle("btn-primary", firstTokenId === "flower");
  tokenMomentBtn.classList.toggle("btn-primary", firstTokenId === "moment");

  const labels = {
    word: "words first it is :)",
    flower: "flower first it is :)", 
    moment: "memories first it is :)"
  };
  tokenHint.textContent = `got it. ${labels[firstTokenId]}`;
  renderTokenRooms();
  updateRoomHud();
}

// ═══════════════════════════════════════════════════════════════
// ROOM NAVIGATION
// ═══════════════════════════════════════════════════════════════

function getCameraGoalForRoom(index) {
  if (index === 0) return staticCamera.start;
  if (index >= 1 && index <= 3) return tokenCatalog[tokenOrder[index - 1]].camera;
  return staticCamera.final;
}

function startRoomTransport(nextIndex) {
  roomTransport.active = true;
  roomTransport.startedAt = performance.now();
  roomTransport.from = { ...cameraGoal };
  roomTransport.to = { ...getCameraGoalForRoom(nextIndex) };
  roomTransport.direction = nextIndex > currentRoomIndex ? 1 : -1;

  document.body.classList.add("is-warping");
  warpFlash.classList.add("active");
  setTimeout(() => warpFlash.classList.remove("active"), 240);
  setTimeout(() => document.body.classList.remove("is-warping"), 450);

  safePlay(portalWhoosh, 0.3);
}

function oppositeDirection(direction) {
  const map = { right: "left", left: "right", up: "down", down: "up" };
  return map[direction];
}

function updateRoomHud() {
  roomCounter.textContent = `${currentRoomIndex + 1} / ${rooms.length}`;
  prevRoomBtn.disabled = currentRoomIndex === 0;

  if (currentRoomIndex === 0 && !chosenToken) {
    nextRoomBtn.disabled = true;
    return;
  }

  nextRoomBtn.disabled = currentRoomIndex === rooms.length - 1;
}

function cleanupAnimationClasses(room) {
  room.classList.remove(
    "animate-in-right", "animate-in-left", "animate-in-up", "animate-in-down",
    "animate-out-right", "animate-out-left", "animate-out-up", "animate-out-down"
  );
}

function animateRoomChange(nextIndex, direction) {
  if (isTransitioningRoom || nextIndex === currentRoomIndex) return;

  const bounded = clamp(nextIndex, 0, rooms.length - 1);
  if (bounded === currentRoomIndex) return;

  isTransitioningRoom = true;
  roomVisits++;

  const current = rooms[currentRoomIndex];
  const next = rooms[bounded];
  const inClass = `animate-in-${direction}`;
  const outClass = `animate-out-${oppositeDirection(direction)}`;

  cleanupAnimationClasses(current);
  cleanupAnimationClasses(next);

  next.classList.add("is-active", inClass);
  current.classList.add(outClass);

  startRoomTransport(bounded);

  setTimeout(() => {
    current.classList.remove("is-active", outClass);
    next.classList.remove(inClass);
    currentRoomIndex = bounded;
    cameraGoal = getCameraGoalForRoom(currentRoomIndex);
    updateRoomHud();
    updateTimeline();
    isTransitioningRoom = false;
  }, 720);
}

function goNextRoom() {
  if (currentRoomIndex === 0 && !chosenToken) {
    tokenHint.textContent = "pick one first, any one works";
    return;
  }

  const direction = directions[currentRoomIndex % directions.length];
  animateRoomChange(currentRoomIndex + 1, direction);
}

function goPrevRoom() {
  const prevDirection = directions[(currentRoomIndex - 1 + directions.length) % directions.length];
  animateRoomChange(currentRoomIndex - 1, oppositeDirection(prevDirection));
}

// ═══════════════════════════════════════════════════════════════
// INTRO TRAVEL
// ═══════════════════════════════════════════════════════════════

const travelMessages = [
  "hold on...",
  "taking the scenic route",
  "almost there",
  "arriving..."
];

function startIntroTravel() {
  if (introTravel.active) return;

  introTravel.active = true;
  introTravel.startedAt = performance.now();
  enterDimensionBtn.disabled = true;
  enterDimensionBtn.textContent = "traveling...";
  travelStatus.textContent = travelMessages[0];
  safePlay(portalWhoosh, 0.45);
  
  // Start music when entering
  if (!musicPlaying) {
    setTimeout(() => {
      bgMusic.play().catch(() => {});
      musicPlaying = true;
      musicToggle.classList.add("is-playing");
      musicIcon.textContent = "♫";
    }, 800);
  }
}

function revealExperience() {
  portalIntro.classList.add("hidden");
  roomStage.classList.remove("locked");
  timeline.classList.add("visible");
  updateTimeline();
}

// ═══════════════════════════════════════════════════════════════
// REPLAY
// ═══════════════════════════════════════════════════════════════

function resetExperience() {
  // Reset state
  currentRoomIndex = 0;
  chosenToken = null;
  secretUsed = false;
  
  // Reset UI
  answerText.textContent = "";
  replayBtn.classList.remove("visible");
  tokenWordBtn.classList.remove("btn-primary");
  tokenFlowerBtn.classList.remove("btn-primary");
  tokenMomentBtn.classList.remove("btn-primary");
  tokenHint.textContent = "no wrong answers here";
  
  // Reset rooms
  rooms.forEach((room, index) => {
    cleanupAnimationClasses(room);
    room.classList.toggle("is-active", index === 0);
  });
  
  // Reset camera
  cameraGoal = staticCamera.start;
  
  // Update UI
  updateRoomHud();
  updateTimeline();
  
  // Reset no button position
  noBtn.style.position = "";
  noBtn.style.left = "";
  noBtn.style.top = "";
}

// ═══════════════════════════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════════════════════════

tokenWordBtn.addEventListener("click", () => {
  setTokenOrder("word");
  safePlay(tapClick, 0.35);
});

tokenFlowerBtn.addEventListener("click", () => {
  setTokenOrder("flower");
  safePlay(tapClick, 0.35);
});

tokenMomentBtn.addEventListener("click", () => {
  setTokenOrder("moment");
  safePlay(tapClick, 0.35);
});

enterDimensionBtn.addEventListener("click", startIntroTravel);
prevRoomBtn.addEventListener("click", goPrevRoom);
nextRoomBtn.addEventListener("click", goNextRoom);

document.addEventListener("keydown", (event) => {
  if (!portalIntro.classList.contains("hidden")) return;

  if (event.key === "ArrowRight" || event.key === "ArrowDown") goNextRoom();
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") goPrevRoom();
});

// Secret pipe (now from side, only appears after exploring)
cornerPipe.addEventListener("click", () => {
  if (secretUsed || !portalIntro.classList.contains("hidden")) return;

  secretUsed = true;
  cornerPipe.disabled = true;
  cornerLuigi.classList.add("revealed");
  safePlay(chimeSoft, 0.35);
});

// Yes button - celebration!
yesBtn.addEventListener("click", () => {
  answerText.textContent = "I knew you'd say that. You're the best. 💕";
  launchCelebration();
  safePlay(chimeSoft, 0.4);
  
  // Show replay button after celebration
  setTimeout(() => {
    replayBtn.classList.add("visible");
  }, 1500);
});

// No button - runs away
function moveNoButton() {
  const maxX = window.innerWidth - noBtn.offsetWidth - 30;
  const maxY = window.innerHeight - noBtn.offsetHeight - 30;
  noBtn.style.position = "fixed";
  noBtn.style.left = `${Math.max(20, Math.random() * maxX)}px`;
  noBtn.style.top = `${Math.max(20, Math.random() * maxY)}px`;
}

noBtn.addEventListener("mouseenter", moveNoButton);
noBtn.addEventListener("click", (event) => {
  event.preventDefault();
  moveNoButton();
  safePlay(tapClick, 0.3);
});

// Replay
replayBtn.addEventListener("click", resetExperience);

// ═══════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════

updateRoomHud();
renderTokenRooms();
cameraGoal = getCameraGoalForRoom(currentRoomIndex);

// ═══════════════════════════════════════════════════════════════
// THREE.JS SCENE - Cosmic & Starry
// ═══════════════════════════════════════════════════════════════

const canvas = document.querySelector("#bg3d");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a14, 0.032);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 0.55, introTravel.startZ);

// Lighting - softer, more cosmic
scene.add(new THREE.AmbientLight(0xd0c8ff, 0.6));

const moonLight = new THREE.DirectionalLight(0xeeeeff, 0.8);
moonLight.position.set(2, 4, 5);
scene.add(moonLight);

const warmGlow = new THREE.PointLight(0xffaa88, 0.9, 18, 2);
warmGlow.position.set(-2, 1, 3);
scene.add(warmGlow);

const cosmicAccent = new THREE.PointLight(0x9988ff, 0.6, 25, 2);
cosmicAccent.position.set(3, 2, -2);
scene.add(cosmicAccent);

// ═══════════════════════════════════════════════════════════════
// ORIGAMI-STYLE PAPER FLOWER (hand-crafted feel)
// ═══════════════════════════════════════════════════════════════

const flowerGroup = new THREE.Group();
scene.add(flowerGroup);

function createOrigamiFlower() {
  flowerGroup.clear();
  
  const bloomHead = new THREE.Group();
  
  // Rose petal materials - gradient from deep pink center to soft pink outer
  const innerPetalMat = new THREE.MeshStandardMaterial({
    color: 0xee8899,
    roughness: 0.55,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  
  const midPetalMat = new THREE.MeshStandardMaterial({
    color: 0xffaabb,
    roughness: 0.5,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  
  const outerPetalMat = new THREE.MeshStandardMaterial({
    color: 0xffccdd,
    roughness: 0.45,
    metalness: 0.01,
    side: THREE.DoubleSide
  });
  
  // Create curved petal geometry with 3D curvature
  function createCurvedPetal(width, height, curl) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(width * 0.6, height * 0.15, width * 0.7, height * 0.5, width * 0.3, height);
    shape.bezierCurveTo(0, height * 1.1, 0, height * 1.1, -width * 0.3, height);
    shape.bezierCurveTo(-width * 0.7, height * 0.5, -width * 0.6, height * 0.15, 0, 0);
    
    const geometry = new THREE.ShapeGeometry(shape, 8);
    
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      const y = positions[i + 1];
      const normalizedY = y / height;
      positions[i + 2] = Math.pow(normalizedY, 1.5) * curl;
      const x = positions[i];
      positions[i + 2] += Math.abs(x) * normalizedY * curl * 0.3;
    }
    geometry.computeVertexNormals();
    
    return geometry;
  }
  
  // Create petals in concentric layers - all originating from center
  function addPetalLayer(count, radius, tiltAngle, yPos, scale, curl, material, angleOffset = 0) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + angleOffset;
      
      const petalGeo = createCurvedPetal(0.35 * scale, 0.8 * scale, curl);
      const petal = new THREE.Mesh(petalGeo, material);
      
      petal.position.set(
        Math.cos(angle) * radius,
        yPos,
        Math.sin(angle) * radius
      );
      
      petal.rotation.order = 'YXZ';
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = tiltAngle;
      petal.rotation.z = (Math.random() - 0.5) * 0.1;
      
      bloomHead.add(petal);
    }
  }
  
  // 6 layers of petals - all bases at center
  addPetalLayer(5, 0.0, 0.15, 0.04, 0.3, 0.12, innerPetalMat, 0);
  addPetalLayer(5, 0.0, 0.35, 0.035, 0.42, 0.15, innerPetalMat, Math.PI / 5);
  addPetalLayer(7, 0.0, 0.55, 0.03, 0.52, 0.18, midPetalMat, 0.2);
  addPetalLayer(8, 0.0, 0.75, 0.025, 0.6, 0.22, midPetalMat, Math.PI / 8);
  addPetalLayer(10, 0.0, 0.95, 0.02, 0.68, 0.26, outerPetalMat, 0.15);
  addPetalLayer(12, 0.0, 1.1, 0.015, 0.75, 0.3, outerPetalMat, Math.PI / 12);
  
  // Glowing center dome
  const centerGeo = new THREE.SphereGeometry(0.12, 16, 16);
  const centerMat = new THREE.MeshStandardMaterial({
    color: 0xfff0dd,
    emissive: 0xffeecc,
    emissiveIntensity: 0.6,
    roughness: 0.3
  });
  const center = new THREE.Mesh(centerGeo, centerMat);
  center.position.y = 0.04;
  center.scale.y = 0.5;
  bloomHead.add(center);
  
  flowerGroup.add(bloomHead);
  
  // Stem - extended length with natural curve
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(0.03, -0.7, 0.02),
    new THREE.Vector3(-0.02, -1.4, 0),
    new THREE.Vector3(0.01, -2.0, -0.01),
    new THREE.Vector3(0, -2.6, 0.01)
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 20, 0.035, 8, false);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3d6b4a, roughness: 0.8 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  flowerGroup.add(stem);
  
  // Leaves
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.15, 0.1, 0.2, 0.35, 0, 0.55);
  leafShape.bezierCurveTo(-0.2, 0.35, -0.15, 0.1, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape);
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x4a7a55,
    roughness: 0.7,
    side: THREE.DoubleSide
  });
  
  const leaf1 = new THREE.Mesh(leafGeo, leafMat);
  leaf1.position.set(0.12, -1.1, 0.05);
  leaf1.rotation.set(-0.4, 0.8, 0.2);
  leaf1.scale.set(0.7, 0.7, 1);
  flowerGroup.add(leaf1);
  
  const leaf2 = new THREE.Mesh(leafGeo, leafMat);
  leaf2.position.set(-0.1, -1.5, -0.03);
  leaf2.rotation.set(-0.3, -0.6, -0.15);
  leaf2.scale.set(0.55, 0.55, 1);
  flowerGroup.add(leaf2);
  
  // Sepals (green bits under the bloom)
  const sepalShape = new THREE.Shape();
  sepalShape.moveTo(0, 0);
  sepalShape.bezierCurveTo(0.06, 0.05, 0.08, 0.15, 0, 0.25);
  sepalShape.bezierCurveTo(-0.08, 0.15, -0.06, 0.05, 0, 0);
  const sepalGeo = new THREE.ShapeGeometry(sepalShape);
  
  for (let i = 0; i < 5; i++) {
    const sepal = new THREE.Mesh(sepalGeo, leafMat);
    const angle = (i / 5) * Math.PI * 2;
    sepal.position.set(
      Math.cos(angle) * 0.08,
      -0.08,
      Math.sin(angle) * 0.08
    );
    sepal.rotation.order = 'YXZ';
    sepal.rotation.y = -angle + Math.PI / 2;
    sepal.rotation.x = 1.8;
    sepal.scale.set(0.8, 0.8, 1);
    flowerGroup.add(sepal);
  }
  
  flowerGroup.position.set(0, 0.3, 0);
}

createOrigamiFlower();

// ═══════════════════════════════════════════════════════════════
// COSMIC PORTAL RING
// ═══════════════════════════════════════════════════════════════

const portalRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.8, 0.08, 32, 120),
  new THREE.MeshStandardMaterial({
    color: 0xc8b8ff,
    emissive: 0x8866cc,
    emissiveIntensity: 0.4,
    roughness: 0.3,
    metalness: 0.3,
    transparent: true,
    opacity: 0.7
  })
);
portalRing.position.z = -5;
scene.add(portalRing);

// Inner portal glow
const portalGlow = new THREE.Mesh(
  new THREE.CircleGeometry(2.6, 64),
  new THREE.MeshBasicMaterial({
    color: 0x1a1428,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide
  })
);
portalGlow.position.z = -5.1;
scene.add(portalGlow);

// ═══════════════════════════════════════════════════════════════
// STARS - Twinkling starfield
// ═══════════════════════════════════════════════════════════════

const starCount = 2000;
const starGeometry = new THREE.BufferGeometry();
const starPositions = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);
const starTwinkle = new Float32Array(starCount); // Phase offset for twinkling

for (let i = 0; i < starCount; i++) {
  const i3 = i * 3;
  // Spread stars in a sphere around the scene
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const radius = 30 + Math.random() * 100;
  
  starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
  starPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6 - 5; // Flatten slightly
  starPositions[i3 + 2] = -Math.abs(radius * Math.cos(phi)) - 10; // Push back
  
  starSizes[i] = 0.5 + Math.random() * 2;
  starTwinkle[i] = Math.random() * Math.PI * 2;
}

starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
starGeometry.setAttribute("size", new THREE.BufferAttribute(starSizes, 1));

const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.15,
  transparent: true,
  opacity: 0.9,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true
});

const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

// ═══════════════════════════════════════════════════════════════
// TUNNEL PARTICLES (for travel effect)
// ═══════════════════════════════════════════════════════════════

const tunnelGeometry = new THREE.BufferGeometry();
const tunnelCount = 2800;
const tunnelPoints = new Float32Array(tunnelCount * 3);
const tunnelAngles = new Float32Array(tunnelCount);

for (let i = 0; i < tunnelCount; i++) {
  const i3 = i * 3;
  const radius = 1.5 + Math.random() * 3.5;
  const angle = Math.random() * Math.PI * 2;
  tunnelAngles[i] = angle;
  tunnelPoints[i3] = Math.cos(angle) * radius;
  tunnelPoints[i3 + 1] = Math.sin(angle) * radius;
  tunnelPoints[i3 + 2] = -Math.random() * 150;
}

const tunnelMaterial = new THREE.PointsMaterial({
  color: 0xd4c8ff,
  size: 0.035,
  transparent: true,
  opacity: 0.65,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

tunnelGeometry.setAttribute("position", new THREE.BufferAttribute(tunnelPoints, 3));
const tunnel = new THREE.Points(tunnelGeometry, tunnelMaterial);
scene.add(tunnel);

// ═══════════════════════════════════════════════════════════════
// COSMIC DUST (floating particles)
// ═══════════════════════════════════════════════════════════════

const dustGeometry = new THREE.BufferGeometry();
const dustCount = 800;
const dustPoints = new Float32Array(dustCount * 3);

for (let i = 0; i < dustCount; i++) {
  const i3 = i * 3;
  dustPoints[i3] = (Math.random() - 0.5) * 35;
  dustPoints[i3 + 1] = (Math.random() - 0.5) * 20;
  dustPoints[i3 + 2] = -Math.random() * 100;
}
dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPoints, 3));

const dust = new THREE.Points(
  dustGeometry,
  new THREE.PointsMaterial({
    color: 0xe8d8ff,
    size: 0.08,
    transparent: true,
    opacity: 0.2,
    depthWrite: false
  })
);
scene.add(dust);

// ═══════════════════════════════════════════════════════════════
// FLOATING ORBS (subtle, organic movement)
// ═══════════════════════════════════════════════════════════════

const orbs = [];
const orbCount = 5;

for (let i = 0; i < orbCount; i++) {
  const orbGeo = new THREE.SphereGeometry(0.08 + Math.random() * 0.12, 16, 16);
  const orbMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setHSL(0.8 + Math.random() * 0.15, 0.5, 0.7),
    emissive: new THREE.Color().setHSL(0.75 + Math.random() * 0.2, 0.4, 0.3),
    emissiveIntensity: 0.5,
    transparent: true,
    opacity: 0.6,
    roughness: 0.3
  });
  
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.position.set(
    (Math.random() - 0.5) * 8,
    (Math.random() - 0.5) * 4,
    -2 - Math.random() * 6
  );
  orb.userData = {
    baseX: orb.position.x,
    baseY: orb.position.y,
    speed: 0.3 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2
  };
  
  scene.add(orb);
  orbs.push(orb);
}

// ═══════════════════════════════════════════════════════════════
// MOUSE TRACKING
// ═══════════════════════════════════════════════════════════════

let pointerX = 0;
let pointerY = 0;

window.addEventListener("pointermove", (event) => {
  pointerX = (event.clientX / window.innerWidth) * 2 - 1;
  pointerY = (event.clientY / window.innerHeight) * 2 - 1;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ═══════════════════════════════════════════════════════════════
// ANIMATION HELPERS
// ═══════════════════════════════════════════════════════════════

function updateTunnel(speed, swirl = 0.0015) {
  const positions = tunnel.geometry.attributes.position.array;

  for (let i = 0; i < tunnelCount; i++) {
    const i3 = i * 3;
    const zIndex = i3 + 2;

    tunnelAngles[i] += swirl;
    const radius = Math.max(1.4, Math.hypot(positions[i3], positions[i3 + 1]));

    positions[i3] = Math.cos(tunnelAngles[i]) * radius;
    positions[i3 + 1] = Math.sin(tunnelAngles[i]) * radius;
    positions[zIndex] += speed;

    if (positions[zIndex] > 10) {
      positions[zIndex] = -150;
    }
  }

  tunnel.geometry.attributes.position.needsUpdate = true;
}

function updateStars(t) {
  // Subtle twinkling effect
  const sizes = stars.geometry.attributes.size.array;
  for (let i = 0; i < starCount; i++) {
    const twinkle = Math.sin(t * 2 + starTwinkle[i]) * 0.5 + 0.5;
    sizes[i] = starSizes[i] * (0.6 + twinkle * 0.4);
  }
  stars.geometry.attributes.size.needsUpdate = true;
}

// ═══════════════════════════════════════════════════════════════
// MAIN ANIMATION LOOP
// ═══════════════════════════════════════════════════════════════

const clock = new THREE.Clock();

function tick() {
  const t = clock.getElapsedTime();

  // Flower animation - gentle floating and rotation
  flowerGroup.rotation.y = t * 0.15 + Math.sin(t * 0.5) * 0.1;
  flowerGroup.rotation.x = Math.sin(t * 0.7) * 0.08 + pointerY * 0.05;
  flowerGroup.rotation.z = Math.sin(t * 0.4) * 0.03;
  flowerGroup.position.y = 0.3 + Math.sin(t * 1.2) * 0.08;

  // Portal ring - slow ethereal rotation
  portalRing.rotation.z += 0.002;
  portalRing.rotation.y = Math.sin(t * 0.25) * 0.2;
  portalRing.material.emissiveIntensity = 0.35 + Math.sin(t * 0.8) * 0.1;
  
  // Dust and stars
  dust.rotation.y = t * 0.01;
  stars.rotation.y = t * 0.003;
  updateStars(t);
  
  // Floating orbs - organic movement
  orbs.forEach((orb) => {
    const { baseX, baseY, speed, phase } = orb.userData;
    orb.position.x = baseX + Math.sin(t * speed + phase) * 0.5;
    orb.position.y = baseY + Math.cos(t * speed * 0.7 + phase) * 0.3;
    orb.material.emissiveIntensity = 0.4 + Math.sin(t * 2 + phase) * 0.2;
  });

  // Intro travel animation
  if (introTravel.active) {
    const elapsed = performance.now() - introTravel.startedAt;
    const progress = Math.min(1, elapsed / introTravel.durationMs);
    const eased = easeInOutCubic(progress);

    camera.position.z = THREE.MathUtils.lerp(introTravel.startZ, introTravel.targetZ, eased);
    camera.position.x = Math.sin(t * 0.6) * 0.2;
    camera.position.y = 0.52 + Math.cos(t * 0.45) * 0.12;

    updateTunnel(2, 0.007);
    
    // Update travel status message
    const msgIndex = Math.min(Math.floor(progress * travelMessages.length), travelMessages.length - 1);
    travelStatus.textContent = travelMessages[msgIndex];

    if (progress >= 1) {
      introTravel.active = false;
      cameraGoal = getCameraGoalForRoom(currentRoomIndex);
      revealExperience();
    }
  } else if (roomTransport.active) {
    const elapsed = performance.now() - roomTransport.startedAt;
    const progress = Math.min(1, elapsed / roomTransport.durationMs);
    const eased = easeInOutCubic(progress);

    camera.position.x = THREE.MathUtils.lerp(roomTransport.from.x, roomTransport.to.x, eased);
    camera.position.y = THREE.MathUtils.lerp(roomTransport.from.y, roomTransport.to.y, eased);
    camera.position.z =
      THREE.MathUtils.lerp(roomTransport.from.z, roomTransport.to.z, eased) +
      Math.sin(progress * Math.PI) * 1;

    scene.rotation.z = Math.sin(progress * Math.PI) * 0.04 * roomTransport.direction;
    updateTunnel(1.1, 0.005);

    if (progress >= 1) {
      roomTransport.active = false;
      scene.rotation.z = 0;
    }
  } else {
    // Idle camera movement
    const goal = cameraGoal;
    camera.position.x += (goal.x + pointerX * 0.1 - camera.position.x) * 0.04;
    camera.position.y += (goal.y - pointerY * 0.08 - camera.position.y) * 0.04;
    camera.position.z += (goal.z - camera.position.z) * 0.04;
    updateTunnel(0.2, 0.0012);
  }

  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

tick();

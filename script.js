import * as THREE from "./vendor/three.module.js";

const canvas = document.querySelector("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0b1028, 0.018);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 1000);
camera.position.set(12, 8, 18);
camera.lookAt(0, 2, 0);

const clock = new THREE.Clock();
const duration = 60;
let elapsed = 0;
let paused = false;
let muted = false;
let lastSceneIndex = -1;

const world = new THREE.Group();
scene.add(world);

const ambient = new THREE.HemisphereLight(0xaecbff, 0x17203d, 1.8);
scene.add(ambient);

const sunLight = new THREE.DirectionalLight(0xfff2c2, 3.2);
sunLight.position.set(-12, 18, 10);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -22;
sunLight.shadow.camera.right = 22;
sunLight.shadow.camera.top = 22;
sunLight.shadow.camera.bottom = -22;
scene.add(sunLight);

const sun = new THREE.Mesh(
  new THREE.SphereGeometry(2.2, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xffd25c })
);
sun.position.set(-13, 13, -18);
scene.add(sun);

const glow = new THREE.PointLight(0xffbd58, 8, 50);
glow.position.copy(sun.position);
scene.add(glow);

const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x55a84f, roughness: 0.9 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.5;
ground.receiveShadow = true;
world.add(ground);

function box(w, h, d, color, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.72 })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeCharacter(shirt, skin = 0xd8a16f, pants = 0x263f74) {
  const character = new THREE.Group();
  const torso = box(1.7, 1.9, 0.85, shirt, 0, 1.7, 0);
  const head = box(1.25, 1.25, 1.25, skin, 0, 3.25, 0);
  const leftArm = box(0.55, 1.75, 0.55, shirt, -1.12, 1.7, 0);
  const rightArm = box(0.55, 1.75, 0.55, shirt, 1.12, 1.7, 0);
  const leftLeg = box(0.68, 1.45, 0.68, pants, -0.45, 0.05, 0);
  const rightLeg = box(0.68, 1.45, 0.68, pants, 0.45, 0.05, 0);
  character.add(torso, head, leftArm, rightArm, leftLeg, rightLeg);

  const hair = box(1.28, 0.32, 1.28, 0x35251d, 0, 3.75, 0);
  const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x171a24 });
  const leftEye = box(0.16, 0.16, 0.04, 0x171a24, -0.32, 3.32, 0.65);
  const rightEye = box(0.16, 0.16, 0.04, 0x171a24, 0.32, 3.32, 0.65);
  leftEye.material = eyeMaterial;
  rightEye.material = eyeMaterial;
  character.add(hair, leftEye, rightEye);
  character.userData = { leftArm, rightArm, leftLeg, rightLeg };
  return character;
}

function makeHouse(x, z, color) {
  const house = new THREE.Group();
  house.add(box(5, 3.5, 4.5, color, 0, 1.25, 0));
  house.add(box(5.5, 0.6, 5, 0x563c2e, 0, 3.25, 0));
  house.add(box(1.4, 1.9, 0.12, 0x6e452c, 0, 0.55, 2.31));
  house.add(box(1.25, 1.25, 0.12, 0x83d0ed, -1.25, 1.75, 2.31));
  house.add(box(1.25, 1.25, 0.12, 0x83d0ed, 1.25, 1.75, 2.31));
  house.position.set(x, 0, z);
  world.add(house);
  return house;
}

makeHouse(-10, -4, 0xf2efe2);
makeHouse(9, -7, 0xe95d4f);
makeHouse(-1, -11, 0x78a8dc);

for (let i = 0; i < 16; i++) {
  const angle = (i / 16) * Math.PI * 2;
  const radius = 18 + (i % 3) * 4;
  const tree = new THREE.Group();
  tree.add(box(0.75, 3.5, 0.75, 0x71513a, 0, 1.25, 0));
  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(2.2, 4.5, 7),
    new THREE.MeshStandardMaterial({ color: i % 2 ? 0x2f7d48 : 0x397f53, roughness: 0.9 })
  );
  leaves.position.y = 4.5;
  leaves.castShadow = true;
  tree.add(leaves);
  tree.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  world.add(tree);
}

const mountain = new THREE.Mesh(
  new THREE.ConeGeometry(10, 18, 6),
  new THREE.MeshStandardMaterial({ color: 0x747c91, roughness: 0.95 })
);
mountain.position.set(18, 8.5, -19);
mountain.rotation.y = Math.PI / 6;
mountain.castShadow = true;
world.add(mountain);

const mountainSnow = new THREE.Mesh(
  new THREE.ConeGeometry(5.2, 7.5, 6),
  new THREE.MeshStandardMaterial({ color: 0xe9f4f3, roughness: 0.9 })
);
mountainSnow.position.set(18, 15.5, -19);
mountainSnow.rotation.y = Math.PI / 6;
world.add(mountainSnow);

const hero = makeCharacter(0x4bb7df);
hero.position.set(-2, 0, 5);
world.add(hero);

const friend = makeCharacter(0xf2b94b);
friend.position.set(2, 0, 7);
world.add(friend);

const orb = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.25, 1),
  new THREE.MeshStandardMaterial({
    color: 0xffd76a,
    emissive: 0xffa91f,
    emissiveIntensity: 2,
    roughness: 0.2
  })
);
orb.position.set(18, 8.5, -11);
orb.visible = false;
world.add(orb);

const orbLight = new THREE.PointLight(0xffd36a, 0, 18);
orbLight.position.copy(orb.position);
world.add(orbLight);

const zombies = [];
for (let i = 0; i < 5; i++) {
  const zombie = makeCharacter(0x5d7d48, 0x86a35d, 0x3a3d43);
  zombie.position.set(8 + i * 2.3, 0, -5 - (i % 2) * 2);
  zombie.visible = false;
  world.add(zombie);
  zombies.push(zombie);
}

const door = new THREE.Group();
door.add(box(7, 8, 0.7, 0x4c4e61, 18, 3.5, -10));
door.add(box(5.5, 6.5, 0.8, 0x7a7892, 18, 3.2, -9.55));
door.add(box(1, 1, 0.18, 0xffcf58, 18, 5.2, -9.1));
door.visible = false;
world.add(door);

const clouds = [];
for (let i = 0; i < 12; i++) {
  const cloud = new THREE.Group();
  for (let j = 0; j < 3; j++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(1.1 + Math.random() * 0.7, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xe3eaf1, roughness: 1 })
    );
    puff.position.set(j * 1.4, Math.random() * 0.35, 0);
    cloud.add(puff);
  }
  cloud.position.set(-28 + i * 5.5, 13 + (i % 3), -20 - (i % 4) * 3);
  scene.add(cloud);
  clouds.push(cloud);
}

const stars = new THREE.Group();
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 180; i++) {
  starPositions.push((Math.random() - 0.5) * 100, 8 + Math.random() * 35, -20 - Math.random() * 50);
}
starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
stars.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12 })));
stars.visible = false;
scene.add(stars);

const scenes = [
  {
    start: 0,
    end: 8,
    eyebrow: "THE LAST MORNING",
    title: "What if the sun disappeared?",
    caption: "One normal morning suddenly became the darkest day in Blockworld.",
    camera: [-12, 8, 18],
    look: [0, 2, 0]
  },
  {
    start: 8,
    end: 15,
    eyebrow: "THE SKY WENT BLACK",
    title: "Then it vanished.",
    caption: "Everyone stopped. The town fell silent.",
    camera: [0, 7, 20],
    look: [0, 2, 0]
  },
  {
    start: 15,
    end: 22,
    eyebrow: "TEMPERATURE  -12°C",
    title: "The world froze.",
    caption: "Ice spread across the streets, and the heroes had a plan.",
    camera: [-8, 6, 16],
    look: [0, 1, 1]
  },
  {
    start: 22,
    end: 30,
    eyebrow: "A GLOWING QUEST",
    title: "Find the Sun Orb.",
    caption: "A message appeared: The orb is hidden on the tallest mountain.",
    camera: [10, 10, 16],
    look: [10, 5, -8]
  },
  {
    start: 30,
    end: 38,
    eyebrow: "THE SHADOW FOREST",
    title: "Zombies in the dark.",
    caption: "Our heroes raced through the forest. Five shadows blocked the path.",
    camera: [8, 8, 12],
    look: [10, 2, -5]
  },
  {
    start: 38,
    end: 46,
    eyebrow: "THE MOUNTAIN DOOR",
    title: "Solve the ancient gate.",
    caption: "Every glowing symbol had to line up before the door would open.",
    camera: [22, 9, 12],
    look: [18, 4, -10]
  },
  {
    start: 46,
    end: 54,
    eyebrow: "THE FINAL CHOICE",
    title: "Hold the Sun Orb.",
    caption: "Together, the heroes lifted the orb and unleashed its light.",
    camera: [24, 13, 8],
    look: [18, 8, -11]
  },
  {
    start: 54,
    end: 60,
    eyebrow: "DAYLIGHT RETURNS",
    title: "The sun is back!",
    caption: "Blockworld woke up again. But somewhere, something was still glowing.",
    camera: [8, 9, 20],
    look: [0, 2, 0]
  }
];

const chapter = document.querySelector("#chapter");
const eyebrow = document.querySelector("#eyebrow");
const title = document.querySelector("#title");
const caption = document.querySelector("#caption");
const storyCard = document.querySelector(".story-card");
const progress = document.querySelector("#progress");
const thumb = document.querySelector("#thumb");
const time = document.querySelector("#time");
const timeline = document.querySelector("#timeline");
const playButton = document.querySelector("#play");
const playIcon = document.querySelector("#playIcon");

function setScene(index) {
  if (index === lastSceneIndex) return;
  lastSceneIndex = index;
  const data = scenes[index];

  storyCard.classList.add("change");
  window.setTimeout(() => {
    chapter.textContent = `CHAPTER ${index + 1} OF 8`;
    eyebrow.textContent = data.eyebrow;
    title.textContent = data.title;
    caption.textContent = data.caption;
    storyCard.classList.remove("change");
  }, 220);

  door.visible = index >= 5;
  zombies.forEach((zombie) => {
    zombie.visible = index >= 4 && index <= 5;
  });
  orb.visible = index >= 6;
  stars.visible = index <= 2 || index === 4;

  if (index >= 6) {
    orbLight.intensity = index === 6 ? 8 : 16;
  } else {
    orbLight.intensity = 0;
  }
}

function formatTime(value) {
  const seconds = Math.min(60, Math.floor(value));
  return `0:${seconds.toString().padStart(2, "0")}`;
}

function updateUI() {
  const percent = (elapsed / duration) * 100;
  progress.style.width = `${percent}%`;
  thumb.style.left = `${percent}%`;
  time.textContent = `${formatTime(elapsed)} / 1:00`;
  timeline.setAttribute("aria-valuenow", elapsed.toFixed(1));

  const sceneIndex = scenes.findIndex((item) => elapsed >= item.start && elapsed < item.end);
  setScene(sceneIndex === -1 ? 7 : sceneIndex);
}

function animateCharacters(t) {
  [hero, friend, ...zombies].forEach((character, index) => {
    if (!character.visible) return;
    const stride = Math.sin(t * 3.2 + index) * 0.16;
    character.userData.leftArm.rotation.z = stride;
    character.userData.rightArm.rotation.z = -stride;
    character.userData.leftLeg.rotation.z = -stride;
    character.userData.rightLeg.rotation.z = stride;
  });

  hero.position.y = Math.sin(t * 4) * 0.06;
  friend.position.y = Math.sin(t * 4 + 1) * 0.06;
}

function updateWorld(t) {
  clouds.forEach((cloud, i) => {
    cloud.position.x += 0.002 * (i % 2 ? 1 : -1);
  });

  const darkness = elapsed < 15 ? Math.max(0.1, elapsed / 15) : 1;
  if (elapsed >= 54) {
    scene.background = new THREE.Color(0x74b9e8);
    scene.fog.color.set(0x74b9e8);
    scene.fog.density = 0.009;
  } else if (elapsed >= 15) {
    scene.background = new THREE.Color(0x252d4d);
    scene.fog.color.set(0x252d4d);
    scene.fog.density = 0.018;
  } else {
    scene.background = new THREE.Color().lerpColors(
      new THREE.Color(0x090d1f),
      new THREE.Color(0x75b9e8),
      darkness
    );
  }

  sun.visible = elapsed < 8 || elapsed >= 54;
  glow.intensity = elapsed < 8 || elapsed >= 54 ? 8 : 0;
  sunLight.intensity = elapsed < 8 || elapsed >= 54 ? 3.2 : 0.25;
  ambient.intensity = elapsed >= 54 ? 2.4 : elapsed < 15 ? 0.7 : 1.15;

  if (orb.visible) {
    orb.rotation.y = t * 1.5;
    orb.rotation.x = t * 0.7;
    orb.position.y = 8.5 + Math.sin(t * 2) * 0.35;
    orbLight.position.copy(orb.position);
  }

  stars.rotation.y = t * 0.004;
  door.rotation.y = elapsed >= 46 && elapsed < 50 ? Math.sin(t * 2) * 0.02 : 0;

  animateCharacters(t);
}

function render() {
  requestAnimationFrame(render);
  const dt = clock.getDelta();
  if (!paused) {
    elapsed = Math.min(duration, elapsed + dt);
    if (elapsed >= duration) paused = true;
  }

  const sceneIndex = scenes.findIndex((item) => elapsed >= item.start && elapsed < item.end);
  const activeIndex = sceneIndex === -1 ? 7 : sceneIndex;
  const data = scenes[activeIndex];
  const localTime = (elapsed - data.start) / (data.end - data.start);
  const nextPos = data.camera;
  const lookAt = data.look;

  camera.position.lerp(new THREE.Vector3(nextPos[0], nextPos[1], nextPos[2]), 0.025);
  camera.lookAt(lookAt[0], lookAt[1] + Math.sin(localTime * Math.PI) * 0.4, lookAt[2]);

  updateWorld(elapsed);
  updateUI();
  renderer.render(scene, camera);
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resize);
resize();

playButton.addEventListener("click", () => {
  paused = !paused;
  playIcon.textContent = paused ? "▶" : "Ⅱ";
  playButton.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
  if (elapsed >= duration) elapsed = 0;
});

document.querySelector("#sound").addEventListener("click", (event) => {
  muted = !muted;
  event.currentTarget.classList.toggle("off", muted);
  event.currentTarget.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
});

timeline.addEventListener("pointerdown", (event) => {
  const rect = timeline.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  elapsed = ratio * duration;
  updateUI();
});

timeline.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    elapsed = Math.max(0, Math.min(duration, elapsed + (event.key === "ArrowRight" ? 1 : -1)));
    updateUI();
  }
});

render();

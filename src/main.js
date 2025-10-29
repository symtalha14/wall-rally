import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { degToRad } from 'three/src/math/MathUtils.js';

alert("For the best experience, please use a Desktop or Laptop");

// === Scene, Camera, Renderer ===
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x65dad6);
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(0, 2, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// === Lights ===
const ambient = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambient);

const directional = new THREE.DirectionalLight(0xffffff, 1);
directional.position.set(5, 10, 5);
scene.add(directional);

// === Controls ===
const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.enableRotate = false;
controls.enableZoom = false;
controls.target.set(0, 1.5, 0);

// === Texture Loader ===
const loader = new THREE.TextureLoader();

// --- Floor ---
loader.load('/assets/floor-texture.jpg', (floorTex) => {
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(14, 14);
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex });
  const floorGeo = new THREE.PlaneGeometry(16, 16);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  scene.add(floor);
});

// --- Walls ---
loader.load('/assets/wall-texture.jpg', (wallTex) => {
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(15, 15);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex });

  const wallHeight = 3;
  const wallWidth = 8;
  const wallDepth = 8;

  const frontGeo = new THREE.PlaneGeometry(wallWidth, wallHeight);
  const frontWall = new THREE.Mesh(frontGeo, wallMat);
  frontWall.position.set(0, wallHeight / 2, -wallDepth / 2);
  scene.add(frontWall);

  const leftGeo = new THREE.PlaneGeometry(wallDepth, wallHeight);
  const leftWall = new THREE.Mesh(leftGeo, wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-wallWidth / 2, wallHeight / 2, 0);
  scene.add(leftWall);

  const rightGeo = new THREE.PlaneGeometry(wallDepth, wallHeight);
  const rightWall = new THREE.Mesh(rightGeo, wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(wallWidth / 2, wallHeight / 2, 0);
  scene.add(rightWall);
});

// === Racket ===
let racket = null;
loader.load('/assets/racket.png', (rTex) => {
  const racketMat = new THREE.MeshStandardMaterial({
    map: rTex,
    side: THREE.DoubleSide,
    transparent: true,
    alphaTest: 0.5
  });
  const racketGeo = new THREE.PlaneGeometry(2,1);
  racket = new THREE.Mesh(racketGeo, racketMat);
  racket.position.set(0, 2.5, 1);
  racket.rotation.set(THREE.MathUtils.degToRad(15), 0, THREE.MathUtils.degToRad(400));
  scene.add(racket);

  window.addEventListener('mousemove', (e) => {
    const xNorm = (e.clientX / window.innerWidth) * 2 - 1;
    const yNorm = (e.clientY / window.innerHeight) * 2 - 1;
    racket.position.x = xNorm * 4;
    racket.position.y = (yNorm < 0.01) ? (-yNorm * 5) : (yNorm * 5);
    racket.position.z = 3;
  });
});

// === Ball ===
const ballGeo = new THREE.SphereGeometry(0.15, 32, 32);
const ballMat = new THREE.MeshStandardMaterial({ color: 0xdfff4f, metalness: 0.0, roughness: 0.6 });
const ball = new THREE.Mesh(ballGeo, ballMat);
ball.position.set(0, 1.5, 1);
scene.add(ball);

let ballVelocity = new THREE.Vector3(0, 0, 0);
let ballInMotion = false;
const ballSpeed = 0.5;

// === White Court Lines ===
drawTennisCourt(scene);

// === Score System ===
let scoreValue = 0;
const scoreElement = document.createElement('div');
scoreElement.style.position = 'absolute';
scoreElement.style.top = '10px';
scoreElement.style.left = '20px';
scoreElement.style.color = '#000';
scoreElement.style.fontSize = '36px';
scoreElement.style.fontFamily = 'monospace, sans-serif';
scoreElement.style.fontWeight = 'bold';
scoreElement.innerHTML = 'Score: 0';
document.body.appendChild(scoreElement);

// === Serve Logic ===
let isServing = false;
window.addEventListener('click', () => {
  if (!racket || isServing) return;
  isServing = true;
  setTimeout(() => { isServing = false; }, 200);

  if (!ballInMotion) {
    const serveDir = new THREE.Vector3(0, 0, -1).normalize();
    ball.position.copy(racket.position).add(serveDir.clone().multiplyScalar(0.6));
    ballVelocity.copy(serveDir).multiplyScalar(ballSpeed * 0.5); // start slower
    ballInMotion = true;

    scoreValue = 0;
    scoreElement.innerHTML = `Score: ${scoreValue}`;


  }
});

// === Animation ===
let lastRacketX = 0;
let stationaryHits = 0;
let racketHitAnimation = 0;
function animate() {
  requestAnimationFrame(animate);

  const wallWidth = 8, wallDepth = 8, wallHeight = 3;



  if (ballInMotion) {



    ball.position.add(ballVelocity);

    // Wall collisions'
    if (ball.position.x == 0) {
      scoreValue = 0;
      scoreElement.innerHTML = `Score: ${scoreValue}`;

    }

    if (ball.position.x <= -wallWidth / 2 + 0.15 || ball.position.x >= wallWidth / 2 - 0.15) ballVelocity.x *= -1;
    if (ball.position.y <= 0.15 || ball.position.y >= wallHeight - 0.15) ballVelocity.y *= -1;
    if (ball.position.z <= -wallDepth / 2 + 0.15 || ball.position.z >= 4.5) ballVelocity.z *= -1;

    // Racket collision
    if (racket) {
      const dist = ball.position.distanceTo(racket.position);
      if (dist < 0.8 && ball.position.z > (racket.position.z - 0.5) && ball.position.z < (racket.position.z + 0.5)) {
        ballVelocity.z *= -1;
        ball.position.z = racket.position.z - 0.9;
        racketHitAnimation = 1;
        scoreValue++;
        scoreElement.innerHTML = `Score: ${scoreValue}`;

        // Anti-dribble logic
        if (Math.abs(racket.position.x - lastRacketX) < 0.05) {
          stationaryHits++;
          if (stationaryHits > 2) {
            ballVelocity.x += (Math.random() - 0.5) * 0.05; // small random push
            stationaryHits = 0;
          }
        } else {
          stationaryHits = 0;
        }
        lastRacketX = racket.position.x;
      }
    }

    // Keep minimal Z speed
    if (Math.abs(ballVelocity.z) < 0.02) ballVelocity.z = Math.sign(ballVelocity.z || 1) * 0.02;

    // Restart game
    if (ball.position.y <= 0.15 || ball.position.z > 4.5) {
      ball.position.set(0, 1.5, 1);
      ballVelocity.set(0, 0, 0);
      ballInMotion = false;

      // if (racket) racket.position.set(0, 1.5, 1);
    }

  }

  controls.update();
  updateHUDPositions();
  
  if (racket && racketHitAnimation > 0) {
    // Make the racket quickly tilt a bit backward and come back
    racket.rotation.x = THREE.MathUtils.degToRad(-5);
    racketHitAnimation -= 0.2;
    if (racketHitAnimation <= 0) {
      racket.rotation.x = THREE.MathUtils.degToRad(0); // reset to normal
      racketHitAnimation = 0;
    }
  }
  renderer.render(scene, camera);
}



function drawTennisCourt(scene) {
  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  function makeRect(w, h, x = 0, z = 0) {
    const halfW = w / 2;
    const halfH = h / 2;
    const points = [
      new THREE.Vector3(-halfW + x, 0.001, -halfH + z),
      new THREE.Vector3(halfW + x, 0.001, -halfH + z),
      new THREE.Vector3(halfW + x, 0.001, halfH + z),
      new THREE.Vector3(-halfW + x, 0.001, halfH + z),
      new THREE.Vector3(-halfW + x, 0.001, -halfH + z)
    ];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    return new THREE.Line(geometry, lineMaterial);
  }

  const outer = makeRect(7.5, 8);
  scene.add(outer);

  const midLineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0.001, -4),
    new THREE.Vector3(0, 0.001, 4)
  ]);
  const midLine = new THREE.Line(midLineGeo, lineMaterial);
  scene.add(midLine);

  const leftBox = makeRect(3.2, 3.8, -1.6, 0);
  const rightBox = makeRect(3.2, 3.8, 1.6, 0);
  scene.add(leftBox);
  scene.add(rightBox);

  const backServiceLineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-3.75, 0.001, 2),
    new THREE.Vector3(3.75, 0.001, 2)
  ]);
  const backServiceLine = new THREE.Line(backServiceLineGeo, lineMaterial);
  scene.add(backServiceLine);

  const frontServiceLineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-3.75, 0.001, -2),
    new THREE.Vector3(3.75, 0.001, -2)
  ]);
  const frontServiceLine = new THREE.Line(frontServiceLineGeo, lineMaterial);
  scene.add(frontServiceLine);
}

// === Label helper ===

var sprite = null; function makeLabel(text, fontSize = 100, color = 'white') {
  const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d');
  const textWidth = ctx.measureText(text).width;
  // canvas.width = ;
  canvas.height = fontSize * 1;
  ctx.font = `${fontSize}px Arial`;
  ctx.fillStyle = color;
  ctx.fillText(text, 1, fontSize);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  sprite = new THREE.Sprite(material);
  sprite.scale.set(4, 1, 1);
  return sprite;
}

// === "WALL RALLY" Title (Top Right Corner) ===
const wallRallyLabel = makeLabel('WALL RALLY', 50, '#ffffffff'); // red color
scene.add(wallRallyLabel);

// Position it relative to camera (top-right)
function updateHUDPositions() {
  if (!camera || !wallRallyLabel || !scoreElement) return;

  // Calculate top-right corner in world space
  const topRight = new THREE.Vector3(0, 0, 1);
  topRight.unproject(camera);
  topRight.sub(camera.position).normalize();
  const distance = 7.5; // distance from camera
  topRight.multiplyScalar(distance);
  topRight.add(camera.position);

  wallRallyLabel.position.copy(topRight);
  // wallRallyLabel.scale.set(1, 1, 1);

  // Keep it always facing camera
  wallRallyLabel.lookAt(camera.position);
}


// === After all setup, before animate() ===

animate();
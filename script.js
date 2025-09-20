const celestialBodies = [
  { name: "Moon", gravity: 1.62 },
  { name: "Mars", gravity: 3.71 },
  { name: "Earth", gravity: 9.81 },
  { name: "Jupiter", gravity: 24.79 },
];

let gravity = 9.81; // Default to Earth
const elasticity = 0.8; // Bounciness factor
const friction = 0.99; // Slight air resistance

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const gravitySelect = document.getElementById("gravity-select");
const clearButton = document.getElementById("clear-balls");

class Ball {
  constructor(
    x,
    y,
    radius = 20,
    color = `hsl(${Math.random() * 360}, 70%, 50%)`,
    mass = 1
  ) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = 0;
    this.vy = 0;
    this.color = color;
    this.mass = Math.PI * radius * radius; // Mass proportional to area
  }

  update() {
    // Apply gravity
    this.vy += gravity / 60; // Assuming ~60 FPS

    // Apply friction
    this.vx *= friction;
    this.vy *= friction;

    // Update position
    this.x += this.vx;
    this.y += this.vy;

    // Wall collisions (left/right)
    if (this.x - this.radius < 0) {
      this.x = this.radius;
      this.vx = -this.vx * elasticity;
    } else if (this.x + this.radius > canvas.width) {
      this.x = canvas.width - this.radius;
      this.vx = -this.vx * elasticity;
    }

    // Floor collision
    if (this.y + this.radius > canvas.height) {
      this.y = canvas.height - this.radius;
      this.vy = -this.vy * elasticity;
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.closePath();
  }
}

let balls = [];

// Function to check and resolve collision between two balls
function resolveCollision(ball1, ball2) {
  const dx = ball2.x - ball1.x;
  const dy = ball2.y - ball1.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < ball1.radius + ball2.radius) {
    // Normalize the vector
    const nx = dx / distance;
    const ny = dy / distance;

    // Separate balls
    const overlap = ball1.radius + ball2.radius - distance;
    ball1.x -= (nx * overlap) / 2;
    ball1.y -= (ny * overlap) / 2;
    ball2.x += (nx * overlap) / 2;
    ball2.y += (ny * overlap) / 2;

    // Relative velocity
    const rvx = ball2.vx - ball1.vx;
    const rvy = ball2.vy - ball1.vy;

    // Relative velocity in collision normal direction
    const velAlongNormal = rvx * nx + rvy * ny;

    // Do not resolve if velocities are separating
    if (velAlongNormal > 0) return;

    // Elastic collision formula
    const e = elasticity;
    const j = (-(1 + e) * velAlongNormal) / (1 / ball1.mass + 1 / ball2.mass);

    // Impulse vector
    const jx = j * nx;
    const jy = j * ny;

    ball1.vx -= jx / ball1.mass;
    ball1.vy -= jy / ball1.mass;
    ball2.vx += jx / ball2.mass;
    ball2.vy += jy / ball2.mass;
  }
}

// Populate dropdown
celestialBodies.forEach((body) => {
  const option = document.createElement("option");
  option.value = body.gravity;
  option.textContent = body.name;
  gravitySelect.appendChild(option);
});

// Set default to Earth
gravitySelect.value = 9.81;

// Event listeners
gravitySelect.addEventListener("change", (e) => {
  gravity = parseFloat(e.target.value);
});

clearButton.addEventListener("click", () => {
  balls = [];
});

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const newBall = new Ball(x, y);
  balls.push(newBall);
});

// Game loop
function gameLoop() {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Check ball-ball collisions
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      resolveCollision(balls[i], balls[j]);
    }
  }

  // Update and draw balls
  balls.forEach((ball) => {
    ball.update();
    ball.draw(ctx);
  });

  // Draw floor line (visual)
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height);
  ctx.lineTo(canvas.width, canvas.height);
  ctx.stroke();

  requestAnimationFrame(gameLoop);
}

// Initial setup
function init() {
  gameLoop();
}

init();

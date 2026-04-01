// HTML Elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Game settings
const GRID_SIZE = 20;      // 20x20 grid
const TILE_SIZE = canvas.width / GRID_SIZE; // 20px per tile

let snake = [
    {x: 10, y: 10}
];
let direction = {x: 0, y: 0};   // current moving direction
let nextDirection = {x: 0, y: 0};
let food = {x: 15, y: 10};
let score = 0;
let gameLoopInterval = null;
let gameRunning = true;

// -------- Game Functions ----------
function initGame() {
    snake = [{x: 10, y: 10}];
    direction = {x: 0, y: 0};
    nextDirection = {x: 0, y: 0};
    score = 0;
    scoreElement.innerText = score;
    gameRunning = true;
    generateRandomFood();
    if (gameLoopInterval) clearInterval(gameLoopInterval);
    gameLoopInterval = setInterval(updateGame, 150);
}

function generateRandomFood() {
    let newFood = null;
    let valid = false;
    while (!valid) {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
        valid = !snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    food = newFood;
}

function updateGame() {
    if (!gameRunning) return;
    
    // Apply queued direction
    if (nextDirection.x !== 0 || nextDirection.y !== 0) {
        direction = {...nextDirection};
    }
    
    // If direction is zero (game not started), do nothing
    if (direction.x === 0 && direction.y === 0) return;
    
    // Calculate new head position
    const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
    
    // Check wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // Check self collision (except if the tail will move away)
    let selfCollision = false;
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            selfCollision = true;
            break;
        }
    }
    if (selfCollision) {
        gameOver();
        return;
    }
    
    // Move snake: insert new head
    snake.unshift(head);
    
    // Check if food eaten
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.innerText = score;
        generateRandomFood();
    } else {
        // Remove tail
        snake.pop();
    }
    
    drawGame();
}

function drawGame() {
    // Clear canvas
    ctx.fillStyle = '#1e2a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid lines (optional)
    ctx.strokeStyle = '#2f4d2f';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * TILE_SIZE, 0);
        ctx.lineTo(i * TILE_SIZE, canvas.height);
        ctx.stroke();
        ctx.moveTo(0, i * TILE_SIZE);
        ctx.lineTo(canvas.width, i * TILE_SIZE);
        ctx.stroke();
    }
    
    // Draw snake
    snake.forEach((segment, index) => {
        const grad = ctx.createLinearGradient(
            segment.x * TILE_SIZE, segment.y * TILE_SIZE,
            (segment.x+1) * TILE_SIZE, (segment.y+1) * TILE_SIZE
        );
        grad.addColorStop(0, '#6fbf4c');
        grad.addColorStop(1, '#3e8e2c');
        ctx.fillStyle = grad;
        ctx.fillRect(segment.x * TILE_SIZE, segment.y * TILE_SIZE, TILE_SIZE-1, TILE_SIZE-1);
        // eyes on head
        if (index === 0) {
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(segment.x * TILE_SIZE + TILE_SIZE*0.7, segment.y * TILE_SIZE + TILE_SIZE*0.3, TILE_SIZE*0.1, 0, 2*Math.PI);
            ctx.arc(segment.x * TILE_SIZE + TILE_SIZE*0.3, segment.y * TILE_SIZE + TILE_SIZE*0.3, TILE_SIZE*0.1, 0, 2*Math.PI);
            ctx.fill();
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(segment.x * TILE_SIZE + TILE_SIZE*0.7, segment.y * TILE_SIZE + TILE_SIZE*0.3, TILE_SIZE*0.05, 0, 2*Math.PI);
            ctx.arc(segment.x * TILE_SIZE + TILE_SIZE*0.3, segment.y * TILE_SIZE + TILE_SIZE*0.3, TILE_SIZE*0.05, 0, 2*Math.PI);
            ctx.fill();
        }
    });
    
    // Draw food (apple)
    ctx.fillStyle = '#e34d3a';
    ctx.shadowBlur = 5;
    ctx.shadowColor = '#b33a2a';
    ctx.beginPath();
    ctx.arc(food.x * TILE_SIZE + TILE_SIZE/2, food.y * TILE_SIZE + TILE_SIZE/2, TILE_SIZE/2 - 2, 0, 2*Math.PI);
    ctx.fill();
    ctx.fillStyle = '#9e2e1e';
    ctx.beginPath();
    ctx.rect(food.x * TILE_SIZE + TILE_SIZE/2 - 2, food.y * TILE_SIZE + 2, 4, 6);
    ctx.fill();
    ctx.fillStyle = '#6fbf4c';
    ctx.beginPath();
    ctx.ellipse(food.x * TILE_SIZE + TILE_SIZE/2 + 2, food.y * TILE_SIZE + 3, 3, 2, 0.5, 0, 2*Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function gameOver() {
    if (!gameRunning) return;
    gameRunning = false;
    clearInterval(gameLoopInterval);
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff5cf';
    ctx.font = 'bold 24px "Segoe UI"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2 - 20);
    ctx.font = '18px "Segoe UI"';
    ctx.fillText('Tap "Restart Game"', canvas.width/2, canvas.height/2 + 30);
}

// -------- Control Handlers ----------
function changeDirection(newDir) {
    if (!gameRunning) return;
    // Prevent 180-degree turn
    if ((direction.x === -newDir.x && direction.y === -newDir.y)) return;
    nextDirection = newDir;
}

// Keyboard (PC)
window.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp': changeDirection({x: 0, y: -1}); break;
        case 'ArrowDown': changeDirection({x: 0, y: 1}); break;
        case 'ArrowLeft': changeDirection({x: -1, y: 0}); break;
        case 'ArrowRight': changeDirection({x: 1, y: 0}); break;
        default: return;
    }
    e.preventDefault();
});

// Touch Swipe (Mobile)
let touchStart = null;
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    touchStart = {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
    };
});
canvas.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const endX = e.changedTouches[0].clientX - rect.left;
    const endY = e.changedTouches[0].clientY - rect.top;
    const dx = endX - touchStart.x;
    const dy = endY - touchStart.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    if (Math.max(absDx, absDy) < 15) return; // minimum swipe distance
    
    if (absDx > absDy) {
        // horizontal swipe
        if (dx > 0) changeDirection({x: 1, y: 0});   // right
        else changeDirection({x: -1, y: 0});        // left
    } else {
        // vertical swipe
        if (dy > 0) changeDirection({x: 0, y: 1});   // down
        else changeDirection({x: 0, y: -1});        // up
    }
    touchStart = null;
});
canvas.addEventListener('touchcancel', (e) => { touchStart = null; });

// Restart button
document.getElementById('restartBtn').addEventListener('click', () => {
    initGame();
});

// Start the game
initGame();
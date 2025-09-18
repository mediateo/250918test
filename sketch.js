// 벽돌깨기 게임 (p5.js, 모바일 터치 지원)
let paddle, ball, bricks = [], rows = 5, cols = 8;
let gameState = 'start';
let score = 0;


function setup() {
  createCanvas(windowWidth, windowHeight);
  paddle = new Paddle();
  ball = new Ball();
  createBricks();
  textAlign(CENTER, CENTER);
}

function draw() {
  background(255, 255, 0);
  if (gameState === 'start') {
    fill(255);
    textSize(28);
    text('터치해서 시작', width / 2, height / 2);
    drawBricks();
    paddle.show();
    ball.show();
    return;
  }
  drawBricks();
  paddle.update();
  paddle.show();
  ball.update();
  ball.show();
  fill(255);
  textSize(18);
  text('점수: ' + score, width - 80, 30);
  if (bricks.length === 0) {
    gameState = 'win';
  }
  if (gameState === 'win') {
    fill(0, 255, 0);
    textSize(32);
    text('클리어! 점수: ' + score, width / 2, height / 2);
    noLoop();
  }
  if (gameState === 'over') {
    fill(255, 0, 0);
    textSize(32);
    text('게임 오버', width / 2, height / 2);
    noLoop();
  }
}

function createBricks() {
  bricks = [];
  let brickW = width / cols;
  let brickH = 32;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push(new Brick(c * brickW, 60 + r * brickH, brickW - 4, brickH - 4, r));
    }
  }
}

function drawBricks() {
  for (let b of bricks) b.show();
}

class Paddle {
  constructor() {
    this.w = max(80, width / 6);
    this.h = 18;
    this.x = width / 2 - this.w / 2;
    this.y = height - 60;
    this.speed = 0;
  }
  update() {
    // 모바일: 터치, 데스크탑: 마우스
    if (touches.length > 0) {
      this.x = constrain(touches[0].x - this.w / 2, 0, width - this.w);
    } else if (mouseIsPressed) {
      this.x = constrain(mouseX - this.w / 2, 0, width - this.w);
    }
  }
  show() {
    fill(200, 200, 255);
    rect(this.x, this.y, this.w, this.h, 8);
  }
}

class Ball {
  constructor() {
    this.r = 16;
    this.reset();
  }
  reset() {
    this.x = width / 2;
    this.y = height - 80;
    this.dx = random([-5, 5]);
    this.dy = -6;
    this.moving = false;
  }
  update() {
    if (!this.moving) return;
    this.x += this.dx;
    this.y += this.dy;
    // 벽 반사
    if (this.x < this.r || this.x > width - this.r) this.dx *= -1;
    if (this.y < this.r) this.dy *= -1;
    // 패들 충돌
    if (this.y + this.r > paddle.y && this.x > paddle.x && this.x < paddle.x + paddle.w && this.dy > 0) {
      this.dy *= -1;
      let hitPos = (this.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      this.dx = hitPos * 7;
    }
    // 벽돌 충돌
    for (let i = bricks.length - 1; i >= 0; i--) {
      let b = bricks[i];
      if (b.hit(this.x, this.y, this.r)) {
        bricks.splice(i, 1);
        score += 10;
        this.dy *= -1;
        break;
      }
    }
    // 바닥
    if (this.y > height + this.r) {
      gameState = 'over';
    }
  }
  show() {
    fill(255, 200, 100);
    ellipse(this.x, this.y, this.r * 2);
  }
}

class Brick {
  constructor(x, y, w, h, row) {
    this.x = x; this.y = y; this.w = w; this.h = h;
    this.color = color(255 - 40 * row, 120 + 20 * row, 200 - 30 * row);
  }
  show() {
    fill(this.color);
    rect(this.x, this.y, this.w, this.h, 6);
  }
  hit(bx, by, br) {
    return bx + br > this.x && bx - br < this.x + this.w && by + br > this.y && by - br < this.y + this.h;
  }
}

function touchStarted() {
  if (gameState === 'start') {
    ball.moving = true;
    gameState = 'playing';
    loop();
  } else if (gameState === 'over' || gameState === 'win') {
    score = 0;
    createBricks();
    ball.reset();
    ball.moving = false;
    gameState = 'start';
    loop();
  }
  return false;
}

function mousePressed() {
  return touchStarted();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  paddle = new Paddle();
  ball = new Ball();
  createBricks();
}
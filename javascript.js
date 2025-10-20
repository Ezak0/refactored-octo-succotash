// ==================== CONFIGURAÇÃO ====================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 480;
canvas.height = 600;

let gameActive = false;
let gameOver = false;
let obstacles = [];
let keys = {};
let score = 0;
let bgHue = 200;
let spawnRate = 0.04;
let obstacleSpeed = 3.5;
let frameCounter = 0;

// ==================== SONS ====================
const music = new Audio("musica_noli.m4a");
music.loop = true;
music.volume = 0.3;
const deathSound = new Audio("blood-splatter-2.mp3");

// ==================== IMAGENS ====================
const imgPlayer = new Image();
imgPlayer.src = "elliot.png";
const imgKiller = new Image();
imgKiller.src = "noli.png";

let imagesLoaded = 0;
function checkImagesLoaded(){
  imagesLoaded++;
  if(imagesLoaded === 2){ // player + killer
    showMenu();
  }
}
imgPlayer.onload = checkImagesLoaded;
imgKiller.onload = checkImagesLoaded;

// ==================== CLASSES ====================
class Entity {
  constructor(x,y,w,h,img){
    this.x = x;
    this.y = y;
    this.width = w;
    this.height = h;
    this.img = img;
  }
  draw(){ ctx.drawImage(this.img,this.x,this.y,this.width,this.height); }
  collidesWith(other){
    const padX = this.width*0.1;
    const padY = this.height*0.1;
    const otherPadX = other.width*0.1;
    const otherPadY = other.height*0.1;
    return this.x + padX < other.x + other.width - otherPadX &&
           this.x + this.width - padX > other.x + otherPadX &&
           this.y + padY < other.y + other.height - otherPadY &&
           this.y + this.height - padY > other.y + otherPadY;
  }
}

class Player extends Entity {
  constructor(x,y){ super(x,y,50,50,imgPlayer); this.speed=6; }
  update(){
    if(keys["ArrowLeft"] && this.x>0) this.x -= this.speed;
    if(keys["ArrowRight"] && this.x<canvas.width-this.width) this.x += this.speed;
    if(keys["ArrowUp"] && this.y>0) this.y -= this.speed;
    if(keys["ArrowDown"] && this.y<canvas.height-this.height) this.y += this.speed;
  }
}

class Killer extends Entity {
  constructor(x,y){ super(x,y,50,50,imgKiller); this.speed=1.2; }
  update(player){
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx*dx+dy*dy);
    let speedFactor = this.speed;
    if(keys["ArrowLeft"]||keys["ArrowRight"]||keys["ArrowUp"]||keys["ArrowDown"]) speedFactor *=0.7;
    this.x += (dx/dist)*speedFactor;
    this.y += (dy/dist)*speedFactor;
    // Pulsar vermelho
    if(dist<150){
      ctx.save();
      ctx.shadowBlur = 30+20*Math.sin(Date.now()/200);
      ctx.shadowColor = `rgba(255,0,0,0.7)`;
      this.draw();
      ctx.restore();
    } else this.draw();
  }
}

class Obstacle {
  constructor(){
    this.width = 20 + Math.random()*30;
    this.height = 20 + Math.random()*30;
    this.x = Math.random()*(canvas.width - this.width);
    this.y = -this.height;
    this.color = "#5500ff";
    this.speed = obstacleSpeed;
  }
  update(){ this.y += this.speed; }
  draw(){ ctx.fillStyle = this.color; ctx.fillRect(this.x,this.y,this.width,this.height); }
}

// ==================== ENTIDADES ====================
let player, killer;

// ==================== FUNÇÕES ====================
function spawnObstacle(){
  frameCounter++;
  if(Math.random() < spawnRate || frameCounter % 30 ===0) obstacles.push(new Obstacle());
}

function updateObstacles(){
  obstacles.forEach((o,i)=>{
    o.update();
    if(o.y > canvas.height){ score++; obstacles.splice(i,1); }
  });
}

function drawObstacles(){ obstacles.forEach(o=>o.draw()); }

function drawBackground(){
  bgHue += 0.3;
  ctx.fillStyle = `hsl(${bgHue%360},40%,15%)`;
  ctx.fillRect(0,0,canvas.width,canvas.height);
}

function drawScore(){ document.getElementById("pontuacao").innerText = `Pontuação: ${Math.floor(score)}`; }

function gameLoop(){
  if(!gameActive) return;
  drawBackground();
  player.update();
  killer.update(player);
  spawnObstacle();
  updateObstacles();
  drawObstacles();
  player.draw();
  drawScore();

  if(!gameOver && (obstacles.some(o=>player.collidesWith(o)) || player.collidesWith(killer))){
    gameOver = true;
    endGame();
  }

  requestAnimationFrame(gameLoop);
}

function endGame(){
  gameActive=false;
  keys={};
  music.pause();
  deathSound.play();
  alert(`Você morreu!\nPontuação final: ${Math.floor(score)}`);
  document.getElementById("menu").style.display='block';
  setTimeout(showMenu,100);
}

// ==================== MENU ====================
function showMenu(){
  const menu = document.getElementById("menu");
  menu.style.opacity = 1;
  const buttons = menu.querySelectorAll("button");
  buttons.forEach(b=>b.style.display='none');
  setTimeout(()=>buttons.forEach(b=>b.style.display='inline-block'),3500);
}

document.querySelectorAll("#menu button").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const diff = btn.getAttribute("data-diff");
    switch(diff){
      case 'facil': spawnRate=0.02; obstacleSpeed=2; break;
      case 'medio': spawnRate=0.04; obstacleSpeed=3.5; break;
      case 'dificil': spawnRate=0.08; obstacleSpeed=5; break;
    }
    startGame();
    music.play();
  });
});

// ==================== INÍCIO ====================
function startGame(){
  document.getElementById("menu").style.opacity=0;
  setTimeout(()=>document.getElementById("menu").style.display='none',1000);
  gameActive=true;
  gameOver=false;
  obstacles=[];
  score=0;
  player = new Player(canvas.width/2-25,canvas.height-100);
  killer = new Killer(Math.random()*canvas.width,0);
  gameLoop();
}

// ==================== TECLADO ====================
window.addEventListener("keydown",e=>keys[e.key]=true);
window.addEventListener("keyup",e=>keys[e.key]=false);

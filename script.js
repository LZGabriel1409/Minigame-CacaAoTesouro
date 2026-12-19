const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const COLS = 13, ROWS = 9, SIZE = 40;

let player, coins, enemies, score = 0, lives = 3;
let level = 1, playing = false, turn = 0;
let record = Number(localStorage.getItem("tesouroRecord")) || 0;

const walls = [
    [3,1],[3,2],[3,3],[3,5],[3,6],
    [7,1],[7,2],[7,6],[7,7],
    [10,2],[10,3],[10,4],[10,6],
    [5,4],[6,4],[8,4]
];

function randomFree() {
    let p;
    do {
        p = {x: Math.floor(Math.random()*COLS),
             y: Math.floor(Math.random()*ROWS)};
    } while (walls.some(w=>w[0]===p.x&&w[1]===p.y) ||
            (player && player.x===p.x&&player.y===p.y) ||
            coins?.some(c=>c.x===p.x&&c.y===p.y) ||
            enemies?.some(e=>e.x===p.x&&e.y===p.y));
    return p;
}

function updateStats() {
    document.getElementById("score").textContent = score;
    document.getElementById("lives").textContent = lives;
    document.getElementById("level").textContent = level;
    document.getElementById("record").textContent = record;
}

function newLevel() {
    player = {x:1,y:1};
    coins = [];
    enemies = [];
    for(let i=0;i<7+level*2;i++) coins.push(randomFree());
    for(let i=0;i<Math.min(1+level,5);i++) enemies.push(randomFree());
    turn = 0;
    draw();
}

function startGame() {
    score = 0;
    lives = 3;
    level = 1;
    playing = true;
    document.getElementById("overlay").style.display = "none";
    newLevel();
    updateStats();
}

function move(dx,dy) {
    if(!playing) return;

    let nx = player.x+dx, ny = player.y+dy;
    if(nx<0||nx>=COLS||ny<0||ny>=ROWS) return;
    if(walls.some(w>=w[0]===nx&&w[1]===ny)) return;

    player.x=nx;
    player.y=ny;

    const ci = coins.findIndex(c=>c.x===nx&&c.y===ny);
    if(ci!==-1) {
        coins.splice(ci,1);
        score+=10;
    }

    if(coins.length===0) {
        score+=50;
        level++;
        newLevel();
        updateStats();
        return;
    }

    turn++;
    if(turn%2===0) moveEnemies();

    if(enemies.some(e=>e.x===player.x&&e.y===player.y)) {
        lives--;
        if(lives<=0) {
            gameOver();
            return;
        }
        player={x:1,y:1};
        enemies.forEach(e=>{
            let p=randomFree();
            e.x=p.x;e.y=p.y;
        });
    }

    updateStats();
    draw();
}

function moveEnemies() {
    enemies.forEach(e=>{
        let options = [
            {x:e.x+1,y:e.y},
            {x:e.x-1,y:e.y},
            {x:e.x,y:e.y+1},
            {x:e.x,y:e.y-1}
        ].filter(p=>
            p.x>=0&&p.x<COLS&&p.y>=0&&p.y<ROWS&&
            !walls.some(w=>w[0]===p.x&&w[1]===p.y)
        );

        if(Math.random()<0.7) {
            options.sort((a,b)=>
                (Math.abs(a.x-player.x)+Math.abs(a.y-player.y))-
                (Math.abs(b.x-player.x)+Math.abs(b.y-player.y))
            );
            if(options.length) {
                e.x=options[0].x;
                e.y=options[0].y;
            }
        } else if(options.length) {
            const p=options[Math.floor(Math.random()*options.length)];
            e.x=p.x;e.y=p.y;
        }
    });
}

function draw() {
    ctx.fillStyle="#171d35";
    ctx.fillRect(0,0,canvas.width,canvas.heigth);

    for(let y=0;y<ROWS;y++) {
        for(let x=0;x<COLS;x++) {
            ctx.fillStyle=(x+y)%2===0?"#252e4c":"#202943";
            ctx.fillRect(x*SIZE,y*SIZE,SIZE,SIZE);
            ctx.strokeStyle="#303b5d";
            ctx.strokeRect(x*SIZE,y*SIZE,SIZE,SIZE);
        }
    }

    walls.forEach(([x,y])=>{
        ctx.fillStyle="#59617e";
        ctx.fillRect(x*SIZE+3,y*SIZE+3,34,34);
        ctx.fillStyle="#7984a6";
        ctx.fillRect(x*SIZE+6,y*SIZE+6,28,7);
    });

    coins.forEach(c=>{
        ctx.font="25px sans-serif";
        ctx.textAlign="center";
        ctx.fillText("💎",c.x*SIZE+20,c.y*SIZE+28);
    });

    enemies.forEach(e=>{
        ctx.font="28px sans-serif";
        ctx.textAlign="center";
        ctx.fillText("👾",e.x*SIZE+20,e.y*SIZE+29);
    });

    ctx.font="29px sans-serif";
    ctx.textAlign="center";
    ctx.fillText("🧙",player.x*SIZE+20,player.y*SIZE+30);
}

function gameOver() {
    playing=false;
    if(score>record) {
        record=score;
        localStorage.setItem("tesouroRecord", record);
    }
    updateStats();
    const overlay=document.getElementById("overlay");
    overlay.style.display="flex";
    overlay.innerHTML=`
        <h2>💀 Fim de jogo!</h2>
        <p>Você conseguiu ${score} pontos!</p>
        <p>Chegou até a fase ${level}.</p>
        <button onclick="startGame()">TENTAR NOVAMENTE</button>
    `;
}

document.addEventListener("keydown",e=>{
    const keys={
        ArrowUp:[0,-1],w:[0,-1],W:[0,-1],
        ArrowDown:[0,1],s:[0,1],S:[0,1],
        ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],
        ArrowRight:[1,0],d:[1,0],D:[1,0]
    };
    if(keys[e.key]) {
        e.preventDefault();
        move(...keys[e.key]);
    }
});

updateStats();
draw();
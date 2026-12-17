const views = [
  "Two lanterns flank the first wooden house.",
  "A cat stirs on the tiled roof.",
  "Wind chimes stir beneath the eaves.",
  "A stone wall follows the stream.",
  "A red bridge spans the moonlit water.",
  "Pines lean over the far bank.",
  "The path enters a bamboo grove.",
  "Chimes sway between bamboo stems.",
  "Warm windows appear through the leaves.",
  "A white cat watches from the inn.",
  "A red gate marks the hilltop shrine.",
  "Bells hang at the shrine door.",
  "Overlook · Village lights fill the valley below.",
];
const spacing = 600;
const end = (views.length - 1) * spacing;
const lanterns = [-80, ...views.map((_, i) => i * spacing + 80)];
const lit = new Set();
const chimes = document.querySelector("#chimes");
const near = (x, range) => Math.max(0, 1 - Math.abs(position - x) / range);

function target() {
  let nearest;
  for (const x of lanterns) {
    if (lit.has(x) || !near(x, 145)) continue;
    if (nearest === undefined || Math.abs(position - x) <= Math.abs(position - nearest)) nearest = x;
  }
  return nearest;
}

const route = {
  soundKey: "wander.lantern.sound",
  soundError: "Village sounds unavailable.",
  help: "Hold ← or → to walk. Space lights a lantern.",
  stillHelp: "Tap ← or → for a still view. Space lights a lantern.",
  move(delta) {
    position = Math.max(0, Math.min(end, position + delta));
    if ((position === 0 && direction <= 0) || (position === end && direction >= 0)) stop();
  },
  start(value) {
    facing = value;
    if (motion.matches) position = Math.max(0, Math.min(end, (Math.round(position / spacing) + value) * spacing));
  },
  action() {
    const x = target();
    if (x !== undefined) lit.add(x);
  },
  reset() {
    lit.clear();
    facing = 1;
  },
  render() {
    const x = target();
    const label = x === undefined ? "Light" : x < position ? "Light left" : "Light right";
    actionButton.disabled = x === undefined;
    if (actionButton.textContent !== label) actionButton.textContent = label;
    const glowing = lanterns.some(x => lit.has(x) && near(x, 145));
    const index = Math.round(position / spacing);
    const caption = position >= end - spacing/2 && position < end
      ? "The path climbs to the overlook."
      : views[index];
    describe(caption + (glowing ? " Lantern lit." : ""));
    chimes.volume = .45 * Math.max(...[2, 7, 11].map(i => near(i * spacing, 280)));
    paint(x);
  },
};

const night = "#0b1c2b";
const gold = "#ffd890";
const red = "#b43e2a";
const rect = (x, y, w, h, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
};

function glow(x, y, r, color) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
  halo.addColorStop(0, color);
  halo.addColorStop(1, "transparent");
  oval(x, y, r, r, halo);
}

function sky(width) {
  wash(0, 800, "#102339", "#385974", "#e79877", "#172f3e", night);
  for (let i = 0; i < width / 4; i++) {
    oval(random(i)*width, random(i+1)*360, i%7 ? .6 : 1.25, .75, "#ffefd2ac");
  }
  const moon = width * (.78 - .26 * position/end);
  glow(moon, 274, 110, "#ffe8b850");
  oval(moon, 274, 34, 34, "#ffe8be");
  for (let layer = 1; layer <= 4; layer++) {
    const offset = position * layer * .055;
    ctx.beginPath();
    ctx.moveTo(0, 550);
    for (let i = Math.floor(offset); i < offset + width + 3; i += 2) {
      const t = i + layer * 173;
      const y = 302 + layer*36 + 34*Math.sin(t/108) + 22*Math.cos(t/61) + 7*Math.sin(t/15)
        + 3*Math.sin(t/5) + random(i)*layer*2;
      ctx.lineTo(i-offset, y);
    }
    ctx.lineTo(width, 550);
    ctx.fillStyle = ["#657085","#455970","#27455d","#173448"][layer-1];
    ctx.fill();
  }
  wash(385, 530, "#ffbe9400", "#ed9e7940", "#172f43");
  for (let i = Math.floor(position/90); i < position/90 + width/27 + 2; i++) {
    const x = i*27 - position*.3;
    const y = 453 + 32*Math.sin(i/6) + random(i)*29;
    rect(x-14, y-13, 28, 550-y, "#193347");
    rect(x-8, y-10, 4, 5, gold);
    rect(x+1, y-10, 7, 5, "#ee9259");
    glow(x, y-9, 21, "#ffad523b");
    ctx.save();
    ctx.translate(x,y);
    shape("M-19-12L0-26 19-12Z", "#10293d");
    ctx.restore();
  }
}

function tree(x, y, size, color) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-4 0L0-170 5 0Z",color);
  for (let j = 0; j < 11; j++) {
    ctx.translate(0,-14);
    ctx.scale(-.95,1);
    shape("M-57 7Q-18-4 0-38Q9-11 45 4L24 0 29 6 6-2-22 5-18 0Z",color);
  }
  ctx.restore();
}

function bamboo(x, size) {
  ctx.save();
  ctx.translate(x,0);
  ctx.scale(size,size);
  ctx.rotate(.17*Math.sin(x));
  for (let j = 0; j < 8; j++) {
    rect(-4,-42,8,41,"#102d36");
    rect(-3,-42,1,39,"#4d6d68");
    ctx.translate(0,-42);
    ctx.scale(-1,1);
    shape("M0 0Q41-38 69-32Q27-30 0 3M24-18Q44-20 62 8Q46-13 24-18M37-25Q52-51 83-48Q55-39 37-25M48-28Q77-25 85-9Q65-19 48-28","#142f39");
  }
  ctx.restore();
}

function roof(y) {
  ctx.save();
  ctx.translate(0,y);
  shape("M-146 0Q-104 1-72-47H72Q100-4 146 0L125 12H-125Z",night);
  shape("M-146-2Q0 9 146-2L133 3Q0 11-133 3M-79-51H79L72-46H-72Z","#637888");
  for (let i = -10; i <= 10; i++) {
    ctx.fillStyle = "#34495b";
    ctx.fill(new Path2D(`M${i*7} -46l${i*5} 48h2Z`));
  }
  ctx.restore();
}

function house(x, shrine, cat) {
  const approach = near(x, 410);
  rect(-113,-124,226,124,shrine ? "#833529" : "#392b2d");
  for (let j = -110; j <= 110; j += 9) rect(j,-122,3,121,"#1f222b");
  for (const side of [-1,1]) {
    const left = side*69-29;
    rect(left-6,-90,70,69,night);
    rect(left,-84,58,56,"#865441");
    ctx.globalAlpha = approach;
    rect(left,-84,58,56,gold);
    glow(left+29,-56,90,"#ffa83d91");
    ctx.globalAlpha = 1;
    for (let j = 0; j <= 6; j++) rect(left+j*9.5,-84,2,57,"#45262a");
    for (let j = 0; j < 4; j++) rect(left,-84+j*14,58,2,"#45262a");
    rect(side*102-4,-110,8,110,shrine ? red : "#171d27");
  }
  rect(-28,-87,56,87,night);
  rect(-30,-87,60,34,shrine ? red : "#31485b");
  rect(-1,-86,2,34,night);
  oval(14,-70,6,6,"#d4b992");
  rect(-128,-12,256,12,night);
  roof(-120);
  if (shrine) {
    rect(-54,-198,108,32,red);
    roof(-201);
    rect(-3,-282,6,33,night);
  }
  if (cat) {
    ctx.save();
    ctx.translate(51,-170);
    const fur = x > 3000 ? "#fff0cf" : night;
    oval(0,0,15,6+6*approach,fur);
    ctx.rotate(.7*Math.sin(x-position*.06)*approach);
    shape("M-10 2Q-34 7-27-15Q-22-21-23-14Q-27 4-9-3",fur);
    ctx.restore();
    ctx.save();
    ctx.translate(62,-174-10*approach);
    shape("M-8 5L-9-11-3-6H3L9-11 8 5Z",fur);
    oval(-4,0,1.5,approach*2,gold);
    oval(4,0,1.5,approach*2,gold);
    ctx.restore();
  }
}

function bells(x) {
  if (x !== 7 * spacing) ctx.translate(0, 60);
  rect(-95,-169,190,3,night);
  for (const dx of [-60,0,60]) {
    ctx.save();
    ctx.translate(dx,-169);
    ctx.rotate(near(x,280)*Math.sin(position*.08+dx)*.36);
    rect(-1,0,2,44,gold);
    shape("M-12 22Q0-8 12 22Z","#e09a51");
    rect(-4,40,8,26,"#d35c3c");
    ctx.restore();
  }
}

function landscape(i) {
  const x = i * spacing;
  for (let j = -5; j <= 5; j++) {
    if (i === 4 || i >= 12) continue;
    const px = j*56 + 24*random(x+17*j);
    const size = .33 + random(x+j)*.86;
    if (i === 6 || i === 7) bamboo(px,size*.69);
    else if (Math.abs(j) >= 3 || i === 5) tree(px,0,size,j%2 ? night : "#10283a");
  }
  if ([0,1,2,8,9,11].includes(i)) house(x,i === 11,i === 1 || i === 9);
  if ([2,7,11].includes(i)) bells(x);
  if (i === 3) {
    for (let j = 0; j < 4; j++) {
      for (let k = -6; k <= 6; k++) {
        rect(k*38+j%2*19,-17*j-16,36,16,k%2 ? "#253947" : "#1c303e");
      }
    }
  }
  if (i === 10) {
    shape("M-78 0L-67-188H-53L-62 0M78 0L67-188H53L62 0M-90-148H90V-138H-90ZM-7-182H7V-145H-7M-109-193Q0-182 109-193L98-175H-98Z",red);
    shape("M-119-204Q0-190 119-204L109-192Q0-179-109-192Z",night);
  }
}

function bridge() {
  rect(-300,-60,600,134,"#345469");
  for (let i = 0; i < 160; i++) {
    rect(random(i)*570-290,random(i+1)*130-60,random(i+2)*26,1,"#eec39c88");
  }
  rect(-310,0,620,19,night);
  for (let i = -300; i <= 300; i += 50) {
    rect(i-4,-67,8,68,red);
    oval(i,-67,6,5,"#db994f");
    rect(i-3,19,6,54,night);
  }
  rect(-305,-57,610,8,red);
  rect(-305,-32,610,4,red);
}

function lamp(x,y,size,on,selected) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  if (on) glow(0,0,88,"#ff9b30da");
  oval(0,0,16,21,on ? "#ff9036" : "#943423");
  if (on) oval(0,0,12,19,"#ffdb78");
  for (let i = -3; i <= 3; i++) rect(-14,i*4,28,.8,"#691d1d75");
  rect(-10,-23,20,5,night);
  rect(-10,18,20,5,night);
  rect(-2,23,4,11,red);
  if (selected) {
    ctx.strokeStyle = "#ffdeb1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0,0,31,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.restore();
}

function walker() {
  const stride = Math.sin(position*.112)*speed;
  oval(0,0,40,4,"#041526aa");
  ctx.scale(facing,1);
  for (const side of [-1,1]) {
    ctx.save();
    ctx.translate(0,-29);
    ctx.rotate(side*stride*.48);
    shape("M-5 0H4L5 25 11 28V30H-6Z",night);
    ctx.restore();
  }
  ctx.translate(0,-Math.abs(stride)*2);
  shape("M-11-79Q-23-61-25-20Q-2-14 17-22L9-71Z",night);
  shape("M-7-70L-16-25 4-24Z","#314556");
  oval(0,-85,11,14,night);
  shape("M-15-79L8-74 7-68-11-71Q-24-54-45-65Q-23-61-15-79","#de4f2e");
  shape("M-29-85L-2-103 29-88Q0-82-29-85","#d79a58");
  shape("M-29-85L-2-103-10-87 29-88Q0-78-29-85",night);
  shape("M0-71L28-60 39-66 41-60 17-42 2-48Z",night);
  rect(38,-66,2,19,night);
  lamp(39,-38,.55,true,false);
}

let facing = 1;
function paint(selected) {
  const width = canvas.clientWidth / canvas.clientHeight * 800;
  ctx.setTransform(canvas.width/width,0,0,canvas.height/800,0,0);
  sky(width);
  const scale = Math.min(1, width/356);
  const half = width/2/scale;
  ctx.save();
  ctx.translate(width/2,522);
  ctx.scale(scale,scale);
  rect(-half,-9,half*2,400,night);
  for (let i = Math.floor((position-half)/spacing)-1; i <= Math.ceil((position+half)/spacing)+1; i++) {
    ctx.save();
    ctx.translate(i*spacing-position,-9);
    landscape(i);
    ctx.restore();
  }
  rect(-half,-7,half*2,22,"#614d45");
  for (let i = Math.floor((position-half)/5); i < (position+half)/5; i++) {
    rect(i*5-position,random(i)*20-7,random(i+1)*13,1.3,"#d6925b70");
  }
  ctx.save();
  const bridgeX = 4*spacing - position;
  ctx.translate(bridgeX,0);
  bridge();
  ctx.restore();
  for (const x of lanterns) {
    const dx = x-position;
    if (Math.abs(dx) > half+95) continue;
    rect(dx-3,-136,6,132,night);
    rect(dx-20,-130,40,5,night);
    lamp(dx,-98,1,lit.has(x),x === selected);
    if (lit.has(x)) glow(dx,-16,66,"#ff8b3344");
  }
  if (speed) facing = Math.sign(speed);
  walker();
  for (let i = Math.floor((position*1.35-half)/12); i < (position*1.35+half)/12; i++) {
    const x = i*12-position*1.35;
    // The grass scrolls faster than the banks. Taper it against the visible waterline.
    const bank = Math.abs(x - bridgeX) - 300;
    if (bank <= 0) continue;
    const tuft = Math.min(1, bank/64);
    ctx.save();
    ctx.translate(x,62);
    ctx.scale(tuft, tuft*(.25 + random(i)*.67));
    shape("M-6 0Q-10-29-24-45Q-8-35-3-15Q-7-51 3-66Q-1-38 2-17Q9-35 22-41Q9-27 6 0Z","#081923");
    ctx.restore();
  }
  ctx.restore();
}

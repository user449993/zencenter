const views = [
  "Sunbeams filter through a kelp forest.",
  "Small fish shelter among the fronds.",
  "Kelp curls around a rocky ridge.",
  "Scarlet sea fans spread over the reef.",
  "Golden fish gather above the coral.",
  "Coral branches reach into the light.",
  "Silver shoals cross the open water.",
  "Fish scatter above a dark ridge.",
  "A shoal gathers at the mouth of a cave.",
  "Blue lights trace the cave roof.",
  "Pale fans glow beneath stone arches.",
  "Tiny lights fill the last grotto.",
];
const end = 14400;
const spacing = end/(views.length-1);
const holds = new Map();
let depth = 0;
let vx = 0;
let vy = 0;
let time = 0;

const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
function smooth(t) {
  t = clamp(t, 0, 1);
  return t*t*(3-2*t);
}

function light(x, y) {
  return smooth(1-Math.hypot(position-x, depth-y)/150);
}

// Slow only the outward component, so sliding along an edge stays possible.
function limit(v, gap) {
  return Math.sign(v)*Math.min(Math.abs(v), Math.sqrt(140*Math.max(0, gap)));
}

const route = {
  automatic: true,
  soundKey: "wander.beneath.sound",
  soundError: "Underwater sounds unavailable.",
  help: "Hold arrows to swim. Space pauses or resumes.",
  stillHelp: "← → change view. ↑ ↓ change depth.",
  held(value) { return [...holds.values()].includes(value); },
  release(source) { holds.delete(source); },
  stop() {
    holds.clear();
    vx = vy = 0;
  },
  start(value, source) {
    if (motion.matches) {
      if (Math.abs(value)===1) position = clamp(Math.round(position/spacing)+value,0,views.length-1)*spacing;
      else depth = clamp(Math.round(depth/180)+Math.sign(value),-1,1)*180;
    } else if (source !== undefined) holds.set(source, value);
    else {
      // A keyboard-activated button gives a single stroke.
      vx = Math.abs(value)===1 ? value*48 : 0;
      vy = Math.abs(value)===2 ? value*24 : 0;
    }
  },
  action() {
    if (position>=end) position = 0;
    else this.start(1);
  },
  reset() { depth = time = 0; },
  update(dt) {
    time += dt;
    const x = this.held(1)-this.held(-1);
    const y = this.held(2)-this.held(-2);
    const pace = 48/Math.max(1,Math.hypot(x,y));
    const dx = x*pace-vx;
    const dy = y*pace-vy;
    const fraction = Math.min(1, 96*dt/(Math.hypot(dx,dy)||1));
    vx += dx*fraction;
    vy += dy*fraction;
    vx = limit(vx, vx<0 ? position : end-position);
    vy = limit(vy, vy<0 ? depth+180 : 180-depth);
    position = clamp(position+vx*dt,0,end);
    depth = clamp(depth+vy*dt,-180,180);
    return true;
  },
  render() {
    const still = motion.matches;
    const label = still ? "Next view" : paused ? "Resume" : "Pause";
    if (actionButton.textContent!==label) actionButton.textContent = label;
    const level = Math.round(depth/180);
    const view = Math.round(position/spacing);
    describe((still ? ["Shallows · ","Midwater · ","Deep · "][level+1] : "")+views[view]);
    buttons.forEach(button => {
      const n = Number(button.dataset.row);
      const name = (still ? ["Shallower","Previous view","","Next view","Deeper"]
        : ["Swim up","Swim left","","Swim right","Swim down"])[n+2];
      if (button.ariaLabel!==name) button.ariaLabel = name;
    });
    paint();
  },
};

const sin = Math.sin;
const gold = "#ffe4a3";
const dark = "#062832";
const title = document.querySelector(".title");
const dock = document.querySelector(".dock");
const chooser = document.querySelector(".title a");

function stroke(path, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(path));
}

function halo(x,y,r,color) {
  const gradient = ctx.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);
  gradient.addColorStop(1,"transparent");
  oval(x,y,r,r,gradient);
}

function jelly(size) {
  ctx.save();
  ctx.scale(size,size);
  ctx.rotate(-vx*.004);
  const pulse = sin(time*2.1);
  halo(0,-16,130,"#ffc0786b");
  halo(0,-18,74,"#ffaf708c");
  // Trailing filaments and four ruffled oral arms.
  for (let i=-5;i<=5;i++) {
    const length = 70+random(i+8)*47;
    let path = "M"+i*6+" -10";
    for (let j=0;j<=12;j++) {
      const sway = sin(time*1.6-j*.66+i)*(.8+j*.56);
      path += " L"+(i*(6-j*.2)+sway-vx*j*.045)+" "+(length*j/12-10+vy*j*.02);
    }
    stroke(path,"#ffedbdc9",1.15);
  }
  for (let i=-3;i<=3;i+=2) {
    for (let j=0;j<33;j++) {
      const x = i*5+sin(time*2+i-j*.32)*(3+j*.12)-vx*j*.013;
      const y = j*(2.45-.17*Math.abs(i))-7;
      oval(x+sin(j*3)*2,y,6-j*.15,3.8-j*.07,j%3 ? "#ffa580ae" : "#ffdfb6df");
    }
  }
  ctx.scale(1+pulse*.055,1-pulse*.07);
  oval(0,-7,42,12,"#e85c41");
  oval(0,-6,32,8,"#ff9b67");
  const shell = "M-44 -9 C-44 -64 41 -68 44 -9 Q39 -2 32 -7 Q24 1 16 -5 Q8 2 0 -4 Q-8 2 -16 -5 Q-24 1 -32 -7 Q-39 -2 -44 -9Z";
  const tint = ctx.createLinearGradient(0,-51,0,0);
  tint.addColorStop(0,"#fffde5");
  tint.addColorStop(.52,"#ffbe87ed");
  tint.addColorStop(.83,"#ff7253dd");
  tint.addColorStop(1,"#fff1c8");
  shape(shell,tint);
  stroke(shell,"#fff5ce",2);
  for (let i=-2;i<=2;i++) {
    stroke("M0 -49 Q"+i*16+" -42 "+i*16+" -7","#fff8ce99",1.3);
    oval(i*15,-14+sin(i)*2,2,2,gold);
  }
  for (let i=0;i<41;i++) {
    const x = random(i)*68-34;
    oval(x,-37+random(i+7)*18+x*x*.013,random(i+42)*1.6+.5,1.1,"#fff6d8d1");
  }
  stroke("M-31 -32 Q-22 -44 -7 -44","#fffbe7",3);
  ctx.restore();
}

const leaf = new Path2D("M0 0 C-9 -28 15 -48 4 -78 C32 -44 3 -32 0 0Z");
function kelp(x,y,h,seed,color,shine) {
  ctx.save();
  ctx.translate(x,y);
  const bend = 26*sin(time*.45+seed);
  const steps = Math.ceil(h/24);
  let prev = 0;
  for (let i=1;i<=steps;i++) {
    const u = i/steps;
    const dx = sin(u*8+seed)*17+bend*u;
    const dy = -u*h;
    ctx.beginPath();
    ctx.moveTo(prev,dy+h/steps);
    ctx.lineTo(dx,dy);
    ctx.lineWidth = 4-2*u;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.save();
    ctx.translate(dx,dy);
    const side = i%2 ? 1 : -1;
    const scale = (.6+random(seed+i)*.85)*(1.2-.67*u);
    ctx.scale(side*scale,scale);
    ctx.rotate(.35+random(seed-i)*.54+.12*sin(time+u*5));
    ctx.fillStyle = color;
    ctx.fill(leaf);
    if (shine) stroke("M1 -3 C1 -24 16 -47 7 -67",shine,1);
    ctx.restore();
    prev = dx;
  }
  ctx.restore();
}

function fan(x,y,size,seed,cave) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  const color = cave ? "#4eb4ab" : seed%2 ? "#e86247" : "#f59260";
  function branch(n,k) {
    const length = 10+n*4;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(4,-length*.48,0,-length);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1+n*1.45;
    ctx.stroke();
    ctx.translate(0,-length);
    if (!n) return oval(0,0,2,2,cave ? "#baffde" : gold);
    for (const sign of [-1,1]) {
      ctx.save();
      ctx.rotate(sign*(.2+.49*random(k+sign)));
      branch(n-1,k*2+sign);
      ctx.restore();
    }
  }
  branch(5,seed);
  ctx.restore();
}

function rock(x,y,size,color,edge) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-150 390L-146 57 -98 26 -82 -8 -55 -13 -44 -24 17 -31 36 -20 81 -18 109 23 146 43 171 390Z",color);
  shape("M-98 27L-82 -8 -55 -13 -44 -24 17 -31 36 -20 -6 -21 -34 -14 -40 -4 -75 1ZM38 -20L81 -18 109 23 74 -8Z",edge);
  shape("M-78 20L-22 -5 19 -12 -15 2ZM32 -9L65 -8 91 19 53 1Z",edge);
  for (let j=0;j<12;j++) oval(random(j)*109-58,random(j+1)*29+12,random(j+2)*7,1.7,edge);
  ctx.restore();
}

function fish(x,y,size,seed,lit) {
  ctx.save();
  ctx.translate(x,y+sin(time+seed)*3);
  ctx.scale(seed%3 ? size : -size,size);
  if (lit) halo(0,0,76,"rgba(157,255,221,"+lit*.83+")");
  const tint = seed%4 ? "#b7e5cd" : "#ffa765";
  shape("M-11 0 Q-3 -13 6 -4 L18 -9 15 0 18 8 6 3 Q-4 9 -11 0",tint);
  shape("M-10 0Q-2 2 6 1 Q-3 10 -10 0M-3 -5L5 -10 6 -3",seed%4 ? "#509992" : "#cb5a38");
  oval(-6,-1,1.3,1.3,dark);
  if (lit) {
    ctx.globalAlpha = lit;
    oval(0,0,6,2,"#ffffda");
  }
  ctx.restore();
}

function turtle(phase) {
  shape("M-24 0Q-53 -30 -54 -4Q-54 8 -32 5L-22 12 38 6 49 17 42 -2Z","#98b774");
  oval(-47,-5,2.4,2.4,dark);
  stroke("M-53 0Q-47 4 -44 0",ink,1);
  shape("M-36 3Q-7 -50 39 1 Q15 23 -36 3","#164c48");
  stroke("M-36 3Q0 21 39 1",gold,3);
  for (let i=-2;i<=2;i++) {
    ctx.save();
    ctx.translate(i*12,-10+i*i*2.7);
    ctx.rotate(.3*i);
    shape("M-5 -5L0 -9 5 -5 5 4 0 7 -5 4Z","#77a570");
    stroke("M-4 -5L0 -8 3 -5","#d4d481",1.3);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(-18,6);
  ctx.rotate(.45*sin(phase));
  shape("M0 0 Q15 -5 21 36 Q-5 25 0 0","#77a570");
  for (let j=0;j<5;j++) oval(4+j*2,4+j*5,2.4,1.7,"#355e48");
  ctx.restore();
}

function ray(phase) {
  stroke("M26 4Q68 18 115 "+(14*sin(phase)),"#254f60",2);
  const tip = 52+sin(phase)*17;
  shape(`M-42 2Q-33 -20 36 ${-tip}L23 -14 48 5 26 18 32 ${tip}Q1 23 -42 8Z`,"#185065");
  shape(`M-42 2Q-12 26 32 ${tip}Q-7 32 -42 8L-53 12Z`,"#8accc5");
  oval(-31,0,2,2,gold);
  for (let i=0;i<35;i++) {
    const x = random(i)*46-22;
    oval(x,(random(i+11)-.5)*(x+29),1.6,1.2,"#93d7c6");
  }
}

function visitors(half) {
  for (const [x,y,draw] of [[1210,-65,turtle],[2530,60,ray],[4170,-110,turtle],
    [5340,55,turtle],[6550,-105,ray],[7750,65,ray],[7980,0,ray],[9060,-73,turtle],
    [10400,0,ray],[11900,80,turtle],[13000,-59,ray],[14285,20,ray]]) {
    if (Math.abs(x-position)>half+160) continue;
    const phase = time*1.3+x;
    ctx.save();
    ctx.translate(x-position,y+sin(phase)*6);
    halo(0,0,122,"rgba(166,255,194,"+light(x,y)*.85+")");
    draw(phase);
    ctx.restore();
  }
}

function paint() {
  const scale = canvas.height/800;
  const width = canvas.width/scale;
  const half = width/2;
  const top = Math.max(title.getBoundingClientRect().bottom, chooser.getBoundingClientRect().bottom)+scrollY;
  const bottom = dock.getBoundingClientRect().top+scrollY;
  const middle = (top+bottom)*400/canvas.clientHeight;
  const room = (bottom-top)*400/canvas.clientHeight;
  const size = Math.max(0, Math.min(1.05,room/164,width/370));
  const offset = depth/180*Math.max(0,Math.min(142,room-size*100));
  const camera = depth-offset;
  const cave = smooth((position-10000)/1350);
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.lineCap = "round";
  wash(0,800,"#0a3846","#247980","#459e92","#115961","#062532","#051f2a");
  ctx.translate(half,0);
  halo(-half*.2,220,460,"#aceac687");
  const beam = ctx.createLinearGradient(0,0,0,600);
  beam.addColorStop(0,"#ecffcf05");
  beam.addColorStop(.4,"#ecffcf1a");
  beam.addColorStop(1,"#ecffcf00");
  for (let i=-9;i<10;i++) {
    const x = i*116+random(i+30)*90+sin(time*.2+i)*12;
    const w = 12+random(i+40)*95;
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x+w,0);
    ctx.lineTo(x+w-225,620);
    ctx.lineTo(x-290,620);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(3,25,48,"+cave*.89+")";
  ctx.fillRect(-half,0,width,800);
  ctx.translate(0,middle);
  // Fixed world coordinates keep the reef and its inhabitants together.
  function layer(step,rate,margin,draw) {
    const origin = position*rate;
    for (let i=Math.floor((origin-half-margin)/step);i*step-origin<half+margin;i++) {
      draw(i*step-origin,i);
    }
  }
  for (let i=0;i<2;i++) {
    ctx.globalAlpha = (1-cave*.65)*.54;
    layer(175,.19+i*.21,290,(x,j)=>{
      const y = 110+sin(j*2.7)*72+i*65-camera*.4;
      const tint = i ? "#0d535a" : "#358381";
      rock(x,y,1.35,tint,tint);
      if (cave<1) {
        ctx.globalAlpha = (1-cave)*.5;
        kelp(x,y,80+random(j+24)*290,j,tint);
        ctx.globalAlpha = (1-cave*.65)*.54;
      }
    });
  }
  ctx.globalAlpha = 1;
  layer(300,.65,200,(x,i)=>{
    const y = sin(i*32)*110-camera*.6;
    for (let j=0;j<12;j++) {
      const px = x+random(i*43+j)*172+sin(time*.5+j)*5;
      const py = y+random(i*49+j)*57;
      shape(`M${px} ${py}q7 -5 12 -1l4 -2v6l-4 -3q-6 4 -12 0`,"#063d4875");
    }
  });
  ctx.translate(0,-camera);
  layer(210,1,280,(x,i)=>{
    const world = i*210;
    const y = 198+sin(i*1.6)*54;
    const night = world>10500;
    if (night) {
      halo(x,-135,270,"#22c5c957");
      ctx.save();
      ctx.scale(1,-1);
      const roof = 213+sin(i*1.8)*73;
      rock(x,roof,1.45,"#071f31","#17515f");
      for (let j=0;j<9;j++) {
        const dx = x+j*23-89;
        const tip = roof-11-random(i+j)*61;
        stroke(`M${dx} ${roof}q-7 -26 0 ${tip-roof}`,"#347178",2);
        halo(dx,tip,26,"#58f1e590");
        oval(dx,tip,2.6,4,"#bcffe5");
      }
      ctx.restore();
    }
    rock(x,y,1.16,night ? "#0c3446" : "#10464b","#23716b");
    if (world<3500 && i!==0) {
      kelp(x,y,290+random(i+8)*226,i,"#094848","#49897a");
      kelp(x+55,y,146+random(i+8)*190,i+7,"#20675d","#81b585");
    }
    if ((world>=3500 && world<7400) || night || i%4===-1) {
      if (night) halo(x,y-48,150,"#4ef5e467");
      fan(x,y,1+random(i)*.45,i,night);
      fan(x-74,y+12,.58,i+1,night);
    }
    if (i%3===0) {
      for (let j=0;j<10;j++) {
        const rise = (time*13+j*31)%310;
        const px = x-96+sin(rise*.054+i)*6;
        ctx.globalAlpha = .6*sin(Math.PI*rise/310);
        const r = 1+random(j+i)*4;
        ctx.beginPath();
        ctx.arc(px,y-rise,r,0,Math.PI*2);
        ctx.strokeStyle = "#d9fff3";
        ctx.lineWidth = .8;
        ctx.stroke();
        oval(px-r*.35,y-rise-r*.45,.8,.8,"#ffffff");
      }
      ctx.globalAlpha = 1;
    }
    for (let j=0;j<9;j++) {
      const dx = x+j*15-62;
      const dy = y+random(i+j)*20;
      const h = random(i-j)*38;
      stroke(`M${dx} ${dy}q8 -21 0 ${-h}`,"#73b5a0",1);
      oval(dx,dy-h,3,5,j%3 ? "#78c5a5" : gold);
    }
  });
  layer(360,1,470,(x,i)=>{
    const shoal = i*360>=7200 && i*360<=10440;
    const count = shoal ? 49 : 7;
    for (let j=0;j<count;j++) {
      const k = i*71+j;
      const dx = 180+random(k)*(shoal ? 286 : 115);
      const y = sin(i*17)*129+sin(j)*random(k)*85;
      fish(x+dx,y,.42+random(k+12)*.75,k,light(i*360+dx,y));
    }
  });
  visitors(half);
  ctx.translate(0,camera);
  layer(155,1.28,270,(x,i)=>{
    const y = 282+sin(i*1.9)*63-camera*1.22;
    rock(x,y,1,dark,"#11474b");
    if (i%3) kelp(x,y,100+random(i+22)*185,i,dark,"#185555");
    if (i%4===1) fan(x,y,.74,i,i>84);
  });
  layer(134,.8,45,(x,i)=>{
    for (let j=0;j<23;j++) {
      const k = i*53+j;
      const px = x+random(k)*134+sin(time*.32+k)*9;
      const y = random(k+8)*800-390-camera*.8+sin(time*.43+k)*12;
      oval(px,y,.65+random(k+2)*1.6,1.25,"#fff8ca86");
    }
  });
  ctx.translate(0,offset-22*size+sin(time*1.4)*3);
  jelly(size);
  ctx.setTransform(1,0,0,1,0,0);
}

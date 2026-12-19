const views = [
  "Cherry blossoms lean over the bend.",
  "Moss cushions a garden of stones.",
  "A frog peeks over the water’s edge.",
  "Bamboo shades the stream.",
  "A little waterfall spills into sunlight.",
  "Petals gather in a quiet pool.",
  "A wooden footbridge spans the stream.",
  "Dragonflies hover over the reeds.",
  "Fish slip through the shallows.",
  "Two silver steps lead into a pool.",
  "A frog rests among the ferns.",
  "Sunlight returns through the trees.",
];
const spacing = 900;
const circuit = views.length*spacing;
const drops = [4*spacing,9*spacing-100,9*spacing+100];
const wrap = x => (x%circuit+circuit)%circuit;
const angle = x => x*Math.PI*2/circuit;
const bell = x => Math.abs(x)<1 ? (1-x*x)**2 : 0;
const rockSide = i => i%2 ? -1 : 1;
let steering = 0;

const route = {
  automatic: true,
  soundKey: "wander.paper-boat.sound",
  soundError: "River sounds unavailable.",
  help: "Hold ← or → to steer. Space pauses or resumes.",
  stillHelp: "← and → change view. Space shows the next bend.",
  move(delta) {
    steering = Math.max(-1,Math.min(1,steering+delta/80));
  },
  start(value) {
    if (!motion.matches) return;
    position = wrap((Math.round(position/spacing)+value)*spacing);
    steering = 0;
  },
  action() { this.start(1); },
  reset() { steering = 0; },
  update(dt) {
    position = (position+36*dt)%circuit;
    return true;
  },
  render() {
    // Start turning upstream of the stone to clear its near face in perspective.
    const i = Math.round((position-80)/300);
    const near = i%36 ? bell((position-80-i*300)/150) : 0;
    const limit = .56-(steering*rockSide(i)>0 ? .4*near : 0);
    const lateral = limit*Math.sin(steering*Math.PI/2);
    const dip = Math.max(...drops.map(x=>bell((position-x)/48)));
    const falls = Math.max(...drops.map(x=>bell((position-x)/210)));
    tracks[0].volume = .28+.16*falls;
    const label = motion.matches ? "Next view" : paused ? "Resume" : "Pause";
    if (actionButton.textContent!==label) actionButton.textContent = label;
    buttons.forEach(button => {
      const left = Number(button.dataset.row)<0;
      const name = motion.matches ? left ? "Previous view" : "Next view" : left ? "Steer left" : "Steer right";
      if (button.ariaLabel!==name) button.ariaLabel = name;
    });
    const index = Math.round(position/spacing);
    const offset = position-index*spacing;
    describe(offset>240 || offset< -360 ? "The current follows a bend." : views[index%views.length]);
    paint(lateral,dip);
  },
};

const pine = "#19453e";
const cream = "#fff2cc";
const red = "#db4c2b";
const frond = new Path2D("M0 0Q-14-2-19-14Q-3-11 0 0Q5-15 20-16Q14-5 0 0Z");
const petal = new Path2D("M0 0Q-9-5-3-11L0-9 2-12Q9-6 0 0");

function stroke(d,color,width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(d));
}

function hills(width,phase) {
  wash(0,346,"#e2efe0","#ffefd3","#ffda9d");
  const sun = width/2+Math.min(width*.235,285);
  oval(sun,264,37,37,red);
  for (let i=0;i<16;i++) {
    const x = width*random(i)+28*Math.sin(i+phase);
    oval(x,250+random(i+3)*60,30+random(i+7)*90,1.4,cream+"99");
  }
  for (let j=0;j<3;j++) {
    ctx.beginPath();
    ctx.moveTo(0,340);
    for (let x=0;x<=width+3;x+=3) {
      const t = (x-width/2)*.011+Math.sin(phase*3+j)*.7+4*j;
      const y = 293+j*19+13*Math.cos(t)+9*Math.sin(2*t)+4*Math.cos(5*t)
        -Math.min(1,Math.abs(x-width/2)/500)*j*22-random(x)*5;
      ctx.lineTo(x,y);
    }
    ctx.lineTo(width,340);
    ctx.fillStyle = ["#c2bb95","#8da48a","#507f70"][j];
    ctx.fill();
  }
  for (let x=0;x<width;x+=9) {
    const size = Math.min(1,Math.abs(x-width/2)/360)*(.25+.74*random(x+6));
    ctx.save();
    ctx.translate(x,337);
    ctx.scale(size,size);
    shape("M-3 0L-3-14-25-10-9-34-19-29-6-53-13-49 0-91 12-51 8-53 20-30 11-35 25-11 3-14 3 0Z","#366758");
    ctx.restore();
  }
  wash(280,338,"#ffe7b900","#ffe7b9ba");
}

function stone(x,y,size,seed) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  oval(0,2,63,8,"#092e3388");
  shape("M-54-3L-45-24-20-39 9-41 41-29 54-7 44 2 17 6-34 4Z","#203e39");
  shape("M-54-3L-45-24-20-39 9-41 1-24-18-15-23 0Z","#65786a");
  shape("M-18-15L1-24 34-28 15-15 9 2-24 0Z","#405750");
  shape("M-54-3L-43-21-19-16-37-15M21-18L37-25 46-11 35-18Z","#9a9975");
  shape("M-49-20Q-38-44-13-42Q22-51 44-27L34-28 27-16 24-23 7-22 1-12-5-23-23-19-27-13-30-20Z","#567535");
  shape("M-48-24Q-35-44-13-42Q13-51 38-32L19-34 1-28-14-31-29-23Z","#aab649");
  for (let j=0;j<14;j++) {
    const u = random(seed*23+j)*72-36;
    oval(u,-40+u*u*.011+random(j)*10,random(j+2)*5+1,2,j%3 ? "#819e39" : "#dfce69");
  }
  stroke("M-66 0Q-49 9-12 8M1 9Q47 9 62 1","#cde8bcbb",1.5);
  ctx.restore();
}

function fern(x,y,size,side) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(side*size,size);
  for (let i=-2;i<3;i++) {
    ctx.save();
    ctx.rotate(i*.46);
    ctx.scale(.8,1-Math.abs(i)*.12);
    stroke("M0 0Q-7-51 24-83","#819541",2);
    for (let j=0;j<10;j++) {
      const t = j/10;
      const u = 38*t*t-14*t;
      const v = 19*t*t-102*t;
      ctx.save();
      ctx.translate(u,v);
      ctx.rotate(.72*t);
      ctx.scale(1-t*.55,1-t*.55);
      ctx.fillStyle = i%2 ? "#72963d" : "#a8b94f";
      ctx.fill(frond);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}

function frog(phase) {
  const look = Math.sin(phase*56);
  ctx.translate(0,-37-2*look);
  oval(0,1,24,5,ink);
  for (const side of [-1,1]) {
    oval(side*15,-4,9,8,"#557a2d");
    oval(side*11,-17,7,8,"#aec445");
    oval(side*11,-18,5,5,ink);
    oval(side*11+look,-20,1.5,1.5,cream);
  }
  oval(0,-8,18,10,"#92ab34");
  oval(0,-4,13,6,"#efdf95");
  stroke("M-11-8Q0-4 11-8",pine,1.5);
  for (const x of [-12,12]) oval(x,1,5,3,"#a8bf4d");
}

function bamboo(x,y,size) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  for (let i=-2;i<=2;i++) {
    ctx.save();
    ctx.translate(i*22,0);
    ctx.rotate(i*.09);
    for (let j=1;j<=6;j++) {
      ctx.translate(0,-33);
      shape("M-5 0H5V32H-5Z",pine);
      shape("M-3 0H0V32H-3Z","#789246");
      if ((j+i)%3===0) shape("M0 0Q17-33 42-31Q18-22 0 0Q25-19 59-6Q26-7 0 0Q29-7 43 15ZM0 0Q-27-27-54-20Q-27-17 0 0Q-30-14-46 6Z","#426935");
    }
    ctx.restore();
  }
  ctx.restore();
}

function branch(x,y,size,side,blossom,phase) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size*side,size);
  shape("M-30 45L33-2 74-23 137-38 195-30 271-58 199-24 241-10 188-19 135-29 82-10 49 9-6 80Z","#422f28");
  shape("M55 0L110-5 157 19 201 25 149 24 105 0 67 11M108-27L149-72 153-92 155-69 121-27M204-29L252-22 311-36 252-17Z","#422f28");
  shape("M-11 34L34 0 78-18 29 9 7 28M85-14L136-36 181-28 136-32Z","#9d6841");
  for (let i=0;i<28;i++) {
    const u = random(i+3+side)*268+15;
    const v = (i%3===0 ? 8 : -42)+(random(i+side)*53-26)+4*Math.sin(phase*13+i);
    const color = blossom ? ["#ba6760","#f19c88","#ffc4a4","#ffe0bd"] : ["#18463a","#356236","#739435","#abb447"];
    for (let j=0;j<19;j++) {
      const a = u+random(i*25+j)*62-31;
      const b = v+random(i*37+j)*35-18;
      oval(a,b,3+random(j)*10,3+random(i+j)*6,color[Math.floor(j/5)]);
    }
    if (blossom) {
      ctx.save();
      ctx.translate(u,v+15);
      ctx.fillStyle = "#ffdfc8";
      for (let j=0;j<5;j++) {
        ctx.rotate(Math.PI*2/5);
        ctx.fill(petal);
      }
      oval(0,0,3,3,"#c45442");
      ctx.restore();
    }
  }
  ctx.restore();
}

function paperBoat(x,y,size,phase,dip) {
  ctx.save();
  ctx.translate(x,y+dip*12+Math.sin(phase*75)*2);
  ctx.scale(size,size);
  for (let i=0;i<4;i++) {
    const t = (position/108+i/4)%1;
    ctx.globalAlpha = (1-t)*.65;
    ctx.beginPath();
    ctx.ellipse(0,5+t*18,64+t*55,6+t*12,0,0,2*Math.PI);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = cream;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  oval(0,3,64,7,"#10403eb0");
  shape("M-55 5L-81 29 4 17 78 28 54 4Z","#fff2cc46");
  ctx.rotate(Math.sin(phase*57)*.035+steering*.055+dip*.12);
  shape("M-91-39L-10-26 90-43 50 0-54 0Z","#ba8056");
  shape("M-91-39L-8-20 90-43 22-13-31-14Z","#824931");
  shape("M-57-10L-6-72 55-12Z","#fff7dc");
  shape("M-6-72L9-17 55-12Z","#d3ae7c");
  shape("M-91-39L-2-15 90-43 52 0-54 0Z","#ffdfa7");
  shape("M-91-39L-2-15-54 0ZM-54 0L90-43 52 0Z","#fff8dd");
  shape("M-54 0L-2-15 90-43 3-12Z","#e0b07b");
  oval(40,-17,7,7,red);
  stroke("M-53 0H52","#b78050",1.5);
  ctx.restore();
}

function bridge({x,y,h}) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(h/300,Math.min((y-253)/190,h/285,1.65));

  for (const side of [-1,1]) {
    ctx.save();
    ctx.scale(side,1);
    shape("M234-96H250V6H234ZM294-92H312V2H294Z","#503526");
    shape("M240-93H245V0H240Z","#be7041");
    ctx.restore();
  }
  shape("M-340-87Q0-157 340-87V-63Q0-130-340-63Z","#492f26");
  shape("M-340-87Q0-157 340-87V-79Q0-147-340-79Z","#dd9f60");
  stroke("M-340-135Q0-205 340-135M-340-115Q0-185 340-115","#904128",6);
  for (let i=-8;i<=8;i++) {
    ctx.save();
    ctx.translate(i*41,-175+i*i*.54);
    shape("M-5-7H5V59H-5Z","#713021");
    shape("M-6-10H6V-3H-6Z",ink);
    ctx.restore();
  }
  ctx.restore();
}

function waterfall({x,y,h},phase) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(h/300,h/300);
  shape("M-316-14Q0-5 316-14V14H-316Z","#42867a");
  for (let i=-36;i<=36;i++) {
    const u = i*8.6;
    const v = 12+Math.sin(phase*120+i)*4;
    oval(u,v,13,random(i+42)*6+3,"#f1f8d5ca");
    stroke(`M${u}-12q-6 12 0 ${v+12}`,i%3 ? "#cdf7dcbb" : "#75cabe",3+random(i)*5);
  }
  ctx.restore();
}

function paint(lateral,dip) {
  const width = canvas.clientWidth/canvas.clientHeight*800;
  ctx.setTransform(canvas.width/width,0,0,canvas.height/800,0,0);
  const phase = angle(position);
  const radius = Math.min(430,width*.345);
  const centre = width/2;
  const boatSize = Math.min(1.12,radius/300);
  // Project a distance ahead onto the same stream for the banks, rocks and boat.
  function stream(d) {
    const depth = Math.exp(-d/240);
    const t = angle(position+d);
    const h = radius*depth**.66*(1+.07*Math.sin(t*21));
    const bend = .2*Math.sin(t*9)+.11*Math.sin(t*16);
    const x = centre+h*bend-radius*.2*Math.sin(phase*9);
    return {x,y:328+120*depth,h};
  }
  const boat = stream(0);
  hills(width,phase);
  wash(328,800,"#ffe7b0","#80b9a2","#398f85","#20706b","#194c48","#103433");
  // Work from the far bank towards the viewer. Wrap only the seed, never screen coordinates.
  function along(step,offset,draw) {
    for (let i=Math.floor((position+970-offset)/step);i*step+offset>position-525;i--) {
      const d = i*step+offset-position;
      const point = stream(d);
      if (point.y>1020) continue;
      ctx.globalAlpha = Math.min(1,(970-d)/320,(1020-point.y)/180);
      draw(point,wrap(i*step)/step);
    }
    ctx.globalAlpha = 1;
  }
  along(6,0,({x,y,h},i)=>{
    const u = x+(random(i)*2-1)*h;
    const r = (random(i+21)*.045+.007)*h;
    oval(u,y,r,r*.44,"#113e402b");
    oval(u,y-r*.13,r*.84,r*.29,i%3 ? "#bad28030" : "#e4ae7038");
    oval(u+Math.sin(phase*60+i)*6,y+3,h*random(i+17)*.09,.9,"#d1ebbd85");
  });
  const reach = bell((position-8*spacing)/420);
  if (reach) {
    ctx.globalAlpha = reach;
    for (let i=0;i<6;i++) {
      ctx.save();
      ctx.translate(boat.x+radius*.67*Math.sin(i+phase*12),416+Math.cos(i*5+phase*20)*59);
      ctx.scale(boatSize,boatSize);
      ctx.rotate(.55*Math.cos(i+phase*37));
      shape("M0-27Q16-18 2 12L9 24 0 20-9 24-2 12Q-15-16 0-27Z",i%2 ? "#cb542aba" : "#195451a0");
      oval(0,-14,5,7,"#ffdf9377");
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  for (const d of drops) {
    const point = stream(d-position);
    if (point.y<900 && point.y>329) waterfall(point,phase);
  }
  for (const side of [-1,1]) {
    const edge = side<0 ? 0 : width;
    for (let j=0;j<3;j++) {
      ctx.beginPath();
      ctx.moveTo(edge,328);
      for (let d=1200;d>=-380;d-=8) {
        const {x,y,h} = stream(d);
        const u = x+side*h*(.89+j*.09+.044*Math.sin(angle(position+d)*47+side));
        ctx.lineTo(u,y);
      }
      ctx.lineTo(edge,940);
      ctx.fillStyle = ["#184f4b77","#153e39","#537438"][j];
      ctx.fill();
    }
    // Low wooded slopes break up the far waterline on wider stretches.
    for (let j=0;j<36;j++) {
      const t = j/36;
      const u = centre+side*(radius*.08+t*centre);
      const rise = Math.min(1,t*3);
      const y = 332+rise*(18+13*Math.sin(t*7+phase*6+side));
      const size = rise*(.35+random(j+side)*.65);
      oval(u,y,centre*.05+size*15,4+18*size,"#426839");
      oval(u,y-12*size,centre*.045+size*12,4+14*size,j%2 ? "#729043" : "#899e4f");
      oval(u,y-21*size,centre*.042+size*12,2+8*size,"#a4af55");
      if (j%5===0) {
        ctx.save();
        ctx.translate(u,y);
        ctx.scale(side*size*.72,size*.78);
        shape("M-6 0L-2-49-33-76-3-58 3-99 5-57 28-83 8-47 8 0Z","#3f5136");
        for (let k=0;k<15;k++) {
          const a = random(k+j*17)*86-43;
          const b = -91+random(k*5+j)*35;
          oval(a,b,13+random(k)*13,10+random(k+j)*6,k%3 ? "#36644a" : "#547e43");
          oval(a,b-8,16,6,"#82a049");
        }
        ctx.restore();
      }
    }
    along(30,0,({x,y,h},i)=>{
      const u = x+side*h*(1+random(i+side)*.18);
      const size = h/350;
      oval(u+side*h*.36,y-14*size,h*.59,23*size,"#264f3a");
      oval(u+side*h*.34,y-22*size,h*.49,18*size,i%3 ? "#729339" : "#a5ac46");
      stone(u,y,size*(.4+random(i+7)*.8),i+side);
      ctx.save();
      ctx.translate(u+side*h*.19,y-22*size);
      ctx.scale(side*size,size*(.35+random(i+9)*.78));
      shape("M-37 0Q-42-37-65-58Q-29-44-17-12Q-27-67-18-88L-6-27Q0-79 32-105Q13-65 12-29Q35-70 64-63Q30-44 27 0Z",i%2 ? pine : "#3e6938");
      if (i%4===0) {
        stroke("M-4 0Q-15-59-41-76M0 0Q-10-88 12-105",pine,3);
        oval(-41,-76,5,13,"#913f27");
        oval(12,-105,5,13,"#bb572f");
      }
      ctx.restore();
    });
    along(150,0,({x,y,h},i)=>{
      const u = x+side*h*1.17;
      if (i>=16 && i<=21) bamboo(u,y-7,h/365);
      else if (i%2 || (i>=58 && i<=62)) fern(u,y-8,h/430*(i>=58 && i<=62 ? 1.65 : .93),side);
    });
  }
  wash(262,394,"#ffebc500","#ffebc585","#ffdf9a00");
  along(300,120,({x,y,h},i)=>{
    if (!i) return;
    const u = x+rockSide(i)*h*.77;
    const size = h/260;
    stone(u,y,size,i);
    if (i===6 || i===30) {
      ctx.save();
      ctx.translate(u,y);
      ctx.scale(size,size);
      frog(phase);
      ctx.restore();
    }
  });
  const pool = bell((position-5*spacing)/510);
  for (let i=0;i<(pool ? 94 : 27);i++) {
    const t = (position/900+random(i))%1;
    const {x,y,h} = stream(480-810*t);
    ctx.save();
    ctx.globalAlpha = Math.min(1,t*9,(1-t)*9)*(i<27 ? 1 : pool);
    ctx.translate(x+(random(i+38)-.5)*h*1.52+12*Math.sin(phase*19+i),y);
    ctx.rotate(i+phase*14);
    const size = Math.min(1.25,h/400);
    ctx.scale(size,size*.64);
    ctx.fillStyle = i%2 ? "#ffb397" : "#fff3d3";
    ctx.fill(petal);
    ctx.restore();
  }
  const crossing = stream(6*spacing+135-position);
  if (crossing.y>330 && crossing.y<900) oval(crossing.x,crossing.y,crossing.h,crossing.h*.06,"#132f3566");
  paperBoat(boat.x+boat.h*lateral,boat.y,boatSize,phase,dip);
  if (crossing.y<1110 && crossing.y>329) {
    ctx.globalAlpha = Math.min(1,(crossing.y-329)/9);
    bridge(crossing);
    ctx.globalAlpha = 1;
  }
  const insects = bell((position-7*spacing)/400);
  if (insects) {
    for (let i=0;i<3;i++) {
      ctx.save();
      ctx.globalAlpha = insects;
      ctx.translate(centre+radius*.75*Math.sin(i*2+phase*17),382+38*Math.sin(i*8+phase*42));
      ctx.scale(boatSize,boatSize);
      ctx.rotate(Math.sin(i+phase*12));
      oval(0,0,3,21,red);
      oval(0,-19,4,4,ink);
      for (const side of [-1,1]) {
        oval(17*side,-11,16,4,cream+"cc");
        oval(14*side,-3,13,3,cream+"cc");
      }
      ctx.restore();
    }
  }
  const bloom = (1+Math.cos(phase))*.5;
  for (const side of [-1,1]) {
    const x = side===1 ? 0 : width;
    const season = Math.cos(phase+side*.36)-.34;
    const spread = Math.min(1,Math.abs(season)*2);
    const size = Math.min(1.5,width/1090,Math.max(.51,(centre-252)/328))*(side===1 ? 1 : .76);
    const inset = (spread-1)*size*340;
    branch(x+side*inset,253+21*Math.sin(phase*4+side),size,side,season>0,phase);
  }
  for (let i=0;i<23;i++) {
    const t = (position/450+random(i))%1;
    ctx.save();
    ctx.globalAlpha = bloom*Math.min(1,t*9,(1-t)*8);
    ctx.translate(width*random(i+17)+32*Math.sin(t*8+i),202+t*340);
    ctx.rotate(t*7+i);
    ctx.fillStyle = i%2 ? "#fff2cc" : "#f8907c";
    ctx.fill(petal);
    ctx.restore();
  }
  wash(486,800,"#10333400","#103334dd","#102a2a");
}

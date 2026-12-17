const views = [
  "Red maples frame the rice fields.",
  "Sheaves dry beside a farmhouse.",
  "A wooden bridge crosses the river.",
  "A scarecrow stands among the rice.",
  "Persimmons hang beneath the eaves.",
  "White egrets wade in the paddies.",
  "A gate marks the mountain path.",
  "A waterwheel turns beside the mill.",
  "A little boat rests by the second bridge.",
  "Geese pass above the rooftops.",
  "Straw stacks catch the afternoon sun.",
  "Scarlet leaves drift over the road.",
];
const spacing = 1200;
const circuit = spacing * views.length;
const bridges = [2, 8];
const span = 320;
const radius = 27;
const bridgeEdge = x => Math.min(...bridges.map(i =>
  Math.abs(wrap(x-i*spacing+circuit/2,circuit)-circuit/2))) - span;
const wrap = (x, size) => (x % size + size) % size;
let ring = 0;
let wheel = 0;
let audio;
let gravel;
let boards;
let bell;

// A short loop of filtered grit, hollow plank impacts, or one brass strike.
function waveform(kind) {
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, rate*2, rate);
  const samples = buffer.getChannelData(0);
  let grit = 0;
  let roll = 0;
  const smoothing = 1 - Math.exp(-2*Math.PI*700/rate);
  for (let i=0; i<samples.length; i++) {
    const t = i/rate;
    if (kind === "bell") {
      samples[i] = Math.min(1,t*240)*Math.exp(-3.7*t)*(.12*Math.sin(5400*t)
        + .055*Math.sin(5432*t) + .038*Math.sin(13200*t));
    } else if (kind === "boards") {
      const beat = t % .25;
      samples[i] = Math.exp(-29*beat)*(.09*Math.sin(820*beat)+.035*Math.sin(1670*beat));
    } else {
      // Two low-pass stages soften the tyre noise without sharp gravel bursts.
      grit += smoothing*(Math.random()-.5-grit);
      roll += smoothing*(grit-roll);
      const fade = Math.min(1, t*200, (samples.length-1-i)*200/rate);
      samples[i] = roll*.23*fade;
    }
  }
  return buffer;
}

const buffers = {};
function voice(kind) {
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = buffers[kind] ??= waveform(kind);
  source.loop = kind !== "bell";
  gain.gain.value = source.loop ? 0 : 1;
  source.connect(gain).connect(audio.destination);
  source.start();
  return { source, gain: gain.gain };
}

const route = {
  soundKey: "wander.autumn.sound",
  soundError: "Ride sounds unavailable.",
  help: "Hold ← or → to pedal. Space rings the bell.",
  stillHelp: "Tap ← or → for a still view. Space rings the bell.",
  move(delta) {
    position = wrap(position + 2*delta, circuit);
    // Keep spoke and crank angles continuous across the landscape seam.
    wheel += 2*delta/radius;
    distance += Math.abs(delta)*2;
  },
  start(value) {
    if (motion.matches) {
      ring = 0;
      position = wrap((Math.round(position/spacing)+value)*spacing, circuit);
    }
  },
  action() { ring = 1; },
  reset() {
    this.silence();
    wheel = ring = 0;
  },
  settle() {
    ring = 0;
    this.silence();
  },
  play(strike) {
    const rolling = !motion.matches && (direction || speed);
    if (!strike && !rolling) return;
    audio ??= new AudioContext();
    const ready = audio.resume();
    if (rolling) {
      gravel ??= voice("gravel");
      boards ??= voice("boards");
    }
    if (strike) {
      bell?.source.stop();
      bell = voice("bell");
    }
    return ready;
  },
  silence() {
    for (const track of [gravel, boards, bell]) track?.source.stop();
    gravel = boards = bell = undefined;
  },
  update(dt) {
    ring = Math.max(0,ring-dt*1.6);
    if (gravel && boards) {
      const pace = Math.abs(speed);
      const edge = bridgeEdge(position);
      const wood = Math.max(0,Math.min(1,.5-edge/96));
      gravel.gain.setTargetAtTime(pace*(1-wood),audio.currentTime,.025);
      boards.gain.setTargetAtTime(pace*wood,audio.currentTime,.025);
      boards.source.playbackRate.value = .45+.55*pace;
      if (!speed && !direction) {
        gravel.source.stop();
        boards.source.stop();
        gravel = boards = undefined;
      }
    }
    return ring > 0;
  },
  render() {
    const index = Math.round(position/spacing);
    const between = Math.abs(position-index*spacing)>span;
    describe((between ? "The road winds through golden fields." : views[index%views.length])
      + (ring ? " Ding!" : ""));
    paint();
  },
};

const red = "#c43a20";
const straw = "#ffda80";
const pine = "#25413a";
const rect = (x,y,w,h,color) => {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
};

function stroke(d,color,width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(d));
}

// Tile each depth at a whole number of repeats per lap.
function layer(half,rate,size,margin,draw) {
  const offset = position*rate;
  for (let i=Math.floor((offset-half-margin)/size); i*size-offset<half+margin; i++) {
    draw(wrap(i,circuit*rate/size),i*size-offset);
  }
}

function valley(width) {
  wash(0,800,"#f7ecd5","#ffd691","#b66537","#193731");
  const sun = width*.74;
  oval(sun,289,49,49,"#e45127");
  for (let j=0;j<3;j++) {
    const length = 1200*(j+1);
    const offset = position*length/circuit;
    ctx.beginPath();
    ctx.moveTo(-3,436);
    for (let i=Math.floor(offset/2)*2;i<offset+width+4;i+=2) {
      const t = i*Math.PI/600+j*8;
      const y = 349+j*29+32*Math.sin(2*t)+17*Math.cos(5*t)+7*Math.cos(12*t)
        + 3*Math.sin(39*t)+random(i%1200)*(j+1)*3;
      ctx.lineTo(i-offset,y);
    }
    ctx.lineTo(width+4,436);
    ctx.fillStyle = ["#c59073","#8c8570","#49665a"][j];
    ctx.fill();
    wash(329+j*31,440,"#ffdd9e00","#ffdd9eaa");
  }
  ctx.save();
  ctx.translate(width/2,0);
  layer(width/2,1/3,24,40,(i,x) => {
    const h = 17+random(i)*23+16*Math.sin(i/6);
    rect(x,416,25,11,"#486152");
    oval(x,417-h*.25,19,h*.65,i%5 ? "#55634b" : "#915133");
    if (i%3) {
      ctx.save();
      ctx.translate(x,425);
      ctx.scale(.6,h/38);
      shape("M-23 0L-8-22-17-19-4-42-9-39 0-67 13-34 7-37 21-14 11-17 24 0Z","#36544a");
      ctx.restore();
    }
  });
  ctx.restore();
}

function maple(x,y,size,gold) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-20 1Q-1-37-15-110L-53-145-90-158-48-151-21-131-38-197-12-139 10-199-4-123 10-86 49-139 58-181 57-143 109-174 57-132 13-65 10-8 32 1Z","#422f28");
  shape("M-10-113L1-76-3-15-7-65-25-114M33-107L84-146 57-120Z","#895032");
  const colors = gold ? ["#ac4921","#dd7720","#ec9b23","#ffc344"] : ["#852c20","#ad311c","#d5421c","#ec6222"];
  for (const [px,py,r] of [[-89,-159,57],[91,-164,54],[18,-207,66],[-45,-202,58],[71,-206,48],[-3,-247,51],[-76,-120,30],[87,-114,37]]) {
    for (let i=0;i<48;i++) {
      const a = i*2.4;
      const b = Math.sqrt(random(i+px))*r;
      const dx = Math.cos(a)*b;
      const dy = Math.sin(a)*b*.61;
      const w = r*(.12+random(i+py)*.29);
      oval(px+dx,py+dy,w,w*.64,colors[Math.floor(Math.max(0,1.5-dy/r*2+random(i)-.5))]);
    }
    for (let i=0;i<56;i++) {
      const dx = (random(i+py)-.5)*r*2.5;
      const dy = (random(i+px)-.5)*r*1.55;
      oval(px+dx,py+dy,1+random(i)*3,1.4,i%6 ? colors[2] : straw);
    }
  }
  ctx.restore();
}

function farm(x,y,size,fruit) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  oval(0,0,97,5,"#7f582b");
  rect(-80,-60,160,60,"#783e26");
  rect(-77,-51,154,38,"#ffda93");
  for (let j=-75;j<=75;j+=5) rect(j,-51,2,51,j%25 ? "#9c603a" : ink);
  rect(-17,-46,34,46,ink);
  rect(-14,-44,28,21,"#476556");
  rect(-1,-44,2,21,ink);
  shape("M-106-54Q-84-58-53-98H47Q70-65 106-54L90-47H-91Z",pine);
  shape("M-106-54Q-69-66-53-98H47L-5-67 77-55Z","#586354");
  shape("M-60-101H53V-96H-60M-108-55Q0-60 108-55L94-50H-97M-88-8H88V0H-88Z");
  for (let i=-9;i<=9;i++) {
    stroke(`M${i*5} -95l${i*4} 38`,"#273c36",1.3);
    if (fruit && Math.abs(i)>2) {
      for (let j=0;j<4;j++) oval(i*8,j*7-46,3.8,4,"#e8531f");
    }
  }
  ctx.restore();
}

function landmark(i,x) {
  ctx.save();
  ctx.translate(x,457);
  if ([0,1,4,7,9].includes(i)) {
    farm(-115,0,i===0 ? .8 : 1,i===4);
    if (i===9 || i===0) farm(-245,-6,.62,false);
  }
  if (i===7) {
    ctx.save();
    ctx.translate(-103,-26);
    ctx.rotate(position*Math.PI/360);
    stroke("M-32 0a32 32 0 1 0 64 0a32 32 0 1 0-64 0","#482e20",6);
    for (let j=0;j<12;j++) {
      rect(-2,-34,4,35,ink);
      rect(-4,-36,8,6,"#995329");
      ctx.rotate(Math.PI/6);
    }
    ctx.restore();
  }
  if (i===6) {
    shape("M-145 0l6-118h10l-2 118M-62 0l-6-118h-10l2 118M-154-94h101v7h-101M-169-122q60 8 130 0l-9 12h-111Z",red);
    shape("M-174-127q60 8 140 0l-5 7q-60 7-130 0Z");
  }
  if (i===3) {
    shape("M-108 0v-85h4V0M-148-67h84v4h-84");
    shape("M-120-71h28l25 6-4 14-22-5 7 28-43-4 9-24-20 7-5-15Z","#335053");
    oval(-106,-79,10,12,straw);
    shape("M-128-83l22-12 22 12M-119-72h28l-5 6-25 2Z",red);
  }
  if (i===5) {
    for (const dx of [-130,-87,96]) {
      ctx.save();
      ctx.translate(dx,10);
      rect(0,-18,1,20,ink);
      oval(0,-18,13,6,"#fffae4");
      stroke("M8-18Q15-21 9-29Q5-40 15-38","#fffae4",4);
      shape("M15-40l13 3-13 1Z");
      ctx.restore();
    }
  }
  if (i===10 || i===1) {
    for (let j=0;j<4;j++) {
      ctx.translate(39,0);
      shape("M28 0L45-52 62 0Z","#a45c29");
      shape("M27-22L45-56 57-24 47-27 44-21Z",straw);
      rect(38,-42,14,3,pine);
    }
  }
  if (i===9 || i===0) {
    for (let j=0;j<6;j++) {
      ctx.save();
      ctx.translate(-145+j*27,-171+Math.abs(j-2)*9);
      ctx.scale(1,.75+.45*Math.sin(position*Math.PI/90+j));
      shape("M-12-5Q-4-5 0-1Q6-7 12-6Q5-4 0 3Z",pine);
      ctx.restore();
    }
  }
  ctx.restore();
}

function crossing(x,boat) {
  ctx.save();
  ctx.translate(x,0);
  shape("M-320 800V492Q-312 445 45 438L-89 424H62L178 438Q290 447 320 493V800Z","#69958a");
  shape("M-294 800L-316 520Q-312 453 128 439Q-123 461-133 800Z","#96b5a0");
  for (let i=0;i<165;i++) {
    const y = random(i)*171;
    oval((random(i+7)-.5)*Math.min(606,355+y*5),454+y,random(i+2)*24,1,"#fff4bfaa");
  }
  if (boat) {
    shape("M64 452q46 7 92 0l-15 10H78ZM105 451v-38h2v38Z");
    shape("M104 415l-25 33h25Z","#fff1bf");
  }
  for (let j=-span;j<span;j+=80) {
    rect(j,524,13,216,ink);
    shape(`M${j} 532l80 77v14l-80-77Z`,"#653827");
    rect(j-3,466,8,50,"#613525");
    rect(j-5,463,12,5,"#db8e48");
  }
  rect(span-5,466,8,50,"#613525");
  rect(span-7,463,12,5,"#db8e48");
  rect(-span,472,span*2,6,"#743e24");
  rect(-span,472,span*2,2,straw);
  rect(-span,494,span*2,3,"#743e24");
  rect(-span,505,span*2,26,"#47291f");
  for (let j=-span;j<span;j+=20) {
    rect(j,505,19,17,j%40 ? "#be7540" : "#cd8e56");
    rect(j,505,19,2,straw);
    rect(j,521,19,4,"#82462a");
  }
  ctx.restore();
}

function bicycle() {
  ctx.save();
  ctx.translate(0,513);
  oval(0,1,86,4,"#391c1680");
  ctx.lineCap = "round";
  for (const x of [-43,43]) {
    ctx.save();
    ctx.translate(x,-radius);
    ctx.rotate(wheel);
    for (let i=0;i<16;i++) {
      stroke("M0 0V-26","#342e28aa",.9);
      ctx.rotate(Math.PI/8);
    }
    stroke("M-25 0a25 25 0 1 0 50 0a25 25 0 1 0-50 0",ink,4);
    stroke("M-23 0a23 23 0 1 0 46 0a23 23 0 1 0-46 0","#fbe7ad",1);
    oval(0,-21,2.4,2.4,straw);
    ctx.restore();
  }
  function leg(side) {
    const x = side*13*Math.cos(wheel/2);
    const y = -24+side*13*Math.sin(wheel/2);
    const dx = x+14;
    const dy = y+68;
    // Two equal leg segments meet at the forward knee.
    const bend = Math.sqrt(35**2/(dx*dx+dy*dy)-.25);
    stroke(`M-14-68L${x-dx/2+dy*bend} ${y-dy/2-dx*bend} ${x} ${y-4}`,ink,10);
    stroke(`M${x-4} ${y-3}h12`,"#492a1c",6);
    stroke(`M0-24L${x} ${y}h7`,ink,3);
  }
  leg(-1);
  stroke("M-43-27L-12-58 0-24-43-27M-11-55L31-51 0-24M43-27L26-68H17",ink,4);
  stroke("M-11-55L31-51 0-24-11-55","#c84322",2.5);
  stroke("M-24-62H-6M-63-58H-22",ink,5);
  shape("M31-65H61L56-46H35Z","#875129");
  for (let j=0;j<4;j++) rect(33+j,-63+j*4,26-2*j,2,straw);
  oval(33,-69,5,4,ink);
  oval(33,-71,4,2,straw);
  oval(0,-24,8,8,ink);
  leg(1);
  shape("M-35-63Q-25-91-12-106Q0-116 8-97L-2-75 7-63Z",ink);
  shape("M-33-68L-13-102-5-99-16-71Z","#36625a");
  stroke("M-5-99L6-78 24-68",pine,11);
  oval(25,-68,5,4,ink);
  oval(-2,-119,12,15,ink);
  shape("M-27-120L-2-138 25-122Q-2-116-27-120Z","#ab6027");
  shape("M-27-120L-2-138 14-124Z",straw);
  shape(`M5-106L-14-111Q-34 ${-117+Math.sin(wheel)*3}-60-96L-44-99-50-94Q-26-105-14-100L5-99Z`,red);
  if (ring) {
    ctx.translate(33,-69);
    ctx.globalAlpha = ring;
    const r = 1.6-ring*.6;
    ctx.scale(r,r);
    stroke("M6-12l5-9M12-6l11-3M-3-13l-2-9",ink,4);
    stroke("M6-12l5-9M12-6l11-3M-3-13l-2-9",straw,2);
  }
  ctx.restore();
}

function paint() {
  const width = canvas.clientWidth/canvas.clientHeight*800;
  ctx.setTransform(canvas.width/width,0,0,canvas.height/800,0,0);
  valley(width);
  const half = width/2;
  wash(423,507,"#dda044","#ffe076","#d18225");
  ctx.save();
  ctx.translate(half,0);
  layer(half,.5,6,20,(i,x) => {
    oval(x,425+random(i)*39,random(i+1)*8,.9,i%2 ? "#96502380" : "#ffeaaa");
  });
  layer(half,.5,600,350,(i,x) => {
    rect(x-300,437,601,5,"#c07e2c");
    rect(x-300,462,601,9,i===5 ? "#87a28a" : "#bf6e22");
    shape(`M${x} 426l-176 73h35Z`,"#95612d");
    landmark(i,x);
  });
  layer(half,.75,8,30,(i,x) => {
    const y = 472+random(i)*18;
    const lean = 6+random(i+5)*9;
    const stalk = i%3 ? "#ad6224" : "#dc8b22";
    stroke(`M${x} 503Q${x} ${y-8} ${x-lean} ${y+3}`,stalk,1.3);
    shape(`M${x} 503q0-12 11-21l-8 21Z`,stalk);
    oval(x-lean+2,y+2,3,1.8,i%2 ? straw : "#ffeab0");
    oval(x-lean,y+5,1.6,2.4,straw);
  });
  layer(half,1,spacing,700,(i,x) => {
    if (!bridges.includes(i)) {
      const gap = Math.min(390,half*.89);
      if (i!==5 && i!==10 && (half>320 || i===0 || i===11)) maple(x-gap,503,.72+random(i+8)*.21,i%3===1);
      if (i%3!==1) maple(x+gap,501,.48+random(i+1)*.34,i%2===0);
      if (i===11 || i===4 || half<310) maple(x+520,502,.84,false);
    }
  });
  rect(-half,501,width,299,pine);
  rect(-half,502,width,24,"#cf8a52");
  rect(-half,502,width,4,straw);
  layer(half,1,5,20,(i,x) => {
    oval(x,506+random(i)*18,random(i+5)*5,1,i%3 ? "#f7c77b" : "#89502d");
  });
  layer(half,1,spacing,span,(i,x) => {
    if (bridges.includes(i)) crossing(x,i===8);
  });
  bicycle();
  layer(half,1,30,90,(i,x) => {
    const fall = wrap(distance/570+random(i+3),1);
    const scatter = Math.max(0,1-Math.abs(x)/94);
    ctx.save();
    if (i%3) ctx.translate(x,519-random(i+9)*9-scatter**2*42*random(i+4));
    else {
      ctx.globalAlpha = Math.min(1,fall*10,(1-fall)*10);
      ctx.translate(x+28*Math.sin(fall*8),288+fall*224);
    }
    ctx.rotate(i+(i%3 ? scatter*3 : fall*4));
    shape("M0 5L-6 1-3 0-5-5-1-3 0-8 2-3 6-5 4 0 7 1Z",i%4 ? red : "#f9ad30");
    ctx.restore();
  });
  layer(half,1.5,15,60,(i,x) => {
    ctx.save();
    const bank = Math.min(1,Math.max(0,bridgeEdge(position+x)/68));
    ctx.translate(x,620);
    ctx.scale(bank,bank*(.48+random(i)*.75));
    shape("M-12 0Q-7-47-35-65Q-7-55-3-29Q-3-81 19-89Q2-60 7-27Q16-51 34-51L14 0Z",ink);
    ctx.restore();
  });
  ctx.restore();
  wash(527,800,"#102d2800","#102d28","#102d28");
}

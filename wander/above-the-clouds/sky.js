const views = [
  ["A waterfall disappears into mist.", "A lone pine floats at sunrise.", "A red kite rides the breeze."],
  ["A footbridge joins two crags.", "A red gate stands above the peaks.", "A second balloon sails past."],
  ["The river drops over a cliff.", "A windmill turns in the clouds.", "A flock crosses the open sky."],
  ["A fisherman rests on a bridge.", "A pagoda rises out of the mist.", "A kite trails two ribbons."],
  ["Water spills from a hanging garden.", "A maple catches the morning light.", "Two balloons drift together."],
  ["A narrow bridge spans the pass.", "Two pines shelter a cottage.", "Birds wheel over the ridge."],
  ["A silver fall feeds the clouds.", "A tower watches over the valley.", "A kite dances above the tower."],
  ["A rope bridge sways between rocks.", "A grove floats above the snow.", "Another balloon climbs slowly."],
];
const spacing = 900;
const circuit = views.length * spacing;
const turn = Math.PI * 2;
let height = 0;

const route = {
  automatic: true,
  vertical: true,
  soundKey: "wander.clouds.sound",
  soundError: "Wind unavailable.",
  help: "Hold ↑ or ↓ to change altitude. Space pauses or resumes.",
  stillHelp: "Tap ↑ or ↓ for altitude. Space shows the next view.",
  move(delta) {
    height = Math.max(-1, Math.min(1, height + delta / 126));
  },
  start(value) {
    if (motion.matches) height = Math.max(-1, Math.min(1, Math.round(height) + value));
  },
  action() {
    position = (Math.round(position / spacing) + 1) * spacing % circuit;
  },
  reset() { height = 0; },
  update(dt) {
    position = (position + dt * 36) % circuit;
    return true;
  },
  render() {
    // Ease to a horizontal tangent at both limits, without bouncing back.
    const altitude = Math.sin(height * Math.PI / 2);
    const label = motion.matches ? "Next view" : paused ? "Resume" : "Pause";
    if (actionButton.textContent !== label) actionButton.textContent = label;
    const width = canvas.clientWidth / canvas.clientHeight * 800;
    const gap = Math.min(260, width*.3);
    const level = Math.round(altitude);
    const levelOffset = level ? gap : -gap;
    const nearest = Math.round((position - levelOffset) / spacing);
    const index = nearest % views.length;
    const visible = Math.abs(nearest*spacing + levelOffset - position) < width/2;
    const between = ["Mist gathers in the valley.", "Clouds drift across the peaks.", "Clear sky above the clouds."];
    describe((visible ? views[index] : between)[level + 1]);
    paint(altitude, width, gap);
  },
};

const cream = "#fff1ce";
const vermilion = "#d8502c";
const pine = "#173f3b";

// Every layer traverses a whole number of tiles in one circuit.
function layer(width, count, rate, margin, draw) {
  const size = circuit * rate / count;
  const offset = position * rate;
  for (let i = Math.floor((offset-margin)/size); i*size-offset <= width+margin; i++) {
    draw((i%count+count)%count, i*size-offset);
  }
}

function peak(x, y, size, far) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-310 187L-206 104-168 96-116 56-94 62-44 17-28 21 0 0 31 25 46 20 85 60 97 55 130 90 154 86 274 158 320 280H-310Z",far ? "#b9b8a0" : "#6b9386");
  shape("M0 0L31 25 46 20 85 60 97 55 130 90 154 86 274 158 303 230 117 189 52 115 77 165-17 112 18 105-21 73-3 65-19 52Z",far ? "#9ba99a" : "#45746e");
  shape("M-182 131L-93 72-114 105-46 44-86 105-63 95-136 167-114 124Z",far ? "#d7c6a9" : "#91aa90");
  shape("M-116 56L-94 62-44 17-28 21 0 0 31 25 46 20 85 60 97 55 130 90 89 71 94 82 48 47 56 65 21 31 31 55 1 17-23 56-18 34-67 81-46 44-97 81Z",far ? "#f5dfbd" : "#fff0cd");
  shape("M0 0L31 25 46 20 85 60 49 32 57 47 21 31 31 55 1 17-23 56Z","#d2d3bb");
  ctx.restore();
}

function cloud(x,y,size,shade) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-212 7Q-184-1-129-2Q-123-22-99-18C-96-42-66-51-47-36C-39-95 48-93 50-37Q83-49 94-19Q114-24 124-9L209-6 153 0 252 5Q160 10 69 11L115 17-107 16-67 10Z",shade);
  shape("M-149 2L-116-4Q-105-24-77-16Q-73-41-48-36Q-25-65 9-44Q35-36 33-9Q13-42-14-26Q-30-13-20-4L-39-7Q-60-17-76 0Z","#fffae650");
  shape("M-98 17L-175 22-34 21M64 24L168 17 203 21Z",shade);
  ctx.restore();
}

function tree(x,y,size,color) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-7 0Q15-9-9-38L-22-45-7-40 1-59 2-38 12-29 31-37 14-24 9-2 22 0Z",pine);
  for (const [px,py,r] of [[-26,-40,21],[26,-33,23],[0,-58,26],[-22,-24,14]]) {
    oval(px,py,r,r*.39,color);
    oval(px+4,py-5,r*.64,r*.35,color);
    oval(px-7,py-4,r*.56,r*.32,color);
  }
  ctx.restore();
}

function rock() {
  shape("M-83 0L-64 20-52 18-31 50-13 43 2 75 13 51 24 55 39 22 52 30 81 0Z","#406862");
  shape("M-83 0L-62 17-52 14-31 50-42 9-18 25-12 16 2 75 13 51 6 19 24 55 39 22 52 30 81 0Z","#224a45");
  shape("M-87 1Q-66-13-41-8Q-21-19 1-10Q48-18 85 0L53 5 38 3 19 8-25 5-44 8Z","#658451");
  shape("M-87 1Q-62-14-41-8Q-19-20 1-10Q48-18 85 0L46-6 22-3-12-7-36-3Z","#c0b669");
  shape("M-49 3L-43 27-43 11-35 22-36 4M39 2L44 29 47 5",pine);
}

function island(i,x,y,size,phase) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  rock();
  if (i === 0 || i === 4 || i === 7) {
    tree(-4,-9,1.08,i === 4 ? vermilion : pine);
    if (i === 7) tree(36,-5,.58,pine);
  } else {
    tree(-44,-6,.48,pine);
    tree(47,-5,.36,pine);
    if (i === 1) {
      shape("M-26-6L-23-61H-17L-20-6M26-6L23-61H17L20-6M-32-48H32V-43H-32M-36-64Q0-60 36-64L32-57H-32Z",vermilion);
      shape("M-40-68Q0-64 40-68L36-63Q0-59-36-63Z",pine);
    } else if (i === 2) {
      shape("M-16-9L-8-63H8L16-9Z",cream);
      shape("M-15-58L0-71 15-58M-4-9V-25H4V-9",pine);
      ctx.translate(0,-56);
      ctx.rotate(phase*12);
      for (let j=0;j<4;j++) {
        shape("M-1 0V-45H8V-15H1V0Z",pine);
        ctx.rotate(Math.PI/2);
      }
    } else {
      for (let j=0;j<(i === 5 ? 1 : 3);j++) {
        shape("M-18-9V-34H18V-9Z",i === 6 ? vermilion : "#bb7d46");
        shape("M-5-9V-27H5V-9M-34-31Q-14-33 0-51Q14-33 34-31L27-26H-27Z",pine);
        ctx.translate(0,-21);
        ctx.scale(.84,.88);
      }
    }
  }
  ctx.restore();
}

function valley(i,phase) {
  if (i%2) {
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(81*side,0);
      ctx.scale(.45,.6);
      rock();
      ctx.restore();
    }
    const sag = 27 + 2*Math.sin(phase*36);
    shape(`M-62-6Q0 ${sag} 62-6V-2Q0 ${sag+4} -62-2Z`,pine);
    if (i===7) {
      shape(`M-62-23Q0 ${sag-19} 62-23V-21Q0 ${sag-17} -62-21Z`,pine);
      for (let x=-60;x<=60;x+=20) {
        ctx.fillStyle = pine;
        ctx.fillRect(x,(sag-42)/2-(sag+4)*x*x/7688,2,18);
      }
    }
    if (i===3) {
      oval(0,3,4,9,pine);
      shape("M-7-5L0-12 7-5M0 3L26-5 24-3Z",vermilion);
    }
  } else {
    rock();
    tree(-29,-6,.49,pine);
    if (i === 4) {
      tree(36,-8,.5,vermilion);
      tree(55,-7,.28,pine);
    }
    shape("M-6-6Q7-10 15-4L17 94 8 62 6 103 2 80-9 96Z","#b3dacc");
    shape("M-6-6L-2-7-5 98M6-6H13L10 73Z",cream);
  }
}

function birds(x,y,phase,size) {
  for (let j=0;j<5;j++) {
    ctx.save();
    ctx.translate(x+j*24*size,y+Math.abs(2-j)*13*size);
    ctx.scale(size,size*(.58+.46*Math.sin(phase*190+j)));
    shape("M-15-6Q-5-7 0-1Q6-8 15-6Q7-6 0 4Q-7-5-15-6",pine);
    ctx.restore();
  }
}

function balloon(x,y,size,phase) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  ctx.rotate(Math.sin(phase*20)*.033);
  // Ropes, wicker basket and passenger.
  shape("M-20 35L-11 71H-9L-18 35M20 35L11 71H9L18 35M-9 40L-5 72H-4L-7 40M9 40L5 72H4L7 40",pine);
  shape("M-6 75Q-7 59 0 60Q6 60 6 75Z",ink);
  oval(0,59,4,5,ink);
  shape("M-7 58L0 53 7 58Z","#b96d31");
  shape("M4 62Q-7 61-16 58L-27 61-16 60 2 65Z",vermilion);
  shape("M-14 70H14L11 86H-11Z","#703e2b");
  shape("M-11 72H7L5 84H-9Z","#c68a4c");
  shape("M-15 69H15V73H-15M-11 77H11V78H-11M-10 81H10V82H-10Z",ink);
  // Alternating gores follow the curve of the envelope.
  shape("M-18 43C-27 23-61 7-61-32C-61-104 61-104 61-32C61 7 27 23 18 43Z","#a83320");
  shape("M-17 42C-30 12-60 1-60-33C-60-96 39-108 50-42Q56-8 12 41Z",vermilion);
  shape("M-15 42C-32 4-56-8-44-51Q-35-79-9-84C-36-71-41-22-9 42ZM15 42C32 4 56-8 44-51Q35-79 9-84C36-71 41-22 9 42Z","#ffd68a");
  shape("M-5 42C-14-12-19-62 0-86C16-64 12-2 5 42Z",cream);
  shape("M-61-32Q0-17 61-32L60-23Q0-7-60-23Z","#b43b21");
  shape("M-61-32Q0-17 61-32V-30Q0-15-61-30M-60-24Q0-9 60-24V-22Q0-7-60-22Z",cream);
  for (let j=-3;j<=3;j++) {
    const dx = j*16;
    ctx.save();
    ctx.translate(dx,-20-dx*dx/480);
    shape("M-3 0L0-3 3 0 0 3Z",cream);
    ctx.restore();
  }
  shape("M-21 36Q0 41 21 36L17 46H-17Z",pine);
  shape("M-20 38Q0 42 20 38L19 40Q0 44-19 40Z","#ffbd58");
  ctx.restore();
}

function upperSky(i,x,y,phase) {
  if (i === 4) {
    balloon(x-24,y-12,.27,phase);
    balloon(x+18,y+12,.35,phase);
  } else if (i%3 === 1) balloon(x,y+9*Math.sin(phase*17),.38,phase);
  else if (i%3 === 2) birds(x-48,y,phase,1);
  else {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.3+.23*Math.sin(phase*28));
    shape("M0 19Q-8 47-51 49Q-9 43-2 17M3 19Q-8 52-33 56Q-6 54 5 18Z",vermilion);
    shape("M0-22L19-5 1 24-19-5Z",i === 3 ? "#389388" : vermilion);
    shape("M0-22V-5H-19M0-5H19L1 24Z",pine);
    ctx.restore();
  }
}

function paint(altitude, width, gap) {
  ctx.setTransform(canvas.width/width,0,0,canvas.height/800,0,0);
  const phase = turn*position/circuit;
  const center = width/2;
  const side = Math.min(340, width*.31);
  const lift = altitude*60;
  const sunlight = Math.sin(phase);
  wash(0,800,"#add3ca","#f9ebce","#f9d79c","#325d53");
  oval(center+side,290+lift*.2+sunlight*28,44,44,"#de552f");
  layer(width,10,.5,275,(i,x) => {
    cloud(x,295+lift*.5+random(i)*48,.55+random(i+1)*.45,"#fff5dbb0");
  });
  layer(width,8,.25,390,(i,x) => {
    peak(x,341+lift*.55+random(i+6)*59,.8+random(i)*.4,true);
  });
  layer(width,12,.5,390,(i,x) => {
    peak(x+32,358+lift*.8+random(i+2)*105,.87+random(i)*.3,false);
  });
  wash(405+lift,800,"#fbdfb000","#fae7bc","#658b7b","#163d39");
  layer(width,18,.75,300,(i,x) => {
    cloud(x,458+lift+random(i)*64,.6+random(i)*.6,"#fff0cf");
  });
  layer(width,10,1.5,160,(i,x) => {
    birds(x,340+lift*.6+random(i)*95,phase,.7);
  });

  // Offset each landmark from the basket, including on narrow screens.
  layer(0,views.length,1,center+gap+150,(i,x) => {
    const size = Math.min(1.12,width/545);
    island(i,center-gap+x,408+lift+6*Math.sin(phase*21+i),size,phase);
    ctx.globalAlpha = Math.min(1,Math.abs(altitude)*2);
    if (altitude > 0) upperSky(i,center+gap+x,332 + Math.max(0, 94-gap*.35),phase);
    if (altitude < 0) {
      ctx.save();
      ctx.translate(center+gap+x,450);
      ctx.scale(i%2 ? size*.82 : size,size);
      valley(i,phase);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  });
  wash(490+lift,800,"#3d716900","#315850","#143b37");
  layer(width,24,1.5,380,(i,x) => {
    cloud(x,589+lift*.6+random(i)*60,1+random(i)*.47,"#b6c4ac");
  });
  balloon(center,409-altitude*72+Math.sin(phase*25)*4,Math.min(1,width/400),phase);
}

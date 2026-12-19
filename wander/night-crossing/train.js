const views = [
  "A pagoda rises above the bay.",
  "Fishing boats rock by the pier.",
  "A village lights the hillside.",
  "Lamps glow in a stone tunnel.",
  "A red gate stands in the shallows.",
  "A lantern marks the boat landing.",
  "A bridge arcs over the inlet.",
  "A tower watches over the harbour.",
  "Pines shelter a hillside shrine.",
  "Amber lights line a second tunnel.",
  "A sail catches the moonlight.",
  "Warm windows gather by the shore.",
];
const spacing = 750;
const circuit = views.length*spacing;
const help = document.querySelector("#help");
const rates = [18,24,30,36,42];
const wrap = (x,n) => (x%n+n)%n;
const clamp = x => Math.max(0,Math.min(1,x));
const ease = x => x*x*(3-2*x);
let setting = 2;
let cruise = rates[setting];
let held = 0;
let openWindow = false;
let sash = 0;

function changeSpeed(value) {
  setting = Math.max(0,Math.min(rates.length-1,setting+value));
}

const route = {
  automatic: true,
  pauseButton: document.querySelector("#pause"),
  soundKey: "wander.train.sound",
  soundError: "Train sounds unavailable.",
  get help() { return `← → Speed ${setting+1} of 5 · Space moves the window.`; },
  stillHelp: "← and → change view. Space moves the window.",
  start(value) {
    if (motion.matches) {
      position = wrap((Math.round(position/spacing)+value)*spacing,circuit);
    } else {
      held = 0;
      changeSpeed(value);
    }
  },
  move(delta) {
    if (delta*direction <= 0) return;
    held += Math.abs(delta);
    if (held >= 24) {
      changeSpeed(direction);
      held -= 24;
    }
  },
  action() { openWindow = !openWindow; },
  reset() {
    setting = 2;
    cruise = rates[setting];
    openWindow = false;
    sash = 0;
  },
  update(dt) {
    cruise += (rates[setting]-cruise)*(1-Math.exp(-dt*2));
    position = (position+cruise*dt)%circuit;
    sash = clamp(sash+(openWindow ? 1 : -1)*dt/1.6);
    return true;
  },
  render() {
    if (motion.matches) sash = Number(openWindow);
    const opening = ease(sash);
    const tunnel = ease(clamp((340-Math.abs(position%(6*spacing)-3*spacing))/185));
    const index = Math.round(position/spacing);
    const width = canvas.clientWidth/canvas.clientHeight*800;
    const dx = index*spacing-position;
    const gap = Math.min(256,width*.215);
    const visible = Math.abs(dx-gap)<width*.45 && Math.abs(dx)<300;
    const caption = tunnel>.25 || visible ? views[index%views.length] : "Moonlight falls on the lake.";
    if (!motion.matches && help.textContent !== this.help) help.textContent = this.help;
    describe(caption + (motion.matches ? openWindow ? " Window open." : " Window closed." : ""));
    if (this.pauseButton.hidden !== motion.matches) this.pauseButton.hidden = motion.matches;
    const label = paused ? "Resume" : "Pause";
    if (this.pauseButton.textContent !== label) this.pauseButton.textContent = label;
    const action = openWindow ? "Close window" : "Open window";
    if (actionButton.textContent !== action) actionButton.textContent = action;
    if (actionButton.disabled !== isPaused()) actionButton.disabled = isPaused();
    buttons.forEach(button => {
      const previous = Number(button.dataset.row)<0;
      const name = motion.matches ? previous ? "Previous view" : "Next view" : previous ? "Slower" : "Faster";
      if (button.ariaLabel !== name) button.ariaLabel = name;
    });
    const [rain,wheels,wind] = tracks;
    rain.volume = (.13+.12*opening)*(1-.85*tunnel);
    wheels.volume = (.28+.13*opening+.05*tunnel)*cruise/36;
    wind.volume = (.012+.14*opening)*(1-.5*tunnel);
    paint(opening,tunnel,width,gap);
  },
};

const night = "#081c2b";
const gold = "#ffcf83";
const vermilion = "#c3482d";
const rect = (x,y,w,h,color) => {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
};

function glow(x,y,r,color) {
  const halo = ctx.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,color);
  halo.addColorStop(1,"transparent");
  oval(x,y,r,r,halo);
}

function layer(width,rate,size,margin,draw) {
  const offset = position*rate-width/2;
  for (let i=Math.floor((offset-margin)/size);i*size-offset<width+margin;i++) {
    draw(wrap(i,circuit*rate/size),i*size-offset);
  }
}

function mountains(width) {
  wash(0,450,"#061426","#132844","#395474","#8995a0","#f1a475");
  for (let i=0;i<width/6;i++) {
    oval(random(i)*width,110+random(i+1)*210,i%9 ? .65 : 1.25,.78,"#ffefd399");
  }
  const moon = width*.71;
  glow(moon,290,142,"#ffdf9a68");
  oval(moon,290,43,43,"#fff0c1");
  oval(moon-13,303,9,6,"#efcc9544");
  oval(moon+11,269,13,8,"#efcc9544");
  layer(width,.1,300,194,(i,x) => {
    const y = 257+random(i+9)*64;
    oval(x,y,105,3,"#f8cbac50");
    oval(x+70,y+6,112,2,"#f8cbac45");
  });
  for (let j=1;j<=3;j++) {
    const offset = position*j*.1;
    ctx.beginPath();
    ctx.moveTo(-2,445);
    for (let i=Math.floor(offset/2)*2;i<=offset+width+2;i+=2) {
      const t = i*Math.PI/450+j*12;
      const y = 324+j*33+29*Math.sin(t*2)+18*Math.cos(t*3)+9*Math.sin(t*7)
        +4*Math.cos(21*t)+random(i%900)*j*2;
      ctx.lineTo(i-offset,y);
    }
    ctx.lineTo(width,445);
    ctx.fillStyle = ["#53617b","#2e4760","#142f42"][j-1];
    ctx.fill();
    wash(320+j*33,446,"#c18a8800","#d0a39955");
  }
  return moon;
}

function pine(x,y,size) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-3 0V-16L-30-10-12-37-23-33-8-56-15-52 0-98 14-55 8-59 24-31 13-38 31-13 3-17V0Z",night);
  ctx.restore();
}

function roof(x,y,size) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  shape("M-59 0Q-25-3-15-24H15Q29-4 59 0L45 8H-45Z",night);
  shape("M-59-2Q0 6 59-2L48 2Q0 8-48 2M-20-26H20L16-23H-16Z","#637085");
  shape("M-40 7H40V10H-40Z","#873c28");
  ctx.restore();
}

function lantern(x,y) {
  glow(x,y,27,"#ff9845ae");
  oval(x,y,5,8,vermilion);
  oval(x,y,3.5,6,gold);
  rect(x-1,y+7,2,6,vermilion);
}

function house(x,y,size) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  rect(-41,-38,82,38,"#362730");
  rect(-37,-31,74,26,"#95452c");
  for (let j=-33;j<=33;j+=6) rect(j-2,-30,4,22,j%5 ? gold : night);
  rect(-37,-20,74,2,"#67352a");
  rect(-8,-33,16,33,night);
  rect(-46,-5,92,6,night);
  roof(0,-42,1);
  lantern(12,-25);
  ctx.restore();
}

function landmark(i,x) {
  ctx.save();
  ctx.translate(x,445);
  if ([0,2,4,7,8,11].includes(i)) {
    oval(0,-2,130,9,night);
    pine(-74,-6,.82);
    pine(68,-5,.56);
    pine(92,-4,.79);
  }
  if (i===0 || i===8) {
    const levels = i===0 ? 4 : 1;
    for (let j=0;j<levels;j++) {
      const w = 34-j*4;
      const y = -40-j*31;
      rect(-w,y,2*w,37,"#79362c");
      for (let k=-w+5;k<w;k+=7) rect(k-2,y+12,4,14,gold);
      rect(-w,y+17,w*2,2,"#753627");
      rect(-w-5,y+29,w*2+10,5,night);
      roof(0,y,1-j*.1);
      lantern(w+4,y+12);
    }
    rect(-2,-53-levels*31,4,34,night);
    oval(0,-54-levels*31,3,4,gold);
  } else if (i===2 || i===11) {
    for (let j=-2;j<=2;j++) {
      house(j*48,-30+Math.abs(j)*8,.64);
    }
    house(-42,0,.91);
    house(43,0,.8);
  } else if (i===4) {
    shape("M-46 0L-41-102H-32L-36 0M46 0L41-102H32L36 0M-54-80H54V-73H-54M-66-108Q0-101 66-108L57-96H-57Z",vermilion);
    shape("M-69-112Q0-106 69-112L65-106Q0-100-65-106Z",night);
    lantern(0,-66);
  } else if (i===6) {
    shape("M-166 0Q0-105 166 0H120Q0-81-120 0Z",night);
    shape("M-166-16Q0-121 166-16V-11Q0-116-166-11Z",vermilion);
    for (let j=-5;j<=5;j++) {
      rect(j*30-2,-68+j*j*1.72,4,18,vermilion);
    }
  } else if (i===7) {
    shape("M-20-4L-11-89H11L20-4Z","#ddbf97");
    shape("M-18-28H18L16-49H-16Z",vermilion);
    rect(-14,-108,28,21,night);
    rect(-10,-106,20,15,gold);
    glow(0,-98,50,"#ffc67693");
    shape("M-23-107L0-127 23-107Z",night);
  } else {
    rect(-88,-9,176,7,"#68382c");
    rect(-88,-9,176,2,"#e39957");
    for (let j=-80;j<=80;j+=32) rect(j,-17,4,25,night);
    rect(37,-54,4,54,night);
    rect(32,-55,23,3,night);
    lantern(50,-41);
  }
  ctx.restore();
}

let reflection;
function bay(width,gap) {
  const moon = mountains(width);
  layer(width,.4,30,38,(i,x) => {
    if (i%30<12) {
      oval(x,444,42,6,night);
      pine(x,443,.18+random(i)*.67);
      pine(x+15,445,.22+random(i+5)*.51);
      return;
    }
    if (i%30>26) return;
    const y = 425+random(i)*12;
    const h = random(i+1)*25;
    rect(x-16,y-h,33,448-y+h,"#142c3d");
    shape(`M${x-21} ${y-h}l21 -12 21 12Z`,night);
    for (let j=0;j<4;j++) {
      if (random(i*4+j)>.35) rect(x-12+j*7,y-h+5,3,5,j%2 ? "#e98555" : gold);
    }
  });
  layer(width,1,spacing,gap+205,(i,x) => {
    const side = i===10 ? 1 : -1;
    landmark(i,x+side*gap);
  });
  wash(445,590,"#52697c","#173b51","#091c2c");
  // Sample the shore once so each ripple reads from a separate, small canvas.
  reflection ??= document.createElement("canvas");
  const height = Math.round(canvas.height*90/800);
  if (reflection.width!==canvas.width || reflection.height!==height) {
    reflection.width = canvas.width;
    reflection.height = height;
  }
  reflection.getContext("2d").drawImage(canvas,0,355*canvas.height/800,canvas.width,height,0,0,canvas.width,height);
  for (let i=0;i<88;i+=2) {
    ctx.globalAlpha = .68*(1-i/100);
    ctx.drawImage(reflection,0,(88-i)*height/90,canvas.width,2*height/90,
      (random(i)-.5)*(8+i*.36),445+i,width,2);
  }
  ctx.globalAlpha = 1;
  for (let i=0;i<width*.45;i++) {
    const y = random(i+4)*100;
    oval(random(i)*width,446+y,random(i+5)*18,.65,"#91b5bd77");
    if (i<72) oval(moon+(random(i+9)-.5)*(30+y),446+y,random(i)*15,.85,"#ffdb97bb");
  }
  layer(width,1,spacing,300,(i,x) => {
    if (i===1) {
      ctx.save();
      ctx.translate(x-10,461);
      shape("M-47-10Q0-6 44-12L32 0H-32Z",night);
      rect(-6,-31,2,22,night);
      lantern(-6,-23);
      ctx.restore();
    }
    if (![0,1,5,10].includes(i)) return;
    ctx.save();
    ctx.translate(x+(i===10 ? -gap : gap*.55),485+Math.sin(position*Math.PI/45)*2);
    oval(0,2,58,2,"#0b2433");
    shape("M-56-14Q0-8 56-15L39 0H-35Z",night);
    shape("M-31-13Q-26-39-5-36Q7-36 19-12Z","#6f4235");
    shape("M-15-13Q-10-47 8-24L12-13Z",night);
    rect(23,-48,2,37,night);
    if (i===10) {
      rect(23,-105,2,71,night);
      shape("M21-104Q-22-68-15-42L21-47Z","#f0dfc0");
    }
    lantern(23,-39);
    for (let j=0;j<7;j++) oval(23+Math.sin(j)*4,4+j*3,8-j,.9,gold);
    ctx.restore();
  });
  layer(width,2,180,110,(i,x) => {
    if (i%9===4) {
      rect(x,398,5,157,night);
      rect(x-6,401,17,28,night);
      oval(x+2,409,4,4,"#fd7546");
      glow(x+2,409,16,"#ff682b85");
    }
    if (i%6===3 || i%6===4) return;
    for (let j=0;j<8;j++) {
      const px = x+j*23;
      const h = random(i*8+j)*34;
      shape(`M${px} 565q4 -${h+14} -14 -${h+34}q18 14 21 32l18 -25 -12 46Z`,night);
    }
  });
}

function tunnelWall(width,light) {
  ctx.save();
  ctx.globalAlpha = light;
  rect(0,0,width,560,"#091828");
  // Fade all brickwork together with the lamps as the train enters.
  layer(width,1.5,90,120,(i,x) => {
    for (let j=0;j<13;j++) {
      rect(x+(j%2)*45,171+j*30,88,28,j%3 ? "#172535" : "#1a2737");
    }
    if (i%5!==2) return;
    const second = position>circuit/2;
    rect(x-22,140,44,420,"#111c2c");
    rect(x-19,140,3,420,"#364052");
    rect(x+16,140,3,420,"#364052");
    for (let j=0;j<7;j++) rect(x-20,198+j*52,40,4,"#283545");
    rect(x-9,140,18,420,night);
    rect(x-24,338,48,7,"#725035");
    rect(x-21,405,42,6,"#725035");
    rect(x-16,343,32,63,"#090e1b");
    rect(x-11,348,22,52,"#b35b35");
    rect(x-7,351,14,46,second ? "#ffac4f" : "#ffda9d");
    if (second) {
      rect(x+21,309,6,130,night);
      rect(x+17,312,14,9,"#d28e4b");
      rect(x+17,424,14,9,"#d28e4b");
    }
    glow(x,374,105,"#ff9b4766");
    for (let j=0;j<3;j++) rect(x-12,355+j*17,24,2,"#462b27");
  });
  if (position>circuit/2) {
    for (let i=0;i<3;i++) rect(0,245+i*12,width,5,"#080f20");
  }
  rect(0,484,width,8,"#0a1422");
  rect(0,509,width,5,"#293342");
  ctx.restore();
}

function drop(x,y,r) {
  oval(x,y,r,r*1.35,"#102d4277");
  oval(x-r*.22,y+r*.59,r*.65,r*.39,"#bee4ed88");
  oval(x+r*.31,y-r*.72,r*.29,r*.25,"#fff4daba");
}

function glass(width,opening,tunnel) {
  const bottom = 539-opening*294;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,0,width,bottom);
  ctx.clip();
  ctx.translate(0,bottom-539);
  rect(0,0,width,540,"#869fb517");
  shape(`M0 0H${width*.54}L${width*.18} 540H0Z`,"#bfe4ef0a");
  for (let i=1;i<width*.25;i++) {
    const x = random(i)*width;
    const y = 120+random(i+33)*410;
    drop(x,y,random(i+71)*1.95+.42);
  }
  for (let i=1;i<width/35;i++) {
    const t = (position/300+random(i+78))%1;
    const x = random(i+71)*width;
    const y = 250+random(i+4)*208;
    const r = 2+random(i+7)*2;
    ctx.globalAlpha = Math.min(1,t*10,(1-t)*9)*(1-tunnel*.36);
    // A sliding bead catches a smaller one, then carries both down the pane.
    const slide = clamp(t*2);
    const fall = clamp(t*2-1);
    const dx = x+11*(1-slide)-18*fall;
    const dy = y-68*(1-slide*slide)+95*fall*fall;
    if (t<.5) drop(x,y,r*.76);
    oval(dx+1,dy-9,1,11,"#deffff2b");
    drop(dx,dy,t<.5 ? r : r*1.26);
  }
  ctx.restore();
  rect(0,bottom-5,width,15,"#0c1a28");
  rect(0,bottom-4,width,2,"#997353");
  rect(width/2-36,bottom-12,72,14,"#432d27");
  rect(width/2-33,bottom-11,66,5,"#ce9761");
  rect(width/2-27,bottom-6,54,3,"#80502d");
}

function curtain(x,side,w) {
  ctx.save();
  ctx.translate(x,0);
  ctx.scale(side*w/130,1);
  shape("M0 22H161Q141 230 58 372Q101 465 84 594H0Z","#0c2731");
  shape("M0 20H148Q130 204 54 365Q86 455 75 577H0Z","#215057");
  shape("M14 28H67Q57 240 39 362L56 564H17L25 362ZM89 31H123Q93 278 47 363Q80 505 63 580L41 362Z","#12333d");
  shape("M151 81Q116 259 54 365Q98 459 79 575Q89 453 50 364Q122 214 151 81Z","#bb8b51");
  shape("M0 349L60 359 64 377 0 371Z","#91542f");
  shape("M0 351L61 360 62 364 0 355M0 367L63 372 64 375 0 370Z",gold);
  rect(52,373,2,45,"#eab16e");
  oval(53,418,5,6,gold);
  shape("M53 420L43 452H62Z","#c5753f");
  ctx.restore();
}

function tea(x,size) {
  ctx.save();
  ctx.translate(x,573);
  ctx.scale(size,size);
  oval(2,1,98,8,"#100f19aa");
  shape("M-88-22H42L68-14V0H-65L-88-8Z","#68271f");
  rect(-65,-13,130,10,"#c69a68");
  rect(-65,-8,122,1,"#735036");
  shape("M-88-25H44L68-15H-65Z",vermilion);
  shape("M-42-5L-28-5-22 11-31 6-37 12Z",vermilion);
  oval(2,-24,42,6,"#39262a");
  oval(29,-55,19,17,"#f8cb91");
  oval(31,-55,11,11,"#432a23");
  shape("M-32-73H28Q28-33 15-24H-18Q-32-36-32-73Z","#c47c4c");
  shape("M-29-73H27Q27-33 15-25H-4Q-25-37-29-73Z","#f5d6a5");
  oval(-2,-73,30,7,"#ffebc3");
  oval(-2,-72,26,4,"#703621");
  oval(1,-51,9,9,vermilion);
  shape("M-28-61Q0-55 27-61V-59Q0-53-28-59M-22-34Q-3-31 22-34L20-31Q0-28-21-31Z","#86402b");
  shape("M-6-86C-36-111 15-113-5-140C23-113-28-108-6-86M6-87Q-5-100 16-114Q1-97 6-87","#fff4d95e");
  ctx.restore();
}

function paint(opening,tunnel,width,gap) {
  ctx.setTransform(canvas.width/width,0,0,canvas.height/800,0,0);
  const inset = Math.min(59,width*.05);
  wash(0,800,"#091a25","#663b2b","#291f24","#081c2b");
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(inset,88,width-2*inset,468,40);
  ctx.strokeStyle = "#b7804b";
  ctx.lineWidth = 19;
  ctx.stroke();
  ctx.strokeStyle = "#241f25";
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.clip();
  bay(width,gap);
  if (tunnel) tunnelWall(width,tunnel);
  glass(width,opening,tunnel);
  wash(86,314,"#061524f5","#06152499","#06152400");
  ctx.restore();
  wash(551,800,"#44292a","#13212b",night);
  rect(0,551,width,22,"#814b32");
  rect(0,552,width,3,"#dda56a");
  rect(0,569,width,5,"#402024");
  rect(0,578,width,2,"#ad6a3d");
  const w = Math.min(145,width*.1);
  curtain(0,1,w);
  curtain(width,-1,w);
  tea(width*.22,Math.min(1,width/760));
}

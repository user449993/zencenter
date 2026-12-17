const shores = [
  ["A red gate stands among the pines.", "M-48 0l6-80h8l-3 80M37 0l-3-80h8l6 80M-61-86Q0-78 61-86l-5 10H-56ZM-52-64H52v6H-52ZM-4-78h8v16h-8Z"],
  ["Swallows rise over the stone bridge.", "M-95 0Q0-88 95 0H44Q0-60-44 0ZM-85-17Q0-97 85-17V-21Q0-101-85-21Z"],
  ["A tea house nestles under the trees.", "M-42 0v-38H42V0ZM-63-36Q-24-44 0-68Q24-44 63-36L49-31H-49Z"],
  ["A tall pagoda overlooks the lake.", "M-22 0v-90H22V0ZM-47-21Q0-29 0-58Q0-29 47-21L37-15H-37ZM-41-53Q0-61 0-87Q0-61 41-53L31-47H-31ZM-35-85Q0-95 0-130Q0-95 35-85L25-79H-25Z"],
  ["Two leaning rocks frame the sky.", "M-62 0l16-62 26-24 13 8 3 78ZM7 0l9-38 15-12 17 20 9 30Z"],
  ["A low pier reaches into the water.", "M-93-19H93v6H-93ZM-80-31h6V0h-6ZM-27-28h6V0h-6ZM21-28h6V0h-6ZM74-31h6V0h-6Z"],
  ["A lone pine crowns the island.", "M-12 0Q17-36-16-87Q28-43 1 0ZM-65-43Q-28-86 10-49ZM-22-70Q21-104 52-67ZM-60-85Q-16-130 20-91Z"],
  ["A small shrine sits by the shore.", "M-18 0v-35H18V0ZM-35-31L0-66 35-31 22-27H-22Z"],
];
const spacing = 900;
const circuit = shores.length * spacing;
function hills(width, position, period, base, color) {
  ctx.beginPath();
  const offset = position * period / circuit;
  ctx.moveTo(-2, 410);
  for (let i = Math.floor(offset); i <= offset + width + 2; i++) {
    const x = i * Math.PI * 2 / period;
    const y = base + 48 * Math.sin(period/900*x) + 22 * Math.cos(period/450*x) + 9 * Math.sin(period/90*x)
      + 4 * Math.cos(period/30*x) + 2 * Math.sin(period/10*x) + random(i % period) * 4;
    ctx.lineTo(i - offset, y);
  }
  ctx.lineTo(width + 2, 410);
  ctx.fillStyle = color;
  ctx.fill();
}

const pine = new Path2D("M-3 0V-16L-25-10-10-36-20-32-7-59-14-55 0-100 13-59 8-61 20-34 11-38 24-13 3-17V0Z");

function island(index, x, dusk, lift) {
  ctx.save();
  ctx.translate(x, 405);
  const color = index === 0 ? "#a53720" : "#244141";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 95; i++) {
      const t = random(i + index * 91 + side);
      const px = side * (64 + t * 285);
      const h = (1-t) * (21 + random(i+1) ** 4 * 95);
      ctx.save();
      ctx.translate(px, 0);
      ctx.scale(h/100, h/100);
      ctx.fillStyle = "#315451";
      ctx.fill(pine);
      ctx.restore();
    }
  }
  if (index !== 1 && index !== 5) oval(0, 0, 150, 7, "#244141");
  shape(shores[index][1], color);
  if ([2,3,7].includes(index)) {
    for (const dx of [-10, 0, 10]) {
      ctx.fillStyle = dusk > .55 ? "#ffcd77" : "#c69b72";
      ctx.fillRect(dx-3, -15, 6, 11);
    }
  }
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(65 + i*29 - lift*120, -40 - lift*(121 + i*12) - 25*random(i));
    ctx.scale(1, .6 + .5*Math.sin(lift*32+i));
    shape("M-9-4Q-3-5 0-1Q4-6 10-5Q3-3 0 2Q-4-3-9-4");
    ctx.restore();
  }
  ctx.restore();
}

function lantern(x, dusk) {
  ctx.save();
  ctx.translate(x, 405);
  ctx.globalAlpha = Math.max(0, (dusk - .38) / .62);
  const glow = ctx.createRadialGradient(0, -22, 3, 0, -22, 30);
  glow.addColorStop(0, "#ff9d49a0");
  glow.addColorStop(1, "#ff803000");
  oval(0, -22, 30, 30, glow);
  shape("M-1.5 0v-16h3V0ZM-10-29 0-35 10-29ZM-8-16H8v3H-8Z");
  ctx.fillStyle = "#e76c38";
  ctx.fillRect(-6, -29, 12, 13);
  ctx.fillStyle = "#ffda8b";
  ctx.fillRect(-4, -28, 8, 11);
  for (let i = 0; i < 10; i++) {
    oval(5*random(i)-2.5, 6+i*3, 3+random(i+1)*6, .9, "#ffac59");
    ctx.globalAlpha *= .85;
  }
  ctx.restore();
}

function ease(t) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

function boat(x, phase, speed, line) {
  ctx.save();
  ctx.translate(x, 505);
  for (let i = 0; i < 6; i++) {
    const age = (phase / (2*Math.PI) + i/6) % 1;
    oval(-Math.sign(speed)*(48+age*110), age*7, 16+age*28, 1, `rgba(255,230,179,${Math.abs(speed)*(1-age)*.7})`);
  }
  oval(0, 3, 83, 2, "#f7deaa90");
  oval(0, 7, 54, 2, "#12313388");
  shape("M-73-14Q-9-5 73-16L51 0H-51ZM-9-8L-5-36Q-2-45 8-40L14-27 7-25 6-7Z");
  oval(1,-43,6,8,ink);
  shape("M-14-46L0-55 18-47 8-45Z");
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(5,-34);
  ctx.lineTo(17,-26);
  const lift = ease(line / .45);
  const swing = ease((line - .3) / .44);
  const tipX = (56 + Math.sin(phase)*22)*(1-lift) + 32*lift + 67*swing;
  const tipY = (5 + Math.cos(phase)*5)*(1-lift) - 103*lift + 46*swing;
  ctx.quadraticCurveTo((17+tipX)/2, (tipY-26)/2 - 46*swing, tipX, tipY);
  ctx.stroke();
  if (line > .3) {
    const flight = ease((line - .3) / .5);
    const floatX = tipX + 21*flight;
    const floatY = tipY + 61*flight - 38*Math.sin(Math.PI*flight);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(tipX + 17*flight, (tipY+floatY)/2, floatX, floatY);
    ctx.stroke();
    oval(floatX, floatY, 4*flight, 4*flight, "#d64c28");
    if (line > .8) {
      const ring = (line - .8)*5;
      ctx.strokeStyle = `rgba(255,235,191,${.8*(1-ring)})`;
      ctx.beginPath();
      ctx.ellipse(floatX, floatY+2, 5+25*ring, 1+4*ring, 0, 0, Math.PI*2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function paint(position, distance, speed, line, still) {
  const width = canvas.clientWidth / canvas.clientHeight * 800;
  const scale = canvas.width / width;
  ctx.setTransform(scale, 0, 0, canvas.height/800, 0, 0);
  const dusk = Math.min(1, distance / circuit);
  wash(0, 405, "#f9eed8", "#f7d8ac", "#efae78");
  ctx.globalAlpha = dusk;
  wash(0, 405, "#d5b9b3", "#ed8970", "#ce5942");
  ctx.globalAlpha = 1;
  const sun = width*.74;
  oval(sun, 270 + dusk*53, 49, 49, "#df522e");
  hills(width, position, 900, 318, "#baae91");
  hills(width, position, 1800, 355, "#758e80");
  wash(305, 405, "#ffe8b300", "#ffdfb4aa");
  hills(width, position, 3600, 388, "#466a63");
  const center = width/2;
  const lights = [];
  const shoreOffset = Math.min(210, width*.17);
  for (let i = Math.floor((position-center)/spacing); i <= Math.ceil((position+center+shoreOffset)/spacing); i++) {
    const x = i*spacing-position;
    if (Math.abs(x-shoreOffset) > center+370) continue;
    const lift = still ? 1 : Math.max(0, 1-Math.abs(x+170)/300);
    const shore = center + x - shoreOffset;
    island((i+shores.length)%shores.length, shore, dusk, lift);
    lights.push(shore - 110, shore + 110);
  }
  ctx.globalAlpha = dusk;
  wash(0, 405, "#95789155", "#ce4a3555", "#242742bb");
  ctx.globalAlpha = 1;
  // Water mirrors the painted shore in narrow, displaced bands.
  wash(405, 800, "#efcc9a", "#487574", "#102e2d", "#0b2525");

  for (let y = 0; y < 145; y += 2) {
    ctx.globalAlpha = .62 * (1-y/145);
    const shift = (random(y)-.5)*(5+y*.3);
    ctx.drawImage(canvas, 0, (403-y)*canvas.height/800, canvas.width, 2*canvas.height/800, shift, 405+y, width, 2);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < width; i++) {
    const y = random(i+12)*238;
    oval(random(i)*width, 406+y, random(i+61)*28, .65, i%3 ? "#10353035" : "#fff3c54d");
    if (i < 100) oval(sun+(random(i)-.5)*110, 410+y*.55, random(i)*17, .85, "#ffb65c99");
  }
  ctx.globalAlpha = dusk;
  wash(405, 800, "#28254188", "#0f2136cc");
  ctx.globalAlpha = 1;
  if (dusk > .38) lights.forEach(x => lantern(x, dusk));
  boat(center, distance*.11, speed, line);
  for (let i = 0; i < 120; i++) {
    const x = (random(i)*1440-position*2%1440+1440)%1440;
    const h = random(i+21)*86*Math.sin((x+position*2)*Math.PI/360)**2;
    for (let px = x; px < width+40; px += 1440) {
      shape(`M${px} 680q0 -${h} -35 -${h+53}q38 38 41 ${h+53}`);
      if (i%3 === 0) oval(px-35,627-h,2,12,ink);
    }
  }
}

let cast = false;
let line = 0;

const route = {
  soundKey: "wander.sound",
  soundError: "Lake sounds unavailable.",
  help: "Hold ← or → to row. Press Space to cast or retrieve.",
  stillHelp: "Tap ← or → for a still view. Space casts or retrieves.",
  move(delta) {
    position = (position + delta + circuit) % circuit;
    distance += Math.abs(delta);
  },
  start(value) {
    cast = false;
    if (motion.matches) this.move((Math.round(position / spacing) + value) * spacing - position);
  },
  action() {
    stop();
    cast = !cast;
  },
  reset() {
    cast = false;
    line = 0;
  },
  settle() { line = Number(cast); },
  update(dt) {
    line = cast ? Math.min(1, line + dt / 1.3) : Math.max(0, line - dt / 1.05);
    return line !== Number(cast);
  },
  render() {
    const index = Math.round(position / spacing);
    describe((distance >= circuit ? "Dusk · " : "") + shores[index % shores.length][0]);
    const label = cast ? "Retrieve line" : "Cast a line";
    if (actionButton.textContent !== label) actionButton.textContent = label;
    if (motion.matches) this.settle();
    paint(position, distance, speed, line, motion.matches);
  },
};

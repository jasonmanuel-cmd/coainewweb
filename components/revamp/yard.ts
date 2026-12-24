// Orthographic model. X runs along the shop, Y toward the street, Z up.
// Draw back to front within a constrained orbit so we only need three faces per box.
export function drawYard(c: CanvasRenderingContext2D, yaw: number, pitch: number, choice: number | null, values: number[] = []) {
  const cos = Math.cos(yaw), sin = Math.sin(yaw), rise = Math.sin(pitch), up = Math.cos(pitch);
  const point = (x:number,y:number,z:number) => [
    320 + cos*x - sin*y, 266 + rise*(sin*x + cos*y) - up*z
  ] as const;
  type P = ReturnType<typeof point>;
  function poly(color:string,...pts:P[]) {
    c.beginPath();
    pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();
    c.fillStyle=color;
    c.fill();
  }
  function box(x:number,y:number,z:number,w:number,d:number,h:number,top:string,front:string,side:string) {
    const a=point(x,y+d,z+h), b=point(x+w,y+d,z+h), e=point(x+w,y,z+h), f=point(x+w,y+d,z);
    poly(front,a,b,f,point(x,y+d,z));
    poly(side,b,e,point(x+w,y,z),f);
    poly(top,a,b,e,point(x,y,z+h));
    if(w>22 && d>20){
      c.strokeStyle="#f2fcff50";c.lineWidth=1;c.stroke();
    }
  }
  function flat(x:number,y:number,w:number,d:number,color:string,z=0.2) {
    poly(color,point(x,y,z),point(x+w,y,z),point(x+w,y+d,z),point(x,y+d,z));
  }
  function sign(x:number,y:number,z:number,text:string,size:number,color:string) {
    const [u,v]=point(x,y,z);
    c.save();
    c.transform(cos,sin*rise,0,up,u,v);
    c.fillStyle=color;
    c.font='900 '+size+'px Arial, sans-serif';
    c.fillText(text,0,0);
    c.restore();
  }
  function glow(x:number,y:number,z:number,r:number,color:string) {
    const [u,v]=point(x,y,z);
    const g=c.createRadialGradient(u,v,0,u,v,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(u-r,v-r,r*2,r*2);
  }

  const accent = choice === null ? '#75e6ff' : ['#ff887a','#ffd26c','#73ffc7'][choice];
  const glass = choice === null ? '#ffda9e' : ['#ffb399','#ffe186','#74eced'][choice];
  c.clearRect(0,0,640,456);
  glow(0,0,-12,258,"#03161fc9");
  box(-218,-151,-23,436,302,18,'#476079','#182939','#0c1724');
  box(-218,-151,-9,436,302,3,'#91bacc','#5ed6e5','#258fa5');
  box(-218,-151,-6,436,302,6,'#384e60','#223649','#192a39');
  for(let x=-210;x<215;x+=35)flat(x,-150,.65,300,'#526778');
  for(let y=-145;y<150;y+=35)flat(-217,y,434,.65,'#526778');
  flat(-215,112,430,35,'#233849');
  for(let x=-204;x<194;x+=42)flat(x,128,20,2,'#b6c9cc');
  flat(-185,-138,382,179,'#0b1a2a8a');
  flat(-195,-129,372,154,'#102334aa');
  // Corrugated service bay with a standing-seam roof, sign and roller door.
  box(-190,-122,0,212,131,140,'#5d7b8a','#354e63','#172d40');
  for(let x=-187;x<22;x+=7)box(x,9,0,2,2,138,'#7193a1','#476377','#25374a');
  for(let y=-121;y<8;y+=7)flat(22,y,1,2,'#4a7185',139);
  box(-196,-128,139,224,144,8,'#8aa9b6','#547185','#314958');
  for(let x=-190;x<26;x+=14)box(x,-126,147,2,140,2,'#bbd2d8','#819fad','#506d80');
  box(-195,15,136,222,2,3,accent,accent,accent);
  box(-174,11,0,150,5,92,'#0d2435','#122435','#162b41');
  box(-168,16,3,138,1,84,'#a2b8c5','#91acbb','#526c7f');
  for(let z=8;z<86;z+=8)box(-168,17,z,138,1,1,'#647e91','#5a7589','#415162');
  for(let x=-161;x<-40;x+=32)box(x,18,58,26,1,11,'#122333','#263f53','#0a1521');
  sign(-163,15,100,'COAI',39,'#f5fbff');
  sign(-49,15,102,'01',17,accent);
  // Dispatch office with illuminated glazing, canopy and rooftop heat pump.
  box(22,-118,0,146,128,94,'#648396','#173449','#162839');
  for(let y=-112;y<9;y+=9)box(168,y,0,2,2,94,'#627c8b','#3b5262','#294154');
  box(32,10,20,82,2,55,'#f8f9e7',glass,'#95bec5');
  for(let x=32;x<116;x+=27)box(x,12,19,3,3,58,'#1c3544','#1c3544','#0b1828');
  box(32,14,57,82,1,3,'#264356','#1c3544','#0c2737');
  box(121,11,0,36,3,77,'#aac6cc','#47697c','#213949');
  box(125,14,27,28,1,46,glass,glass,glass);
  box(126,16,33,3,2,8,'white','white','#8197a7');
  box(21,-123,93,154,142,6,'#738d9a','#9fb6be','#455e70');
  box(23,17,87,151,12,5,'#d8ecef',accent,'#4d7e81');
  box(88,-98,99,52,44,17,'#bed0d5','#829caa','#577582');
  for(let x=92;x<137;x+=5)flat(x,-94,2,35,'#466273',116.5);
  glow(74,22,48,62,glass+"55");
  for(const x of [-182,-17,116,161]) {
    box(x,26,0,5,5,23,'#ffe7b0','#ffb145','#bd6823');
    box(x,26,14,5,5,4,'#fff','#fff','#abc');
  }
  // Utility van pointing down the road.
  flat(-118,37,204,72,'#081724ab');
  flat(-110,43,186,62,'#07131be0');
  box(-112,34,14,176,62,23,'#d3e7ef','#deeef4','#b3cbd5');
  box(-112,34,37,115,62,46,'#f3ffff','#e2eff4','#b2c5ce');
  box(3,34,37,27,62,40,'#eaf5fa','#c5dce7','#628295');
  poly('#b1cedd',point(30,96,77),point(52,96,37),point(30,96,37));
  poly('#143145',point(9,97,42),point(9,97,72),point(27,97,72),point(43,97,42));
  poly('#24465a',point(30,34,77),point(30,96,77),point(52,96,37),point(52,34,37));
  poly('#507787',point(31,38,75),point(31,92,75),point(36,92,66),point(36,38,66));
  box(-112,96,24,155,1,6,accent,accent,accent);
  sign(-97,97,46,'COAI',27,'#132a40');
  box(64,37,20,2,56,11,'#547382','#3d586c','#172635');
  for(const y of [36,83])box(66,y,27,2,11,6,'white','#ffeeba','#fff3bf');
  box(-114,96,12,182,2,6,'#405465','#1a3144','#11212e');
  box(64,33,12,4,63,6,'#405465','#1a3144','#11212e');
  for(const x of [-78,34]){
    for(const [r,col] of [[16,'#07121d'],[9,'#6b879a'],[5,'#c7dbe3'],[2,'#24374a']] as const){
      const [u,v]=point(x,99,16);
      c.beginPath();c.ellipse(u,v,r*cos,r*up,0,0,Math.PI*2);c.fillStyle=col;c.fill();
    }
  }
  for(const x of [-95,-16])box(x,37,83,6,55,4,'#36475a','#132538','#27394c');
  for(const y of [51,79])box(-110,y,87,129,3,5,'#ffcc76','#f18a32','#a35127');
  for(let x=-105;x<19;x+=12)box(x,54,88,3,25,2,'#c0d8df','#648493','#abc');
  for(const x of [109,170]){
    flat(x-10,79,23,20,'#152d40');
    box(x-9,78,0,18,15,3,'#f48736','#d65b24','#99411b');
    for(let i=0;i<3;i++){
      const r=7-i*2;
      box(x-r,85-r,3+i*6,2*r,2*r,6,i===1?'white':'#ffc073',i===1?'white':'#ff8235',i===1?'#aec6cc':'#be501e');
    }
  }
  // Seven lamps on the front edge retain the status of earlier answers.
  for(let i=0;i<7;i++){
    const light=["#ff887a","#ffd26c","#73ffc7"][values[i]] ?? "#506e82";
    const x=-115+34*i;
    box(x,151,-19,25,2,7,light,light,light);
    if(i<values.length) glow(x+12,154,-16,20,light+"65");
  }
  glow(145,19,30,42,glass+"55");
  glow(69,90,30,25,"#ffebac70");
  // Three-dimensional signal path between the office and vehicle.
  const path=[point(140,14,61),point(140,14,161),point(-44,64,161),point(-44,64,96)];
  c.strokeStyle=accent;c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();
  path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);
  const [u,v]=path[1];
  glow(140,14,161,42,accent+"77");
  c.fillStyle='#071827';c.strokeStyle=accent;c.beginPath();c.arc(u,v,19,0,Math.PI*2);c.fill();c.stroke();
  c.font='bold 23px Arial';c.textAlign='center';c.fillStyle=accent;c.fillText(choice === null ? '?' : ['!', '…', '✓'][choice],u,v+8);c.textAlign='start';
}

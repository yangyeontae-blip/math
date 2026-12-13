import * as T from 'three';
import {titleTier,type TitleDefinition,type TitleTier} from './titles';

export type TitleAura = {root:T.Group;update(time:number,moving?:boolean):void;dispose():void};
type Theme = 'leaf'|'constellation'|'prism'|'spirit'|'crown'|'pet'|'study'|'compass'|'aurora';
type Point = readonly [number,number,number];
const TAU=Math.PI*2;
const NO_RAYCAST: T.Object3D['raycast']=()=>{};
/** Crayon-brown outline shared by every floor emblem, so it reads on bright sand and snow. */
const INK=0x624739;
/** Paved plazas sit ~.12–.23 above the avatar origin; floor emblems ride just above that so they are
 * not buried (the old seal at y≈.05 was hidden under the plaza paving). */
const FLOOR_LIFT=.2;

/** Small, original triangle sculptures. RGBA vertex colours keep each sculpture in one draw
 * and let watercolour edges fade without textures. */
class Sculpture {
  private positions:number[]=[];
  private colors:number[]=[];
  private tint=new T.Color();
  triangle(a:Point,b:Point,c:Point,color:T.ColorRepresentation,alpha:number|readonly [number,number,number]=1){
    this.tint.set(color);
    const alphas=typeof alpha==='number'?[alpha,alpha,alpha]:alpha;
    [a,b,c].forEach((p,i)=>{this.positions.push(...p);this.colors.push(this.tint.r,this.tint.g,this.tint.b,alphas[i]);});
  }
  polygon(points:Point[],color:T.ColorRepresentation,alpha=1){
    for(let i=1;i<points.length-1;i++)this.triangle(points[0],points[i],points[i+1],color,alpha);
  }
  /** Flat ring on the floor (or a hat band). innerAlpha lets the ring bleed inward like paint. */
  band(radius:number,width:number,y:number,color:T.ColorRepresentation,start=0,end=TAU,alpha=1,innerAlpha=alpha){
    const steps=Math.max(2,Math.ceil((end-start)*12));
    for(let i=0;i<steps;i++){
      const a=start+(end-start)*i/steps,b=start+(end-start)*(i+1)/steps;
      const p:Point=[Math.cos(a)*radius,y,Math.sin(a)*radius];
      const q:Point=[Math.cos(b)*radius,y,Math.sin(b)*radius];
      const r:Point=[Math.cos(b)*(radius-width),y,Math.sin(b)*(radius-width)];
      const s:Point=[Math.cos(a)*(radius-width),y,Math.sin(a)*(radius-width)];
      this.triangle(p,q,r,color,[alpha,alpha,innerAlpha]);this.triangle(p,r,s,color,[alpha,innerAlpha,innerAlpha]);
    }
  }
  stroke(a:Point,b:Point,width:number,color:T.ColorRepresentation,alpha=1){
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1;
    const x=-dy/length*width/2,y=dx/length*width/2;
    this.polygon([[a[0]+x,a[1]+y,a[2]],[b[0]+x,b[1]+y,b[2]],[b[0]-x,b[1]-y,b[2]],[a[0]-x,a[1]-y,a[2]]],color,alpha);
  }
  /** Stroke lying on the floor plane (x,z). */
  floorStroke(ax:number,az:number,bx:number,bz:number,y:number,width:number,color:T.ColorRepresentation,alpha=1){
    const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz)||1,x=-dz/length*width/2,z=dx/length*width/2;
    this.polygon([[ax+x,y,az+z],[bx+x,y,bz+z],[bx-x,y,bz-z],[ax-x,y,az-z]],color,alpha);
  }
  star(x:number,y:number,z:number,r:number,color:T.ColorRepresentation,points=4,alpha=1){
    const vertices:Point[]=[];
    for(let i=0;i<points*2;i++){const a=i*Math.PI/points+Math.PI/2,d=i%2?r*.32:r;vertices.push([x+Math.cos(a)*d,y+Math.sin(a)*d,z]);}
    for(let i=0;i<vertices.length;i++)this.triangle([x,y,z],vertices[i],vertices[(i+1)%vertices.length],color,alpha);
  }
  floorStar(x:number,z:number,y:number,r:number,color:T.ColorRepresentation,points=5,alpha=1,spin=0){
    const vertices:Point[]=[];
    for(let i=0;i<points*2;i++){const a=i*Math.PI/points+spin,d=i%2?r*.4:r;vertices.push([x+Math.cos(a)*d,y,z+Math.sin(a)*d]);}
    for(let i=0;i<vertices.length;i++)this.triangle([x,y,z],vertices[i],vertices[(i+1)%vertices.length],color,alpha);
  }
  leaf(x:number,y:number,z:number,size:number,angle:number,color:T.ColorRepresentation,alpha=1,vein=true){
    const c=Math.cos(angle),s=Math.sin(angle);
    const p=(u:number,v:number):Point=>[x+(u*c-v*s)*size,y+(u*s+v*c)*size,z];
    this.polygon([p(0,-1),p(-.48,-.15),p(-.32,.56),p(0,1),p(.48,.15),p(.32,-.56)],color,alpha);
    if(vein)this.stroke(p(0,-.72),p(0,.72),.012,0xfff7df,alpha);
  }
  /** Leaf lying on the floor; angle is the direction its tip points to. */
  floorLeaf(x:number,z:number,y:number,size:number,angle:number,color:T.ColorRepresentation,alpha=1){
    const c=Math.cos(angle),s=Math.sin(angle);
    const p=(u:number,v:number):Point=>[x+(v*c-u*s)*size,y,z+(v*s+u*c)*size];
    this.polygon([p(0,-1),p(-.46,-.2),p(-.34,.5),p(0,1),p(.46,.2),p(.34,-.5)],color,alpha);
  }
  /** Rounded petal on the floor from radius r0 to r1 around angle a. */
  floorPetal(a:number,r0:number,r1:number,width:number,y:number,color:T.ColorRepresentation,alpha=1,tipAlpha=alpha){
    const c=Math.cos(a),s=Math.sin(a),mid=(r0+r1)/2,half=(r1-r0)/2;
    const pts:Point[]=[];
    for(let i=0;i<=14;i++){const t=i/14*TAU,u=Math.cos(t)*half,v=Math.sin(t)*width/2*(1-.25*Math.cos(t));pts.push([c*(mid+u)-s*v,y,s*(mid+u)+c*v]);}
    const centre:Point=[c*mid,y,s*mid];
    for(let i=0;i<pts.length-1;i++)this.triangle(centre,pts[i],pts[i+1],color,[alpha,tipAlpha,tipAlpha]);
  }
  heart(x:number,y:number,z:number,size:number,color:T.ColorRepresentation,alpha=1){
    const pts:Point[]=[];
    for(let i=0;i<=24;i++){const t=i/24*TAU,hx=16*Math.sin(t)**3,hy=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);pts.push([x+hx/17*size,y+hy/17*size,z]);}
    this.polygon([[x,y,z],...pts],color,alpha);
  }
  /** A thin vertical light streak that fades upward (legend pillar). */
  streak(angle:number,radius:number,y0:number,height:number,width:number,color:T.ColorRepresentation,alpha:number){
    const t=angle+Math.PI/2,dx=Math.cos(t)*width/2,dz=Math.sin(t)*width/2,x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
    this.triangle([x-dx,y0,z-dz],[x+dx,y0,z+dz],[x+dx,y0+height,z+dz],color,[alpha,alpha,0]);
    this.triangle([x-dx,y0,z-dz],[x+dx,y0+height,z+dz],[x-dx,y0+height,z-dz],color,[alpha,0,0]);
  }
  /** Low cylindrical glow wall around the feet, fading upward. */
  curtain(radius:number,y0:number,height:number,color:T.ColorRepresentation,alpha:number){
    const steps=40;
    for(let i=0;i<steps;i++){
      const a=i*TAU/steps,b=(i+1)*TAU/steps;
      const p:Point=[Math.cos(a)*radius,y0,Math.sin(a)*radius],q:Point=[Math.cos(b)*radius,y0,Math.sin(b)*radius];
      const pt:Point=[p[0],y0+height,p[2]],qt:Point=[q[0],y0+height,q[2]];
      this.triangle(p,q,qt,color,[alpha,alpha,0]);this.triangle(p,qt,pt,color,[alpha,0,0]);
    }
  }
  book(x:number,y:number,z:number,size:number){
    this.polygon([[x,y,z],[x-size,y+.1,z],[x-size,y+size*.8,z],[x,y+size*.62,z]],0x9de7ff);
    this.polygon([[x,y,z],[x+size,y+.1,z],[x+size,y+size*.8,z],[x,y+size*.62,z]],0xf0f8ff);
    this.stroke([x,y,z-.005],[x,y+size*.62,z-.005],.018,0x5375db);
    for(const side of [-1,1])for(let i=0;i<2;i++)this.stroke([x+side*size*.2,y+size*(.25+i*.2),z+.008],[x+side*size*.78,y+size*(.33+i*.2),z+.008],.012,0x688edc);
  }
  get empty(){return this.positions.length===0;}
  geometry(){
    const result=new T.BufferGeometry();
    result.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    result.setAttribute('color',new T.Float32BufferAttribute(this.colors,4));
    result.computeBoundingSphere();
    return result;
  }
}

function themeFor(t:TitleDefinition):Theme{
  if(t.id==='math-friend')return 'aurora';
  if(t.id==='level-1000'||t.id==='level-2000'||t.id==='rich-100m')return 'crown';
  if(t.style==='wealth')return 'compass';
  if(t.id==='level-500')return 'spirit';
  if(t.id==='level-300')return 'prism';
  if(t.id==='level-100')return 'constellation';
  if(t.style==='pet')return 'pet';
  if(t.style==='explorer')return 'compass';
  if(t.style==='study')return 'study';
  return 'leaf';
}
const PALETTES:Record<Theme,readonly [number,number,number]>={
  leaf:[0x5fbf7f,0xa9cf73,0x85d9b5],constellation:[0x8e74d8,0xf2be58,0xc9b6f2],
  prism:[0x67c5c3,0xe9788b,0xa58ce0],spirit:[0x5fcfc4,0xa9dcff,0x8796e6],
  crown:[0xf2be58,0xffe7a6,0xe9788b],pet:[0xf0a07e,0xffd7ae,0xf08fb4],
  study:[0x6f9be6,0xbfe6ff,0xa995ea],compass:[0xe8b54e,0xa9cf73,0xffe3a8],
  aurora:[0x67d8b8,0xa58ce0,0xf7a9cc],
};
/** Tier colours: fill, accent, light. They are Berry Forest's own palette (design 0-2). */
const TIER_COLORS:Record<TitleTier,readonly [number,number,number]>={
  sprout:[0x7fbf5a,0xa9cf73,0xe7f7c6],
  bud:[0xe9788b,0xf6b2bf,0xfff0e8],
  star:[0xf2be58,0x7567ad,0xfff3d8],
  mystic:[0x46b3b0,0x7567ad,0xdaf3ef],
  legend:[0xf2be58,0xe9788b,0xfff3d8],
};
/** One shared cycle per tier: the floor emblem, body ornaments and motes all move on it. */
const TIER_PERIOD:Record<TitleTier,number>={sprout:4,bud:5,star:3,mystic:6,legend:3.2};

function floorEmblem(floor:Sculpture,tier:TitleTier){
  const [fill,accent,light]=TIER_COLORS[tier];
  if(tier==='sprout'){
    // One ring of small leaves: the quietest, single-layer emblem.
    floor.band(.92,.1,.04,INK,0,TAU,.6);floor.band(.905,.065,.045,fill,0,TAU,1);
    for(let i=0;i<6;i++){const a=i*TAU/6+.3,x=Math.cos(a)*.93,z=Math.sin(a)*.93;floor.floorLeaf(x,z,.047,.23,a+Math.PI/2,INK,.65);floor.floorLeaf(x,z,.05,.19,a+Math.PI/2,i%2?fill:accent,1);}
  }else if(tier==='bud'){
    // A scalloped circle of eight petals.
    for(let i=0;i<8;i++){const a=i*TAU/8;floor.floorPetal(a,.62,1.06,.4,.04,INK,.45,.55);}
    for(let i=0;i<8;i++){const a=i*TAU/8;floor.floorPetal(a,.65,1.02,.33,.045,fill,.6,1);floor.floorPetal(a,.72,.92,.13,.05,light,.85);}
    floor.band(.6,.04,.052,accent,0,TAU,.9);
  }else if(tier==='star'){
    // Gold double border with an eight-star constellation tied between the rings.
    floor.band(1.1,.1,.04,INK,0,TAU,.45);floor.band(1.08,.05,.045,fill,0,TAU,.95);
    floor.band(.86,.06,.04,INK,0,TAU,.4);floor.band(.85,.028,.045,fill,0,TAU,.95);
    const points:[number,number][]=[];
    for(let i=0;i<8;i++){const a=i*TAU/8+.2,r=i%2?.93:1.0;points.push([Math.cos(a)*r,Math.sin(a)*r]);}
    for(let i=0;i<8;i++){const [ax,az]=points[i],[bx,bz]=points[(i+3)%8];floor.floorStroke(ax*.78,az*.78,bx*.78,bz*.78,.046,.018,accent,.55);}
    points.forEach(([x,z],i)=>{floor.floorStar(x*.97,z*.97,.05,i%2?.1:.15,INK,5,.6);floor.floorStar(x*.97,z*.97,.053,i%2?.075:.115,i%2?light:fill,5,1);});
  }else if(tier==='mystic'){
    // Wide double watercolour circle with a low glowing wall: reads from the far plaza camera.
    // Its inner twin turns the other way (turningOrnament).
    floor.band(1.18,.44,.04,fill,0,TAU,.95,.35);
    for(let i=0;i<5;i++){const a=i*TAU/5;floor.band(1.18,.05,.046,INK,a+.05,a+TAU/5-.12,.7);floor.band(.8,.04,.046,INK,a+.2,a+TAU/5-.05,.55);}
    floor.curtain(1.12,.02,.6,fill,.8);
    for(let i=0;i<4;i++){const a=i*TAU/4+Math.PI/4;
      for(const side of [-1,1]){const b=a+side*.2;floor.floorLeaf(Math.cos(b)*.97,Math.sin(b)*.97,.05,.2,b+side*.9,INK,.6);floor.floorLeaf(Math.cos(b)*.97,Math.sin(b)*.97,.054,.16,b+side*.9,accent,1);}
    }
  }else{
    // A large five-petal berry blossom (centre left open for the feet), a glowing gold wall
    // and light streaks that rise from its rim.
    for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;floor.floorPetal(a,.46,1.12,.8,.04,INK,.65,.75);}
    for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;floor.floorPetal(a,.5,1.07,.7,.045,accent,.8,1);floor.floorPetal(a,.6,.92,.28,.05,light,.9,.3);}
    floor.band(1.17,.07,.05,fill,0,TAU,1);floor.band(1.19,.02,.046,INK,0,TAU,.6);
    floor.curtain(1.13,.02,1.1,fill,.75);
    for(let i=0;i<16;i++){const a=i*TAU/16+.1;floor.streak(a,1.0+(i%3)*.04,.06,1.45+((i*7)%5)*.2,.14+(i%2)*.06,i%3?fill:light,1);}
  }
}

function tierBody(figure:Sculpture,tier:TitleTier){
  const [fill,accent,light]=TIER_COLORS[tier];
  if(tier==='bud')for(const side of [-1,1]){
    // Two closed flower buds at the hips.
    figure.leaf(side*.62,.5,.2,.11,side*.7,0x7fbf5a);
    figure.polygon([[side*.66,.58,.22],[side*.58,.72,.22],[side*.66,.86,.22],[side*.74,.72,.22]],fill);
    figure.polygon([[side*.66,.62,.23],[side*.62,.72,.23],[side*.66,.8,.23],[side*.7,.72,.23]],light);
  }else if(tier==='star')for(const side of [-1,1])for(let i=0;i<2;i++)figure.star(side*(.56+i*.18),1.5+i*.24,.18,.07+i*.02,i?fill:light,4);
  else if(tier==='mystic'||tier==='legend'){
    // Leaf wings fanned behind the back; the face and front stay open.
    const n=tier==='legend'?4:3,size=tier==='legend'?.26:.22;
    for(const side of [-1,1])for(let i=0;i<n;i++){
      const a=side*(.35+i*.32),x=side*(.38+i*.14),y=1.25+i*.15;
      figure.leaf(x,y,-.32,size*1.12,a-side*Math.PI/2,INK,.45,false);
      figure.leaf(x,y,-.31,size,a-side*Math.PI/2,i%2?accent:fill,.88);
    }
  }
}

function themeFigure(figure:Sculpture,theme:Theme,t:TitleDefinition,palette:readonly [number,number,number]){
  if(theme==='leaf'){
    // A rising wreath leaves the face and front of the body open.
    for(const side of [-1,1])for(let i=0;i<6;i++){
      const a=.25+i*.23;figure.leaf(side*(.67+.25*Math.sin(a)),.3+i*.18,.14,.13,side*(-.8+i*.14),palette[i%3]);
    }
    figure.star(0,.18,.5,.11,palette[1]);
  }else if(theme==='constellation'){
    // Gold stars tied by a line, with small leaves resting between them.
    const points:Point[]=[[-.96,1.1,.08],[-.78,1.76,.08],[-.4,2.1,.08],[.17,2.24,.08],[.69,1.94,.08],[.98,1.31,.08]];
    for(let i=0;i<points.length;i++){
      const p=points[i];figure.star(...p,i===3?.14:.1,palette[i%2],5);
      if(i){const q=points[i-1];figure.stroke(q,p,.016,palette[1]);figure.leaf((p[0]+q[0])/2,(p[1]+q[1])/2-.05,.07,.075,Math.atan2(p[1]-q[1],p[0]-q[0]),0x7fbf5a);}
    }
  }else if(theme==='prism'){
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=side*(.5+i*.17),y=1.15+i*.15;
      figure.polygon([[side*.38,1.05,.16],[x,y+.52,.12],[side*(.87+i*.1),y+.29,.1],[side*.52,.94,.16]],palette[i],.85);
      figure.stroke([x,y+.48,.09],[side*.48,1.04,.13],.014,0xffffff);
    }
    figure.band(.48,.055,2.25,palette[1],0,TAU,.8);figure.band(.56,.016,2.25,palette[0]);
  }else if(theme==='spirit'){
    // A crescent strip and two curving light ribbons; never an opaque disc over the face.
    for(let i=0;i<28;i++){
      const a=-1.15+i*4.6/28,b=-1.15+(i+1)*4.6/28;
      const p=(v:number,r:number):Point=>[.75+Math.cos(v)*r,1.9+Math.sin(v)*r,.08];
      const w=.055*Math.sin((i+.5)*Math.PI/28);
      figure.polygon([p(a,.28),p(b,.28),p(b,.28-w),p(a,.28-w)],palette[1]);
    }
    for(const side of [-1,1])for(let i=0;i<18;i++){
      const u=i/18,v=(i+1)/18,c=(s:number):Point=>[side*(.7+.25*Math.sin(s*Math.PI)),.3+s*1.5,.12-s*.2];
      figure.stroke(c(u),c(v),.035*(1-u*.6),palette[0],.85*(1-u*.5));
    }
    for(const side of [-1,1])for(let i=0;i<2;i++)figure.leaf(side*(.72+i*.15),.72+i*.32,.12,.18,side*.35,palette[i]);
  }else if(theme==='crown'){
    if(t.id==='level-1000'){
      // Golden branches open upward from the band, each tipped with a leaf.
      figure.band(.38,.07,2.12,palette[0]);figure.band(.4,.02,2.08,INK,0,TAU,.6);
      for(let i=0;i<7;i++){
        const a=i*TAU/7,c=Math.cos(a),s=Math.sin(a),r0=.38,r1=.46;
        const base:Point=[c*r0,2.15,s*r0],tip:Point=[c*r1,2.44,s*r1];
        const tangent=[-s*.02,0,c*.02];
        figure.polygon([[base[0]-tangent[0],base[1],base[2]-tangent[2]],[base[0]+tangent[0],base[1],base[2]+tangent[2]],[tip[0]+tangent[0],tip[1],tip[2]+tangent[2]],[tip[0]-tangent[0],tip[1],tip[2]-tangent[2]]],palette[0]);
        figure.polygon([[tip[0],tip[1]+.06,tip[2]],[tip[0]+tangent[0]*3,tip[1],tip[2]+tangent[2]*3],[tip[0],tip[1]-.05,tip[2]],[tip[0]-tangent[0]*3,tip[1],tip[2]-tangent[2]*3]],i%2?palette[1]:0x9fd36d);
      }
    }else{
      // A real circular five-point crown reads from every camera angle.
      figure.band(.38,.065,2.15,palette[0]);figure.band(.4,.018,2.11,palette[1]);
      for(let i=0;i<5;i++){
        const a=i*TAU/5,b=(i+1)*TAU/5,m=(a+b)/2;
        figure.triangle([Math.cos(a)*.38,2.15,Math.sin(a)*.38],[Math.cos(m)*.42,2.48,Math.sin(m)*.42],[Math.cos(b)*.38,2.15,Math.sin(b)*.38],palette[i%2]);
        figure.star(Math.cos(m)*.42,2.45,Math.sin(m)*.42,.055,palette[2]);
      }
      if(t.id==='level-2000'){
        // Big berry-blossom halo standing behind the crown: above and behind the head, never over the body.
        const cx=0,cy=2.08,cz=-.42;
        for(let i=0;i<10;i++){const a=i*TAU/10;figure.leaf(cx+Math.cos(a)*.32,cy+Math.sin(a)*.32,cz,.17,a-Math.PI/2,INK,.55,false);}
        for(let i=0;i<10;i++){const a=i*TAU/10;figure.leaf(cx+Math.cos(a)*.32,cy+Math.sin(a)*.32,cz+.01,.14,a-Math.PI/2,i%2?0xe9788b:0xf6b2bf,.95,false);}
        for(let i=0;i<10;i++){const a=i*TAU/10+TAU/20;figure.star(cx+Math.cos(a)*.47,cy+Math.sin(a)*.47,cz+.02,.05,0xf2be58,4);}
      }
    }
  }else if(theme==='pet'){
    for(const side of [-1,1]){
      figure.leaf(side*.8,.68,.12,.19,side*.65,0x7fbf5a);
      // Round paw pads and four little toes, plus small heart-shaped leaves.
      figure.star(side*.8,.94,.12,.105,palette[1],5);
      for(let i=0;i<4;i++)figure.star(side*.8+(i-1.5)*.065,1.09-Math.abs(i-1.5)*.022,.12,.032,palette[2],5);
      figure.heart(side*.62,1.35,.14,.09,palette[2]);figure.heart(side*.95,1.25,.1,.07,0x9fd36d);
    }
  }else if(theme==='study'){
    for(const side of [-1,1])figure.book(side*.77,1.03,.1,.24);
    const grade=t.grade??3;
    for(let i=0;i<6;i++){const a=i*TAU/6;figure.star(Math.cos(a)*.96,.55+(i%3)*.25,.1,.055,palette[(i+grade)%3]);}
  }else if(theme==='compass'){
    for(const side of [-1,1]){
      figure.star(side*.85,1.15,.1,.15,palette[0]);
      figure.leaf(side*.9,.75,.1,.13,side*.5,palette[1]);
    }
  }else{
    // Three airy aurora ribbons over an open book with floating math marks.
    for(let ribbon=0;ribbon<3;ribbon++)for(let i=0;i<40;i++){
      const p=(step:number,edge:number):Point=>{
        const a=step/40*TAU,r=.86+.11*Math.sin(a*2+ribbon);
        return [Math.cos(a)*r,.35+ribbon*.23+(Math.sin(a*2+ribbon)+1)*.42+edge,Math.sin(a)*r];
      };
      figure.polygon([p(i,0),p(i+1,0),p(i+1,.045),p(i,.045)],palette[ribbon],.8);
    }
    figure.book(0,2.02,.1,.2);figure.star(-.36,2.22,.1,.07,palette[0]);figure.star(.36,2.22,.1,.07,palette[2]);
    const ink=0x5a64b8,glyph=(x:number,y:number,kind:number)=>{const z=.14,s=.07;
      if(kind===0){figure.stroke([x-s,y,z],[x+s,y,z],.022,ink);figure.stroke([x,y-s,z],[x,y+s,z],.022,ink);}
      else if(kind===1){figure.stroke([x-s,y-s,z],[x+s,y+s,z],.022,ink);figure.stroke([x-s,y+s,z],[x+s,y-s,z],.022,ink);}
      else{figure.stroke([x-s,y+.03,z],[x+s,y+.03,z],.022,ink);figure.stroke([x-s,y-.03,z],[x+s,y-.03,z],.022,ink);}};
    glyph(-.62,1.7,0);glyph(.64,1.62,1);glyph(-.78,1.25,2);glyph(.82,1.2,0);
  }
}

/** Ornament that turns on its own (the third draw): mystic inner ring, legend berry-flower halo,
 * and the leaf compass of the 100-expedition title. */
function turningOrnament(extra:Sculpture,tier:TitleTier,t:TitleDefinition){
  const [fill,accent,light]=TIER_COLORS[tier];
  if(tier==='mystic'){
    for(let i=0;i<3;i++){const a=i*TAU/3;extra.band(.74,.2,.05,accent,a,a+TAU/3-.3,1,.45);extra.band(.74,.03,.056,INK,a+.05,a+TAU/3-.35,.6);}
    for(let i=0;i<6;i++){const a=i*TAU/6+.5;extra.floorStar(Math.cos(a)*.66,Math.sin(a)*.66,.058,.07,light,4,1,a);}
  }else if(tier==='legend'){
    // A gold petal ring between the blossom and the feet, turning against the blossom.
    for(let i=0;i<10;i++){const a=i*TAU/10;extra.floorPetal(a,.52,.8,.16,.058,fill,1,.7);}
    for(let i=0;i<10;i++){const a=i*TAU/10+TAU/20;extra.floorStar(Math.cos(a)*.66,Math.sin(a)*.66,.062,.06,light,4,1,a);}
    if(t.id==='expedition-10'){
      // A rotating leaf compass under the feet: north leaf is longest.
      for(let i=0;i<4;i++){const a=i*TAU/4;const len=i===0?.62:.42;extra.floorLeaf(Math.cos(a)*len/2,Math.sin(a)*len/2,.062,len/2,a,INK,.55);extra.floorLeaf(Math.cos(a)*len/2,Math.sin(a)*len/2,.066,len/2-.04,a,i===0?0xe9788b:0x7fbf5a,.95);}
      extra.floorStar(0,0,.07,.08,fill,4,1);
    }
  }
}

/** Feet-relative cosmetic only. Four draw meshes at most, exactly six animated motes.
 * Caller owns visibility/distance/reduced-motion policy and must dispose before detaching.
 * No textures, lights, timers, shared GPU resources, or per-frame object allocations.
 */
export function createTitleAura(t:TitleDefinition):TitleAura{
  const theme=themeFor(t),palette=PALETTES[theme],tier=titleTier(t),tierColors=TIER_COLORS[tier],period=TIER_PERIOD[tier];
  const root=new T.Group();root.name='title-aura:'+t.id;
  root.userData.titleAura=true;root.userData.titleTier=tier;
  const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();
  const makeMesh=(sculpture:Sculpture,opacity:number)=>{
    const geometry=sculpture.geometry();geometries.add(geometry);
    const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,toneMapped:false,forceSinglePass:true});materials.add(material);
    const mesh=new T.Mesh(geometry,material);mesh.raycast=NO_RAYCAST;root.add(mesh);return mesh;
  };
  const floor=new Sculpture(),figure=new Sculpture(),extra=new Sculpture();
  floorEmblem(floor,tier);
  themeFigure(figure,theme,t,palette);
  tierBody(figure,tier);
  turningOrnament(extra,tier,t);
  const seal=makeMesh(floor,.92),sculpture=makeMesh(figure,.9);
  const turning=extra.empty?null:makeMesh(extra,.9);
  seal.name='aura-floor-'+tier;sculpture.name='aura-'+theme;if(turning)turning.name='aura-turning-'+tier;
  seal.renderOrder=1;sculpture.renderOrder=2;if(turning)turning.renderOrder=2;
  const moteShape=new Sculpture();
  if(tier==='sprout'||theme==='pet')moteShape.leaf(0,0,0,1,0,0xffffff,1,false);
  else if(tier==='bud')moteShape.heart(0,0,0,1,0xffffff);
  else moteShape.star(0,0,0,1,0xffffff,tier==='star'||theme==='constellation'?5:4);
  // A crossed star/petal makes the six motes visible from oblique views too.
  const moteGeometry=moteShape.geometry();
  const back=moteGeometry.clone();back.rotateY(Math.PI/2);
  const a=moteGeometry.getAttribute('position'),b=back.getAttribute('position');
  const positions=new Float32Array(a.array.length+b.array.length);positions.set(a.array);positions.set(b.array,a.array.length);
  const colors=new Float32Array(positions.length);colors.fill(1);
  moteGeometry.setAttribute('position',new T.BufferAttribute(positions,3));moteGeometry.setAttribute('color',new T.BufferAttribute(colors,3));moteGeometry.computeBoundingSphere();back.dispose();
  geometries.add(moteGeometry);
  const moteMaterial=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false,toneMapped:false,forceSinglePass:true});materials.add(moteMaterial);
  const motes=new T.InstancedMesh(moteGeometry,moteMaterial,6);motes.name='aura-six-motes';motes.instanceMatrix.setUsage(T.DynamicDrawUsage);motes.frustumCulled=false;motes.raycast=NO_RAYCAST;motes.renderOrder=3;
  const color=new T.Color();for(let i=0;i<6;i++)motes.setColorAt(i,color.setHex(i%3===2?palette[1]:tierColors[i%2]));
  root.add(motes);
  const pose=new T.Object3D();
  let disposed=false;
  const update=(time:number,moving=false)=>{
    if(disposed)return;
    // Modulo prevents large elapsed clocks from losing animation precision.
    const clock=Number.isFinite(time)?((time%3600)+3600)%3600:0,drift=moving?.6:1;
    const phase=(clock%period)/period,wave=Math.sin(phase*TAU);
    seal.scale.set(1,1,1);seal.rotation.set(0,0,0);seal.position.set(0,FLOOR_LIFT,0);if(turning)turning.position.set(0,FLOOR_LIFT,0);sculpture.position.set(0,0,0);sculpture.rotation.set(0,0,0);
    if(tier==='sprout'){
      // Quiet breathing: emblem and wreath swell together.
      const s=1+.03*wave;seal.scale.set(s,1,s);sculpture.position.y=.025*wave;
    }else if(tier==='bud'){
      // Slow sway: the petal circle and the body ornaments lean on the same beat.
      seal.rotation.y=.16*wave;sculpture.rotation.y=.07*wave;sculpture.position.y=.02*wave;
    }else if(tier==='star'){
      // Starlight cycle: the constellation turns one star-step per cycle and twinkles.
      seal.rotation.y=(clock/period)*TAU/8;const s=1+.025*Math.max(0,Math.sin(phase*TAU*2));seal.scale.set(s,1,s);sculpture.position.y=.025*wave;
    }else if(tier==='mystic'){
      // Counter-rotation: outer circle forwards, inner circle back, both on the same cycle.
      seal.rotation.y=phase*TAU/5;if(turning)turning.rotation.y=-phase*TAU/3;sculpture.position.y=.03*wave;
    }else{
      // Light fills upward, holds, then scatters; the blossom halo turns on the same beat.
      const fill=phase<.55?T.MathUtils.smootherstep(phase,0,.55):1-T.MathUtils.smoothstep(phase,.7,1)*.88;
      seal.scale.set(1,.12+.88*fill,1);seal.rotation.y=phase*TAU/5;
      if(turning)turning.rotation.y=-phase*TAU/8;sculpture.position.y=.025*Math.sin(phase*TAU);
    }
    for(let i=0;i<6;i++){
      const offset=i/6;let x=0,y=0,z=0,size=.07,spin=0;
      if(tier==='sprout'){
        const local=(phase+offset)%1,a=offset*TAU+phase*TAU*.25,r=.82+.08*Math.sin(local*TAU);
        x=Math.cos(a)*r;z=Math.sin(a)*r;y=.25+local*1.2*drift;size=.075*Math.sin(local*Math.PI)+.01;spin=local*3;
      }else if(tier==='bud'){
        const a=offset*TAU+.25*wave,r=.85+.06*Math.sin(phase*TAU+i);
        x=Math.cos(a)*r;z=Math.sin(a)*r;y=.5+(i%3)*.42+.12*Math.sin(phase*TAU+offset*TAU)*drift;size=.07;spin=.4*wave;
      }else if(tier==='star'){
        const a=offset*TAU+phase*TAU,r=.9;
        x=Math.cos(a)*r;z=Math.sin(a)*r;y=1.0+.35*Math.sin(a*2)*drift;size=.06+.035*Math.max(0,Math.sin((phase+offset)*TAU*2));spin=-a;
      }else if(tier==='mystic'){
        const dir=i<3?1:-1,a=(i%3)/3*TAU+dir*phase*TAU,r=i<3?.95:.72;
        x=Math.cos(a)*r;z=Math.sin(a)*r;y=(i<3?.55:1.55)+.1*Math.sin(phase*TAU*2+i)*drift;size=.075;spin=-a;
      }else{
        const a=offset*TAU+.4,lift=phase<.55?T.MathUtils.smootherstep(phase,0,.55):1,scatter=phase<.55?0:T.MathUtils.smoothstep(phase,.55,1);
        const r=.92+.16*scatter;x=Math.cos(a+scatter*.8)*r;z=Math.sin(a+scatter*.8)*r;
        y=.2+lift*(1.6+(i%3)*.22)*drift+scatter*.15;size=(.08+.02*(i%2))*(1-scatter*.85);spin=phase*TAU*2+i;
      }
      pose.position.set(x,y,z);pose.rotation.set(Math.sin(spin)*.35,-spin,Math.sin(spin+offset*TAU)*.3);
      pose.scale.setScalar(Math.max(.004,size*1.35));pose.updateMatrix();motes.setMatrixAt(i,pose.matrix);
    }
    motes.instanceMatrix.needsUpdate=true;
  };
  update(0);
  return {root,update,dispose(){
    if(disposed)return;disposed=true;
    root.removeFromParent();root.clear();motes.dispose();
    for(const geometry of geometries)geometry.dispose();
    for(const material of materials)material.dispose();
    geometries.clear();materials.clear();
  }};
}

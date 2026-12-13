/* src/runners.js */
/* 智援 · 甲乙两位骑手。局部前方为 +Z，车轮接地点 y=0，单位为米。
 * 前叉、车轮、曲柄和两块脚踏分别运动。多车复用同色车身的几何和材质。
 * 路线时钟与车辆动画分开，拖动进度条或改变演示倍速不改变交接时刻。
 */
(function (host) {
  'use strict';
  const PI = Math.PI, TAU = 2*PI;
  const clamp = x => Math.max(0,Math.min(1,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = (a,b,x) => { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
  function group(T,parent,name) {
    const g = new T.Group();
    g.name = name;
    if (parent) parent.add(g);
    return g;
  }

  // 在关节的局部坐标内合并形体。所有顶点色均由 sRGB 转为 Three 的线性工作色。
  function shapes(T) {
    const positions=[],normals=[],colors=[],indices=[];
    function add(g,tint,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
      if (rx || ry || rz) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));
      const p=g.attributes.position, n=g.attributes.normal, col=new T.Color(tint);
      const base=positions.length/3;
      for(let i=0;i<p.count;i++){
        positions.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
        normals.push(n.getX(i),n.getY(i),n.getZ(i));
        colors.push(col.r,col.g,col.b);
      }
      const idx=g.index;
      for(let i=0;i<(idx ? idx.count : p.count);i++) indices.push(base+(idx ? idx.getX(i) : i));
      g.dispose();
    }
    function box(t,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0) {
      r=Math.min(r,w*.499,h*.499,d*.499);
      if (!r) return add(new T.BoxGeometry(w,h,d),t,x,y,z,rx,ry,rz);
      // 将六个面的边界向八个圆角的切平面投影，保留平面与小圆角。
      const g=new T.BoxGeometry(2,2,2,5,5,5), p=g.attributes.position,n=g.attributes.normal;
      const round=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.2);
      for(let i=0;i<p.count;i++){
        const a=p.getX(i), b=p.getY(i), c=p.getZ(i), u=round(a),v=round(b),s=round(c);
        const l=Math.hypot(u,v,s);
        p.setXYZ(i,Math.sign(a)*(w/2-r)+r*u/l, Math.sign(b)*(h/2-r)+r*v/l,
          Math.sign(c)*(d/2-r)+r*s/l);
        n.setXYZ(i,u/l,v/l,s/l);
      }
      add(g,t,x,y,z,rx,ry,rz);
    }
    function oval(t,x,y,z,w,h,d,rx=0,ry=0,rz=0,segments=12) {
      add(new T.SphereGeometry(1,segments,Math.ceil(segments*.66)).scale(w,h,d),t,x,y,z,rx,ry,rz);
    }
    function tube(t,r,points) {
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      add(new T.TubeGeometry(curve,Math.max(6,points.length*3),r,6,false),t);
    }
    function taper(t,x,y,z,top,bottom,height,segments=12,depth=1) {
      add(new T.CylinderGeometry(top,bottom,height,segments).scale(1,1,depth),t,x,y,z);
    }
    function lathe(t,x,y,z,profile,segments=14) {
      add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),segments),t,x,y,z);
    }
    function finish(parent,name,mat) {
      const g=new T.BufferGeometry();
      for(const [field,values] of [['position',positions],['normal',normals],['color',colors]])
        g.setAttribute(field,new T.Float32BufferAttribute(values,3));
      g.setIndex(indices);
      const mesh=new T.Mesh(g,mat);
      mesh.name=name;
      mesh.castShadow=mesh.receiveShadow=true;
      parent.add(mesh);
      return mesh;
    }
    function rod(t,a,b,r,segments=8,r2=r){
      const v=new T.Vector3(...a),w=new T.Vector3(...b);
      const axis=w.clone().sub(v);
      const geom=new T.CylinderGeometry(r2,r,axis.length(),segments);
      geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
      v.lerp(w,.5);add(geom,t,v.x,v.y,v.z);
    }
    function ring(t,x,y,z,r,thickness,count=40,sides=7){
      add(new T.TorusGeometry(r,thickness,sides,count),t,x,y,z,0,PI/2);
    }
    return {add,box,oval,tube,taper,lathe,rod,ring,finish};
  }

  function drop(p,color,x,y,z,r) {
    p.oval(color,x,y,z,r,r,.20*r);
    p.taper(color,x,y+.73*r,z,.045*r,.91*r,1.65*r,12,.16);
  }
  const crateCache=new WeakMap();
  function makeCrate(T) {
    if (crateCache.has(T)) return crateCache.get(T).clone();
    const root=group(T,null,'蓝盖饮用水 · 一批'), p=shapes(T);
    const navy=0x123d90, aqua=0x11add9, ivory=0xf2fcff;
    p.box(navy,0,.149,0,.974,.298,.627,.025);
    p.box(0x1889e9,0,.158,0,.983,.209,.639,.021);
    for(const y of [.029,.292]) p.box(0x2b69c9,0,y,0,1,.046,.66,.016);
    p.box(0x91d8ff,0,.314,0,.989,.012,.648);
    // 两排压筋、嵌入式提手和正面水滴标。宽一米模板，装车时缩至 42 厘米。
    for(const s of [-1,1]){
      for(const x of [-.428,-.365,.365,.428]) p.box(navy,x,.155,s*.322,.025,.212,.012);
      p.box(ivory,0,.156,s*.325,.58,.159,.014,.006);
      p.oval(0x1554dc,0,.156,s*.332,.077,.077,.009);
      drop(p,ivory,0,.144,s*.343,.039);
      for(const x of [-.179,.179]){
        p.box(0x159bd4,x,.168,s*.336,.134,.015,.009);
        p.box(aqua,x,.138,s*.336,.093,.009,.009);
      }
      p.box(navy,s*.494,.212,0,.011,.066,.236,.005);
      p.box(0x0a2447,s*.4975,.211,0,.005,.043,.185);
      for(const z of [-.26,-.186,.186,.26]) p.box(navy,s*.493,.158,z,.011,.219,.025);
    }
    for(let row=-1;row<=1;row++) for(let j=0;j<4;j++){
      const x=(j-1.5)*.24,z=row*.21;
      p.lathe(0x7bd7fc,x,0,z,[[.094,.308],[.094,.395],[.088,.405],[.096,.415],
        [.096,.446],[.088,.47],[.064,.494],[.042,.512],[.042,.551]]);
      p.taper(ivory,x,.356,z,.095,.095,.057,14);
      p.taper(aqua,x,.328,z,.096,.096,.016,14);
      p.taper(0xd7f5ff,x,.425,z,.097,.097,.013,14);
      p.taper(0x1769cd,x,.53,z,.052,.052,.015);
      p.taper(0x0947c3,x,.566,z,.054,.054,.045,16);
      p.taper(0x368eff,x,.588,z,.049,.054,.009,16);
      p.oval(0xd9faff,x-.044,.454,z+.08,.012,.025,.007,-.2,-.38,0,8);
    }
    p.finish(root,'周转箱与十二瓶饮用水',new T.MeshStandardMaterial({
      vertexColors:true,metalness:.025,roughness:.38
    }));
    crateCache.set(T,root);
    return root.clone();
  }

  // 软接触影由几何顶点透明度插值产生，无纹理或外部素材。
  function contact(T) {
    const g=new T.BufferGeometry(),pos=[],rgba=[],index=[];
    const rings=[[0,1],[.32,.85],[.64,.33],[1,0]],sides=24;
    for(let j=0;j<rings.length;j++) for(let i=0;i<sides;i++){
      const angle=i*TAU/sides, a=j*sides+i, b=j*sides+(i+1)%sides;
      pos.push(Math.cos(angle)*rings[j][0],0,Math.sin(angle)*rings[j][0]);
      rgba.push(.012,.017,.035,rings[j][1]);
      if(j) index.push(a,b,a-sides,b,b-sides,a-sides);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
    g.setIndex(index);
    return new T.Mesh(g,new T.MeshBasicMaterial({
      vertexColors:true,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
    }));
  }
  const rubber=0x182132,graphite=0x253551,steel=0x93adc6,chrome=0xdce8ed;
  const brass=0xf6b853,cream=0xffefd1,grip=0x7d4028,leather=0xb45c2a;
  const R=.31, base=.54, frontGear=.108, rearGear=.052, crankHeight=.335;
  const cache=new WeakMap();

  function wheel(T,mat){
    const p=shapes(T);
    // 同心外胎、棕边和亮边轮辋；外胎纹与辐条反光片随轮子转动。
    p.ring(rubber,0,0,0,.275,.035,56,12);
    p.ring(0x202b3b,0,0,0,.301,.009,56);
    p.ring(steel,0,0,0,.24,.012,48);
    for(const s of [-1,1]){
      p.ring(0xdfb583,.024*s,0,0,.268,.012,56);
      p.ring(cream,.031*s,0,0,.261,.003,48);
      p.ring(chrome,.016*s,0,0,.244,.006,48);
      p.ring(graphite,.016*s,0,0,.235,.004,48);
      p.rod(steel,[.033*s,0,0],[.043*s,0,0],.039,16);
      p.rod(brass,[.043*s,0,0],[.052*s,0,0],.026,12);
      for(let n=0;n<28;n++){
        const a=(n+(s>0?.5:0))*TAU/28;
        p.box(0x313b49,.013*s,.306*Math.cos(a),.306*Math.sin(a),.016,.002,.021,0,a,s*.39);
      }
    }
    p.rod(chrome,[-.065,0,0],[.065,0,0],.024,16);
    for(let j=0;j<20;j++){
      const side=(j%2?1:-1),t=j*TAU/20,h=t+(j%4<2?.84:-.84);
      p.rod(j%2?chrome:steel,[side*.038,.031*Math.cos(h),.031*Math.sin(h)],
        [side*.005,.239*Math.cos(t),.239*Math.sin(t)],.0027,5);
      if(j===3||j===13){
        p.box(brass,0,.183*Math.cos(t),.183*Math.sin(t),.017,.032,.083,.006,t);
        p.box(cream,0,.185*Math.cos(t),.185*Math.sin(t),.018,.008,.066,0,t);
      }
    }
    return p.finish(group(T,null,''),'滚动轮组',mat);
  }

  // 弧形挡泥板单独固定在车架或前叉上，和轮胎之间留有间隙。
  function fender(p,y,z,paint,start,end){
    const points=(x,r)=>Array.from({length:10},(_,i)=>{
      const a=mix(start,end,i/9);
      return [x,y+Math.cos(a)*r,z+Math.sin(a)*r];
    });
    for(let i=-2;i<=2;i++)p.tube(paint,.015,points(i*.017,.34-i*i*.002));
    for(const s of [-1,1]){
      p.tube(cream,.0055,points(s*.047,.329));
      const a=start+.21;
      p.rod(steel,[s*.055,y,z],[s*.045,y+.33*Math.cos(a),z+.33*Math.sin(a)],.005);
    }
  }

  function build(T,index){
    const key=index%2;
    let pair=cache.get(T);
    if(!pair){pair=[];cache.set(T,pair)}
    if(pair[key])return pair[key].clone();
    const paint=key?0xee441f:0x114ee4,shade=key?0xb32615:0x0b319b,lit=key?0xff9126:0x28b9fd;
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.18});
    const light=new T.MeshBasicMaterial({vertexColors:true});
    const root=group(T,null,key?'乙 · 橘色单车':'甲 · 蓝色单车');
    const bank=group(T,root,'倾转车身'),fork=group(T,bank,'转向前叉');
    fork.position.set(0,R,base);
    const model=wheel(T,mat),rear=model.clone();
    model.name='前轮';rear.name='后轮';fork.add(model);bank.add(rear);
    rear.position.set(0,R,-base);
    let p=shapes(T);
    fender(p,R,-base,paint,-1.82,.93);
    // 低跨点弯梁、双后叉和伸缩座杆。
    const head=[0,.64,.48],neck=[0,.788,.454],post=[0,.678,-.115],bb=[0,crankHeight,.03];
    p.tube(paint,.041,[head,[0,.475,.333],[0,.365,.186],bb]);
    p.tube(lit,.011,[[0,.612,.413],[0,.508,.303],[0,.407,.168],[0,.381,.061]]);
    p.tube(shade,.019,[[0,.688,.47],[0,.549,.293],[0,.49,.108],[0,.53,-.054]]);
    p.rod(paint,bb,post,.034,16,.028);
    p.rod(cream,[0,.543,-.058],[0,.599,-.081],.034,16);
    p.rod(steel,post,[0,.744,-.137],.019,14);
    p.rod(graphite,[0,.65,-.104],post,.036,14);
    p.rod(paint,head,neck,.044,14);
    p.rod(cream,[0,.723,.466],[0,.763,.458],.046,14);
    p.rod(brass,neck,[0,.807,.451],.041,16);
    p.rod(graphite,[-.081,crankHeight,.03],[.081,crankHeight,.03],.053,16);
    for(const s of [-1,1]){
      const axle=[s*.057,R,-base];
      p.rod(paint,axle,[s*.051,crankHeight,.03],.016,10,.022);
      p.rod(paint,axle,[s*.01,.63,-.095],.013,10,.017);
      p.rod(steel,axle,[s*.091,R,-base],.018,8);
      p.rod(graphite,[s*.084,R,-base],[s*.096,R,-base],.014,6);
      p.oval(graphite,s*.047,.708,-.192,.019,.025,.019);
      p.oval(cream,s*.034,.448,.279,.005,.021,.029,-.15);
    }
    p.oval(graphite,0,.739,-.159,.139,.03,.126);
    p.oval(grip,0,.746,-.168,.14,.031,.125);
    p.oval(leather,0,.754,-.111,.083,.024,.13);
    p.oval(leather,0,.755,-.174,.133,.024,.121);
    p.oval(graphite,0,.517,-.815,.051,.048,.037,.59);
    p.oval(0xe32525,0,.519,-.831,.047,.041,.03,.59);
    p.oval(0xff7751,0,.535,-.846,.031,.012,.015,.59);

    // 链条按两个不同直径链轮的外公切线布置，链轮转速由齿比决定。
    const cy=crankHeight-R,cz=base+.03,axis=Math.atan2(cz,cy);
    const spread=Math.acos((rearGear-frontGear)/Math.hypot(cy,cz));
    for(const a of [axis+spread,axis-spread]){
      const y=Math.cos(a),z=Math.sin(a);
      const u=[.077,R+rearGear*y,-base+rearGear*z];
      const v=[.077,crankHeight+frontGear*y,.03+frontGear*z];
      p.rod(graphite,u,v,.008);
      for(let j=0;j<20;j++){
        const q=(j+.5)/20;
        p.oval(steel,.084,mix(u[1],v[1],q),mix(u[2],v[2],q),.003,.004,.005,0,0,0,6);
      }
    }
    p.ring(graphite,.077,R,-base,rearGear,.008,22);
    p.ring(steel,.077,R,-base,rearGear-.011,.01,22);
    // 前货架由头管承重，前轮可独立转向；低沿便于看到箱体和瓶盖。
    const y0=.738,z0=.737;
    for(const s of [-1,1]){
      p.rod(graphite,[s*.018,.634,.479],[s*.128,y0,.751],.011);
      p.rod(graphite,[s*.018,.722,.45],[s*.124,y0,.551],.012);
      p.box(grip,s*.233,.78,z0,.018,.093,.304,.008);
      p.box(leather,s*.234,.828,z0,.025,.021,.338,.007);
      p.box(brass,s*.244,.785,z0,.006,.01,.313);
      for(const q of [-1,1]){
        p.box(brass,s*.226,.787,z0+q*.154,.036,.09,.022,.007);
        p.oval(cream,s*.225,.807,z0+q*.165,.006,.006,.003);
      }
      p.box(leather,0,.747,z0+s*.158,.459,.044,.018,.008);
      p.box(brass,0,.768,z0+s*.16,.445,.009,.01);
      p.box(grip,0,.821,z0+s*.158,.455,.014,.012);
    }
    p.box(steel,0,y0,z0,.473,.023,.329,.008);
    for(let j=-3;j<=3;j++)p.box(0xd98f4c,j*.063,.752,z0,.059,.014,.302,.004);
    p.box(graphite,0,.742,.879,.068,.053,.057,.014);
    p.rod(graphite,[0,.727,.867],[0,.727,.918],.061,22);
    p.rod(brass,[0,.727,.916],[0,.727,.929],.055,22);
    p.oval(cream,0,.727,.929,.048,.048,.021);
    p.finish(bank,'烤漆车架、软鞍、链条与货架',mat);
    p=shapes(T);
    p.oval(0xfff8cd,0,.727,.933,.043,.043,.022);
    p.oval(0xff4a31,0,.52,-.846,.031,.026,.018,.59);
    p.finish(bank,'前灯和尾灯',light).castShadow=false;
    const box=makeCrate(T);
    box.name='筐中饮用水';bank.add(box);

    // 转向管穿过轮轴和把立。握把、刹车线与铃铛跟随前叉转向。
    p=shapes(T);
    fender(p,0,0,paint,-1.28,.84);
    p.rod(steel,[0,.47,-.086],[0,.679,-.124],.019,12);
    p.rod(graphite,[0,.636,-.116],[0,.678,-.123],.025,12);
    p.rod(steel,[0,.675,-.123],[0,.682,-.159],.024,12);
    for(const s of [-1,1]){
      p.tube(paint,.021,[[s*.058,0,0],[s*.055,.184,-.037],[s*.049,.326,-.058],[s*.006,.338,-.061]]);
      p.rod(steel,[s*.054,0,0],[s*.08,0,0],.018,8);
      p.rod(graphite,[s*.076,0,0],[s*.086,0,0],.014,6);
      p.tube(steel,.016,[[0,.682,-.159],[s*.153,.682,-.16],[s*.198,.712,-.21],[s*.262,.715,-.215]]);
      p.rod(graphite,[s*.209,.715,-.215],[s*.235,.715,-.215],.027,12);
      p.rod(grip,[s*.23,.715,-.215],[s*.364,.715,-.215],.025,16,.026);
      p.rod(brass,[s*.36,.715,-.215],[s*.373,.715,-.215],.027,14);
      for(let k=0;k<6;k++)p.rod(leather,[s*(.24+k*.019),.715,-.215],[s*(.244+k*.019),.715,-.215],.026);
      p.tube(graphite,.007,[[s*.221,.715,-.21],[s*.232,.69,-.162],[s*.311,.677,-.159]]);
      p.tube(rubber,.004,[[s*.222,.711,-.204],[s*.203,.636,-.11],
        [s*.105,.56,-.083],[s*.042,.518,-.097],[s*.031,.332,-.059]]);
    }
    p.oval(brass,-.174,.733,-.179,.035,.027,.035);
    p.oval(graphite,-.174,.758,-.179,.011,.006,.011);
    p.finish(fork,'碗组、弯把、铃铛与刹车',mat);
    p=shapes(T);
    p.ring(graphite,.077,0,0,frontGear,.009,32);
    p.ring(brass,.087,0,0,frontGear-.007,.009,32);
    p.rod(paint,[.071,0,0],[.085,0,0],.058,20);
    for(let i=0;i<5;i++){
      const a=i*TAU/5;
      p.rod(steel,[.08,0,0],[.08,.102*Math.cos(a),.102*Math.sin(a)],.012);
      p.oval(cream,.087,.043*Math.cos(a),.043*Math.sin(a),.005,.006,.006);
    }
    for(const s of [-1,1]){
      p.rod(chrome,[s*.104,0,0],[s*.104,s*.13,0],.018,10,.013);
      p.rod(graphite,[s*.098,0,0],[s*.117,0,0],.023,10);
      p.rod(steel,[s*.096,s*.13,0],[s*.17,s*.13,0],.012);
    }
    const crank=p.finish(bank,'曲柄',mat);
    crank.position.set(0,crankHeight,.03);
    p=shapes(T);
    p.box(graphite,0,0,0,.115,.033,.092,.009);
    for(const s of [-1,1]){
      p.box(brass,0,0,s*.046,.091,.016,.005);
      p.box(rubber,0,.017,s*.03,.11,.006,.018);
    }
    const pedal=p.finish(bank,'左踏板',mat),other=pedal.clone();
    other.name='右踏板';bank.add(other);
    const spot=contact(T);
    for(const s of [-1,1]){
      const q=spot.clone();root.add(q);q.position.set(0,.005,s*base);q.scale.set(.122,1,.203);
    }
    spot.position.y=.003;spot.scale.set(.448,1,.92);root.add(spot);
    pair[key]=root;
    return root.clone();
  }

  // 独立近景和路网配送共用。distance 是轮胎实际滚过的米数，time 是秒。
  // 骑手按左右顺序取得握把中心、踏板上表面的车身局部坐标。
  function makeCycle(T,index=0){
    const root=build(T,index),find=name=>root.getObjectByName(name);
    const bank=find('倾转车身'),fork=find('转向前叉'),front=find('前轮'),rear=find('后轮');
    const crank=find('曲柄'),pedals=[find('左踏板'),find('右踏板')],cargo=find('筐中饮用水');
    const rider=(index%2?host.makeYellowRider:host.makeBlueRider)(T);
    bank.add(rider.root);
    const axis=new T.Vector3(0,1,-.182).normalize();
    const hands=[new T.Vector3(),new T.Vector3()],feet=hands.map(()=>new T.Vector3());
    function pose({distance=0,time=0,phase='idle',progress=1,pace=0,carrying=false,steer=0,lean=0}={}){
      bank.rotation.z=-Math.max(-.21,Math.min(.21,lean));
      const angle=Math.max(-.24,Math.min(.24,steer));
      fork.quaternion.setFromAxisAngle(axis,angle);
      // 轮胎无滑滚动，牙盘角度由后飞轮传动比换算，左右曲柄相差半圈。
      const roll=distance/R,pedal=roll*rearGear/frontGear+.62+(index%2)*PI;
      front.rotation.x=rear.rotation.x=roll%TAU;
      crank.rotation.x=pedal%TAU;
      for(let i=0;i<2;i++){
        const s=i===0?-1:1;
        hands[i].set(s*.295,.715,-.215).applyQuaternion(fork.quaternion).add(fork.position);
        pedals[i].position.set(s*.17,crankHeight+s*.13*Math.cos(pedal),.03+s*.13*Math.sin(pedal));
        feet[i].copy(pedals[i].position);feet[i].y+=.02;
      }
      cargo.visible=!!carrying;
      if(carrying){
        let lift=0,size=1;
        if(phase==='loading'){lift=1-ease(.42,.79,progress);size=ease(.42,.53,progress)}
        if(phase==='unloading'){lift=ease(.12,.51,progress);size=1-ease(.4,.51,progress)}
        cargo.position.set((index%2?-1:1)*lift*lift*.34,.759+lift*.245,.737+.068*lift);
        cargo.scale.setScalar(.42*Math.max(.001,size));
      }
      rider.pose({hands,feet,time,phase,pace,carrying,progress});
    }
    pose();
    return {root,pose};
  }

  // 将每段路与每段装卸都展开成独立事件。每个路口严格落在原求解路径上；
  // 封路重算、跳播或倒退均可以从任意时刻重新采样，不靠逐帧积分推测位置。
  function sampler(C) {
    const timelines=new WeakMap();
    const lengths=new Map();
    const {load=.25,handoff=.25}=host.Solver||{};
    for(const edge of C.edges){
      const a=C.nodes[edge.a], b=C.nodes[edge.b];
      const d=edge.meters??Math.hypot(a[0]-b[0],a[1]-b[1]);
      lengths.set(edge.a+'|'+edge.b,d); lengths.set(edge.b+'|'+edge.a,d);
    }
    function compile(tasks) {
      const events=[];
      let distance=0;
      function pause(task,phase,id,t0,t1){
        const a=C.nodes[id];
        events.push({task,phase,a,b:a,t0,t1,distance,len:0});
      }
      function move(task,phase,i0,i1,t0,t1){
        const nodes=task.path;
        let meters=0,elapsed=0;
        for(let i=i0;i<i1;i++) meters+=lengths.get(nodes[i]+'|'+nodes[i+1]);
        for(let i=i0;i<i1;i++){
          const a=C.nodes[nodes[i]], b=C.nodes[nodes[i+1]];
          const d=lengths.get(nodes[i]+'|'+nodes[i+1]);
          const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
          const heading=Math.atan2(b[0]-a[0],b[1]-a[1]);
          events.push({task,phase,a,b,len,distance,heading,t0:mix(t0,t1,elapsed/meters),
            t1:i+1===i1?t1:mix(t0,t1,(elapsed+d)/meters)});
          elapsed+=d; distance+=len;
        }
      }
      for(const task of tasks){
        const {start,pickup,finish,depot,dorm,pickupIndex,path}=task;
        move(task,'approach',0,pickupIndex,start,pickup);
        pause(task,'loading',depot,pickup,pickup+load);
        move(task,'delivery',pickupIndex,path.length-1,pickup+load,finish-handoff);
        pause(task,'unloading',dorm,finish-handoff,finish);
      }
      // 解开跨过 ±π 的转角，使近景跟拍不绕一整圈。
      let heading=events.find(e=>e.len)?.heading??0;
      let lane=heading;
      for(const e of events){
        e.before=heading;
        e.laneBefore=lane;
        if(e.len){
          const delta=e.heading-heading;
          const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
          heading+=turn;
          // 原地掉头不交换左右站位。
          lane+=Math.abs(turn)>PI*.75 ? turn-Math.sign(turn)*PI : turn;
        }
        e.heading=heading; e.lane=lane;
      }
      for(let i=events.length-1;i>=0;i--){
        const e=events[i];
        e.after=events[i+1]?.heading??e.heading;
        e.laneAfter=events[i+1]?.lane??e.lane;
        e.enters=!!events[i-1]?.len;
        e.leaves=!!events[i+1]?.len;
      }
      return events;
    }
    return function sample(result,index,minute) {
      let routes=timelines.get(result);
      if(!routes && result){
        routes=result.routes.map(compile); timelines.set(result,routes);
      }
      const events=routes?.[index]||[];
      const m=Math.max(0,minute);
      const e=events.find(step=>m<step.t1);
      if(!e){
        const end=events[events.length-1];
        const [x,z]=end?.b??C.nodes[C.start];
        return {x,z,heading:end?.heading??0,lane:end?.lane??0,carrying:false,walking:false,
          phase:end?'done':'idle',dorm:end?.task.dorm??null,depot:end?.task.depot??null,
          progress:1,distance:end?.distance??0,pace:0,steer:0};
      }
      const progress=clamp((m-e.t0)/(e.t1-e.t0)),u=progress;
      const {phase,a,b,len,task}=e, walking=len>0;
      let heading=e.heading,lane=e.lane,pace=0,steer=0;
      if(walking){
        const lead=Math.min(.5,2.4/len);
        const arc=Math.min(.5,5/len);
        if(e.enters && u<lead) heading=mix(e.before,e.heading,ease(-lead,lead,u));
        if(e.leaves && u>1-lead) heading=mix(e.heading,e.after,ease(1-lead,1+lead,u));
        if(e.enters && u<arc) lane=mix(e.laneBefore,e.lane,ease(-arc,arc,u));
        if(e.leaves && u>1-arc) lane=mix(e.lane,e.laneAfter,ease(1-arc,1+arc,u));
        if(e.enters && u<arc)steer=.21*Math.tanh(e.heading-e.before)*(1-ease(0,arc,u));
        if(e.leaves && u>1-arc)steer=.21*Math.tanh(e.after-e.heading)*ease(1-arc,1,u);
        pace=(e.enters?1:ease(0,lead,u))*(e.leaves?1:ease(0,lead,1-u));
      }else{
        // 取水时先调转车头再装箱，卸货时先交接再转向下一趟。
        const turn=phase==='loading'?ease(0,.16,u):ease(.84,1,u);
        heading=mix(e.heading,e.after,turn);
        lane=mix(e.lane,e.laneAfter,turn);
        steer=.22*Math.sin(turn*PI)*Math.tanh(e.after-e.heading);
      }
      const carrying=phase==='delivery' || (phase==='loading'&&u>=.42) ||
        (phase==='unloading'&&u<.51);
      return {x:mix(a[0],b[0],u),z:mix(a[1],b[1],u),heading,lane,steer,carrying,walking,phase,
        dorm:task.dorm,depot:task.depot,progress,distance:e.distance+u*len,pace};
    };
  }

  function animate(rig,s,time,minute,scale,result){
    // 正常速度按车轮周长推进。高速缩时播放时限制屏幕转速，避免辐条频闪。
    // 重新选择路线、拖动或倒放时，从轨迹里程直接恢复脚踏位置。
    const dt=time-rig.time,dm=minute-rig.minute;
    const metres=Math.max(.1,scale);
    if(rig.result===result&&dt>=0&&dt<.25&&dm>=0&&dm<.25){
      const delta=(s.distance-rig.distance)/metres;
      rig.roll+=Math.min(Math.max(0,delta),dt*5.8);
    }else rig.roll=s.distance/metres;
    rig.time=time;rig.minute=minute;rig.result=result;rig.distance=s.distance;
    rig.root.scale.setScalar(scale);rig.root.rotation.y=s.heading;
    const steer=s.steer||0;
    rig.pose({time,distance:rig.roll,phase:s.phase,pace:s.pace,progress:s.progress,
      carrying:s.carrying,steer,lean:steer*s.pace*.56});
  }

  // 演示会放大人物。外墙预留阳台净距，门前另给挑檐及立柱预留位置。
  // 仅限制显示倍率，节点、路线和求解器的时钟均不改变。
  function clearance(C){
    const A=host.Architecture;
    if(!A||!C.xy)return ()=>Infinity;
    const obstacles=[];
    const add=([x,z,u,v],margin=0)=>obstacles.push({x,z,u,v,margin});
    const rect=([x,z,u,v])=>[...C.xy(x,z),...C.xy(u,v)];
    for(const b of A.buildings){
      const target=C.nodes[b.id];
      let best=null;
      for(const part of b.parts){
        const [x,z,u,v]=rect(part);
        add([x,z,u,v],1);
        if(!target)continue;
        const [px,pz]=target;
        const gx=Math.max(x,Math.min(u,px)),gz=Math.max(z,Math.min(v,pz));
        const d=Math.hypot(px-gx,pz-gz);
        if(!best||d<best.d)best={d,gx,gz,px,pz};
      }
      if(best){
        const {gx,gz,px,pz,d}=best;
        const length=Math.max(1.35,Math.min(3.1,d*.56))+.15;
        const dx=Math.sign(px-gx)*length,dz=Math.sign(pz-gz)*length;
        const w=dz?4:0,h=dx?4:0;
        add([gx+Math.min(0,dx)-w,gz+Math.min(0,dz)-h,gx+Math.max(0,dx)+w,gz+Math.max(0,dz)+h]);
      }
    }
    for(const region of [A.plaza.rim,A.courtyard.rim,...A.courts])add(rect(region),.3);
    return (p)=>{
      let room=Infinity;
      for(const r of obstacles){
        const dx=Math.max(0,r.x-p.x,p.x-r.u),dz=Math.max(0,r.z-p.z,p.z-r.v);
        room=Math.min(room,Math.hypot(dx,dz)-r.margin);
      }
      return Math.max(0,room);
    };
  }

  function makeRunners(T,C) {
    const root=group(T,null,'单车配送'),sample=sampler(C);
    const room=clearance(C);
    const rigs=[makeCycle(T,0),makeCycle(T,1)];
    for(const rig of rigs)root.add(rig.root);
    function update(result,minute,time,scale=1) {
      const a=sample(result,0,minute),b=sample(result,1,minute);
      const gap=Math.hypot(a.x-b.x,a.z-b.z);
      // 最大三倍。并行或交叉会车时，先为横向避让留空间，再缩放整车。
      scale=Math.min(scale,3);
      const nx=Math.cos(a.lane),nz=-Math.sin(a.lane);
      const transverse=(b.x-a.x)*nx+(b.z-a.z)*nz;
      const side=Math.abs(transverse)>.0001 ? transverse : Math.sin(b.heading-a.lane);
      const adjacent=1-ease(.88,2.44,gap/Math.max(.1,scale));
      const half=(.73+.35*Math.abs(Math.sin(a.heading-b.heading)))*adjacent;
      const scaleA=Math.min(scale,room(a)/(1.09+half));
      const scaleB=Math.min(scale,room(b)/(1.09+half));
      const offset=side<-.0001?-half:half;
      const dx=nx*offset,dz=nz*offset;
      rigs[0].root.position.set(a.x-dx*scaleA,0,a.z-dz*scaleA);
      rigs[1].root.position.set(b.x+dx*scaleB,0,b.z+dz*scaleB);
      animate(rigs[0],a,time,minute,scaleA,result);
      animate(rigs[1],b,time,minute,scaleB,result);
    }
    update(null,0,0,1);
    return {root,update,sample};
  }
  host.makeCycle=makeCycle;
  host.makeCrate=makeCrate;
  host.makeRunners=makeRunners;
})(globalThis);

;
/* src/dispatch.js */
/* 库存、路障、取送轨迹和人共用同一张图、同一事件时钟。 */
globalThis.makeDispatch=function(T,C,stage,state){
  const root=new T.Group();stage.add(root);
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const node=(id,y=.32)=>{const [x,z]=C.nodes[id];return V(x,y,z)};
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const ramp=(a,b,t)=>ease((t-a)/(b-a)),pop=x=>1+(x-1)**3*2.3+(x-1)**2*1.3;
  const simple=(color,opt)=>new T.MeshBasicMaterial({color,...opt});
  function add(g,geo,mat,x=0,y=0,z=0){
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;
  }
  const cube=new T.BoxGeometry(1,1,1), disc=new T.CylinderGeometry(1,1,1,32);
  const lamp=new T.SphereGeometry(1,12,10);
  const solid=c=>new T.MeshLambertMaterial({color:c});
  const red=solid(0xf44226),white=solid(0xfff6e8),gray=solid(0x213246);
  const open=simple(0xfffbde),glow=simple(0xff881c),blocked=simple(0xc7104c),hover=simple(0xffb42e);
  const plate=new T.Group();
  function box(g,m,x,y,z,w,h,d){const b=add(g,cube,m,x,y,z);b.scale.set(w,h,d);b.castShadow=true;return b}
  for(const sign of [-1,1]){
    const x=sign*3.65;
    box(plate,gray,x,.18,0,1.06,.36,2.8);box(plate,white,x,1.95,0,.43,3.78,.43);
    box(plate,red,x,3.8,0,.75,.34,.75);add(plate,lamp,glow,x,4.35,0).scale.set(.35,.44,.35);
  }
  for(const y of [1.26,2.87]){
    box(plate,white,0,y,0,9.6,1.03,.55);
    for(let i=-4;i<=4;i+=2)box(plate,red,i,y,0,1,1.06,.6).rotation.z=-.23;
  }
  const lines=C.edges.map(e=>{
    const a=node(e.a),b=node(e.b),center=a.clone().lerp(b,.5),angle=Math.atan2(b.x-a.x,b.z-a.z);
    const group=new T.Group();root.add(group);group.position.copy(center);group.rotation.y=angle;
    const bed=add(group,cube,open);bed.scale.set(1.64,.07,a.distanceTo(b));
    const barrier=plate.clone();barrier.visible=false;group.add(barrier);
    return {e,a,b,center,group,bed,barrier,v:0};
  });
  const actors=makeRunners(T,C);actors.root.position.y=.47;root.add(actors.root);
  const paths=[simple(0x1494ff),simple(0xff4e26)];
  const bands=[],marks=[];
  const cache=new T.Group();root.add(cache);
  let current=null;
  function prepare(result){
    cache.clear();bands.length=0;marks.length=0;
    result.routes.forEach((tasks,k)=>{
      for(const task of tasks){
        let start=task.start;
        const path=task.path;
        for(let j=1;j<path.length;j++){
          if(j-1===task.pickupIndex)start+=Solver.load;
          const a=node(path[j-1],.395+.025*k),b=node(path[j],.395+.025*k);
          const d=b.clone().sub(a),len=d.length();
          const edge=C.edges.find(e=>(e.a===path[j-1]&&e.b===path[j])||(e.b===path[j-1]&&e.a===path[j]));
          const span=(edge.meters??len)/Solver.speed;
          const axis=Math.abs(d.x)>Math.abs(d.z);
          const offset=(k?1:-1)*1.37;
          const mid=a.clone();if(axis)mid.z+=offset;else mid.x+=offset;
          const m=add(cache,cube,paths[k]);m.rotation.y=Math.atan2(d.x,d.z);
          bands.push({m,mid,d,start,span,len});start+=span;
        }
        const tag=add(cache,disc,paths[k]);tag.position.copy(node(task.dorm,.49));
        marks.push({tag,task,k});
      }
    });
    current=result;
  }
  const packages=[],origin=node(C.start);
  const crate=makeCrate(T);
  const dests=['Q','E','P'].map((id,i)=>node(id).add([V(38.4,12.6,-2),V(-48,15.8,-6),V(42,.3,-26)][i]));
  const podium=new T.Group();root.add(podium);
  for(const v of dests){
    const base=add(podium,disc,solid(0x103368),v.x,v.y+.12,v.z);
    base.scale.set(15,1,v.z===dests[2].z?13:15);base.receiveShadow=true;
    const rim=add(podium,new T.TorusGeometry(14.65,.32,6,44),simple(0xa9daf8),v.x,v.y+.7,v.z);
    rim.rotation.x=Math.PI/2;
  }
  for(let i=0;i<12;i++){
    const obj=crate.clone();root.add(obj);
    packages.push({obj,old:origin.clone(),target:origin.clone(),bin:0});
  }
  let changed=-99,signature='';
  function supply(time,phase,minute,result){
    const show=ramp(4.17,4.75,phase)*(1-ramp(8.04,8.4,phase));
    podium.visible=show>.001;podium.scale.y=Math.max(.0001,show);
    let set=state.stock.join();
    if(signature!==set){
      let i=0;
      // 先分配每个库的逻辑格位。储备变化时从上一格起飞，封路不会移动水。
      state.stock.forEach((n,b)=>{for(let j=0;j<n;j++){
        const q=packages[i++];
        q.bin=b;q.slot=j;q.old.copy(q.obj.position);
        const row=Math.floor(j/4),col=j%4,qty=Math.min(n-4*row,4);
        q.target.copy(dests[b]).add(V((col-(qty-1)/2)*7.3,.78+row*4.2,0));
        if(!signature)q.old.copy(q.target);
      }});
      signature=set;changed=time;
    }
    const taken=[0,0,0];
    if(phase>=6.99&&phase<=8.65)for(const tasks of result.routes)for(const task of tasks)
      if(task.pickup+Solver.load<=minute)taken[C.depots.findIndex(d=>d.id===task.depot)]++;
    const n=state.stock.reduce((a,b)=>a+b,0);
    packages.forEach((q,i)=>{
      const {obj,target,old,slot,bin}=q;
      obj.visible=i<n&&show>.001&&slot<state.stock[bin]-taken[bin];
      if(!obj.visible)return;
      const f=ramp(4.13+i*.014,4.83+i*.011,phase),slide=ramp(0,.84,time-changed);
      obj.position.copy(old).lerp(target,slide);
      obj.position.y+=Math.sin(slide*Math.PI)*Math.min(63,old.distanceTo(target)*.34);
      obj.position.lerp(origin,1-f);obj.position.y+=Math.sin(f*Math.PI)*66;
      obj.scale.setScalar(8.3*show*(1-ramp(5.45,6.75,phase)*.32));
      obj.rotation.y=(1-f)*3.1+Math.sin(slide*Math.PI)*.58;
    });
    return taken;
  }
  function update(phase,time,dt){
    const racing=phase>=6.99&&phase<8.72,now=state.minute;
    const result=state.results[state.method];
    if(result!==current)prepare(result);
    root.visible=phase>3.97&&phase<8.75;
    const road=ramp(5.06,5.64,phase)*(1-ramp(8.14,8.6,phase));
    const fall=ramp(5.4,5.97,phase);
    for(const item of lines){
      const {e,bed,barrier}=item,closed=state.closed.includes(e.id);
      const speed=1-Math.pow(.00021,dt);
      item.v+=(Number(closed)-item.v)*speed;
      if(Math.abs(item.v-Number(closed))<.001)item.v=Number(closed);
      const v=item.v*fall,focused=state.hover===e.id;
      bed.visible=road>.001;
      bed.material=focused?hover:closed?blocked:open;
      bed.scale.x=(focused?5.2:closed?4.34:racing?1.18:2.13)*road;
      barrier.visible=v>.005&&road>.3;
      if(barrier.visible){
        barrier.position.y=(1-v)*(1-v)*32+.22;
        barrier.scale.setScalar(1.55*pop(v)*road);
      }
    }
    glow.color.setHSL(.066,.99,.6+.22*Math.sin(time*6.8));
    cache.visible=racing;
    if(racing){
      for(const {m,mid,d,start,span,len} of bands){
        const f=Math.min(1,Math.max(0,(now-start)/span));m.visible=f>0;
        m.position.copy(mid).addScaledVector(d,.5*f);m.scale.set(2.66,.075,len*f+1.81);
      }
      for(const {tag,task} of marks){
        const g=ramp(0,.14,now-task.finish+.04);tag.visible=now>=task.finish;
        tag.scale.set(5+.4*g,.4,5+.4*g);
      }
    }
    actors.root.visible=phase>4.1&&phase<8.65;
    if(actors.root.visible)actors.update(result,racing?now:0,time,(1+6.1*ramp(4.2,5.1,phase))*ramp(4.12,4.55,phase)*(1-ramp(8.14,8.65,phase)));
    return supply(time,phase,racing?now:0,result);
  }
  return {update,dests,lines,actors,root,node};
};

;
/* src/figures.js */
/* 数据雕塑。六栋楼的两根计时柱升起后离开屋顶，沿水面排成一线。 */
globalThis.makeFigures=function(T,C,A,world){
  const V=(...p)=>new T.Vector3(...p), lerp=(a,b,f)=>a+(b-a)*f;
  const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x);
  const ramp=(x,y,p)=>smooth((p-x)/(y-x));
  const group=new T.Group();world.add(group);
  const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,36);
  const mats=[0xe75c36,0x114bd4,0xfaf3dc,0x112a42,0xf1b439].map(color=>new T.MeshStandardMaterial({color,roughness:.52}));
  const ink=new T.MeshBasicMaterial({color:0x171e29});
  function mesh(geo,mat,x,y,z,w,h,d){
    const m=new T.Mesh(geo,mat);m.scale.set(w,h,d);m.position.set(x,y,z);group.add(m);return m;
  }
  const bars=C.dorms.map(({id,name},i)=>{
    const b=A.buildings.find(x=>x.id===id),[x,z,u,v]=b.parts[0],center=C.xy((x+u)/2,(z+v)/2);
    const src=V(center[0],b.h+1,center[1]);
    const goal=V((i-2.5)*51,-9.65,466);
    const foot=mesh(box,mats[2],0,0,0,42,3,26);
    return {name,src,goal,foot,stem:[0,1].map(k=>{
      const tower=mesh(box,mats[k],0,0,0,12,1,14);
      const top=mesh(box,mats[k],0,0,0,12.3,1,14.3);
      const stripe=mesh(box,mats[2],0,0,0,12.35,.58,14.35);
      return {tower,top,stripe};
    })};
  });
  const testStock=Solver.prepare(C,6);
  const stress=C.edges.map(e=>{
    const [,a,b]=Solver.solve(C,{stock:testStock,demand:[1,1,1,1,1,1],closed:[e.id]});
    return {name:e.name,id:e.id,type:a.last==null||b.last==null?2:a.last-b.last>1e-6?0:1};
  }).sort((a,b)=>a.type-b.type);
  const counts=[0,1,2].map(k=>stress.filter(s=>s.type===k).length);
  const pins=stress.map((item,i)=>{
    const x=(i%8-3.5)*29,z=500+Math.floor(i/8)*30;
    const col=[1,4,0][item.type];
    return {...item,x,z,foot:mesh(cyl,mats[2],x,-8.7,z,23,2.8,23),
      crown:mesh(cyl,mats[col],x,-8,z,18,1,18),
      dash:mesh(box,item.type===1?ink:mats[2],x,0,z,9,1,1.6),
      cross:mesh(box,mats[2],x,0,z,9,1,1.6)};
  });
  function update(p,t,state){
    group.visible=p>8.07&&p<10.93;
    if(!group.visible)return;
    const [,a,b]=state.results;
    const max=Math.max(1,...a.times,...b.times);
    for(const [i,col] of bars.entries()){
      const rise=ramp(8.08+.025*i,8.42+.012*i,p),f=ramp(8.29+.017*i,8.86+.016*i,p);
      const decay=1-ramp(9.04+i*.026,9.48+i*.031,p);
      const q=col.src.clone().lerp(col.goal,f);q.y+=Math.sin(f*Math.PI)*57-(1-decay)*43;
      col.foot.visible=rise*decay>0;
      col.foot.position.copy(q);col.foot.scale.set(42*rise,3,26*rise);
      col.q=q;
      for(let k=0;k<2;k++){
        const {tower,top,stripe}=col.stem[k],v=state.results[k+1].times[i];
        const height=(v==null?1:96*v/max)*rise*decay;
        tower.visible=top.visible=rise*decay>.001&&!!state.demand[i];
        stripe.visible=tower.visible&&height>5;
        tower.material=v==null?mats[3]:mats[k];top.material=tower.material;
        tower.position.copy(q);tower.position.x+=(k-.5)*16;
        tower.position.y+=height*.5+1.55;tower.scale.y=Math.max(height,.001);
        top.position.copy(tower.position);top.position.y+=height*.5;
        stripe.position.copy(top.position);stripe.position.y-=2.8;
      }
    }
    pins.forEach(({crown,foot,dash,cross,type},i)=>{
      const f=ramp(9.24+i*.014,9.56+i*.014,p)*(1-ramp(10.05+i*.014,10.32+i*.014,p));
      const y=[16,8,3.3][type]*f;
      crown.visible=foot.visible=dash.visible=f>.001;
      cross.visible=dash.visible&&type===2;
      foot.scale.set(23*f,2.8,23*f);
      crown.scale.set(18*f,Math.max(y,.001),18*f);crown.position.y=-7.3+y*.5;
      dash.position.y=cross.position.y=-7.1+y;
      dash.scale.x=cross.scale.x=9*f;
      dash.rotation.y=type===2?Math.PI*.25:0;cross.rotation.y=-Math.PI*.25;
    });
  }
  return {update,bars,pins,counts,testStock};
};

;
/* src/prologue.js */
/* 可逆序幕。phase -2 至 -1 选字和改写，-1 至 0 揭开纸页。
   仅绘制覆盖层，海面和水滴由主场景负责。所有时刻都由 phase 唯一确定。 */
globalThis.makePrologue = function makePrologue(T) {
  'use strict';
  const scene=new T.Scene(), distance=3.4;
  const camera=new T.PerspectiveCamera(360/Math.PI*Math.atan(1/distance),16/9,.05,18);
  camera.position.z=distance;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function ease(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
  const mix=(a,b,t)=>a+(b-a)*t;
  const canvas=document.createElement('canvas'), g=canvas.getContext('2d',{alpha:false});
  const page=new T.CanvasTexture(canvas);
  page.colorSpace=T.SRGBColorSpace;
  page.anisotropy=4;page.generateMipmaps=false;page.minFilter=T.LinearFilter;
  const flat=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:page,toneMapped:false}));
  flat.name='议程原稿';scene.add(flat);
  const H=1080, title='平均等 10 分钟', question='最后一栋，要等多久？';
  let W=1920, layout, previous='', prevAspect=0;
  function text(value,x,y,size,weight=400,color='#1f242c',align='left') {
    g.fillStyle=color;
    g.textBaseline='middle';g.textAlign=align;
    g.font=weight+' '+size+'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
    g.fillText(value,x,y);
    return g.measureText(value).width;
  }
  function resize(aspect){
    prevAspect=aspect;camera.aspect=aspect;camera.updateProjectionMatrix();
    flat.scale.set(2*aspect*1.001,2.002,1);
    W=Math.round(H*aspect);
    canvas.width=W;canvas.height=H;
    const cx=.727*W,cy=.39*H,fs=Math.min(.039*W,56);
    layout={cx,cy,fs,size0:Math.min(.033*W,46),boxW:.437*W,boxH:92};
    previous='';
  }
  function agenda() {
    g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
    const x=W*.066;
    text('北京理工大学 · 新时代实践教育     /     第二组 aaa',x,80,27,400,'#636d79');
    text('校园停水后，六栋宿舍等多久？',x,173,Math.min(68,W*.052),700,'#171c23');
    g.fillStyle='#285695';g.fillRect(x,244,W-2*x,5);
    text('先看一个例子',x,355,44,600,'#254e84');
    const list=['六栋宿舍都在等水','前五栋只等了 5 分钟','第六栋等了 35 分钟','平均等 10 分钟，够快吗？'];
    for(let i=0;i<list.length;i++){
      const y=467+i*108,fs=Math.min(40,.029*W);
      text(['一、','二、','三、','四、'][i],x,y,fs);
      text(list[i],x+fs*2.08,y,fs);
    }
    // 课堂假设，五栋各等五分钟，最后一栋等三十五分钟。
    const cx=layout.cx,w=.335*W,y=790;
    g.lineWidth=1.7;g.strokeStyle='#dde2e8';
    for(let i=0;i<5;i++){
      g.beginPath();g.moveTo(cx-w/2,y-i*69);g.lineTo(cx+w/2,y-i*69);g.stroke();
    }
    for(let i=0;i<6;i++){
      const h=i===5?245:35;const px=cx+(i-2.5)*w*.161;
      g.fillStyle=i===5?'#d45433':'#507eb8';g.fillRect(px-.052*w,y-h,.104*w,h);
      text(i===5?'35':'5',px,y-h-21,Math.min(.017*W,25),700,g.fillStyle,'center');
    }
    g.strokeStyle='#b4bcc6';g.lineWidth=2;
    g.beginPath();g.moveTo(cx-w/2,y-280);g.lineTo(cx-w/2,y);g.lineTo(cx+w/2,y);g.stroke();
    text('假设每栋楼首次收到水的时间（分钟）',cx,841,24,400,'#858e97','center');
    g.fillStyle='#d5dbe1';g.fillRect(x,964,W-2*x,2);
    text('空格继续',W-x,1012,23,400,'#9aa2ab','right');
  }
  // 鼠标为独立透明平面，移动时不重绘整页。箭头尖端是点击坐标。
  const icon=document.createElement('canvas');icon.width=icon.height=128;
  const ctx=icon.getContext('2d');
  ctx.beginPath();
  for(const [x,y] of [[18,13],[20,101],[43,80],[62,117],[80,108],[61,73],[94,70]])ctx.lineTo(x,y);
  ctx.closePath();ctx.lineJoin='round';ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=6;
  ctx.shadowOffsetY=4;ctx.strokeStyle='#141719';ctx.lineWidth=7;ctx.stroke();
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='#fff';ctx.fill();
  const pointerMap=new T.CanvasTexture(icon);pointerMap.colorSpace=T.SRGBColorSpace;
  const pointer=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:pointerMap,transparent:true,depthWrite:false,depthTest:false,toneMapped:false
  }));
  pointer.name='编辑指针';pointer.renderOrder=5;scene.add(pointer);

  function edit(t,time,flying) {
    const {cx,cy,fs,size0,boxW,boxH}=layout;
    const selected=Math.round(28*ease(.71,1.17,t))/28;
    const old=t<1.45,focused=t>=.65;
    const count=[1.59,1.69,1.79,1.9,2.02,2.18,2.27,2.37,2.49,2.62].filter(k=>k<=t).length;
    const caret=!old && (!flying && t>=2.895 ? (time%1.1)<.61 : true);
    const label=old?title:question.slice(0,count), font=old?size0:fs;
    const key=[old,focused,selected,count,caret].join('/');
    if(key!==previous) {
      previous=key;
      agenda();
      if(focused){
        const bx=cx-boxW/2,by=cy-boxH/2;
        g.save();g.lineWidth=2.2;g.strokeStyle='#427abb';
        g.setLineDash([8,5]);g.strokeRect(bx,by,boxW,boxH);g.setLineDash([]);
        for(const u of [0,.5,1])for(const v of [0,.5,1]){
          if(u===.5&&v===.5)continue;
          g.fillStyle='#fff';g.fillRect(bx+u*boxW-5,by+v*boxH-5,10,10);
          g.strokeRect(bx+u*boxW-5,by+v*boxH-5,10,10);
        }
        g.restore();
      }
      const w=text(label,cx,cy,font,old?400:700,old?'#30353a':'#162f4f','center');
      if(old && selected>0){
        g.save();g.beginPath();g.rect(cx+w/2-w*selected-2,cy-font*.64,w*selected+4,font*1.29);g.clip();
        g.fillStyle='#2673cd';g.fillRect(cx-w/2-3,cy-font,w+6,2*font);
        text(label,cx,cy,font,400,'#fff','center');g.restore();
      }
      if(caret){
        g.fillStyle='#13243b';g.fillRect(cx+w/2+3,cy-font*.58,3.4,font*1.17);
      }
      page.needsUpdate=true;
    }
    pointer.visible=!flying && t>0 && t<2.88;
    if(pointer.visible) {
      const travel=ease(0,.67,t),drag=ease(.71,1.17,t),rest=ease(1.32,2.3,t);
      const x=mix(W*.88,cx+size0*2,travel)-drag*size0*4-rest*W*.082;
      const y=mix(H*.91,cy+7,travel)-Math.sin(travel*Math.PI)*66+rest*158;
      const w=52-8*Math.sin(Math.PI*ease(.59,.77,t));
      const q=2*w/H;
      pointer.scale.set(q,q,1);
      pointer.position.set(2*(x+.359*w)/H-W/H,1-2*(y+.398*w)/H,0);
      pointer.material.opacity=ease(0,.18,t)*(1-ease(2.24,2.82,t));
    }
  }

  // 纸面正反两层的漫反射、纤维、暗折线和撕口。贴图已由 Three 从 sRGB 解码。
  const paper=new T.ShaderMaterial({
    side:T.DoubleSide,toneMapped:false,
    uniforms:{sheet:{value:page},lift:{value:0},fray:{value:0}},
    vertexShader:`
      attribute float margin;
      varying vec2 inkUV;
      varying vec3 N;
      varying float edge;
      void main() {
        inkUV=uv;
        N=normalMatrix*normal;
        edge=margin;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D sheet;
      uniform float lift,fray;
      varying vec2 inkUV;
      varying vec3 N;
      varying float edge;
      float noise(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
        q+=dot(q,q.yzx+19.19);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        vec3 ink=texture2D(sheet,inkUV).rgb;
        float grain=noise(floor(inkUV*vec2(1584.,1080.)))-.5;
        float side=1.-smoothstep(.004,.014+grain*.006,edge);
        vec3 albedo=gl_FrontFacing?ink:mix(vec3(.99,.95,.855),ink,.065);
        float key=dot(n,normalize(vec3(-.56,.43,.71)));
        float facing=clamp(n.z,0.,1.);
        float trough=1.-pow(facing,.32);
        vec3 light=mix(vec3(.38,.435,.52),vec3(1.18,1.14,1.08),clamp(.23+.87*key,0.,1.));
        light*=1.-.35*trough;
        light+=.09*pow(max(0.,dot(n,normalize(vec3(.34,.08,1.)))),32.);
        vec3 color=albedo*light*(1.+grain*.065);
        color=mix(color,vec3(1.,.973,.87),fray*side*.65);
        gl_FragColor=vec4(mix(ink,color,lift),1.);
        #include <colorspace_fragment>
      }`
  });

  const NX=22, NY=96, bounds=[0,.153,.354,.502,.707,.873,1];
  function seam(j,v) {
    if(j===0 || j===6)return bounds[j];
    const skew=[0,.091,-.049,.13,.035,-.073,0][j];
    return bounds[j]+skew*(v-.5)+.008*Math.sin(j*3+v*12)
      +.0039*Math.sin(5*j+v*37)+.0027*Math.sin(40*j+v*223);
  }
  const strips=[];
  // 相邻网格采样完全相同的撕裂边界，静止时原稿没有接缝。
  for(let k=0;k<6;k++){
    const geo=new T.BufferGeometry(),uv=[],margin=[],indices=[];
    for(let j=0;j<=NY;j++){
      const v=j/NY,a=seam(k,v),b=seam(k+1,v);
      for(let i=0;i<=NX;i++){
        const s=i/NX,n=j*(NX+1)+i;
        uv.push(mix(a,b,s),1-v);
        margin.push(Math.min(k?s:1,k<5?1-s:1));
        if(i<NX&&j<NY)indices.push(n,n+NX+1,n+1,n+1,n+NX+1,n+NX+2);
      }
    }
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(uv.length*1.5),3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute('margin',new T.Float32BufferAttribute(margin,1));
    geo.setIndex(indices);
    const m=new T.Mesh(geo,paper);
    m.name='撕页 '+(k+1);m.frustumCulled=false;
    strips.push(m);scene.add(m);
  }
  function peel(progress,aspect) {
    const release=ease(.01,.19,progress);
    const corner=ease(.005,.285,progress), settle=1-ease(.24,.57,progress);
    paper.uniforms.lift.value=release;
    paper.uniforms.fray.value=ease(.115,.34,progress);
    for(let k=0;k<6;k++) {
      const strip=strips[k],side=k<3?-1:1;
      const start=[.238,.207,.144,.122,.173,.201][k],end=[.82,.885,.932,.886,.801,.72][k];
      const f=clamp((progress-start)/(end-start));
      strip.visible=f<1;
      if(f===1)continue;
      const cx=aspect*(bounds[k]+bounds[k+1]-1);
      const sweep=ease(.07,1,f),sail=Math.sin(Math.PI*f);
      const axis=[.21,-.34,.44,-.16,.33,-.23][k],ny=Math.sqrt(1-axis*axis);
      const curvature=(k%2===0?1:-1)*ease(0,.72,f)*(1.3+1.15*sail);
      const gone=f*f*f*(1.19-.19*f);
      strip.position.set(cx+side*((2.47*aspect+1.2)*gone+.085*sweep),
        [1.45,-1.26,2.74,-2.23,1.34,-.95][k]*gone+.11*Math.sin(f*7+k)*sail,
        .22*sail-.91*gone);
      strip.rotation.set((k%2===0?1:-1)*sweep*(.54+.06*k),side*(.27*sail+.94*sweep),
        side*[.53,-.52,-.92,-.56,.58,-.38][k]*sweep,'YXZ');
      const {position,uv}=strip.geometry.attributes;
      for(let i=0;i<position.count;i++){
        const u=uv.getX(i),v=uv.getY(i);
        let x=(2*u-1)*aspect,y=2*v-1,z=0;
        // 右下角向内翻卷。用弧长映射到圆柱，卷过部分沿切线延展。
        const run=.74*corner-.74*(aspect-x)-.6727*(y+1);
        if(run>0){
          const r=.306,t=Math.min(2.22,run/r),tail=run-r*t;
          const retreat=(r*Math.sin(t)+tail*Math.cos(t)-run)*settle;
          x+=.74*retreat;y-=.6727*retreat;
          z+=(r*(1-Math.cos(t))+tail*Math.sin(t))*settle;
        }
        x-=cx;
        // 每片沿不同斜轴独立弯曲。裂口先从上缘分开，纸页随后翻转离场。
        const tear=ease(start+.056*(1-v),start+.145+.056*(1-v),progress);
        x+=side*tear*(.052+.065*v);
        if(Math.abs(curvature)>1e-5) {
          const q=x*axis+y*ny,t=q*curvature;
          const d=Math.sin(t)/curvature-q;
          x+=d*axis;y+=d*ny;
          z+=(1-Math.cos(t))/curvature;
        }
        z+=tear*(.066*Math.sin(7*v+f*6+k)+.033*Math.cos(x*8+k));
        position.setXYZ(i,x,y,z);
      }
      position.needsUpdate=true;
      strip.geometry.computeVertexNormals();
    }
  }
  function update(phase,time,aspect){
    const a=Number.isFinite(aspect)&&aspect>0?aspect:16/9;
    scene.visible=phase<-.04;
    if(!scene.visible)return;
    if(Math.abs(a-prevAspect)>1e-6)resize(a);
    const p=clamp(phase+1),flying=p>0;
    edit(2.9*clamp(phase+2),time,flying);
    flat.visible=!flying;
    if(flying)peel(p,a);
    else for(const m of strips)m.visible=false;
  }
  update(-2,0,16/9);
  return {scene,camera,update};
};


;
/* src/score.js */
/* 智援 · 分场配乐《逆流》
 * cue(id, order, travel) 的第三项是运镜秒数，重拍对准落镜。
 * fx(name, side) 由真实交接、封路、装船等动作触发，side 可选 -1 左、1 右。
 * 单个 Web Audio 时钟。乐句有终点，长时间讨论只留现场操作音。
 */
globalThis.makeScore=function makeScore(){
  'use strict';
  // 每段都有独立的谱。格数用十六分音符计，拍号随场景改变。
  // 和弦记作根音 MIDI 编号加性质，旋律依次为格位、音高、时值、力度（可省）。
  const color={M:[4,7,11,14],m:[3,7,10,14],o:[7,12,14,19],
    s:[5,7,10,14],d:[4,7,10,14],q:[3,7,9,14],a:[4,7,9,14],h:[3,6,10,15]};
  function chart(name,bpm,grid,level,lead,entry,harmony,melody){
    const bars=harmony.trim().split(/\s+/).map(symbol=>{
      const root=Number(symbol.slice(0,-1)),tones=color[symbol.slice(-1)];
      const voicing=tones.map(d=>root+d+12);
      // 转位避免相邻和弦频繁跳八度。
      while(voicing[0]>56)voicing.unshift(voicing.pop()-12);
      while(voicing[0]<47)voicing.push(voicing.shift()+12);
      return {root,voicing};
    });
    const line=melody.trim().split('|').map((text,b)=>{
      const notes=Array.from({length:grid},()=>[]);
      for(const token of text.trim().split(/\s+/).filter(Boolean)){
        const [at,n,d,v=1]=token.split(':').map(Number);
        if(!notes[at]||!(n>0&&d>0))throw new Error('乐谱错误 '+name+' '+b+' '+token);
        notes[at].push({n,d,v});
      }
      return notes;
    });
    if(bars.length!==line.length)throw new Error('小节数不符 '+name);
    return {name,bpm,grid,level,lead,entry,bars,line};
  }
  const cues={
    // 水面只听到分离的玻璃泛音。三个音在尾声由钢琴变奏一次。
    0:chart('water',72,12,.92,'glass','ripple','38o 34M 41a 36s 38o',
      '0:76:8 8:69:4|2:74:9|0:72:7 7:69:3|0:67:6 8:62:3|0:64:12'),
    28:chart('question',104,12,.84,'pluck','tap','43a 35m 40m 36M 33m 38d 43a',
      '0:71:2 3:74:2 6:79:4|2:78:3 8:74:2|0:71:3 4:67:3 7:66:3|2:64:6|0:69:3 6:72:3|0:71:3 4:69:4|0:67:9'),
    1:chart('orbit',82,16,.91,'choir','rise','39M 41a 43m 41a 39M',
      '2:70:13|0:69:10 11:72:5|0:74:14|0:72:8 9:69:7|0:67:14'),
    2:chart('rain',81,12,.85,'cello','storm','37m 33M 42q 44s 37o',
      '2:56:7 10:54:2|0:52:11|3:49:4 7:52:4|0:51:8 8:49:4|0:44:10'),
    // 一小节 1.875 秒，俯冲与穿楼按第二、四、六小节起拍，15 秒停在勤园。
    3:chart('flight',128,16,1,'horn','lift','40m 36M 43a 38d 33m 36M 38s 35d 40o',
      '0:59:5 6:64:7 14:66:2|0:67:10 11:64:3 14:62:2|0:59:5 6:55:5 12:59:3|0:62:11 12:66:4|0:69:8 9:67:4 14:64:2|0:67:6 8:71:7|0:69:4 5:67:3 8:64:5|0:63:9 10:59:5|0:64:13'),
    4:chart('riders',108,16,.91,'reed','tap','41a 38m 43m 36d 41a',
      '2:69:2 5:72:2 7:74:3 11:72:2 14:69:2|0:65:4 6:62:3 11:65:2|0:67:2 3:70:4 9:74:2 12:72:3|1:70:3 6:67:4 13:64:2|0:65:8 9:60:3'),
    27:chart('pier',90,16,.88,'metal','chain','36o 32M 34s',
      '0:60:4 6:55:4 14:58:2|3:63:5 10:60:4|0:53:4 4:58:3 10:65:3 13:62:2'),
    29:chart('swap',120,16,.88,'mallet','tap','38a 35m 43M 40m 33d 38a',
      '0:66:3 4:69:3 8:73:3 12:76:3|2:74:3 6:69:3 10:66:3|0:67:3 3:71:3 7:74:3 11:78:4|2:76:3 6:71:3 10:67:3|0:69:5 7:73:4 12:76:3|0:74:8'),
    5:chart('pantry',88,16,.84,'keys','keys','36M 33q 38m 43d 36a',
      '0:64:5 7:67:3 12:71:4|2:69:5 10:64:5|3:65:6 12:69:2|0:67:4 6:65:3 9:62:5|0:64:12'),
    6:chart('choice',95,12,.74,'felt','tick','35m 31M 40q 42s 35o',
      '3:61:7|0:59:4 8:54:3|4:55:6|0:54:8|0:49:8'),
    // 两种路线分别用 5/4 的不对称低音和 4/4 的明亮合成器。
    7:chart('alley',140,20,.99,'pizz','chase','40m 40m 36M 35d 40m 33q 35d 40o',
      '0:52:2 3:55:2 6:59:3 11:58:1 12:59:2 16:64:2|2:62:2 6:59:2 12:55:3 17:54:2|0:52:2 5:55:3 10:60:3 15:64:2 18:62:2|0:59:3 6:54:3 12:51:2 16:54:2|0:64:2 3:67:2 6:71:3 12:59:3 16:62:2|0:60:3 6:57:2 9:55:2 12:54:2 16:52:3|0:51:4 6:54:3 12:59:3 16:63:3|0:64:7 12:52:4'),
    8:chart('relay',132,16,.95,'synth','rise','45a 40M 42m 38M 35m 40d 45a 45o',
      '0:73:6 7:71:2 10:69:5|0:68:6 6:71:4 12:76:4|0:78:7 8:76:4 13:73:3|0:69:9 11:66:4|0:62:6 7:66:4 12:69:4|0:68:4 5:71:3 8:74:4 13:71:3|0:73:9 10:76:5|0:69:10'),
    // 固定清单模拟用机械的齐奏，区别于就近和统筹。
    31:chart('list',96,8,.71,'pluck','tick','36a 36a 41a 41a 43d 43d 36a 36o',
      '0:60:2 4:64:2|0:67:2 4:64:2|0:65:2 4:69:2|0:72:2 4:69:2|0:67:2 4:71:2|0:74:2 4:71:2|0:72:4 6:67:2|0:60:6'),
    9:chart('answer',76,12,.92,'felt','keys','34M 41a 43m 39M 41d 34a',
      '0:74:7 8:72:4|0:69:5 6:65:5|0:67:4 4:70:4 8:74:4|0:75:7 8:70:4|0:69:4 5:67:3 8:65:3|0:62:12'),
    30:chart('cost',68,12,.93,'cello','breath','43m 39M 36q 38d 43m',
      '0:55:10|0:58:6 7:55:5|0:51:10|0:50:6 7:54:5|0:55:11'),
    10:chart('trial',124,16,.9,'mallet','ticks','42m 38M 45M 40a 35m 37d 42o',
      '0:66:3 5:73:2 10:69:2 15:68:1|4:66:3 9:62:3 14:57:2|3:61:3 8:64:3 13:69:3|2:68:3 7:71:3 12:76:3|1:74:3 6:71:3 11:66:3|0:65:4 5:68:4 10:73:3|0:66:7'),
    21:chart('district',96,16,.86,'pad','rise','37M 44a 34m 42M 37a',
      '0:65:10 11:68:5|0:72:12|0:73:9 10:77:5|0:75:8 9:73:7|0:68:14'),
    22:chart('grid',119,14,.98,'wire','ticks','34m 34m 30M 32d 34m 37a 30M 39m 41d 34o',
      '0:58:2 2:61:2 7:65:3 12:60:2|4:58:3 8:53:2 10:56:3|0:54:4 6:58:4 12:61:2|0:60:2 4:63:2 8:68:5|0:70:3 7:65:3 12:68:2|0:65:4 6:61:2 10:56:3|2:58:3 6:61:3 10:66:3|0:63:3 5:58:3 10:55:3|0:53:2 4:57:2 8:60:3 12:65:2|0:58:7'),
    23:chart('city',120,16,.97,'horn','lift','38M 43a 35m 33a 40m 43M 33s 33d 38a',
      '0:66:7 8:69:5 14:71:2|0:74:11 12:71:4|0:66:6 7:62:3 10:59:6|0:61:8 8:64:8|0:67:6 6:66:2 8:64:6|0:62:8 8:67:4 12:71:4|0:69:11 12:64:4|0:61:6 8:64:4 12:69:4|0:62:15'),
    24:chart('shortage',104,12,.83,'metal','chain','33o 41M 38q 40s 33o',
      '0:57:4 8:60:2|4:65:5|0:62:3 6:57:5|0:52:4 4:53:2 8:52:2|0:45:8'),
    25:chart('cut',88,16,.82,'glass','stop','31o 31o','|'),
    11:chart('home',84,12,.97,'felt','breath','43a 38a 40m 36M 33m 38d 43M 43a',
      '0:76:6 6:69:3 9:74:3|0:78:7 8:74:4|0:71:4 4:67:4 8:64:4|0:67:8 8:72:4|0:76:4 4:74:4 8:72:4|0:69:6 6:66:3 9:69:3|0:71:9 9:74:3|0:67:12')
  };
  // 航行的 24 小节 6/8 恰好 30 秒。阻断、蓝艇先到、红艇追赶分别改变乐器密度。
  const boat=chart('crossing',144,12,1,'brass','chain',
    '36m 32M 34a 36m 41m 32M 43d 36o 36o 43d 36m 34a 32M 41m 43s 43d 32M 34a 36m 39M 41m 32M 43d 36o',
    '0:48:4 6:55:3 10:60:2|0:63:5 6:60:4|0:58:4 4:62:2 6:65:5|0:67:6 8:63:3|0:65:4 6:60:3 10:56:2|0:51:5 6:48:4|0:50:3 3:47:3 6:43:5|||6:47:5|0:60:5 6:63:3 10:67:2|0:70:5 7:65:4|0:68:6 8:63:3|0:65:4 4:60:2 6:56:5|0:55:6 6:60:3 10:62:2|0:59:8|0:56:8|0:58:8|0:60:4 6:55:5|0:58:3 3:63:3 6:67:5|0:68:6 6:65:4|0:63:5 6:60:5|0:59:4 6:55:4 10:50:2|0:48:9');
  const midi=n=>440*2**((n-69)/12);
  const TAU=2*Math.PI;
  let context,master,input,waves,kit,timer,alarm,part,resuming;
  let muted=false,sequence=0,seed=80513,request={id:-2,order:-1,travel:0,sequence:0};
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function gain(value,dest){
    const g=context.createGain();g.gain.value=value;
    if(dest)g.connect(dest);
    return g;
  }
  function fade(param,value,seconds){
    const t=context.currentTime;
    if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
    else{const held=param.value;param.cancelScheduledValues(t);param.setValueAtTime(held,t)}
    param.linearRampToValueAtTime(value,t+seconds);
  }
  // 生成鼓皮、箱鼓、金属踩镲和低频冲击。短样本预合成，同帧重复触发不重建振荡器组。
  function drumBank(){
    const rate=context.sampleRate,bank={};
    function sample(name,duration,fn){
      const n=Math.ceil(duration*rate),buffer=context.createBuffer(1,n,rate);
      const data=buffer.getChannelData(0);
      let last=0,peak=.0001;
      for(let i=0;i<n;i++){
        const t=i/rate,white=random()*2-1;
        const v=fn(t,white,white-last)*Math.min(1,t*1800,(n-i-1)*250/rate);
        last=white;data[i]=v;peak=Math.max(peak,Math.abs(v));
      }
      for(let j=0;j<n;j++)data[j]/=peak;
      bank[name]={buffer,duration};
    }
    const hit=(t,f,s,bend)=>Math.sin(TAU*(f*t+bend*(1-Math.exp(-s*t))));
    sample('kick',.62,(t,w)=>Math.tanh(1.48*hit(t,51,38,3.03)*Math.exp(-9*t)+
      .19*hit(t,104,19,1.1)*Math.exp(-14*t)+.19*w*Math.exp(-235*t)));
    sample('deep',1.52,(t,w)=>hit(t,42,19,2.68)*Math.exp(-3.9*t)+
      .36*hit(t,85,21,1.24)*Math.exp(-5*t)+.2*w*Math.exp(-95*t));
    sample('tom',.68,(t,w)=>hit(t,88,28,1.6)*Math.exp(-7*t)+
      .39*hit(t,141,34,1.4)*Math.exp(-10*t)+.09*w*Math.exp(-39*t));
    sample('snare',.31,(t,w,dw)=>hit(t,179,43,1.23)*Math.exp(-22*t)*.74+
      .31*hit(t,314,43,.85)*Math.exp(-31*t)+(.34*w+.16*dw)*Math.exp(-17*t));
    sample('hat',.11,(t,w,dw)=>(.44*dw+.13*hit(t,5273,55,.5)+.1*hit(t,7147,32,.3))*Math.exp(-45*t));
    sample('wood',.24,(t,w)=>.68*hit(t,338,45,1)*Math.exp(-34*t)+
      .26*hit(t,711,38,.48)*Math.exp(-47*t)+.38*w*Math.exp(-111*t));
    sample('skin',.93,(t,w)=>Math.tanh(1.14*hit(t,72,17,2.35)*Math.exp(-5.6*t)+
      .58*hit(t,124,13,1.51)*Math.exp(-8.5*t)+.27*hit(t,196,9,.9)*Math.exp(-12*t)+.54*w*Math.exp(-74*t)));
    sample('rim',.167,(t,w)=>hit(t,453,61,.4)*Math.exp(-51*t)+
      .61*hit(t,977,43,.17)*Math.exp(-76*t)+.52*w*Math.exp(-123*t));
    sample('brush',.27,(t,w,dw)=>(w+.22*dw)*(1-Math.exp(-91*t))*Math.exp(-16*t));
    sample('clap',.29,(t,w,dw)=>Math.min(1,Math.exp(-21*t)*.72+
      (t<.031?Math.max(0,Math.sin(590*t)):.0))*(.87*w+.22*dw+.33*Math.sin(TAU*t*738)));
    sample('metal',.64,(t,w)=>hit(t,533,8,.061)*Math.exp(-8*t)+.61*hit(t,1432,13,.08)*Math.exp(-12*t)+
      .5*hit(t,2393,21,.12)*Math.exp(-25*t)+.66*w*Math.exp(-90*t));
    const noise=context.createBuffer(1,Math.ceil(rate*2.68),rate),data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=random()*2-1;
    bank.noise=noise;return bank;
  }
  function setup(){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Audio)return false;
    context=new Audio({latencyHint:'interactive'});
    master=gain(0,context.destination);
    const limiter=context.createDynamicsCompressor();
    limiter.threshold.value=-13;limiter.knee.value=8;limiter.ratio.value=6;
    limiter.attack.value=.003;limiter.release.value=.15;limiter.connect(master);
    const hp=context.createBiquadFilter();
    hp.type='highpass';hp.frequency.value=30;hp.Q.value=.61;hp.connect(limiter);
    input=gain(.96,hp);
    // 共用一间短混响室，限制低频反射，保留鼓头与落拍轮廓。
    const rate=context.sampleRate,n=Math.ceil(rate*1.31);
    const impulse=context.createBuffer(2,n,rate);
    for(let c=0;c<2;c++){
      const data=impulse.getChannelData(c);
      let energy=0;
      for(let i=0;i<n;i++){
        const t=i/rate-.019;
        if(t<0)continue;
        const v=(random()*2-1)*Math.exp(-4.9*t)*Math.min(1,t*74);
        data[i]=v;energy+=v*v;
      }
      const norm=1/Math.sqrt(energy);
      for(let i=0;i<n;i++)data[i]*=norm;
    }
    const room=context.createConvolver(),cut=context.createBiquadFilter();
    room.normalize=false;room.buffer=impulse;cut.type='highpass';cut.frequency.value=190;cut.Q.value=.53;
    input.connect(cut);cut.connect(room);room.connect(gain(.167,hp));
    const wave=a=>context.createPeriodicWave(new Float32Array(a.length),Float32Array.from(a));
    waves={
      felt:wave([0,1,.44,.065,.086,.016,.021,.013]),
      reed:wave([0,1,.083,.41,.04,.139,.018,.045,.008,.01]),
      bowed:wave([0,1,.64,.37,.24,.17,.155,.12,.122,.032,.055,.021,.038,.015]),
      round:wave([0,1,.077,.034,.009,.002,.002]),
      square:wave([0,1,0,.265,0,.099,0,.041,0,.017]),
      breath:wave([0,1,.083,.23,.032,.085,.11,.036,.01]),
      velvet:wave([0,1,.48,.177,.055,.037,.028]),
      pick:wave([0,1,.59,.48,.18,.161,.094,.033,.025,.036,.015,.027]),
      horn:wave([0,1,.73,.57,.327,.141,.045,.012,.021]),
      wire:wave([0,1,.2,.64,.23,.102,.04,.067,.01,.032,.008,.007]),
      string:wave([0,1,.32,.22,.11,.09,.05,.043,.022,.01,.013,.004]),
      brass:wave([0,1,.53,.34,.25,.17,.11,.052,.018,.007]),
      low:wave([0,1,.38,.18,.091,.047,.019]),
      key:wave([0,1,.18,.025,.084,.013,.011,.004])
    };
    kit=drumBank();return true;
  }
  function play(node,t,length,offset){
    const set=part.sources;set.add(node);
    node.onended=()=>{set.delete(node);node.disconnect()};
    if(node.buffer)node.start(t,offset||0);else node.start(t);
    node.stop(t+length+.008);
  }
  function env(t,duration,level,attack,pan,hold=.0){
    const node=gain(0),p=node.gain;
    const a=Math.min(duration*.89,attack);
    p.setValueAtTime(0,t);p.linearRampToValueAtTime(level,t+a);
    if(hold)p.linearRampToValueAtTime(level*.82,t+a+(duration-a)*hold);
    else p.exponentialRampToValueAtTime(level*.28,t+a+(duration-a)*.39);
    p.exponentialRampToValueAtTime(.00001,t+duration);
    if(pan&&context.createStereoPanner){
      const out=context.createStereoPanner();out.pan.value=pan;
      node.connect(out);out.connect(part.output);
    }else node.connect(part.output);
    return node;
  }
  function tone(type,t,f,dur,level,attack=.008,pan=0,to=f,hold=0){
    const v=context.createOscillator();
    if(waves[type])v.setPeriodicWave(waves[type]);else v.type=type;
    v.frequency.setValueAtTime(f,t);
    if(to!==f)v.frequency.exponentialRampToValueAtTime(to,t+dur*.83);
    v.connect(env(t,dur,level,attack,pan,hold));play(v,t,dur);
  }
  function drum(name,t,vol,pan=0){
    const {buffer,duration}=kit[name],node=context.createBufferSource(),g=gain(vol);
    node.buffer=buffer;
    if(pan&&context.createStereoPanner){
      const p=context.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(part.output);
    }else g.connect(part.output);
    node.connect(g);play(node,t,duration);
  }
  function air(t,dur,f,to,vol,attack=.012,pan=0,type='bandpass'){
    const node=context.createBufferSource(),filter=context.createBiquadFilter();
    node.buffer=kit.noise;node.loop=true;
    filter.type=type;filter.Q.value=.74;
    filter.frequency.setValueAtTime(f,t);
    filter.frequency.exponentialRampToValueAtTime(to,t+dur);
    node.connect(filter);filter.connect(env(t,dur,vol,attack,pan));play(node,t,dur,random()*1.5);
  }
  function bell(t,n,vol,pan=0,dur=1){
    const f=midi(n);
    tone('key',t,f,dur,vol,.009,pan,f*.999);
    tone('sine',t+.006,f*2.007,dur*.42,vol*.28,.004,pan);
    tone('sine',t+.019,f*.997,dur*1.19,vol*.28,.033,-pan);
  }
  function sweep(t,len,amp,pan=.28){
    air(t,len,220,4820,.21*amp,len*.878,pan);
    air(t+len*.28,len*.72,830,6800,.11*amp,len*.585,-pan);
    tone('string',t,110,len,.045*amp,len*.835,0,440);
    tone('sine',t+len*.26,219,len*.74,.035*amp,len*.63,-pan,878);
  }
  function strike(t,amp,n=38){
    drum('deep',t,.32*amp);
    drum('tom',t+.022,.15*amp,-.3);
    drum('snare',t+.009,.117*amp,.21);
    air(t,.78,3120,740,.123*amp,.004,.16);
    tone('brass',t,midi(n),.89,.106*amp,.023,-.14,midi(n)*.993);
    tone('brass',t+.013,midi(n+7),.75,.059*amp,.031,.28,midi(n+7)*1.003);
  }
  // 每个乐器有自己的起音、谐波衰减和宽度。短音在断句处确实停住。
  function voice(instrument,t,n,d,v,pan=0){
    const f=midi(n);
    function layer(w,ratio,duration,amount,attack=.005,sustain=0,detune=1,delay=0,side=pan){
      tone(w,t+delay,f*ratio,duration,v*amount,attack,side,f*ratio*detune,sustain);
    }
    switch(instrument){
      case 'glass':
        layer('sine',1,d+1,1,.013);layer('sine',2.702,.48,.21,.004);
        layer('sine',4.104,.17,.095,.002);layer('sine',.501,d+.76,.56,.042,0,1,.034,-pan);
        layer('sine',1.002,d*.68,.36,.012,0,1,.294,-pan);break;
      case 'reed':
        layer('reed',1,d,.86,.036,.41,1.003);
        layer('sine',.995,d,.24,.052,.37,1.005,.013,-pan);break;
      case 'keys':
        layer('round',1,d+.29,.88,.005);layer('sine',2.001,d*.59,.32,.007);
        layer('sine',6.01,.107,.15,.003);break;
      case 'felt':
        layer('felt',1,d+.67,.89,.008);layer('round',1.002,d+.91,.4,.021,0,.9993,.009,-pan);
        layer('sine',3.009,d*.41,.071,.003);break;
      case 'mallet':
        layer('sine',1,d+.054,1,.003);layer('sine',3.997,.086,.36,.001);
        layer('sine',9.21,.036,.091,.001);break;
      case 'metal':
        layer('round',1,d+.34,.96,.003);layer('sine',2.39,d*.31,.25,.003);
        layer('sine',4.31,.148,.16,.001,0,.993);break;
      case 'pizz':
        layer('velvet',1,Math.min(.48,d+.059),1.13,.009);
        layer('pick',2.003,.072,.32,.003);break;
      case 'pluck':
        layer('pick',1,d*.7,.48,.002);layer('felt',1.002,d+.18,.85,.006);
        layer('sine',2.005,.152,.17,.002);break;
      case 'wire':
        layer('wire',1,d,.84,.003,.124,.997);layer('square',.5,d*.84,.46,.007);
        layer('sine',2.005,d,.148,.009,0,.998,.176,-pan);break;
      case 'cello':
        layer('bowed',1,d,.85,.156,.59,1.002);layer('velvet',.998,d,.56,.19,.67,1.001,.012,-pan);
        layer('sine',2.006,d,.23,.15,.41,.997);break;
      case 'choir':case 'pad':{
        const w=instrument==='choir'?'breath':'string';
        layer(w,.998,d+.38,.72,.345,.42,1.003);
        layer('round',1.003,d+.48,.58,.282,.53,.996,.013,-pan);
        layer('sine',.5,d+.42,.44,.13,.37,.999);break;
      }
      case 'horn':
        layer('horn',1,d+.11,.87,.06,.4,1.001);
        layer('velvet',.499,d+.17,.69,.079,.53,1.004,.015,-pan);
        layer('brass',1.004,d*.65,.42,.134,.22,.997,.016,-pan);break;
      case 'brass':
        layer('brass',1,d,.93,.023,.34,1.001);
        layer('horn',.996,d+.035,.59,.055,.39,1.005,.008,-pan);break;
      case 'synth':
        layer('square',1,d+.046,.75,.014,.28);
        layer('round',1.005,d+.27,.54,.028,.41,.994,.016,-pan);
        layer('sine',2.002,d*.58,.16,.012,0,1,.225,-pan);break;
      default:layer(instrument,1,d,1);
    }
  }
  function tick(index,t){
    const {score,unit}=part;
    const {name,grid,bars,line,lead}=score;
    const b=Math.floor(index/grid),i=index%grid,even=b%2===0;
    const {root,voicing:c}=bars[b];
    const last=b===bars.length-1;
    const age=index*unit;
    const energetic=['flight','crossing','alley','relay','grid','city'].includes(name);
    // 等待讲述时退到后方；追逐、长镜头和抵达事件保留动态。
    const fade=energetic||name==='pier'?1:Math.max(.36,1-Math.max(0,age-3.8)*.103);
    const v=score.level*fade;
    const at=(...beats)=>beats.includes(i);
    const hit=(type,level,pan=0,delay=0)=>drum(type,t+delay,level*v,pan);
    const playNote=(key,n,d,level,pan=0,delay=0)=>voice(key,t+delay,n,d*unit,v*level,pan);
    const bass=(d=5,level=.128,add=0,key='low')=>playNote(key,root+add,d,level);
    const stack=(key,d,level,notes=c,strum=.012)=>notes.forEach((n,j)=>
      playNote(key,n,d,level,(j-(notes.length-1)/2)*.28,j*strum));
    const pad=(length=grid,vol=.034)=>stack('pad',length,vol,c.slice(0,3));
    const roll=(gain=.123)=>{hit('skin',gain,-.37);hit('tom',gain*.84,.47,.036)};
    const rhythm=(list,fn)=>{const j=list.indexOf(i);if(j>=0)fn(j)};
    const leadPan=name==='swap'?(even?-.38:.38):name==='crossing'?(b>=16?-.19:.17):even?-.14:.14;
    for(const {n,d,v:accent} of line[b][i]){
      const dynamic=(name==='crossing'&&b>=16&&b<18?.51:1)*(energetic?.092:.083);
      const swing=name==='riders'&&i%2===1?.034:0;
      playNote(lead,n,d,dynamic*accent,leadPan,swing);
    }
    switch(name){
      case 'water':
        if(i===0){
          tone('sine',t,midi(root),2.8,.119*v,.19,0,midi(root)*.999,.47);
          if(even)air(t+.23,2,1320,313,.039*v,.74,-.49);
          if(b>0)stack('round',12,.035,c.slice(0,3),.075);
        }
        if(i===5&&!last)playNote('sine',c[2]+12,4,.028,.44);
        break;
      case 'question':
        if(at(0,7))bass(2.8,.111,i?7:0,'pizz');
        if(at(3,9)&&!last)stack('pizz',1.64,.048,c.slice(0,2));
        if(i===10&&!even)hit('rim',.053,.41);
        break;
      case 'orbit':
        if(i===0){stack('choir',17,.037,c,.088);bass(18,.09,0,'sine')}
        if(!last&&at(5,12))playNote('glass',c[i===5?1:2]+12,4,.022,i===5?-.58:.58);
        break;
      case 'rain':
        if(i===0){bass(12,.107);air(t,2.43,1600,460,.083*v,.14,even?-.33:.29)}
        if(i===5&&even){hit('deep',.17);air(t+.13,1.07,183,56,.31*v,.11,-.17,'lowpass')}
        if(at(1,7,10)&&!last)playNote('sine',c[(i+b)%4]+12,1,.033,i===7?.53:-.29);
        break;
      case 'flight':
        if(i===0){pad(17,.031);bass(10,.118);if(last)hit('deep',.226)}
        if(last)break;
        if(at(0,6,12))roll(i===0?.161:.114);
        if(at(3,10,14))hit('brush',.064,.36);
        if(i%2===0){
          const n=[root+12,c[1],root+12,c[0],root+12,c[2],c[1],c[0]][i/2];
          playNote('bowed',n,1.85,.069,i%4?.42:-.42);
        }
        if(at(6,10))bass(3,.093,i===6?7:12);
        if(b===6&&i===10)sweep(t,unit*5.8,.72);
        if(b===7&&i===7)hit('deep',.169);
        break;
      case 'riders':
        if(at(0,6,10,14))bass(i?2.7:4,.125,i===6?7:i===10?12:i===14?7:0,'pizz');
        if(at(3,7,12)&&!last)stack('pluck',1.52,.04,c.slice(0,3),.016);
        if(at(4,12))hit('rim',.10,.21);
        if(at(0,10))hit('kick',.14);
        if(i%2===0)hit('brush',i%4?.049:.028,-.34,i%4?.043:0);
        break;
      case 'pier':
        if(i===0){bass(8,.121);hit('skin',.195);stack('bowed',4,.041,c.slice(0,2))}
        if(at(3,7,11))hit('metal',i===7?.063:.039,i===7?.45:-.49);
        if(at(6,12))hit('wood',.091,.18);
        if(last&&i>=12)hit('tom',.06+(i-12)*.02,(i-13)*.21);
        break;
      case 'crossing':{
        if(b===7||b===8){
          if(!i){bass(11,.132,0,'sine');air(t,1.23,310,143,.176,.25,-.41)}
          if(b===8&&i===8)hit('skin',.139);
          break;
        }
        if(i===0){bass(8,.11);if(b%4===0||last)hit('deep',.175)}
        if(last)break;
        if(b===16||b===17){
          if(i===0)pad(11,.028);
          if(at(3,9))hit('rim',.083,.4);break;
        }
        if(at(0,6)){hit('skin',i?.201:.247,i?.18:-.18);if(i===6)bass(4,.121,7)}
        if(at(2,5,9,11))playNote('bowed',root+(i%2?19:12),1.19,.068,even?.39:-.39);
        if(at(3,9))hit('snare',i===9?.137:.068,.28);
        if(at(4,10)||i===11&&!even)hit('tom',.124,i===4?-.48:.46);
        if((b===5||b===14||b===21)&&i===7)sweep(t,unit*4.86,.58);
        if(b>=10&&b<16&&i===0)stack('string',10,.042,c.slice(0,3));
        if(b>=18&&i%2===0)hit('hat',.05,.33);
        break;
      }
      case 'swap':
        if(i===0)bass(5,.106,0,'pizz');
        if(at(2,6,10,14)&&!last)playNote('pluck',c[(i-2)/4],2,.049,even?.36:-.36);
        if(at(0,8))hit('wood',.068,even?-.48:.48);
        break;
      case 'pantry':
        if(at(0,7,10))bass(4,.108,i===7?7:0,'velvet');
        if(at(2,8,14)&&!last)stack('keys',3.15,.046,c.slice(0,3),.008);
        if(at(0,10))hit('kick',.124);
        if(at(4,12))hit('brush',.108,-.23,.017);
        break;
      case 'choice':
        if(!i)bass(11,.085,0,'sine');
        if(!last&&at(0,4,8))hit('rim',i?.042:.065,i===4?-.45:.45);
        if(at(6)&&!even)playNote('round',c[1]+12,3,.047,.3);
        break;
      case 'alley':
        // 3+3+2+2 个八分音符。第二、四小节的回身重音提前一格。
        if(i===0)hit('kick',.216);
        if(at(0,6,12,16))bass(3.13,.154,i===6?12:i===16?7:0,'velvet');
        if(!last){
          if(at(6,16))hit('snare',.127,.12);
          if(at(3,even?12:11,18))hit('kick',.136);
          if(i%2===0)hit('hat',at(0,6,12,16)?.067:.032,i%4?.21:-.33);
          if(at(5,10,15))stack('pizz',1.81,.05,c.slice(0,3),.002);
          if(!even&&i===19)hit('wood',.12,-.39);
        }
        break;
      case 'relay':
        if(!i)pad(14,.032);
        if(last){if(!i)bass(14);break}
        if(i%4===0)hit('kick',.198);
        if(i%4===2){bass(2.17,.15,i===14?7:0,'square');hit('hat',.058,-.29)}
        if(at(4,12)){hit('clap',.117,.16);hit('snare',.089,-.15,.008)}
        if(at(2,6,11,14))stack('keys',1.95,.047,c.slice(0,3),.003);
        if(i%2===1&&b>1)playNote('round',c[(i>>1)%4]+12,1.38,.042,i%4===1?.51:-.51);
        break;
      case 'list':
        if(at(0,4)){hit('wood',.106,i?.18:-.18);bass(3,.123,i?7:0,'pizz')}
        if(at(2,6)&&!last)hit('rim',.047,.31);
        break;
      case 'answer':
        if(!i)bass(10,.112,0,'felt');
        if(at(4,8))stack('felt',4,.048,i===4?c.slice(0,2):c.slice(1,3),.038);
        break;
      case 'cost':
        if(!i){bass(12,.094,0,'round');air(t,1.93,311,77,.13*v,.22,.31,'lowpass')}
        if(i===3||i===10)playNote('felt',c[i===3?2:3]+(even?0:12),4.59,.052,i===3?.37:-.35);
        break;
      case 'trial':
        if(!i){bass(5,.119,0,'pizz');hit('tom',.112)}
        if(!last)rhythm([0,3,6,9,12,15],j=>{
          hit('wood',.057,(j-2.5)*.18);
          playNote('pizz',c[(j+b)%3],1.87,.058,(2.5-j)*.14);
        });
        break;
      case 'district':
        if(!i){bass(18,.123,0,'sine');stack('pad',16,.036)}
        if(!last&&i%2===0)playNote('round',c[[0,1,3,2,1,2,3,1][i/2]]+12,2.67,.046,i%4?.52:-.52);
        if(b===0&&i===11)air(t,.59,350,1875,.075,.43,.3);
        break;
      case 'grid':
        if(i===0||i===8)bass(5,.14,i===8?7:0,'square');
        if(last)break;
        if(at(0,5,10))hit('kick',i?.147:.222);
        if(at(4,11)){hit('metal',.037,-.38);hit('snare',.133,.22)}
        if(at(1,3,7,9,12,13))hit('hat',i%2?.044:.082,i===9?.43:-.39);
        if(at(2,6,12))playNote('wire',c[(i>>1)%4],1.43,.065,.45);
        if(!even&&i===7)air(t,.34,2400,512,.089,.062,-.38);
        break;
      case 'city':
        if(!i){stack('choir',16,.032,c.slice(0,3));bass(13,.114);roll(.142)}
        if(last)break;
        if(i===8){hit('skin',.211);hit('snare',.109,.21)}
        if(i===12&&!even)hit('tom',.125,-.28);
        if(at(0,4,7,10,12)){
          const n=i===0?root+12:c[(b+i)%3];
          playNote('bowed',n,2.97,.07,-.34);
          if(b>1)playNote('string',n+12,3.33,.043,.49,.027);
        }
        if(b===6&&i===8)sweep(t,unit*7.55,.65);
        break;
      case 'shortage':
        if(!i)bass(9,.147);
        if(at(0,4,8))hit(i?'rim':'skin',i?.098:.159,i===8?-.49:.43);
        if(!last&&i===9)playNote('bowed',c[0],2,.082,.37);
        break;
      case 'cut':
        if(index===0){strike(t,.85,31);air(t,.56,1134,84,.21,.014,.14)}
        if(index===19||index===27)playNote('glass',index===19?62:57,7,.062,-.2);
        break;
      case 'home':
        if(i===0){
          bass(12,.122,0,'felt');
          if(b>0)stack('pad',13,.047,c.slice(0,3));
        }
        if(!last)rhythm([2,4,6,8,10],j=>playNote('felt',c[[1,0,1,2,1][j]],4.5,.062,(j-2)*.17));
        if(last&&i===5)playNote('glass',74,8,.046,.45);
        break;
    }
  }
  const limit={type:.038,rip:.5,splash:.23,rewind:.18,stock:.085,block:.157,arrive:.126,
    dive:.32,pass:.16,reveal:.36,ride:.32,finish:.45,turn:.225,crate:.108,launch:.5,dock:.16,unload:.147};
  function effect(name,t,side=0){
    const p=part;
    if(!Object.prototype.hasOwnProperty.call(limit,name))return;
    const pan=Number.isFinite(side)?Math.max(-1,Math.min(1,side))*.54:0;
    const key=name+(pan<0?'L':pan>0?'R':'');
    if(t-(p.last[key]??-10)<limit[name])return;
    p.last[key]=t;
    switch(name){
      case 'type':
        drum('wood',t,.083,random()*.44-.22);
        air(t,.042,3170,1000,.118,.001,pan);break;
      case 'rip':
        for(let i=0;i<8;i++)air(t+i*.031,.085,900+i*441,264,.135-i*.009,.002,i*.13-.49);
        tone('low',t,175,.47,.143,.009,0,47);break;
      case 'splash':
        air(t,.91,2840,424,.217,.021,pan-.16);
        for(let k=0;k<4;k++){
          const f=236+125*k;
          tone('sine',t+.039*k*k,f,.168,.074/(1+.49*k),.008,pan+.11*k-.15,f*2.36);
        }
        drum('tom',t,.119,pan);break;
      case 'rewind':
        air(t,.39,485,4130,.173,.261,-.21);
        tone('sine',t,466,.33,.045,.13,.26,159);
        drum('wood',t+.37,.086,.32);break;
      case 'stock':
      case 'crate':
        drum('wood',t,name==='crate'?.193:.117,pan);
        drum('tom',t+.012,name==='crate'?.174:.096,pan);
        for(let k=0;k<3;k++)air(t+.048+k*.041,.065,1750+k*680,742,.088/(k+1),.003,pan);
        tone('low',t+.011,126,.22,.071,.007,pan,58);break;
      case 'block':
        drum('kick',t,.221);drum('wood',t+.044,.13,pan);
        tone('brass',t,169,.29,.096,.004,pan,61);
        air(t,.246,1420,191,.18,.004,pan);break;
      case 'arrive':{
        const {name,bars,lead,grid}=p.spec;
        // 到达提示只取当下和弦中的音，按骑手先后在立体声场中交替应答。
        const b=Math.max(0,Math.min(bars.length-1,Math.floor((t-p.downbeat)/(p.unit*grid))));
        const k=p.arrivals++,v=bars[b].voicing;
        const note=v[[1,2,0,1,3,2,3][k%7]]+12;
        const instrument=name==='city'?'glass':name==='relay'?'keys':name==='grid'?'wire':'mallet';
        const side=pan||(k%2?.25:-.25);
        voice(instrument,t,note,.36,name==='city'?.041:.059,side);
        if(name==='alley')drum('rim',t,.049,-side);
        if(name==='relay'&&k%3===2)voice(lead,t+.114,v[2]+12,.29,.033,-side);
        break;
      }
      case 'dive':
        air(t,.84,3650,99,.24,.11,-.25);
        tone('low',t,226,.71,.129,.015,.11,47);
        drum('deep',t+.48,.221);break;
      case 'pass':
        air(t,.34,276,2790,.165,.194,pan||-.5);
        air(t+.15,.46,2450,115,.144,.067,-pan||.5);
        tone('low',t+.109,143,.39,.095,.013,pan,52);break;
      case 'reveal':
        strike(t,.67,35);
        [54,59,66].forEach((n,j)=>bell(t+j*.042,n,.043,j*.23-.24,.82));break;
      case 'turn':
        air(t,.22,310,1743,.148,.113,pan||-.42);
        drum('tom',t+.034,.134,pan);
        drum('wood',t+.106,.071,-pan);break;
      case 'ride':
        if(p.score&&Math.abs(t-p.downbeat)<.29){
          drum('wood',t+.068,.067,.26);break;
        }
        strike(t,.64,p.spec.bars[0].root);
        if(p.spec)phrase(p.spec,t);break;
      case 'launch':
        strike(t,.94,36);
        air(t,1.44,275,1900,.174,.33,-.41);
        air(t+.17,1.3,1500,283,.159,.086,.42);
        phrase(boat,t);break;
      case 'dock':
        drum('tom',t,.143,pan);
        air(t,.67,1220,193,.185,.064,pan);
        bell(t+.058,pan>0?75:67,.069,pan,.98);break;
      case 'unload':
        drum('wood',t,.121,pan);
        drum('wood',t+.069,.061,-pan);
        bell(t+.072,pan>0?79:72,.057,pan,.83);break;
      case 'finish':{
        endPhrase();
        const {name,bars}=p.spec;
        const n=bars[bars.length-1].root;
        if(p.id===27){
          strike(t,.71,36);
          [55,60,63,67].forEach((note,j)=>voice('horn',t+.064*j,note,1.41,.071,.21*j-.34));
        }else if(name==='grid'||name==='alley'){
          drum(name==='grid'?'metal':'rim',t,.113);
          [12,19,15].forEach((k,j)=>voice(p.spec.lead,t+j*.137,n+k,.41,.102,j*.24-.23));
          tone('low',t,midi(n),.72,.148,.009);
        }else{
          drum('deep',t,.212);
          [0,7,16,19,24].forEach((k,j)=>voice(name==='city'?'horn':'keys',t+.076*j,n+k,1.32,
            .079-j*.006,.13*j-.29));
        }
        break;
      }
    }
  }
  function stopClock(){
    if(timer!==undefined){clearInterval(timer);timer=undefined}
  }
  function endPhrase(release=.114){
    stopClock();
    if(part.ensemble){
      fade(part.ensemble.gain,0,release);
      const g=part.ensemble;
      setTimeout(()=>g.disconnect(),1000*release+65);
      part.ensemble=null;
    }
    part.score=null;
  }
  function pump(){
    const p=part;
    if(!p?.score||muted||context.state!=='running')return;
    const now=context.currentTime;
    // 掉帧时略过错过的音符。绝不把暂停期间的整串鼓点压在一帧播放。
    if(p.next<now-.034){
      const skip=Math.ceil((now-p.next)/p.unit);p.step+=skip;p.next+=skip*p.unit;
    }
    p.output=p.ensemble;
    try{
      while(p.next<now+.29&&p.step<p.end){
        tick(p.step++,Math.max(now+.003,p.next));p.next+=p.unit;
      }
    }finally{p.output=p.main}
    if(p.step>=p.end){stopClock();p.score=null}
  }
  function schedule(){
    if(!part?.score||muted||timer!==undefined)return;
    timer=setInterval(pump,46);
    pump();
  }
  function phrase(spec,t,offset=0){
    endPhrase(.078);
    const p=part;
    p.ensemble=gain(1,p.main);p.score=spec;p.unit=15/spec.bpm;
    p.downbeat=t-offset;p.step=Math.ceil(offset/p.unit-1e-7);p.next=p.downbeat+p.step*p.unit;
    p.end=spec.bars.length*spec.grid;
    schedule();
  }
  function transition(p,back){
    const t=context.currentTime+.014,travel=p.travel;
    // 进度条和重播按照当前乐段接续，不补放此前的转场、装卸与抵达声。
    if(p.resumeAt!=null){
      const sailing=p.id===27&&p.resumeAt>=8;
      if(p.running){
        const offset=p.resumeAt-(sailing?8:0);
        if(sailing&&offset===0)effect('launch',t);
        else phrase(sailing?boat:p.spec,t,offset);
      }
      return;
    }
    if(back)effect('rewind',t);
    if(p.id===-1){
      // 开场白纸完全静音。划选、删除、再输入，各留出听得见的空隙。
      if(back)return;
      air(t,.41,540,2990,.123,.286,-.32);
      drum('wood',t+.46,.117,.19);
      for(let n=0;n<5;n++){
        tone('key',t+.78+n*.052,[392,331,294,196,98][n],.084,.05,.005,.13*n-.28);
      }
      tone('low',t+1.04,143,.39,.157,.004,0,46);
      drum('tom',t+1.046,.112);
      sweep(t+2.47,.42,.55);return;
    }
    const {entry,level:force,bars}=p.spec;
    const down=t+Math.max(0,travel-.016),impact=force*(back?.47:1);
    const {root,voicing}=bars[0],span=Math.min(1.42,travel*.81),start=down-span;
    // 转场从目标曲的音色和音级取材。直接从目录进场时省掉前奏。
    if(travel>.24&&!back){
      switch(entry){
        case 'lift':
          sweep(start,span*.94,force*.79);
          [5,3,2].forEach((k,i)=>drum(p.id===3?'tom':'skin',down-span*k*.147,.086+i*.024,i%2?.32:-.32));
          break;
        case 'chase':case 'ticks':case 'tick':case 'tap':case 'keys':{
          const type={chase:'pizz',ticks:'wire',tick:'sine',tap:'pluck',keys:'keys'}[entry];
          const run=entry==='tick'?[1,0]:entry==='ticks'?[0,1,2,3,1,2]:entry==='chase'?[1,2,1,0]:[0,2,1];
          run.forEach((k,j)=>{
            const time=start+span*(j/run.length)*.89;
            voice(type,time,voicing[k]+(p.id===4?12:0),span*.33,(.046+.004*j)*force,j%2?.38:-.38);
            if(entry==='ticks'||entry==='tick')drum('rim',time,.055,-.23);
          });
          break;
        }
        case 'storm':
          air(t,travel*.89,3920,436,.142,.17,-.29);
          drum('deep',down-span*.63,.183);break;
        case 'chain':
          [0,.54,.78].forEach((s,j)=>drum(j===1?'metal':'wood',start+span*s,.12-j*.017,j%2?.48:-.47));
          air(start,span*.96,214,1005,.102,span*.63,.13);
          break;
        case 'ripple':
          air(start,span,164,902,.096,span*.73,-.39);
          voice('glass',down-span*.47,voicing[1]+12,.39,.056,.48);break;
        case 'rise':
          air(start,span,157,2864,.117,span*.84,.31);
          voice(p.id===8?'synth':'choir',start,root+19,span,.067,-.32);break;
        case 'breath':
          voice('cello',start,root+19,span*.82,.061,-.25);break;
        case 'stop':
          air(t,Math.min(.85,travel*.49),1740,93,.155,.012,.16);break;
      }
    }
    if(entry==='lift')strike(down,.84*impact,root);
    else if(entry==='chain')drum('deep',down,.214*impact);
    else if(entry==='storm'||entry==='ripple')drum('deep',down,.176*impact);
    else if(entry==='tap')drum('wood',down,.10*impact,.28);
    else if(entry==='rise'&&p.id!==8)tone('low',down,midi(root),1.1,.112*impact,.105);
    phrase(p.spec,down);
  }
  function current(){return part&&part.sequence===request.sequence}
  function sync(){
    if(!context||muted||context.state!=='running'||current())return;
    stopClock();
    const old=part;
    if(old){
      const release=request.id===-2?.055:.119;
      fade(old.main.gain,0,release);
      for(const source of old.sources)source.stop(context.currentTime+release+.012);
      setTimeout(()=>old.main.disconnect(),(release+.084)*1000);
    }
    const main=gain(1,input);
    const spec=cues[request.id]||cues[3];
    part={...request,spec,main,output:main,last:Object.create(null),sources:new Set(),arrivals:0};
    fade(master.gain,request.id===-2?0:.88,.042);
    if(request.id!==-2)transition(part,old&&part.order<old.order);
  }
  async function unlock(){
    if(muted)return false;
    clearTimeout(alarm);
    try{
      if(!context&&!setup())return false;
      if(context.state!=='running'){
        if(!resuming)resuming=context.resume().finally(()=>{resuming=null});
        await resuming;
      }
      if(muted||context.state!=='running')return false;
      sync();schedule();return true;
    }catch{return false}
  }
  function cue(id,order=id,travel=0){
    if(id!==-2&&id!==-1&&!Object.prototype.hasOwnProperty.call(cues,id))return;
    const seconds=Number.isFinite(travel)?Math.max(0,Math.min(24,travel)):0;
    request={id,order,travel:seconds,sequence:++sequence};sync();
  }
  function locate(id,elapsed,running){
    if(!Object.prototype.hasOwnProperty.call(cues,id)||!Number.isFinite(elapsed))return;
    if(!running&&request.running===false&&request.id===id)return;
    request={id,order:request.order,resumeAt:Math.max(0,elapsed),running:!!running,travel:0,sequence:++sequence};
    sync();
  }
  function fx(name,side=0){
    if(!muted&&context?.state==='running'&&part&&part.id!==-2)effect(name,context.currentTime+.008,side);
  }
  async function mute(flag=true){
    const wasMuted=muted;
    muted=!!flag;clearTimeout(alarm);
    if(!muted){
      const ok=await unlock();
      if(ok&&wasMuted&&!muted&&part?.id!==-2)fade(master.gain,.88,.056);
      return ok;
    }
    stopClock();
    if(context){
      fade(master.gain,0,.038);
      alarm=setTimeout(()=>{
        if(muted&&context.state==='running')context.suspend().catch(()=>{});
      },64);
    }
    return false;
  }
  return {unlock,cue,fx,mute,locate,get theme(){
    return part?.score?.name||'';
  },get active(){return context?.state==='running'&&!muted}};
};


;
/* src/rescue.js */
/* 积水情景的独立双艇演示。将六点图的连线假设为模拟水道。
 * 只改变何时得知阻断。船速、路线与四秒调头均为课堂设定，计时止于到达。
 */
(function(host){
  'use strict';
  const C=host.Campus||(typeof require==='function'&&require('./map.js'));
  const nodes=C.nodes,source='P',target='C',blocked='s2',speed=2,turnSeconds=4,clearance=7;
  const start=nodes[source].slice(),goal=nodes[target].slice();
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const mix=(a,b,t)=>a+(b-a)*t;
  const between=(a,b,t)=>a.map((v,j)=>mix(v,b[j],t));
  const smooth=t=>t*t*(3-2*t);
  const lane=C.edges.find(e=>e.id===blocked);
  const barrier=between(nodes[lane.a],nodes[lane.b],.5);

  // Dijkstra 按纸面折线长度求最短水道。两边使用同一求路过程。
  function shortest(from,closed){
    const open=new Set(Object.keys(nodes)),d={[from]:0},prev={};
    while(open.size){
      let u,best=Infinity;
      for(const k of open)if(d[k]<best){u=k;best=d[k]}
      if(!u)throw Error('模拟水道与目标不连通');
      if(u===target)break;
      open.delete(u);
      for(const {a,b,id} of C.edges){
        if(id===closed||(u!==a&&u!==b))continue;
        const v=a===u?b:a;
        const cost=best+dist(nodes[u],nodes[v]);
        if(cost<(d[v]??Infinity)){prev[v]=u;d[v]=cost}
      }
    }
    const path=[target];
    while(path[0]!==from)path.unshift(prev[path[0]]);
    return path;
  }
  const direct=shortest(source),informed=shortest(source,blocked);
  const split=direct.indexOf(lane.a),gate=nodes[lane.a],approach=dist(gate,barrier);
  if(split<0||direct[split+1]!==lane.b||approach<=clearance)throw Error('阻断位置已不在直达航线上');
  const turnPoint=between(gate,barrier,1-clearance/approach);
  const late=[...direct.slice(0,split+1),'turn',...shortest(lane.a,blocked)];
  function route(path,info){
    const points=path.map(id=>(id==='turn'?turnPoint:nodes[id]).slice());
    const legs=[];
    let meters=0,heading=0,turnStart=null;
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],length=dist(a,b);
      const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
      const delta=angle-heading;
      heading+=path[j-1]==='turn'?Math.PI:Math.atan2(Math.sin(delta),Math.cos(delta));
      legs.push({a,b,length,heading,from:meters,to:meters+length});
      meters+=length;
      if(path[j]==='turn')turnStart=meters/speed;
    }
    return {path,points,info,meters,legs,turnStart,seconds:meters/speed+(turnStart==null?0:turnSeconds)};
  }
  const routes=[route(late,'临近发现'),route(informed,'提前获知')];
  function sample(index,seconds){
    const {meters:total,seconds:end,legs,turnStart,path}=routes[index];
    const t=Math.max(0,Math.min(end,seconds));
    if(t===end)return {x:goal[0],z:goal[1],meters:total,heading:legs[legs.length-1].heading,pace:0,done:true,turning:false};
    if(turnStart!==null&&t>=turnStart&&t<turnStart+turnSeconds){
      const leg=legs[path.indexOf('turn')-1],u=(t-turnStart)/turnSeconds;
      return {x:turnPoint[0],z:turnPoint[1],meters:leg.to,heading:leg.heading+Math.PI*smooth(u),
        pace:0,done:false,turning:true};
    }
    const meters=speed*(t-(turnStart!==null&&t>=turnStart+turnSeconds?turnSeconds:0));
    const i=legs.findIndex(leg=>meters<leg.to);
    const leg=legs[i],{a,b,from,to,length}=leg;
    const [x,z]=between(a,b,(meters-from)/length);
    // 转弯前后各取至多 4 米平滑船头，位置保持在原航线上，水道里程不变。
    let heading=leg.heading;
    if(i>0&&path[i]!=='turn'){
      const prev=legs[i-1],r=Math.min(4,length/2,prev.length/2);
      if(meters-from<r)heading=mix(prev.heading,heading,smooth(.5+(meters-from)/(2*r)));
    }
    if(i+1<legs.length&&path[i+1]!=='turn'){
      const next=legs[i+1],r=Math.min(4,length/2,next.length/2);
      if(to-meters<r)heading=mix(heading,next.heading,smooth(.5-(to-meters)/(2*r)));
    }
    return {x,z,heading,meters,pace:1,done:false,turning:false};
  }
  const api={routes,barrier,turnPoint,start,goal,speed,turnSeconds,clearance,blocked,sample};
  host.Rescue=api;
  if(typeof module!=='undefined')module.exports=api;
})(globalThis);

;
/* src/regatta.js */
/* 双艇共用一个仿真时钟。变速只作用在放映时间，记录一律取 Rescue 原始计算值。 */
globalThis.makeRegatta=function(){
  'use strict';
  const R=Rescue,[left,right]=R.routes,turnStart=left.turnStart,turnEnd=turnStart+R.turnSeconds;
  const end=Math.max(left.seconds,right.seconds),duration=30,slow=2.6;
  const fast=(end-R.turnSeconds)/(duration-slow),inPoint=turnStart/fast,outPoint=inPoint+slow;
  const loadTime=8,unloadTime=5,total=loadTime+duration+unloadTime;
  // 所有动作由同一放映时间采样。右艇先卸，左艇继续航行，靠岸后各自停止计时。
  function elapsed(t){
    if(t<=turnStart)return t/fast;
    if(t<turnEnd)return inPoint+(t-turnStart)*slow/R.turnSeconds;
    return outPoint+(t-turnEnd)/fast;
  }
  const arrivals=R.routes.map(r=>loadTime+elapsed(r.seconds));
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const boat={
    loadTime,load:0,seconds:0,unloadTime,unload:0,map:false,playing:false,turnStart,turnEnd,end,
    get done(){return this.unload>=unloadTime},
    get progress(){return this.load<loadTime?this.load-loadTime:this.seconds+this.unload},
    get clock(){return this.load+elapsed(this.seconds)+this.unload},
    unloading(i){return clamp(this.clock-arrivals[i],0,unloadTime)}
  };
  // 左右立体声事件和放映时间一起过线，拖动预览与暂停不补发音效。
  const cues=[[3.64,'crate',-1],[6.18,'crate',1],[loadTime,'launch',0],
    [loadTime+inPoint,'block',-1],[loadTime+outPoint,'splash',-1],[total,'finish',0]];
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    cues.push([arrivals[i],'dock',s],[arrivals[i]+3.64,'unload',s]);
  }
  cues.sort((a,b)=>a[0]-b[0]);
  function advance(dt,music){
    if(!boat.playing||dt<=0)return;
    const old=boat.clock,now=Math.min(total,old+dt);
    boat.load=Math.min(loadTime,now);
    const t=clamp(now-loadTime,0,duration);
    boat.seconds=t>=duration-1e-8?end:t<=inPoint?t*fast:
      t<outPoint?turnStart+(t-inPoint)*R.turnSeconds/slow:turnEnd+(t-outPoint)*fast;
    boat.unload=clamp(now-loadTime-duration,0,unloadTime);
    for(const [at,name,side] of cues)
      if(old+1e-8<at&&now+1e-8>=at)music?.fx?.(name,side);
    if(now>=total-1e-8){boat.unload=unloadTime;boat.playing=false;boat.map=true}
  }
  function seek(x){
    if(!Number.isFinite(x))return;
    const pastEnd=x>=end+unloadTime-1e-8,autoMap=boat.done&&boat.map;
    boat.load=clamp(loadTime+x,0,loadTime);
    boat.seconds=clamp(x,0,end);
    boat.unload=pastEnd?unloadTime:clamp(x-end,0,unloadTime);
    boat.playing=false;
    if(x<0||x>=end||autoMap)boat.map=pastEnd;
  }
  function enter(){
    seek(-loadTime);boat.playing=true;
  }
  function act(op){
    if(op==='load')return enter();
    if(op==='map'||op==='follow'){boat.load=loadTime;boat.map=op==='map'}
    if(op==='replay'||(op==='toggle'&&boat.done)){
      seek(0);boat.playing=true;boat.map=false;
    }else if(op==='toggle')boat.playing=!boat.playing;
  }
  const riders=['左艇 · 奶娃','右艇 · 蓝色大肥鱼'],fmt=x=>x.toFixed(2);
  const path=r=>r.path.map(id=>id==='turn'?'调头点':id).join(' → ');
  const summary=()=>R.routes.map((r,i)=>[riders[i],r.info,fmt(r.meters),fmt(r.meters/R.speed),
    r.turnStart==null?'0.00':fmt(R.turnSeconds),fmt(r.seconds)]);
  const headings=['角色','封路信息','航程（米）','航行（秒）','调头（秒）','到达（秒）'];
  function html(){
    const table=summary().map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
    return '<h3>航道中断的消息，早知道能省多久？</h3>'+
      '<p>课堂假设　两艘同款艇各载一箱水，同时从广场西口 P 出发，驶向勤园 C。两艇都按每秒 '+R.speed+' 米计算，到达后停止计时，不含交接。</p>'+
      '<table><thead><tr>'+headings.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+table+'</tbody></table>'+
      '<p><strong>右艇少走 '+fmt(left.meters-right.meters)+' 米，提前 '+fmt(left.seconds-right.seconds)+' 秒到达。</strong>'+
      '两艇都按已知路况求最短航线。此处演示封路信息到达时间的影响，不能据此比较相同信息下两种算法的优劣。</p>'+
      '<button type="button" data-regatta-csv>导出双艇对照 CSV</button>'+
      '<h3>同一处漂浮物，两条航线</h3>'+
      '<p>假定勤园 B 北路东段 s2 在 B 和 SB 中点被漂浮物阻断。左艇按原路线出发，在距漂浮物 '+R.clearance+' 米处才发现阻断。'+
      '第 '+fmt(turnStart)+' 秒至第 '+fmt(turnEnd)+' 秒原地调头，退回 B 后重新选路。右艇出发前已获知阻断，直接从南侧绕行。</p>'+
      R.routes.map((r,i)=>'<p><strong>'+riders[i]+'</strong><br>'+path(r)+'</p>').join('')+
      '<p>节点编号对应六栋楼实验的路线图。模型把道路连线作为假想水道，未验证实际积水深度或通航条件。船速和调头时间均为演示参数。</p>'+
      '<p>红艇由奶娃驾驶，小浣熊接箱。蓝艇由蓝色大肥鱼驾驶，灭霸接箱。装载镜头 8 秒，两侧航线同步放映 30 秒，其中调头放慢至 2.6 秒。每艇到站后用 5 秒卸货，两个到达成绩均不含装卸。</p>';
  }
  function csv(){
    const rows=[['情景','起点','终点','阻断路段','速度（米/秒）',...headings,'调头开始（秒）','调头结束（秒）','路径'],
      ...summary().map((row,i)=>['课堂仿真 · 封路信息时差','广场西口 P','勤园 C',R.blocked,R.speed,
        ...row,i===0?fmt(turnStart):'',i===0?fmt(turnEnd):'',path(R.routes[i])])];
    return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
  }
  function bind(container){
    for(const b of container.querySelectorAll('[data-regatta-csv]'))b.onclick=()=>{
      const link=document.createElement('a');
      const url=URL.createObjectURL(new Blob([csv()],{type:'text/csv;charset=utf-8'}));
      link.href=url;link.download='智援_双艇封路信息对照.csv';
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
    };
  }
  return Object.assign(boat,{enter,advance,act,seek,html,bind,csv});
};

;
/* src/raccoon.js */
/* 码头搬运员。脚底为原点，+Z 朝前。双手和双脚的目标均使用角色局部米制坐标。 */
globalThis.makeRaccoon=(()=>{const cache=new WeakMap();
return function makeRaccoon(T){
  'use strict';
  if(cache.has(T))return cache.get(T)();
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),P=V,pi=Math.PI,tau=2*pi;
  const root=new T.Group(),rig=new T.Group(),torso=new T.Group(),chest=new T.Group(),head=new T.Group();
  root.name='小浣熊 · 码头搬运员';torso.name='浣熊腰';
  root.add(rig);rig.add(torso);torso.add(chest);chest.add(head);
  chest.position.set(0,-873,112);
  head.name='浣熊头';head.position.set(0,1525,-20);
  const colors=new Map();
  function linear(col){
    if(col.isColor)return col;
    if(!colors.has(col))colors.set(col,new T.Color(col));
    return colors.get(col);
  }
  // 通过窄阴影带及观察方向决定描边明暗，保证阴天和逆光镜头的角色辨识度。
  const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  paint.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 raccoonN, raccoonV;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      raccoonN=normalMatrix*normal;
      raccoonV=-mvPosition.xyz;
    `);
    s.fragmentShader='varying vec3 raccoonN, raccoonV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(raccoonN);
      vec3 eye=normalize(raccoonV);
      if(dot(n,eye)<0.)n=-n;
      float soft=smoothstep(-.28,.33,dot(n,normalize(vec3(-.46,.80,.51))));
      float rim=1.-smoothstep(.045,.23,dot(n,eye));
      float shine=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(-.52,.67,.57)))),36.);
      outgoingLight*=mix(vec3(.62,.59,.62),vec3(1.02,1.02,1.05),soft);
      outgoingLight+=shine*vec3(.029,.024,.021);
      outgoingLight=mix(outgoingLight,vec3(.018,.011,.009),rim*.76);
      #include <opaque_fragment>
    `);
  };
  paint.customProgramCacheKey=()=> 'raccoon-enamel-1';

  // 合并关节的网格，最后根据脚底至耳尖的长度统一换算模型单位。
  function batch(){
    const points=[],indices=[],rgb=[];
    function vertex(v,c){
      const color=linear(c);
      points.push(v.x,v.y,v.z);rgb.push(color.r,color.g,color.b);
    }
    function add(g,color){
      const p=g.attributes.position,base=points.length/3,idx=g.index;
      for(let i=0;i<p.count;i++)vertex(V().fromBufferAttribute(p,i),color);
      for(let i=0;i<(idx?idx.count:p.count);i++)indices.push(base+(idx?idx.getX(i):i));
      g.dispose();
    }
    function blob(c,x,y,z,a,b,d,roll=0,tilt=0,n=12){
      const g=new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.66)));
      g.scale(a,b,d);g.rotateX(tilt);g.rotateZ(roll);g.translate(x,y,z);
      add(g,c);
    }
    function grid(rows,cols,fn,wrap=false){
      const start=points.length/3,width=wrap?cols:cols+1;
      for(let i=0;i<=rows;i++)for(let k=0;k<width;k++){
        const [p,c]=fn(i/rows,k/cols,i,k);vertex(p,c);
        if(i<rows&&k<cols){
          const a=start+i*width+k,b=k===width-1?a+1-width:a+1;
          indices.push(a,b,a+width,b,b+width,a+width);
        }
      }
    }
    function strand(path,color,steps=9,sides=7){
      const curve=new T.CatmullRomCurve3(path.map(v=>P(...v)));
      const last=path.length-1;
      let center,xdir,zdir,rx,rz;
      grid(steps,sides,(t,v,i,k)=>{
        if(!k){
          center=curve.getPoint(t);
          const tangent=curve.getTangent(t);
          xdir=V(-tangent.y,tangent.x,0);
          if(xdir.lengthSq()<1e-6)xdir.set(1,0,0);
          xdir.normalize();zdir=tangent.clone().cross(xdir).normalize();
          const j=Math.min(last-1,Math.floor(t*last)),a=path[j],b=path[j+1],f=t*last-j;
          rx=a[3]+(b[3]-a[3])*f;rz=(a[4]??a[3])*(1-f)+(b[4]??b[3])*f;
        }
        const l=Math.cos(v*tau),w=Math.sin(v*tau);
        const p=center.clone().addScaledVector(xdir,l*rx).addScaledVector(zdir,w*rz);
        return [p,typeof color==='function'?color(t,l,w,p):color];
      },true);
    }
    function cord(points,r,c){
      strand(points.map(v=>[...v,r,r]),c,Math.max(3,points.length*2),5);
    }
    function seal(parent,name,pivot=V()){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(indices);g.translate(-pivot.x,-pivot.y,-pivot.z);g.computeVertexNormals();
      const object=new T.Mesh(g,paint);
      object.name=name;object.position.copy(pivot);object.castShadow=true;
      parent.add(object);return object;
    }
    return {blob,grid,strand,cord,seal};
  }

  const cream=0xf0ddbf,ash=0xc5ae94,brown=0x735843,fur=0x907560,coffee=0x483631,
    mask=0x302425,nose=0x171419,navy=0x26344b,steel=0x505769,rust=0x9d4530,gold=0xd09d61;
  const face=batch(),eyes=batch(),body=batch(),tail=batch();
  face.blob(fur,0,0,-5,327,280,264,0,0,28);
  face.blob(brown,0,37,15,321,251,245,0,0,24);
  face.blob(ash,0,-140,69,243,122,178,0,0,18);
  for(const s of [-1,1]){
    const tuft=(c,arr)=>face.strand(arr.map(([x,...q])=>[s*x,...q]),c,6,7);
    face.blob(cream,s*235,202,-24,106,135,58,-s*.58,0,17);
    face.blob(coffee,s*235,204,1,91,117,53,-s*.58,0,16);
    face.blob(0x59403b,s*242,211,31,69,87,33,-s*.58);
    face.blob(0xb17a6b,s*243,212,50,44,59,16,-s*.58);
    for(let j=0;j<5;j++){
      const x=174+j*19,y=192-j*10;
      tuft(j%2?cream:ash,[[x-19,y-40,60,24],[x,y,70,13],[x+13,y+48,65,1]]);
    }
    face.blob(ash,s*221,-58,66,143,145,154,s*.19,0,17);
    for(let j=0;j<9;j++){
      const k=j/8,y=32-k*184;
      tuft([fur,cream,ash][j%3],[[226,y,85,66,73],[313,y-1,100,45,53],[407-65*k+15*Math.sin(j*2),y+25-56*k,73,1,1]]);
    }
    face.blob(mask,s*166,-42,182,147,101,79,-s*.31,0,22);
    for(let j=0;j<5;j++)
      tuft(j%2?coffee:mask,[[142,-4-j*23,219,38,29],[229,-22-j*22,218,36,40],[329+11*Math.sin(4*j),-23-j*35,168,1,1]]);
    tuft(cream,[[49,50,244,13,8],[126,85,231,25,29],[231,70,174,19,23],[315,48,136,1,1]]);
    tuft(ash,[[51,58,236,7],[131,107,207,15],[238,90,153,3]]);
    tuft(coffee,[[57,34,251,8],[123,59,245,13],[222,40,230,1]]);
    for(let j=0;j<7;j++)tuft([fur,0xb79b7c,brown][j%3],
      [[10+j*19,143-j*3,207-j*4,19],[32+j*19,236-j*5,149-j*7,18],[66+j*20,323-j*11,44,1]]);
    tuft(0xab9076,[[22,68,246,4],[42,122,220,13],[95,184,176,1]]);
    tuft(0x5d4335,[[0,78,247,7],[16,150,214,15],[56,208,163,2]]);
    // 深色眼罩和眼睑保持在头部，虹膜和泪光沿竖轴闭合。
    const x=s*135;
    eyes.blob(nose,x,0,257,57,60,29,0,0,18);
    eyes.blob(0xa66a32,x,0,275,44,49,22,0,0,17);
    eyes.blob(0xe3ab56,x,-13,288,35,32,12);
    eyes.blob(0x140f15,x,4,290,32,40,17,0,0,16);
    eyes.blob(0xfffbec,x-15,24,305,12,13,6);
    eyes.blob(0xffdfa8,x+18,-18,303,5,5,3);
    face.blob(cream,s*45,-102,265,83,66,89,-s*.17,0,18);
    for(let j=0;j<3;j++){
      tuft(ash,[[75,-96-j*13,313,2],[143,-90-j*23,302,1.7],[244,-99-j*38,270,1]]);
      face.blob(coffee,s*(63+j*17),-104+(j%2)*12,347-j*5,3,3,3,0,0,7);
    }
  }
  face.blob(ash,0,-26,239,71,117,85,0,-.4,19);
  face.blob(cream,0,-154,254,88,49,78);
  face.blob(nose,0,-79,343,66,39,41,0,0,18);
  face.blob(0x67636a,-9,-59,372,32,7,5);
  face.cord([[-100,-122,323],[-66,-144,337],[0,-150,338],[66,-144,337],[100,-122,323]],4,coffee);
  face.cord([[0,-94,352],[0,-146,339]],3,coffee);
  face.seal(head,'银灰面颊与风吹绒毛');
  eyes.seal(head,'琥珀眼');
  body.blob(navy,0,873,-133,180,111,157);
  body.blob(navy,0,1072,-89,212,231,155,0,.17,19);
  body.blob(rust,0,1104,25,122,149,52);
  body.blob(ash,0,1260,-33,137,94,124);
  body.blob(navy,0,944,-96,196,53,165);
  body.blob(0x564238,0,951,-89,201,35,169);
  body.blob(gold,0,952,82,54,29,11);
  body.blob(coffee,0,952,90,36,19,6);
  for(const s of [-1,1]){
    body.strand([[s*128,965,17,30],[s*122,1101,31,68],[s*180,1232,-20,64]],navy);
    body.strand([[s*114,1155,79,43,19],[s*177,1255,-28,75,36],[s*141,1223,-168,39,22]],steel);
    body.cord([[s*91,1154,101],[s*167,1255,43],[s*153,1273,-83]],9,0x84909c);
    body.blob(gold,s*124,1168,104,10,10,6);
    body.cord([[s*5,1070,85],[s*102,1104,82],[s*159,1133,53]],11,steel);
    body.blob(steel,s*143,957,8,51,43,34);
  }
  body.seal(chest,'藏蓝胸甲与肩带');
  const colorsTail=[brown,coffee,ash,coffee,fur,coffee,ash,coffee,ash,coffee];
  tail.strand([[0,0,0,48],[209,12,-161,86],[429,83,-213,99],[495,246,-320,117],[443,413,-382,87],[373,480,-395,2]],
    t=>colorsTail[Math.min(9,Math.floor(t*10))],40,12);
  tail.seal(rig,'环纹尾');
  for(const s of [-1,1]){
    const arm=batch(),fore=batch(),palm=batch(),leg=batch(),shin=batch(),foot=batch();
    arm.blob(fur,0,49,0,65,67,63);arm.blob(navy,0,11,0,73,33,71);
    fore.blob(brown,0,49,0,49,64,51);fore.blob(coffee,0,85,0,45,19,49);
    palm.blob(coffee,s*7,0,-11,53,55,43);
    for(let i=-1;i<=1;i++)palm.blob(mask,s*32,i*27,17,27,15,21);
    palm.blob(brown,-s*24,21,-5,23,28,22);
    leg.blob(navy,0,45,0,83,73,81);
    shin.blob(navy,0,40,0,68,64,66);shin.blob(steel,0,89,0,64,11,61);
    foot.blob(coffee,0,49,0,66,49,91);
    for(let i=-1;i<=1;i++)foot.blob(mask,i*37,31,80,21,24,45);
    const grip=new T.Group();grip.name='掌'+s;rig.add(grip);palm.seal(grip,'握爪'+s);
    for(const [obj,name] of [[arm,'肩'],[fore,'肘'],[leg,'腿'],[shin,'膝'],[foot,'爪']])obj.seal(rig,name+s);
  }
  root.updateMatrixWorld(true);
  const waist=580,tip=new T.Box3().setFromObject(head,true).max.y;
  const unit=1.02/(waist+tip);
  rig.scale.setScalar(unit);
  root.userData.height=1.02;
  function fresh(){
    const model=root.clone(true),get=n=>model.getObjectByName(n),face=get('浣熊头'),eyes=get('琥珀眼'),tail=get('环纹尾');
    const pivot=get('浣熊腰'),up=V(0,1,0),d=V(),el=V(),knee=V(),p=V(),ankle=V(),bendDir=V();
    const limbs=[-1,1].map(s=>({s,arm:get('肩'+s),fore:get('肘'+s),hand:get('掌'+s),leg:get('腿'+s),shin:get('膝'+s),foot:get('爪'+s),
      sh:V(),hip:V()}));
    function span(m,a,b){
      d.subVectors(b,a);m.position.copy(a);m.scale.y=d.length()/100;m.quaternion.setFromUnitVectors(up,d.normalize());
    }
    // 两段关节在目标连线的垂直平面内屈伸，掌心位置与箱子的运动解耦。
    function joint(out,a,b,length,x,y,z,minimum=14){
      d.subVectors(b,a);
      const half=d.length()*.5;
      d.normalize();bendDir.set(x,y,z);bendDir.addScaledVector(d,-d.dot(bendDir)).normalize();
      out.copy(a).lerp(b,.5).addScaledVector(bendDir,Math.sqrt(Math.max(minimum*minimum,length*length-half*half)));
    }
    function pose({hands,feet,time:t=0,pace=0,step=t*6,bend=0,phase='',carrying=false,seated=false,lean=0}={}){
      const low=Math.max(0,Math.min(1,bend)),speed=Math.max(0,Math.min(1,pace));
      const walk=Math.sin(step)*speed,shift=Math.cos(step)*speed;
      const loaded=carrying||phase==='loading'||phase==='unloading';
      pivot.position.set(-18*shift,waist-275*low-18*walk*walk,-128*low);
      pivot.rotation.set(.245*low+.06*speed,.076*walk,-.044*shift,'YXZ');

      if(seated){
        // 以座垫为髋部约束，躯干前倾接货，脚的位置由座椅脚踏确定。
        pivot.position.set(0,.786/unit,0);
        pivot.rotation.set(.018+.115*lean,.022*Math.sin(t*1.44),0,'YXZ');
      }
      face.rotation.set(.028*Math.sin(t*2.6)-.073*low+(loaded?.072:0),
        .108*Math.sin(1.47*t)-.066*walk,.026*Math.sin(2*t));
      if(seated){face.rotation.x=-.055+.028*lean;face.rotation.y*=.54}
      face.position.y=1525+4*Math.sin(t*2.7);
      eyes.scale.y=Math.max(.05,Math.min(1,Math.abs((t+.41)%3.11-1.55)*8));
      tail.position.copy(pivot.position);tail.position.y+=48;tail.position.z-=127;
      tail.rotation.set(.09*Math.sin(t*3.1)-.15*speed,.093*Math.sin(t*2.6)+.22*walk,.087*Math.cos(t*2.2));
      if(seated)tail.rotation.y=-.55+.073*Math.sin(t*2.9);
      limbs.forEach(({s,arm,fore,hand,leg,shin,foot,sh,hip},i)=>{
        sh.set(s*196,325,61).applyQuaternion(pivot.quaternion).add(pivot.position);
        hip.set(s*98,-4,17).applyQuaternion(pivot.quaternion).add(pivot.position);
        if(hands?.[i])p.copy(hands[i]).divideScalar(unit);
        else if(loaded)p.set(s*245,waist+189-325*low,351);
        else p.set(s*264,pivot.position.y-96+39*walk*walk,62+s*154*walk);
        hand.position.copy(p);
        hand.rotation.set(loaded||hands?.[i]?-.22:.93,s*.12,-s*.11);
        // 掌心锚点落在箱侧，手腕向外绕开箱角，手指内缘贴合提手。
        hand.children[0].position.x=seated?s*47:0;
        if(seated){
          p.x+=s*47;p.z-=26;
          joint(el,sh,p,231,s*2.27,-.65,-.61,126);
        }else joint(el,sh,p,231,s*.67,-1,-.59);
        span(arm,sh,el);span(fore,el,p);
        if(feet?.[i])p.copy(feet[i]).divideScalar(unit);
        else p.set(s*118,Math.max(0,-s*shift)*86,-s*walk*180);
        foot.position.copy(p);foot.rotation.y=s*.088;
        ankle.copy(p);ankle.y+=58;
        joint(knee,hip,ankle,265,s*.18,.04,1);
        span(leg,hip,knee);span(shin,knee,ankle);
      });
    }
    pose();return {root:model,pose};
  }
  cache.set(T,fresh);return fresh();
};
})();


;
/* src/titan.js */
/* 码头搬运员。参照给出的绿色短袖、紫色皮肤与金属框墨镜照片建模。
 * 单位为米，+Z 朝前，脚底原点。手、脚接触点均是角色局部坐标，负 X 一侧在前。
 * 每个关节的衣物和身体共用局部变换，姿态可从任意时间单独采样。
 */
globalThis.makeTitan=function makeTitan(T){
  'use strict';
  const pi=Math.PI,tau=2*pi,sides=[-1,1],up=new T.Vector3(0,1,0);
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const mix=(a,b,t)=>a+(b-a)*t,sat=t=>Math.max(0,Math.min(1,t));
  const wave=(x,w)=>Math.exp(-x*x/(w*w));
  const group=(name,parent)=>{
    const g=new T.Group();g.name=name;if(parent)parent.add(g);return g;
  };
  const root=group('灭霸 · 码头搬运'),chest=group('上身',root),head=group('头部',chest);
  head.scale.set(1.135,1.15,1.105);
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide});
  const flesh=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,side:T.DoubleSide});
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.36,side:T.DoubleSide});
  const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const skin=0xa76992,shade=0x794568,lit=0xbe83a5,jaw=0x955a82,crease=0x683758;
  const polo=0x263c32,stripe=0x354d3e,hem=0x14251e;
  const sand=0xe1d4b9,seam=0xbdaa89,light=0xf9efd7;
  const black=0x10151c,boot=0x22242a,rim=0xe9ce99,steel=0xa3b3b9;
  const colors=new Map();
  function color(c){
    if(c.isColor)return c;
    if(!colors.has(c))colors.set(c,new T.Color(c));
    return colors.get(c);
  }
  function shadeBy(c,k){return color(c).clone().multiplyScalar(k)}
  function batch(){
    const positions=[],rgb=[],indices=[];
    function add(g,c){
      const p=g.attributes.position,base=positions.length/3;
      for(let i=0;i<p.count;i++){
        const v=V().fromBufferAttribute(p,i);
        const col=color(typeof c==='function'?c(v):c);
        positions.push(v.x,v.y,v.z);rgb.push(col.r,col.g,col.b);
      }
      const ix=g.index;
      for(let j=0;j<(ix?ix.count:p.count);j++)indices.push(base+(ix?ix.getX(j):j));
      g.dispose();
    }
    function oval(c,x,y,z,w,h,d,rz=0,rx=0,ry=0,n=14){
      const g=new T.SphereGeometry(1,n,Math.max(6,Math.floor(n*.69)));
      g.scale(w,h,d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z);
      add(g,c);
    }
    function box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      add(new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),c);
    }
    function strand(c,r,points,n=10,loop=false){
      const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)),loop);
      add(new T.TubeGeometry(curve,n,r,6,loop),c);
    }
    function patch(c,points){
      const k=positions.length/3;
      for(let i=0;i<points.length;i++){
        const col=color(c);
        positions.push(...points[i]);rgb.push(col.r,col.g,col.b);
        if(i>1)indices.push(k,k+i-1,k+i);
      }
    }
    // 沿纵轴扫出截面。表内各列为高度、横向半径、纵向半径、前后偏移和左右偏移。
    function loft(profile,c,slices=24,shape=null,steps=2){
      const k0=positions.length/3,n=(profile.length-1)*steps;
      function value(k,f,i){
        const q=idx=>profile[Math.max(0,Math.min(profile.length-1,idx))][i]||0;
        const a=q(k-1),b=q(k),d=q(k+1),e=q(k+2);
        return b+.5*f*((d-a)+f*((2*a-5*b+4*d-e)+f*(3*b-a-3*d+e)));
      }
      for(let j=0;j<=n;j++){
        const k=Math.min(profile.length-2,Math.floor(j/steps)),f=j/steps-k;
        const y=mix(profile[k][0],profile[k+1][0],f);
        const w=Math.max(.0001,value(k,f,1)),d=Math.max(.0001,value(k,f,2));
        const cz=value(k,f,3),cx=value(k,f,4);
        for(let l=0;l<slices;l++){
          const a=l*tau/slices,u=Math.sin(a),v=Math.cos(a);
          const p=V(cx+w*u,y,cz+d*v);
          const col=color(shape?.(p,u,v,a,w,d,cz,cx)??c);
          positions.push(p.x,p.y,p.z);rgb.push(col.r,col.g,col.b);
          if(j!==n){
            const i=k0+j*slices+l,r=k0+j*slices+(l+1)%slices;
            indices.push(i,r,i+slices,r,r+slices,i+slices);
          }
        }
      }
    }
    function finish(name,parent,material=cloth){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(indices);g.computeVertexNormals();
      const mesh=new T.Mesh(g,material);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
      parent.add(mesh);return mesh;
    }
    return {add,oval,box,strand,patch,loft,finish};
  }

  // 从额顶到下颌连续塑形。颏部纵沟同时改变深度和颜色，侧视也可见凹凸。
  let p=batch();
  p.loft([
    [-.201,.015,.022,.057],[-.196,.053,.074,.054],[-.186,.079,.107,.038],
    [-.169,.101,.122,.025],[-.147,.113,.129,.019],[-.116,.12,.132,.016],
    [-.09,.122,.133,.015],[-.06,.126,.137,.008],[-.03,.13,.139,.001],
    [0,.128,.138,-.002],[.035,.129,.139,-.002],[.073,.129,.134,-.005],
    [.112,.121,.124,-.009],[.147,.099,.108,-.01],[.173,.071,.081,-.01],
    [.191,.041,.05,-.01],[.2,.001,.001,-.01]
  ],skin,104,(v,u,f,a,w,d,z)=>{
    const y=v.y,front=Math.max(f,0),lower=sat((-y-.036)/.078);
    v.x=w*Math.sign(u)*Math.pow(Math.abs(u),1-.22*lower);
    v.z=z+d*Math.sign(f)*Math.pow(Math.abs(f),1-.28*lower);
    const x=v.x,abs=Math.abs(x);
    const jawline=wave(y+.154,.05)*front;
    const furrow=Math.pow((1+Math.cos(361*x+2.35*Math.sin(y*52)*x*6))*.5,2.4)*jawline;
    const frown=wave(y-.058-.55*x*x,.0023)+.73*wave(y-.082-.43*x*x,.0022);
    const brow=wave(y-.035,.015)*wave(abs-.068,.05);
    const cheek=wave(y+.037,.036)*wave(abs-.078,.033);
    const corner=wave(abs-(.033+Math.max(0,-y-.045)*.57),.004)*wave(y+.079,.038);
    v.z+=front*(.014*cheek+.011*brow-.006*corner-.002*frown+.0032*jawline)-.007*furrow;
    const base=color(skin).clone().lerp(color(jaw),lower*.69).lerp(color(lit),front*.18);
    return base.multiplyScalar(.92+.08*front-.52*furrow-.18*frown*front-.17*corner*front+.04*cheek);
  },5);
  p.loft([[-.047,.012,.008,.151],[-.042,.026,.014,.155],[-.029,.031,.022,.157],
    [-.012,.021,.021,.152],[.02,.014,.013,.142],[.043,.012,.007,.13]],skin,24);
  for(const s of sides){
    p.oval(skin,s*.024,-.034,.153,.015,.011,.014);
    p.oval(0x472239,s*.022,-.04,.166,.008,.004,.004,s*.14);
    p.oval(skin,s*.128,-.02,-.002,.022,.049,.034,-s*.16);
    p.oval(shade,s*.14,-.018,.019,.012,.031,.012,-s*.08);
    p.strand(lit,.0035,[[s*.129,.012,.023],[s*.148,.018,.017],[s*.145,-.022,.026],
      [s*.138,-.05,.021],[s*.128,-.047,.019]]);
    p.strand(shade,.0016,[[s*.036,-.044,.154],[s*.054,-.068,.144],[s*.064,-.103,.14]]);
    p.oval(shade,s*.023,-.084,.152,.03,.008,.006,-s*.108);
  }
  p.oval(0xaf668b,0,-.097,.152,.044,.009,.008);
  p.strand(0x492638,.0026,[[-.054,-.098,.148],[-.04,-.091,.155],[0,-.089,.159],
    [.04,-.091,.155],[.054,-.098,.148]],16);
  p.strand(crease,.0018,[[-.03,-.109,.151],[0,-.112,.154],[.03,-.109,.151]]);
  p.finish('光头、眉弓、鼻翼与沟壑下颌',head,flesh);

  const lenses=batch();
  p=batch();
  for(const s of sides){
    const point=(x,y,offset=0)=>[s*x,y,.172-.032*(x/.127)**2+offset];
    const edge=[[.008,.025],[.021,.039],[.06,.042],[.105,.041],[.121,.03],
      [.121,.003],[.109,-.027],[.094,-.039],[.057,-.036],[.03,-.024],[.014,-.003]];
    const curve=new T.CatmullRomCurve3(edge.map(([x,y])=>V(...point(x,y))),true);
    const rimPts=curve.getPoints(42).slice(0,-1).map(v=>v.toArray());
    p.strand(rim,.0029,rimPts,42,true);
    const center=point(.067,.006,.005);
    for(let j=0;j<rimPts.length;j++){
      const a=rimPts[j],b=rimPts[(j+1)%rimPts.length];
      lenses.patch(a[1]>.018?0x10131a:0x151519,[center,a,b]);
    }
    p.oval(0xfdf0ca,.12*s,.022,.144,.005,.005,.004);
    p.strand(rim,.0035,[point(.117,.022),[s*.128,.024,.11],[s*.133,.022,.024],[s*.13,.011,-.024]]);
    lenses.strand(0x606776,.001,[point(.022,.03,.004),point(.064,.034,.006),point(.107,.033,.003)]);
    lenses.oval(0xb9d4ed,s*.035,.03,.174,.0027,.004,.0018,-.26);
    lenses.strand(0x49413c,.0017,[point(.055,-.029,.005),point(.082,-.034,.005),point(.096,-.032,.005)]);
  }
  p.strand(rim,.0032,[[-.021,.024,.169],[0,.03,.172],[.021,.024,.169]]);
  p.strand(rim,.0025,[[-.032,.041,.17],[0,.042,.173],[.032,.041,.17]]);
  p.finish('金属镜框和镜腿',head,metal);
  lenses.finish('深色飞行员镜片',head,glass);

  // 领口露出的颈部、肩颈斜方肌、深绿色针织短袖和胸牌。
  p=batch();
  p.loft([[.66,.169,.139],[.756,.14,.124,-.003],[.823,.128,.116,-.008],
    [.894,.117,.111,-.013],[.956,.106,.106,-.01],[1.07,.093,.092,-.005]],skin,36,
    (v,u,f)=>shadeBy(skin,.74+.11*f+.078*wave(Math.abs(u)-.62,.14)));
  // 从下颌延续到第一粒纽扣。领内露出的皮肤与颈部同色，截面随高度收窄。
  p.loft([[.707,.003,.007,.214],[.736,.029,.017,.196],[.771,.058,.025,.165],
    [.801,.079,.037,.132],[.846,.094,.051,.086],[.902,.095,.042,.048]],skin,30,
    (v,u,f)=>shadeBy(skin,.78+.08*f));
  p.finish('颈部',chest,flesh);
  p=batch();
  p.loft([[-.042,.23,.163],[-.03,.247,.184],[.028,.253,.186],[.058,.261,.191],
    [.132,.255,.184],[.222,.266,.19],[.338,.286,.2],[.432,.317,.21,.007],
    [.523,.362,.221,.008],[.607,.37,.218,.01],[.679,.353,.195,.011],
    [.728,.328,.174,.01],[.79,.239,.154,.007],[.827,.142,.133,.002]
  ],polo,52,(v,u,f,a)=>{
    const fold=wave(v.y-.208,.162)*Math.sin(59*v.y+5*u*u+2*u+Math.sin(20*v.y));
    const soft=wave(v.y-.29,.29)*Math.sin(26*v.y-2.8*Math.sin(a*3));
    const pleat=.008*fold+.007*soft;
    v.z+=(pleat+.011*wave(Math.abs(v.x)-.16,.103)*wave(v.y-.54,.104))*f;
    v.x+=pleat*u;
    return shadeBy(polo,.98+.102*fold+.072*soft+.027*Math.sin(a*26+v.y*21)+.038*f);
  },5);
  p.loft([[-.044,.226,.166],[-.038,.252,.189],[.016,.256,.191],[.024,.252,.191]],hem,40);
  p.loft([[.762,.173,.139],[.783,.17,.157],[.85,.149,.135],
    [.863,.14,.129],[.872,.114,.103]],stripe,44,(v,u,f)=>{
      v.y-=.121*Math.pow(Math.max(0,f),6);
    });
  for(const s of sides){
    p.patch(hem,[[s*.014,.699,.22],[s*.117,.839,.115],[s*.18,.681,.184],[s*.102,.72,.198]]);
    p.patch(stripe,[[s*.008,.707,.224],[s*.095,.845,.127],[s*.18,.697,.192],[s*.102,.734,.203]]);
    p.patch(0x304537,[[s*.095,.845,.127],[s*.151,.821,.07],[s*.18,.697,.192]]);
    p.strand(0x4d6351,.002,[[s*.013,.709,.225],[s*.102,.735,.204],[s*.18,.697,.194]]);
    p.strand(stripe,.0035,[[s*.14,.815,.023],[s*.237,.791,.034],[s*.331,.721,.038]]);
  }
  p.box(0x1e3027,.002,.621,.223,.041,.177,.012,-.11);
  p.box(hem,.019,.621,.231,.003,.17,.009,-.11);
  for(const y of [.57,.64,.699]){
    p.oval(y===.64?steel:black,.005,y,.237-(y-.57)*.12,.011,.011,.005);
    for(const s of sides)p.oval(hem,.005+s*.003,y,.242-(y-.57)*.12,.0015,.0015,.001);
  }
  p.box(0x62726b,.164,.536,.222,.079,.055,.012,0,.27);
  p.box(black,.166,.536,.228,.069,.043,.014,0,.27);
  p.strand(steel,.002,[[.15,.542,.241],[.163,.534,.237],[.177,.539,.234]]);
  p.finish('针织 Polo、翻领和胸牌',chest);
  p=batch();
  p.loft([[-.173,.035,.049],[-.148,.158,.097],[-.108,.236,.148],
    [-.083,.255,.158],[-.03,.253,.177],[.026,.235,.166]],sand,34,(v,u,f)=>{
      v.z+=.012*Math.sin(5*u)*Math.sin(5*u)*f;
    });
  p.strand(seam,.0028,[[.02,-.04,.177],[.017,-.096,.157],[0,-.127,.13]]);
  const pelvis=p.finish('米色长裤腰身',root);

  function joint(a,b,pole,u,v){
    const line=b.clone().sub(a),distance=Math.max(1e-6,line.length());
    line.divideScalar(distance);
    const center=(distance*distance+u*u-v*v)/(2*distance);
    const bend=Math.sqrt(Math.max(.0008,u*u-center*center));
    pole.addScaledVector(line,-line.dot(pole)).normalize();
    return a.clone().addScaledVector(line,center).addScaledVector(pole,bend);
  }
  function span(obj,a,b,length){
    const axis=b.clone().sub(a);
    obj.position.copy(a);
    obj.scale.y=axis.length()/length;
    obj.quaternion.setFromUnitVectors(up,axis.normalize());
  }

  const limbs=sides.map(s=>{
    // 局部 Y 正向由远端指向近端，以免手臂垂下时肘部发生 180 度翻转。
    const arm=group('上臂',root),fore=group('前臂',root);
    p=batch();
    p.loft([[-.069,.015,.019],[-.047,.064,.071],[.006,.088,.094],
      [.079,.098,.11,.009],[.146,.112,.118,.017],[.235,.102,.105,.012],
      [.343,.091,.095]],skin,22);
    p.oval(shade,0,.042,-.067,.063,.11,.038);
    p.finish('上臂肌肉',arm,flesh);
    p=batch();
    p.loft([[.141,.115,.126,.017],[.147,.123,.133,.016],[.208,.128,.129,.009],
      [.257,.133,.14,.007],[.292,.13,.132],[.368,.146,.15],
      [.426,.14,.143],[.483,.096,.11],[.522,.016,.023]],polo,28,(v,u,f,a)=>{
        const q=wave(v.y-.26,.075)*Math.sin(72*v.y+Math.sin(3*a)*2.3);
        v.x+=.006*q*u;v.z+=.007*q*f;
        return shadeBy(polo,.91+.1*q);
      },4);
    p.loft([[.138,.114,.127,.017],[.144,.126,.133,.017],
      [.179,.129,.134,.012],[.184,.124,.132,.012]],hem,26);
    p.finish('滚边袖口',arm);
    p=batch();
    p.loft([[-.025,.043,.044],[0,.056,.051],[.048,.06,.057],[.143,.074,.08],
      [.239,.093,.094],[.307,.096,.094],[.36,.082,.085],[.409,.018,.018]],skin,24,
      (v,u,f,a)=>shadeBy(skin,.978+.035*Math.sin(5*a+v.y*7)+.037*f),3);
    p.strand(0xb87b9f,.0029,[[s*.052,.04,.014],[s*.066,.12,.021],[s*.053,.212,.068],[s*.07,.266,.061]]);
    p.finish('前臂与腕',fore,flesh);
    if(s===1){
      p=batch();
      p.loft([[.016,.065,.063],[.02,.071,.066],[.065,.074,.071],[.071,.067,.066]],black,22);
      p.oval(steel,.067,.045,.004,.016,.047,.047);
      p.oval(black,.076,.045,.004,.012,.041,.041);
      p.strand(light,.0022,[[.089,.069,.009],[.089,.045,.004],[.089,.036,.023]]);
      p.finish('黑色表带与金属表圈',fore,metal);
    }
    const palm=group(s<0?'负 X 掌心':'正 X 掌心',root);
    p=batch();
    p.oval(skin,s*.038,0,-.011,.04,.071,.081);
    p.oval(skin,s*.047,-.012,-.059,.044,.054,.062);
    for(let j=0;j<4;j++){
      const y=.041-.03*j,z=.079+.009*Math.sin(j*1.32)-.014*(j===3);
      p.oval(skin,s*.036,y,.053,.022,.019,.041);
      p.oval(skin,s*.023,y-.005,z,.018,.017,.031,0,.16,-s*.45);
      p.oval(jaw,s*.012,y-.01,z+.017,.013,.014,.018,0,.14,-s*.3);
      p.oval(lit,s*.048,y,.047,.011,.013,.018);
    }
    p.oval(skin,s*.016,.052,-.029,.025,.029,.049,0,-.46);
    p.oval(lit,s*.011,.072,.002,.018,.021,.028,0,-.26);
    p.finish('拇指与四指关节',palm,flesh);

    function drape(v,u,f,a){
      const lower=wave(v.y-.096,.104),k=lower*Math.sin(56*v.y+3.42*u-1.4*f);
      v.x+=.007*k*u;v.z+=.012*k*f+.003*Math.sin(5*a);
      return shadeBy(sand,.95+.073*k+.046*Math.cos(4*a+v.y));
    }
    p=batch();
    p.loft([[-.064,.047,.057],[-.041,.091,.097],[.016,.112,.121],
      [.096,.115,.121],[.184,.128,.139],[.302,.13,.143],[.45,.136,.154],
      [.52,.132,.153],[.57,.092,.093]],sand,24,drape,4);
    p.strand(seam,.0027,[[s*.109,.014,0],[s*.121,.139,0],[s*.131,.345,0],[s*.134,.485,0]]);
    const thigh=p.finish('长裤上段与侧缝',root);
    p=batch();
    p.loft([[-.024,.097,.103],[.012,.109,.109],[.04,.102,.101],[.066,.091,.102],
      [.112,.096,.106],[.217,.096,.111,-.009],[.363,.107,.121,-.012],
      [.476,.106,.116],[.552,.111,.113],[.607,.028,.031]],sand,24,drape,4);
    p.strand(seam,.0025,[[s*.1,.026,0],[s*.096,.189,0],[s*.106,.403,0],[s*.105,.541,0]]);
    const shin=p.finish('长裤下段与折痕',root);
    p=batch();
    p.loft([[0,.09,.193,.008],[.008,.101,.202,.012],[.039,.102,.202,.012],[.048,.094,.198,.011]],black,30);
    p.loft([[.043,.099,.193,.011],[.065,.102,.195,.01],[.093,.1,.177,.006],
      [.118,.092,.139,-.024],[.151,.088,.118,-.046],[.168,.08,.1,-.055]],boot,28);
    p.oval(black,0,.121,-.039,.07,.049,.085,.0,.27);
    for(let j=0;j<4;j++)p.strand(0x41484c,.004,
      [[-.045,.119+j*.009,.095-j*.021],[0,.126+j*.009,.086-j*.021],[.045,.118+j*.009,.095-j*.021]],6);
    p.strand(0x5c514b,.0025,[[-.081,.073,.126],[0,.081,.198],[.081,.073,.126]],13);
    const shoe=p.finish(s<0?'负 X 黑色系带鞋':'正 X 黑色系带鞋',root,metal);
    return {s,arm,fore,palm,thigh,shin,shoe};
  });

  function pose({hands,feet,time=0,pace=0,step=time*6,carrying=false,bend=0,phase='idle',seated=false,lean=0}={}){
    const speed=sat(pace),low=sat(bend),wave=Math.sin(step)*speed,shift=Math.cos(step)*speed;
    const loaded=carrying||!!hands;
    const base=1.208-.455*low-.046*speed-.019*wave*wave;
    pelvis.position.set(-.022*shift,base,-.236*low);
    pelvis.rotation.y=-.078*wave;
    chest.position.copy(pelvis.position);
    chest.rotation.set(.76*low+.053*speed,.058*wave+.012*Math.sin(time*1.72),
      -.021*shift,'YXZ');
    if(seated){
      pelvis.position.set(0,.858,0);pelvis.rotation.y=0;
      chest.position.copy(pelvis.position);
      chest.rotation.set(.096+.241*lean,.019*Math.sin(time*1.53),0,'YXZ');
    }
    head.position.set(0,1.082+.003*Math.sin(time*2.7),.029);
    head.rotation.set(-.4*low+.027*speed+.011*Math.sin(time*2)+
      (phase==='loading'||phase==='unloading'?.065:0),.054*Math.sin(time*1.47),.017*shift);
    if(seated)head.rotation.x=.046-.148*lean;
    limbs.forEach(({s,arm,fore,palm,thigh,shin,shoe},i)=>{
      const hip=V(s*.13,-.016,-.006).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      const shoulder=V(s*.321,.65,.004).applyQuaternion(chest.quaternion).add(chest.position);
      const goal=hands?.[i];
      if(goal)palm.position.copy(goal);
      else if(loaded)palm.position.set(s*.285,1.34-.83*low,.52+.18*low);
      else palm.position.set(s*(.424+.044*low),base-.118+.12*low+.046*wave*wave,
        .079+s*.274*wave+.32*low);
      const grip=carrying?1:goal?sat((goal.z-.13)/.35):0;
      palm.rotation.set(mix(1.45,.035,grip),seated?0:s*.04,0);
      const wrist=V(s*(seated?.079:.049),-.007,-.089).applyQuaternion(palm.quaternion).add(palm.position);
      const elbow=joint(shoulder,wrist,V(s*.65,-.93,-.87),.406,.363);
      span(arm,elbow,shoulder,.406);span(fore,wrist,elbow,.363);
      if(feet?.[i])shoe.position.copy(feet[i]);
      else shoe.position.set(s*(.149+.061*low),.102*Math.max(0,-s*shift),-s*.289*wave);
      shoe.rotation.set(0,s*(.088+.106*low),0);
      const ankle=V(0,.119,-.046).applyQuaternion(shoe.quaternion).add(shoe.position);
      const knee=joint(hip,ankle,V(s*(.044+.24*low),.02,1),.542,.535);
      span(thigh,knee,hip,.542);span(shin,ankle,knee,.535);
    });
  }
  pose();
  return {root,pose};
};

;
/* src/wharf.js */
/* 临时浮台、接收滚床和实景镜头。所有装卸均在艇上侧向座位进行。
 * 局部 +Z 朝向船舷，零高度取静水面。装卸时停船系泊，使滚床与艇内轨道等高。 */
globalThis.makeWharf=function(T,scene,all,origin){
  'use strict';
  const V=(...q)=>new T.Vector3(...q),pi=Math.PI,base=V(origin[0],1.54,origin[1]);
  const station=new T.Group();station.name='广场西口 · 双泊位补给台';station.position.copy(base);
  scene.add(station);station.visible=false;
  const mix=(a,b,f)=>a+(b-a)*f;
  const r=(t,a,b)=>{const p=Math.min(1,Math.max(0,(t-a)/(b-a)));return p*p*(3-2*p)};
  const steel=0xacc6d1,cream=0xf8f2db,teal=0x15394b,dark=0x14202a,yellow=0xffaf27;
  const board=[0x815d4a,0x90705a,0x725c51];
  const geometry=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,14)];
  const finish=new T.MeshStandardMaterial({roughness:.56,metalness:.14});
  const beacon=new T.MeshBasicMaterial({color:0xffc052});
  const o=new T.Object3D(),color=new T.Color();
  // 各浮台为独立实例批次，只有当前镜头需要的两三个批次参与反射。
  function kit(parent){
    const data=[[],[]];
    const box=(...p)=>data[0].push(p),cyl=(...p)=>data[1].push(p);
    function lamp(x,y,z){
      cyl(teal,x,y*.5,z,.046,y,.046);
      cyl(steel,x,y-.104,z,.062,.065,.062);
      const l=new T.Mesh(geometry[1],beacon);l.position.set(x,y+.03,z);l.scale.set(.068,.152,.068);parent.add(l);
    }
    function build(){
      data.forEach((records,i)=>{
        const m=new T.InstancedMesh(geometry[i],finish,records.length);
        m.name=i?'护岸立柱与滚筒':'铺板、护舷与系泊设施';
        records.forEach(([c,x,y,z,w,h,d,rz=0],idx)=>{
          o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=rz;o.updateMatrix();
          m.setMatrixAt(idx,o.matrix);m.setColorAt(idx,color.set(c));
        });
        parent.add(m);
      });
    }
    return {box,cyl,lamp,build};
  }
  function deck(kit,mid,w){
    const {box,cyl}=kit;
    box(teal,mid,.096,-3.17,w,.435,3.59);
    for(let j=0;j<19;j++)box(board[j%3],mid,.337,-1.47-.188*j,w-.036,.046,.181);
    const n=Math.floor(w/.73);
    for(let j=0;j<n;j++){
      const x=mid+w*((j+.5)/n-.5);
      box(dark,x,.17,-1.34,w/n-.127,.24,.116);
      box(j%2?yellow:dark,x,.365,-1.49,w/n-.012,.009,.071);
    }
    for(const s of [-1,1]){
      const x=mid+s*(w/2-.19);
      box(yellow,x,.367,-3.21,.047,.012,3.41);
      cyl(dark,x,.463,-1.74,.061,.206,.061);
      cyl(steel,x,.575,-1.74,.113,.05,.113);
    }
  }
  function track({box,cyl},x,h,s){
    const paint=s<0?0xeb482d:0x008fe5;
    for(const side of [-1,1]){
      const u=x+side*.284;
      box(teal,u,h-.056,-2.454,.044,.117,2.204);
      box(paint,u,h+.015,-2.454,.046,.033,2.204);
      for(const z of [-1.567,-2.47,-3.38]){
        box(steel,u,(h+.32)/2,z,.038,h-.374,.038);
        box(dark,u,.377,z,.131,.037,.126);
      }
    }
    box(teal,x,h-.062,-2.45,.542,.062,2.18);
    for(let j=0;j<23;j++)cyl(j%2?steel:0x697c88,x,h-.039,-1.397-j*.095,.039,.541,.039,pi/2);
    box(yellow,x,h+.03,-3.521,.626,.101,.033);
    for(let j=0;j<4;j++)box(dark,x+(j-1.5)*.14,h+.034,-3.499,.067,.103,.012);
  }
  const start=kit(station);
  deck(start,0,12.39);
  const lanes=all.map(({rig,group},i)=>{
    const s=rig.side,x=-s*3.06,cargoX=x+s*rig.bay.position.z;
    track(start,cargoX,rig.deckY,s);
    start.lamp(s*5.89,2.04,-2.07);
    start.box(teal,s*5.18,.44,-3.76,1.08,.15,1.19);
    for(let k=0;k<2;k++){
      const c=makeCrate(T);c.scale.setScalar(.56);c.position.set(s*5.19,.516+k*.335,-3.76);station.add(c);
    }
    for(let k=0;k<4;k++)start.box(cream,s*3.26,.367,-2.08-k*.68,.071,.012,.36);
    // 航道为两个独立的反事实实验，每半屏仅显示本艇对应的一种泊位方向。
    const berth=new T.Group();berth.name='勤园 C · 收货台';(group||scene).add(berth);
    berth.position.set(Rescue.goal[0],1.54,Rescue.goal[1]);
    const end=kit(berth),mid=s*rig.bay.position.z;
    deck(end,0,6.47);track(end,mid,rig.deckY,s);
    for(const f of [-1,1])end.lamp(f*3.05,2.436,-1.69);
    end.box(teal,0,2.57,-4.79,6.01,.82,.14);
    for(const f of [-1,1])end.cyl(steel,f*2.895,1.55,-4.79,.055,2.81,.055);
    end.box(cream,0,2.988,-4.79,6.1,.048,.19);
    end.box(s<0?0xfb4926:0x008ad4,0,2.162,-4.79,6.04,.06,.155);
    end.build();
    berth.visible=false;
    return {rig,s,x,cargoX,berth,actor:rig.actor,crate:rig.crate};
  });
  start.build();
  function moor(i,t,phase,u){
    const {s,x,rig,berth}=lanes[i],loading=phase==='loading';
    const yaw=s*pi*.5,origin=loading?base:berth.position;
    rig.animate(t,{x:origin.x+(loading?x:0),z:origin.z,heading:yaw,pace:0,done:!loading},0,phase,u);
    rig.root.position.y=origin.y;rig.root.rotation.set(0,yaw,0);
    rig.root.visible=true;berth.visible=!loading;
  }
  // 固定相机水平构图，竖屏时后移，避免人物和两侧的握点被裁掉。
  function view(cam,target,ratio,origin,x,y,z,az,tilt,distance,design,fov){
    const dist=distance*Math.max(1,design/ratio);
    target.set(origin.x+x,origin.y+y,origin.z+z);
    cam.position.set(target.x+Math.sin(az)*Math.cos(tilt)*dist,
      target.y+Math.sin(tilt)*dist,target.z-Math.cos(az)*Math.cos(tilt)*dist);
    cam.aspect=ratio;cam.fov=fov;cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  }
  function frame(t,cam,target,ratio){
    station.visible=true;
    for(let i=0;i<2;i++)moor(i,t,'loading',t);
    if(t<1.26||t>=6.68){
      const start=t<1.26,p=start?r(t,0,1.26):r(t,6.68,8);
      view(cam,target,ratio,base,0,.93,-.55,start?.083-.074*p:-.038-.079*p,
        start?.385-.147*p:.585+.35*p,start?11.21-1.77*p:9.63+2.4*p,1.61,47);
      return -1;
    }
    const i=t<3.98?0:1,{s,cargoX}=lanes[i],u=r(t,i?3.98:1.26,i?6.68:3.98);
    const pull=r(u,.51,1),angle=mix(.816,.262,u);
    view(cam,target,ratio,base,cargoX-s*(.142+.414*pull),i?1.376:.953,-.503,
      -s*angle,.294+.061*pull,(i?3.01:2.24)+pull*.83,1.32,44);
    return i;
  }
  // 到站后镜头随箱子离开艇舷，再抬高至能同时看到驾驶员、装卸员和已入库的箱子。
  function unload(i,t,u,cam,target,ratio){
    const {berth,s,rig}=lanes[i],ship=berth.position;
    moor(i,t,'unloading',u);
    const p=r(u,.84,3.54),pull=r(u,1.62,3.85);
    const focus=s*(rig.bay.position.z-.07-.58*pull);
    const tilt=.262+.479*pull;
    const d=mix(i?3.74:2.55,8.26,pull);
    view(cam,target,ratio,ship,focus,mix(i?1.305:.932,.935,pull),-.47-.73*p-.24*pull,
      -s*(.471+.54*p),tilt,d,mix(.73,.937,pull),44);
    return {pull};
  }
  function hide(){
    station.visible=false;
    for(const {berth} of lanes)berth.visible=true;
  }
  return {frame,hide,unload,lanes,station};
};

;
/* src/skiff.js */
/* 双艇实验中的载水艇。船首指向 +Z，原点是静水面，保持相同船型和载荷。 */
globalThis.makeSkiff=function(T,index){
  const root=new T.Group(),V=(...p)=>new T.Vector3(...p),pi=Math.PI;
  const mat=(color,roughness=.54,metalness=.06)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const paint=mat(index?0x036afa:0xdc2e20,.29),rubber=mat(0x13212b),steel=mat(0xa4cad3,.24,.69),white=mat(0xfff4dc);
  const strip=mat(index?0x75e7ff:0xffca38),floor=mat(0x42525c),black=mat(0x263644);
  const group=(parent=root)=>{const m=new T.Group();parent.add(m);return m};
  function attach(geo,m,x=0,y=0,z=0,g=root){
    const v=new T.Mesh(geo,m);v.position.set(x,y,z);g.add(v);return v;
  }
  const cube=new T.BoxGeometry(),bowl=new T.SphereGeometry(1,20,12),rod=new T.CylinderGeometry(1,1,1,12);
  function box(m,x,y,z,a,b,c,g=root){const v=attach(cube,m,x,y,z,g);v.scale.set(a,b,c);return v}
  function oval(m,x,y,z,a,b,c,g=root){const v=attach(bowl,m,x,y,z,g);v.scale.set(a,b,c);return v}
  function bar(m,a,b,r,g=root){
    const v=attach(rod,m,0,0,0,g),d=V().subVectors(b,a);
    v.position.lerpVectors(a,b,.5);v.scale.set(r,d.length(),r);v.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return v;
  }
  function pipe(m,points,r,g=root){
    const path=new T.CatmullRomCurve3(points);
    return attach(new T.TubeGeometry(path,Math.max(12,points.length*4),r,12,false),m,0,0,0,g);
  }
  // 带弧形船首、分舱接缝、外舷耐磨带及绳扣的充气舷管。
  const basePath=[[.919,.19,-1.92],[.989,.19,-.71],[.99,.207,.59],[.983,.222,1.34],[.894,.254,1.782],[.69,.298,2.146],[.35,.321,2.349],[0,.336,2.436]];
  const full=basePath.concat(basePath.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z]));
  const hull=full.map(p=>V(...p)),curve=new T.CatmullRomCurve3(hull);
  attach(new T.TubeGeometry(curve,64,.291,20,false),paint);
  pipe(rubber,full.map(([x,y,z])=>V(x*1.284,y-.006,z+Math.max(0,z-1.56)*.33)),.048);
  pipe(strip,full.map(([x,y,z])=>V(x*1.268,y+.129,z+Math.max(0,z-1.56)*.303)),.022);
  const ring=new T.TorusGeometry(.291,.019,7,24);
  for(const f of [.047,.219,.308,.43,.57,.692,.781,.953]){
    const v=attach(ring,black);v.position.copy(curve.getPointAt(f));v.quaternion.setFromUnitVectors(V(0,0,1),curve.getTangentAt(f));
  }
  const deck=new T.Shape();
  hull.forEach(({x,z},i)=>i?deck.lineTo(x,-z):deck.moveTo(x,-z));deck.closePath();
  const skin=attach(new T.ExtrudeGeometry(deck,{depth:.235,bevelThickness:.05,bevelSize:.045,bevelSegments:2}),floor,0,-.164,0);skin.rotation.x=-pi/2;
  for(let i=0;i<19;i++)box(rubber,0,.14,-1.751+i*.205,1.42,.018,.06);
  for(const j of [-1,1]){
    oval(paint,.919*j,.19,-1.92,.291,.291,.285);
    box(rubber,.704*j,.275,-1.54,.132,.14,.28);
    for(const z of [-1.46,-.54,.38,1.28]){
      oval(black,j*.977,.488,z,.073,.043,.1);
      if(z<1)pipe(rubber,[V(j*.968,.49,z),V(j*.991,.535,z+.13),V(j*.994,.502,z+.71),V(j*.967,.49,z+.87)],.022);
    }
    box(white,j*.973,.409,-1.09,.344,.037,.23);
    const light=new T.MeshBasicMaterial({color:j===1?0x41ffc4:0xff351c});
    oval(light,j*.86,.541,1.61,.078,.037,.11);
  }
  box(black,0,.239,-1.838,1.56,.457,.128);
  box(floor,0,.366,-2.064,.354,.66,.32);
  oval(rubber,0,.681,-2.114,.283,.274,.378);
  oval(white,0,.748,-2.133,.291,.222,.395);
  box(black,0,.641,-2.467,.276,.116,.06);
  for(const j of [-1,1]){
    bar(steel,V(.616*j,.26,-1.7),V(.616*j,.978,-1.73),.026);
    bar(steel,V(.612*j,.901,-1.736),V(.615*j,.324,-1.171),.022);
    oval(black,.622*j,.99,-1.74,.077,.051,.077);
    oval(new T.MeshBasicMaterial({color:0xffc537}),.622*j,1.064,-1.74,.06,.068,.061);
  }
  const cockpit=group();cockpit.position.set(0,.117,-.778);cockpit.name='驾驶位';
  box(black,0,.539,-.138,.594,.47,.456,cockpit);
  box(rubber,0,.688,-.351,.58,.51,.089,cockpit);
  box(white,0,.727,-.16,.625,.102,.49,cockpit);
  const rider=(index?makeBlueRider:makeYellowRider)(T);cockpit.add(rider.root);
  const hands=[-1,1].map(j=>V(j*.283,1.003,.342));
  const feet=[-1,1].map(j=>V(j*.175,.315,.192));
  for(const j of [-1,1])box(black,j*.181,.276,.19,.207,.09,.345,cockpit);
  box(white,0,.458,.639,.725,.908,.263,cockpit).rotation.x=-.155;
  box(black,0,.912,.575,.738,.123,.249,cockpit);
  box(floor,0,.984,.514,.313,.059,.148,cockpit);
  box(new T.MeshBasicMaterial({color:0x00dcf8}),0,1.022,.478,.232,.014,.103,cockpit);
  const wheel=group(cockpit);wheel.position.set(0,1.003,.342);
  bar(steel,V(0,.86,.57),wheel.position,.046,cockpit);
  attach(new T.TorusGeometry(.284,.021,8,36),rubber,0,0,0,wheel);
  for(const v of [V(.27,0,0),V(-.27,0,0),V(0,-.27,0)])bar(steel,V(),v,.017,wheel);
  oval(paint,0,0,0,.06,.062,.052,wheel);
  // 侧向接货位的 +Z 朝向码头。两艇船首方向相反，舷侧装载机构也作镜像布置。
  const side=index?1:-1,bay=group(),actor=(index?makeTitan:makeRaccoon)(T);
  root.name=index?'蓝艇 · 蓝色大肥鱼与灭霸':'红艇 · 奶娃与小浣熊';
  bay.name='侧向装卸座与滚床';bay.position.z=.965;bay.rotation.y=side*pi/2;
  const seat=index?.685:.714,seatZ=index?.018:.364,footY=index?.15:.465;
  const deckY=index?1.064:.758,rest=index?.553:.736,contact=index?.883:.84;
  const crate=makeCrate(T),crateWidth=.45,palmX=crateWidth*.5+(index?.008:.003),gripY=crateWidth*.208;
  crate.name='随艇交接水箱';crate.scale.setScalar(crateWidth);bay.add(crate);
  const pad=index?.701:.398,depth=index?.482:.253;
  box(black,0,(seat+.065)*.5,seatZ,pad-.029,seat-.235,depth-.04,bay);
  box(white,0,seat-.049,seatZ,pad,.098,depth,bay);
  box(paint,0,seat-.106,seatZ,pad+.018,.022,depth+.015,bay);
  // 浣熊座椅后方留出尾巴空间。灭霸的脚直接踩在防滑甲板，浣熊使用高脚踏。
  if(index){
    box(rubber,0,seat+.172,seatZ-.262,pad,.43,.094,bay);
    box(white,0,seat+.193,seatZ-.251,pad-.075,.314,.101,bay);
  }else{
    box(black,0,footY-.031,seatZ+.203,.416,.062,.205,bay);
    for(const s of [-1,1])bar(steel,V(s*.144,.215,.477),V(s*.144,footY-.036,.63),.018,bay);
  }
  const soles=[-1,1].map(s=>V(s*(index?.188:.083),footY,index?.524:.179));
  const grips=[V(),V()];
  bay.add(actor.root);actor.root.position.z=seatZ;
  // 滚床横跨橡胶舷管。上表面和码头输送带共面，侧护轨低于提手。
  const first=rest-.18,lip=1.33;
  for(const s of [-1,1]){
    const x=s*.283;
    box(steel,x,deckY-.031,(lip+first)*.5,.039,.07,lip-first,bay);
    box(strip,x,deckY+.015,(lip+first)*.5,.036,.027,lip-first,bay);
    for(const z of [first+.055,1.04]){
      const start=z>.8?.48:.15;
      const support=index&&z<.8?s*.359:x;
      bar(steel,V(support,start,z),V(support,deckY-.062,z),.019,bay);
      if(support!==x)bar(steel,V(support,deckY-.062,z),V(x,deckY-.062,z),.018,bay);
    }
    bar(steel,V(x,.499,1),V(x,deckY-.05,1.271),.016,bay);
  }
  box(black,0,deckY-.061,(lip+first)*.5,.52,.055,lip-first,bay);
  const count=Math.ceil((lip-first)/.08),rollers=[];
  for(let j=0;j<count;j++){
    const z=first+(j+.5)*(lip-first)/count;
    const v=bar(j%2?steel:floor,V(-.279,deckY-.03,z),V(.279,deckY-.03,z),.03,bay);rollers.push(v);
  }
  box(strip,0,deckY+.017,first,.529,.052,.022,bay);
  const latch=box(paint,0,deckY-.041,rest+.179,.489,.053,.018,bay);
  // 批次相同、乘员身高不变。所有交接使用同一只箱子和一对掌心锚点。
  const sat=p=>Math.min(1,Math.max(0,p)),r=(t,a,b)=>{const p=sat((t-a)/(b-a));return p*p*(3-2*p)};
  const mix=(a,b,f)=>a+(b-a)*f;
  const state={held:true,phase:'delivery'};
  function handle(t,phase='delivery',u=0){
    const take=phase==='loading',give=phase==='unloading';
    const clock=u-(index?3.24:.70);
    const reach=take?r(clock,.76,1.55):give?1-r(u,1.89,2.49):1;
    const move=take?r(clock,1.65,2.94):give?1-r(u,.56,1.81):1;
    const roll=take?1-r(clock,.03,1.55):give?r(u,1.99,3.64):0;
    const lift=Math.sin(move*pi)*(index?.107:.046);
    const close=mix(contact,rest,move),z=mix(close,3.32,roll);
    state.held=reach===1;state.phase=phase;
    crate.position.set(0,deckY+lift,z);
    latch.position.y=deckY-.053+.071*r(move,.91,1);
    const lean=reach*(1-move);
    for(let i=0;i<2;i++){
      const s=i?1:-1,loose=Math.sin(reach*pi);
      const x=mix(index?.365:.163,palmX,reach)+loose*(index?.105:.099);
      const y=mix(index?1.154:.837,deckY+gripY+lift,reach)+loose*(index?.162:.136);
      const a=mix(index?.227:.177,close-seatZ,reach);
      grips[i].set(s*x,y,a);
    }
    actor.pose({hands:grips,feet:soles,phase,carrying:state.held,time:t,seated:true,lean});
  }
  // 救生圈卡在船尾扶手侧。
  const buoy=group();buoy.position.set(-.32,.571,-1.383);buoy.rotation.x=pi*.5;
  attach(new T.TorusGeometry(.268,.076,10,36),mat(0xff6532),0,0,0,buoy);
  for(let i=0;i<4;i++)attach(new T.TorusGeometry(.268,.079,9,6,.36),white,0,0,0,buoy).rotation.z=i*pi*.5;
  function animate(t,v,steer=0,phase='delivery',progress=0){
    handle(t,phase,progress);
    const angle=steer*.34+.062*Math.sin(t*3)*v.pace;
    wheel.rotation.z=angle;
    for(let i=0;i<2;i++){const j=i===0?-1:1;hands[i].set(j*.283*Math.cos(angle),1.003+j*.283*Math.sin(angle),.342)}
    rider.pose({hands,feet,time:t,phase:v.done?'unloading':'delivery',pace:v.pace,progress:0,carrying:true});
    root.position.set(v.x,1.54+.046*Math.sin(3.55*t+v.x*.71+v.z*.46),v.z);
    root.rotation.set(-.031*v.pace+.014*Math.sin(t*5.68),v.heading,.024*Math.sin(t*3.37)-.042*steer,'YXZ');
  }
  handle(0);
  return {root,animate,crate,bay,actor,cockpit,rider,state,grips,soles,palmX,gripY,deckY,seat,rest,seatZ,side};
};

;
/* src/flood.js */
/* 左右两台相机。同一时间、同一片水域，两次独立渲染。校园实例从常规场景借用，绘完即还。 */
globalThis.makeFlood=function(T,renderer,stage,model,type){
  const R=Rescue,scene=new T.Scene(),V=(...p)=>new T.Vector3(...p),pi=Math.PI;
  const cam=new T.PerspectiveCamera(51,1,.092,1550),mirror=new T.PerspectiveCamera();
  const lerp=(a,b,q)=>a+(b-a)*q,smo=x=>x<0?0:x>1?1:x*x*(3-2*x),ease=(a,b,x)=>smo((x-a)/(b-a));
  const mat=c=>new T.MeshLambertMaterial({color:c}),glow=c=>new T.MeshBasicMaterial({color:c,fog:false});
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10);
  function mesh(g,m,parent,x,y,z,w,h,d){
    const v=new T.Mesh(g,m);parent.add(v);v.position.set(x,y,z);v.scale.set(w,h,d);return v;
  }
  const box=(...a)=>mesh(cube,...a);
  const lantern=glow(0xffac32),red=glow(0xff3528),ivory=glow(0xfffbe6);
  const colors=[glow(0xff6627),glow(0x30f4ff)],yellow=mat(0xef8a19),rope=mat(0x111d27);
  const sun=new T.DirectionalLight(0xffecd8,1.63),sky=new T.HemisphereLight(0xd9eeff,0xc9b2a2,1.65);
  sun.position.set(-48,86,30);scene.add(sun,sky);
  scene.fog=new T.FogExp2(0x98aebf,.015);
  const overcast=new T.Color(0xabbaca);
  const skyDome=new T.Mesh(new T.SphereGeometry(895,36,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{seconds:{value:0}},
    vertexShader:`varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float seconds;varying vec3 dir;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.11,75.173)))*13579.243);}
      float noise(vec2 uv){
        vec2 p=floor(uv),f=fract(uv);f=f*f*(3.-2.*f);
        return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(dir);float h=max(0.,d.y);
        vec2 pt=d.xz/(h+.06)*2.8+vec2(seconds*.11,0.);
        float n=noise(pt)*.5+noise(pt*2.4)*.25+noise(pt*5.01)*.125+noise(pt*9.)*.063;
        vec3 c=mix(vec3(.63,.73,.8),vec3(.17,.26,.35)+n*.28,smoothstep(.03,.53,h));
        gl_FragColor=vec4(c,1.);
      }`
  }));skyDome.renderOrder=-50;scene.add(skyDome);
  const RT=new T.WebGLRenderTarget(384,400),plane=new T.Plane(V(0,1,0),-1.49);
  const U={seconds:{value:0},eyeXZ:{value:new T.Vector2()},sail:{value:new T.Vector4()},velocity:{value:1},
    reflected:{value:RT.texture},matrixR:{value:new T.Matrix4()},chart:{value:0},shoe:{value:new T.Color()}};
  // 反射贴图来自相机在水面下的镜像。法线、V 形尾迹和雨圈在世界坐标中计算。
  const water=new T.Mesh(new T.PlaneGeometry(1300,1300),new T.ShaderMaterial({
    uniforms:U,
    vertexShader:`varying vec3 wp;uniform mat4 matrixR;varying vec4 rp;
      void main(){wp=(modelMatrix*vec4(position,1.)).xyz;rp=matrixR*vec4(wp,1.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`varying vec3 wp;varying vec4 rp;
      uniform float seconds,velocity,chart;uniform vec4 sail;
      uniform sampler2D reflected;uniform vec3 shoe;
      float hash(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float rain(vec2 uv){
        vec2 i=floor(uv),f=fract(uv)-.5;float a=fract(hash(i)*2.+seconds*1.32);
        float d=length(f);
        return (1.-a)*sin(64.*(d-a*.44))*exp(-abs(d-a*.44)*13.);
      }
      void main(){
        vec3 ray=cameraPosition-wp; float dist=length(ray);ray=normalize(ray);
        vec2 uv=wp.xz;
        vec2 v=uv-sail.xy;
        float fore=dot(v,sail.zw),across=dot(v,vec2(sail.w,-sail.z));
        float tail=max(0.,-fore);
        float wakeDist=abs(across)-.99-.234*tail;
        float t=seconds;
        float rip=(rain(uv*1.97)+.53*rain(uv*3.2+17.8))*(1.-smoothstep(8.,32.,dist));
        float a=noise(uv*vec2(3.,7.)+vec2(t*.73,t*1.27));
        float b=noise(uv*vec2(1.8,2.5)-t*1.08);
        float h=sin(uv.x*5.+uv.y*8.1+t*2.)*.29+sin(uv.x*2.-uv.y*6.2-t*3.)*.18;
        float wave=sin(wakeDist*18.-t*5.)*exp(-abs(wakeDist)*.97-tail*.19)*velocity;
        vec2 delta=(vec2(b+a*.62-.78,h*.61+a-.46)+.35*wave+.58*rip)*vec2(.033,.064);
        delta*=1.-.84*smoothstep(9.,41.,dist);
        float horizon=pow(max(0.,1.-ray.y),3.);
        vec2 uvR=(rp.xy/rp.w)*.5+.5;
        vec3 reflection=texture2D(reflected,clamp(uvR+delta,.001,.999)).rgb;
        reflection=pow(max(reflection,vec3(0.)),vec3(.455));
        vec3 c=mix(vec3(.052,.142,.189),vec3(.185,.31,.373),.43+.42*b+.09*rip);
        c=mix(c,reflection,clamp(.34+.56*horizon+delta.y,.04,.96)*(1.-chart));
        float foam=exp(-abs(wakeDist)*4.7-tail*.12)*smoothstep(1.7,.1,fore);
        foam+=exp(-abs(across)*1.45)*smoothstep(1.8,2.29,tail)*exp(-(tail-2.1)*.21);
        c+=vec3(.448,.566,.59)*clamp(foam*velocity*(.64+.79*a+.34*rip),0.,.87);
        c+=vec3(.072,.119,.129)*max(0.,rip)+vec3(.17)*pow(clamp(a+.19*h,0.,1.),16.);
        c*=1.-.52*exp(-across*across*.63-fore*fore*.19);
        c=mix(c,vec3(.558,.667,.736),(1.-exp(-dist*dist*.000188))*(1.-chart));
        c=mix(c,vec3(.071,.177,.231)+.034*b,.69*chart);
        gl_FragColor=vec4(c,1.);
      }`.replace('smoothstep(1.7,.1,fore)','(1.-smoothstep(.1,1.7,fore))')
  }));
  water.rotation.x=-pi/2;water.position.y=1.54;scene.add(water);
  // 雨丝围绕相机循环，艇侧飞沫随速度减弱。
  let seed=481249;const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const streak=new T.BufferGeometry(),rainData=new Float32Array(6300),starts=new Float32Array(3150);
  for(let i=0;i<starts.length;i++)starts[i]=rand();
  const points=new T.BufferAttribute(rainData,3);streak.setAttribute('position',points);
  const rain=new T.LineSegments(streak,new T.LineBasicMaterial({color:0xf1fcff,transparent:true,opacity:.3,depthWrite:false}));
  rain.frustumCulled=false;scene.add(rain);
  function downpour(t){
    for(let i=0,j=0;i<starts.length;i+=3,j+=6){
      const f=(starts[i]+t*.94)%1;
      const x=(starts[i+1]-.5)*27-2.4*f,y=(.5-f)*25,z=(starts[i+2]-.5)*27;
      rainData.set([x,y,z,x-.048,y-.54,z+.014],j);
    }
    points.needsUpdate=true;rain.position.copy(cam.position);
  }
  const stop=new T.Group();scene.add(stop);stop.position.set(R.barrier[0],1.54,R.barrier[1]);
  for(let j=-1;j<=1;j++){
    const d=mesh(new T.CylinderGeometry(.19,.167,8,12),mat(j===0?0x796049:0x74543b),stop,j*.389,.12,.12*j,1,1,1);
    d.rotation.x=pi*.5;d.rotation.z=.15*j;
  }
  for(let j of [-1,1]){
    box(rope,stop,0,.79,j*2.15,.085,1.73,.093);
    mesh(sphere,lantern,stop,0,1.78,j*2.15,.13,.138,.13);
    box(rope,stop,0,.46,j*2.15,1.11,.4,.86);
  }
  for(let i=-4;i<=4;i++)box(i%2?red:ivory,stop,0,1.27,.57*i,.11,.452,.572);
  const all=[0,1].map(i=>{
    const rig=makeSkiff(T,i),group=new T.Group(),rods=new T.Group(),info=new T.Group();
    group.add(rig.root,rods,info);scene.add(group);
    // 总览把轨迹绘在建筑轮廓之前，避免楼顶透视遮住正下方窄巷。
    colors[i].depthTest=false;colors[i].depthWrite=false;rods.renderOrder=12;
    const foam=new T.InstancedMesh(new T.SphereGeometry(1,4,4),new T.MeshBasicMaterial({color:0xe3fcff,transparent:true,opacity:.71,depthWrite:false}),136);
    foam.frustumCulled=false;group.add(foam);
    // 俯视时用实线画已走路程，未抵达的部分不提前显示。
    const legs=R.routes[i].legs.map(leg=>{
      const m=box(colors[i],rods,0,3,0,1.84,.7,.1);m.rotation.y=leg.heading;m.renderOrder=12;
      return m;
    });
    const dot=mesh(sphere,colors[i],rods,0,5,0,4.48,4.48,4.48);
    const cross=new T.Group();rods.add(cross);cross.position.set(R.barrier[0],18,R.barrier[1]);
    for(const sign of [-1,1])box(red,cross,0,0,0,3.43,1,20).rotation.y=sign*pi*.25;
    return {rig,group,rods,legs,dot,info,foam,cross};
  });
  const unit=new T.Object3D(),target=V(),eye=V();
  function spray(foam,v,t){
    const c=Math.cos(v.heading),s=Math.sin(v.heading);
    for(let i=0;i<foam.count;i++){
      const u=(i*.613+t*(1.56+.32*starts[i]))%1,y=(1-u)*u*2.92;
      const x=(i%2?1:-1)*(1.014+u*(.192+.907*starts[i+71]));
      const z=1.29-4.62*u-starts[i]*2.86;
      unit.position.set(v.x+c*x+s*z,1.55+y*starts[i+20],v.z-s*x+c*z);
      unit.scale.setScalar((.013+.036*starts[i+1])*(1.13-u));unit.updateMatrix();foam.setMatrixAt(i,unit.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
  }
  const rects=Architecture.buildings.flatMap(b=>b.parts.map(([a,c,d,f])=>[...Campus.xy(a,c),...Campus.xy(d,f),b.h]));
  function limit(x,z,az,length){
    const dx=Math.sin(az)||.00001,dz=Math.cos(az)||.00001;let distance=length;
    for(const [l,n,r,k] of rects){
      const t0=(l-.74-x)/dx,t1=(r+.74-x)/dx,t2=(n-.74-z)/dz,t3=(k+.74-z)/dz;
      const enter=Math.max(Math.min(t0,t1),Math.min(t2,t3));
      if(enter>0&&enter<distance&&enter<Math.min(Math.max(t0,t1),Math.max(t2,t3)))distance=enter;
    }
    return distance;
  }
  // 相机升高时先将视野转正，再叠加俯瞰线路，避免经过正上方时画面突然翻转。
  function overhead(m,ratio){
    const deltaX=eye.x-target.x,deltaZ=eye.z-target.z;
    const heading=Math.atan2(deltaX,deltaZ)*(1-ease(0,.7,m));
    const horizontal=lerp(Math.hypot(deltaX,deltaZ),2,m);
    target.lerp(V(38,2,64),m);
    eye.set(target.x+horizontal*Math.sin(heading),lerp(eye.y,Math.max(409,342/ratio),m),
      target.z+horizontal*Math.cos(heading));
  }
  function shot(i,v,t,sec,m,ratio){
    const route=R.routes[i],end=route.seconds;
    const turn=route.turnStart,done=ease(end-8,end,sec);
    const intro=ease(12,30,sec);
    const heading=(R.sample(i,sec-4).heading+v.heading*2+R.sample(i,sec+4).heading)*.25;
    // 开场从正面迎接，转到舷侧，再移到船尾，让阻断和转向出现在前方。
    let az=heading+(i?1:-1)*lerp(.82+.23*Math.sin(t*.66),pi-.123,intro);
    const nearTurn=!i?ease(turn-13,turn-4,sec)*(1-ease(turn+6,turn+15,sec)):0;
    if(!i){
      const delta=pi*1.5+.22-az;
      az+=nearTurn*Math.atan2(Math.sin(delta),Math.cos(delta));
    }
    const distance=(6.16+3.67*intro+nearTurn*6.9+done*2.9)*Math.max(.99,.88/ratio);
    const elevation=.205+.174*intro+nearTurn*.32+.061*Math.sin(t*.85+i);
    const horiz=limit(v.x,v.z,az,distance*Math.cos(elevation));
    const height=Math.sqrt(Math.max(0,distance*distance-horiz*horiz));
    const lookAhead=(1-done)*intro*(1-nearTurn)*1.31;
    target.set(v.x+Math.sin(v.heading)*lookAhead+nearTurn*3.15,2.66-.23*intro,v.z+Math.cos(v.heading)*lookAhead);
    eye.set(v.x+Math.sin(az)*horiz,2.78+height,v.z+Math.cos(az)*horiz);
    if(m>0)overhead(m,ratio);
    cam.aspect=ratio;cam.fov=51;cam.position.copy(eye);cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    return {nearTurn,done};
  }
  // 交接近景的立体字放在同一景深内，横向随半屏宽度保留安全边距。
  const up=V(),letterPoint=V();
  function legend(parent,label,style,size=.06,dy=.72,q=1){
    const d=target.distanceTo(cam.position)*.68,half=d*Math.tan(cam.fov*pi/360);
    up.set(0,1,0).applyQuaternion(cam.quaternion);
    letterPoint.lerpVectors(cam.position,target,.68).addScaledVector(up,dy*half);
    const pitch=Math.asin((cam.position.y-target.y)*.68/d);
    const yaw=Math.atan2(cam.position.x-target.x,cam.position.z-target.z);
    parent.worldToLocal(letterPoint);
    type.write(parent,label,style,letterPoint.x,letterPoint.y,letterPoint.z,d*size*Math.min(1,cam.aspect/.79),yaw,pitch,q);
  }
  const full=new T.Vector2(),pier=makeWharf(T,scene,all,R.start);
  let chartBlend=0;
  function render(t,dt,boat){
    t=boat.clock;
    const seconds=boat.seconds,loading=boat.load<boat.loadTime;
    if(loading||!seconds&&!boat.map)chartBlend=0;
    else chartBlend=Math.min(1,Math.max(0,chartBlend+dt*(boat.map?1.22:-1.22)));
    const m=smo(chartBlend);
    renderer.getSize(full);const w=full.x,h=full.y,half=Math.floor(w*.5),ratio=half/h;
    const shadow=renderer.shadowMap.enabled,clips=renderer.clippingPlanes;
    scene.add(model);renderer.shadowMap.enabled=false;
    renderer.setClearColor(0x0c1b26,1);renderer.clear();
    lantern.color.setHex(Math.sin(t*7.98)>0?0xff4e16:0xffcf32);
    skyDome.material.uniforms.seconds.value=t;U.seconds.value=t;U.chart.value=m;
    scene.fog.density=lerp(.0135,.00041,m);
    sun.intensity=lerp(1.74,1.02,m);sky.intensity=lerp(1.73,1.08,m);
    stop.rotation.z=.045*Math.sin(2.9*t);
    try{
      if(!loading)pier.hide();
      for(let i=0;i<(loading?1:2);i++){
        const {rig,group,rods,legs,dot,info,foam}=all[i],v=R.sample(i,seconds),route=R.routes[i];
        if(loading){
          for(const a of all){
            a.group.visible=a.rig.root.visible=true;a.foam.visible=a.rods.visible=a.info.visible=false;
          }
          const close=pier.frame(boat.load,cam,target,w/h);
          if(close>=0){
            const caption=close?'蓝艇　灭霸接货':'红艇　小浣熊接货';
            legend(pier.station,caption,close?'ice':'gold',.051,.795);
          }else legend(pier.station,boat.load<2?'广场西口　双艇装货':'同一批次　同时出发','ivory',.053,.696);
          U.sail.value.set(1450,1450,0,1);U.velocity.value=0;
        }else{
        group.visible=true;all[1-i].group.visible=false;info.visible=true;
        let nearTurn=0,done=0;
        if(v.done){
          // 两个实验独立靠泊。右艇已卸货时，左侧仍按同一秒表航行。
          const local=boat.unloading(i);
          pier.unload(i,t,local,cam,target,ratio);
          if(m>0){
            eye.copy(cam.position);overhead(m,ratio);
            cam.fov=lerp(44,51,m);cam.position.copy(eye);cam.lookAt(target);
            cam.updateProjectionMatrix();cam.updateMatrixWorld();
          }
          if(m<.03){
            const label=local<3.64?'到站卸货':'交接完成';
            legend(info,label+'　'+route.seconds.toFixed(2)+' 秒',i?'ice':'gold',.052,.739);
          }
        }else{
          ({nearTurn,done}=shot(i,v,t,seconds,m,ratio));
          const steer=Math.sin(R.sample(i,seconds+.74).heading-R.sample(i,seconds-.74).heading);
          rig.animate(t,v,steer);
          if(m<.02){
            const f=1-ease(10,15,seconds);
            if(f>.01)legend(info,i?'已知封路　提前绕行':'尚未获知封路',i?'ice':'gold',.057,.72,f);
            if(nearTurn>.08)type.write(info,'此路不通','red',R.barrier[0],4.67,R.barrier[1],.91,-1.5,.43,nearTurn);
            if(done>.12)legend(info,'即将靠岸','ivory',.057,.697,done);
          }
        }
        rig.root.visible=m<.96;
        if(m<.09&&!v.done)type.write(pier.lanes[i].berth,'勤园 C','ivory',0,2.57,-4.695,.617,0,0,1);
        if(m>.782){
          const label=ease(.782,.96,m);
          const put=(text,style,z,h)=>type.write(info,text,style,38,35,z,h,0,1.525,label);
          put(i?'提前获知封路':'临近才发现封路','ivory',-58,17.1);
          put(i?'算出可行最短路':'调头后重新选路',i?'ice':'gold',-28,18.4);
          type.write(info,'勤园 C','gold',130,48,23,10.8,0,1.481,label);
          type.write(info,'广场西口','ivory',-58,42,32,10.1,0,1.481,label);
          put(v.meters.toFixed(2)+' 米　'+Math.min(seconds,route.seconds).toFixed(2)+' 秒','ivory',159,14.1);
          if(boat.seconds>=boat.end-1e-7){
            const lead=(R.routes[0].seconds-R.routes[1].seconds).toFixed(2);
            put(i?'右艇早到 '+lead+' 秒':'多走 '+(R.routes[0].meters-R.routes[1].meters).toFixed(2)+' 米',i?'ice':'gold',187,17.8);
          }
        }
        const ink=ease(.54,.91,m);
        rods.visible=ink>.01;dot.position.set(v.x,9,v.z);dot.scale.setScalar(4.48*ink);
        all[i].cross.scale.setScalar(ink);
        for(let j=0;j<legs.length;j++){
          const part=route.legs[j],bar=legs[j];
          const l=Math.min(part.length,Math.max(0,v.meters-part.from));
          bar.visible=l>.01;
          bar.scale.set(3.61*ink,.73*ink,l+.33);
          bar.position.set(part.a[0]+Math.sin(part.heading)*l*.5,4.67,part.a[1]+Math.cos(part.heading)*l*.5);
        }
        U.sail.value.set(v.x,v.z,Math.sin(v.heading),Math.cos(v.heading));U.velocity.value=v.pace;
        }
        // 每半幅各自的反射相机，裁掉水线以下的物体。
        if(m<.84){
          mirror.copy(cam);mirror.position.y=3.08-cam.position.y;mirror.up.set(0,-1,0);
          mirror.lookAt(target.x,3.08-target.y,target.z);mirror.updateMatrixWorld();
          U.matrixR.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
          renderer.setScissorTest(false);renderer.setRenderTarget(RT);
          rain.visible=water.visible=foam.visible=skyDome.visible=false;
          renderer.clippingPlanes=[plane];renderer.setClearColor(overcast,1);renderer.clear();renderer.render(scene,mirror);
          renderer.clippingPlanes=clips;renderer.setRenderTarget(null);
        }
        water.visible=skyDome.visible=true;foam.visible=!loading&&v.pace>.03&&m<.35;
        rain.visible=m<.55;rain.material.opacity=.252+.056*Math.sin(t*.35);
        if(rain.visible)downpour(t);
        if(foam.visible)spray(foam,v,t);
        const left=i?half+1:0,width=loading?w:i?w-half-1:half-1;
        renderer.setViewport(left,0,width,h);renderer.setScissor(left,0,width,h);renderer.setScissorTest(true);
        renderer.setClearColor(overcast,1);renderer.clear();renderer.render(scene,cam);
      }
    }finally{
      stage.add(model);renderer.clippingPlanes=clips;renderer.setRenderTarget(null);
      renderer.shadowMap.enabled=shadow;renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);
      renderer.setClearColor(0,0);
    }
  }
  return {render};
};

;
/* src/lesson.js */
/* 问题、可选分工和逐栋代价。任务模型按箱计，分工板从同一求解器读取真实任务顺序。 */
globalThis.makeLesson=function(T,renderer,type,state){
  const world=new T.Scene(),cam=new T.PerspectiveCamera(28.1,16/9,.06,110);
  const intro=new T.Group(),plan=new T.Group(),V=(...a)=>new T.Vector3(...a);
  world.add(intro,plan);
  const hemi=new T.HemisphereLight(0xe6f8ff,0x5874a6,1.56),key=new T.DirectionalLight(0xffe2bd,2.6);
  key.position.set(-6,9,5);world.add(key,hemi);
  const rim=new T.DirectionalLight(0x82defe,2.1);rim.position.set(7,4,-4);world.add(rim);
  const bg=new T.Mesh(new T.PlaneGeometry(106,54),new T.ShaderMaterial({
    depthWrite:false,uniforms:{tick:{value:0}},
    vertexShader:'varying vec2 v; void main(){ v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform float tick;varying vec2 v;
    void main(){
      vec2 p=v*.074;
      float halo=exp(-1.8*length(p-vec2(.64+.12*sin(tick*.39),.32)));
      vec3 color=vec3(.016,.052,.113)+halo*vec3(.032,.26,.306);
      vec2 u=fract(v*1.38)-.5;float dots=1.-smoothstep(.009,.034,length(u));
      color+=vec3(.19,.44,.45)*dots*halo;
      color+=vec3(.023,.04,.079)*exp(-.92*length(p+vec2(.84,.6)));
      gl_FragColor=vec4(color,1.);
    }`
  }));
  bg.position.z=-13;bg.renderOrder=-1;world.add(bg);
  const mat=(color,m=.15,r=.38)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r});
  const glow=color=>new T.MeshBasicMaterial({color});
  const navy=mat(0x132b49),slate=mat(0x194764),trim=mat(0x508799,.71),ivory=mat(0xeadcca);
  const gold=glow(0xffbd47),mint=glow(0x49ece6),ice=glow(0xb6e9fb);
  const boxGeo=new T.BoxGeometry(),roundGeo=new Map();
  function edge(w,h,d,r){
    if(!r)return boxGeo;
    const k=[w,h,d,r].join();
    if(!roundGeo.has(k)){
      const a=w/2,b=h/2,p=new T.Shape();
      p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);
      p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);
      p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b);
      const g=new T.ExtrudeGeometry(p,{depth:d,bevelSize:.013,bevelThickness:.014,bevelSegments:2,curveSegments:4});
      g.translate(0,0,-d/2);roundGeo.set(k,g);
    }
    return roundGeo.get(k);
  }
  function box(g,m,x,y,z,w,h,d,r){
    const mesh=new T.Mesh(edge(w,h,d,r),m);
    if(!r)mesh.scale.set(w,h,d);
    g.add(mesh);mesh.position.set(x,y,z);return mesh;
  }
  function text(g,label,color,x,y,size,width,q,z=.14,yaw=0){
    const line=type.write(g,label,color,x,y,z,size,yaw,.018,q);
    if(line)line.scale.setScalar(Math.min(size,width/line.width));
  }
  const ease=n=>n<0?0:n>1?1:n*n*(3-2*n);
  const model=new T.Group();intro.add(model);
  model.position.set(3.34,-.33,0);
  function table(y,w,d,h,m){
    box(model,m,0,y,0,w,d,h,.24).rotation.x=-Math.PI/2;
  }
  table(-.39,6.21,5.53,.42,navy);table(-.172,6.17,5.49,.062,mint);table(-.065,6.23,5.56,.15,slate);
  const doors=[],facade=[mat(0xc2d3d5),mat(0xa4bfcc)],lit=mat(0x072038);
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=(i-1)*1.91,z=(j-.5)*2.92;
    const block=new T.Group();model.add(block);block.position.set(x,0,z);
    const h=j?1.31:1.83;
    box(block,navy,0,.058,0,1.68,.111,1.2);
    box(block,facade[j],0,h*.5+.12,0,1.34,h,.778);
    for(let l=0;l<(j?4:6);l++){
      const y=.31+.276*l;
      box(block,lit,0,y,0,1.37,.173,.81);
      for(let k=0;k<5;k++)box(block,(i*l+3*k+j)%7<2?gold:slate,(k-2)*.245,y,.414,.174,.114,.017);
      box(block,ivory,0,y-.107,0,1.403,.034,.855);
    }
    box(block,navy,0,h+.137,0,1.43,.12,.92);box(block,trim,0,h+.214,0,1.13,.09,.68);
    box(block,slate,.29,h+.31,.01,.46,.144,.39);
    box(block,navy,0,.251,.426,.346,.304,.12);box(block,mint,0,.272,.491,.22,.198,.015);
    const boxWater=makeCrate(T);boxWater.scale.setScalar(.764);block.add(boxWater);
    doors.push({block,boxWater});
  }
  for(const z of [-.48,2.48])for(let j=0;j<13;j++)box(model,ice,(j-6)*.43,.037,z,.255,.025,.036);
  const sample=Solver.solve(Campus,{stock:[2,1,3],closed:['cross'],demand:[1,1,1,1,1,1]}).slice(1);
  const plates=[];
  for(const i of [0,1]){
    const y=1.18-i*3.06;
    if(i)box(plan,trim,0,-.34,-.5,13.94,.017,.04);
    for(const j of [0,1]){
      const h=y+.54-j*1.09;
      const lineColor=j?gold:mint;
      box(plan,trim,3.12,h,-.47,6.99,.018,.05);
      box(plan,lineColor,-.68,h,-.09,.079,.69,.067);
      for(const [k,trip] of sample[i].routes[j].entries()){
        const slot=new T.Group();plan.add(slot);slot.position.set(.98+2.39*k,h,0);
        box(slot,j?mat(0x483832):mat(0x15435d),0,0,-.168,2.04,.78,.16,.118);
        box(slot,lineColor,-.856,0,-.058,.048,.371,.022);
        plates.push({slot,k,i,j,trip,x:slot.position.x,y:h});
      }
    }
  }
  // 每栋楼从就近方案的原位出发，移到另一个骑手或趟次。上排保留作参照。
  const oldSlots=new Map(plates.filter(b=>!b.i).map(b=>[b.trip.dorm,b]));
  const dorm=id=>Campus.dorms.find(d=>d.id===id).name;
  const comparison=new T.Group();world.add(comparison);
  const graph=[];
  for(const i of [0,1]){
    const base=1.09-i*3.04,labels=[];
    for(const j of [0,1]){
      const x=-.92,y=base+.4-.8*j;
      const rail=box(comparison,slate,x+2.88,y,-.38,5.76,.34,.18,.13);
      const fill=box(comparison,j?gold:mint,x,y,-.156,1,.26,.22);
      labels.push({fill,x,y,rail});
    }
    graph.push({labels,base});
  }
  function contrast(q,age){
    const [,a,b]=state.results,active=state.demand.map((v,i)=>v?i:-1).filter(i=>i>=0);
    const pair=active.filter(i=>a.times[i]!=null&&b.times[i]!=null);
    const first=active.find(i=>a.times[i]==null||b.times[i]==null)??pair.slice().sort((i,j)=>a.times[j]-a.times[i])[0];
    const delta=i=>b.times[i]-a.times[i];
    const other=pair.filter(i=>i!==first).sort((i,j)=>delta(j)-delta(i))[0]??active.find(i=>i!==first);
    const max=Math.max(.5,...active.map(i=>Math.max(a.times[i],b.times[i])));
    const failed=active.length&&(a.last==null||b.last==null);
    const loss=pair.some(i=>delta(i)>.003);
    text(comparison,!active.length?'还没有楼栋提出需求':failed?'有楼没送到，先查缺水还是断路':loss&&b.last<a.last?'整体提速，每栋都更快吗？':'这一次，有谁等得更久？','ivory',0,3.46,.621,13.2,q);
    text(comparison,'从出发到首次收到水   /   单位为分钟','ice',0,2.584,.294,12,q);
    [first,other].forEach((i,index)=>{
      const {labels,base}=graph[index];
      if(i!=null){
        text(comparison,Campus.dorms[i].name,'ivory',-5.35,base+.27,.528,3.24,q);
        const d=delta(i);
        const what=!pair.includes(i)?'有方案未送达':Math.abs(d)<.003?'同时收到水':(d>0?'多等 ':'少等 ')+Math.abs(d).toFixed(2)+' 分钟';
        text(comparison,what,d>0?'gold':'ice',-5.35,base-.46,.32,3.47,q);
      }
      labels.forEach(({fill,x,y,rail},j)=>{
        rail.visible=i!=null;
        const v=[a,b][j].times[i],u=ease((age-.49*index)/.79);
        const len=v==null?0:v/max*u*5.76;
        fill.visible=len>0;fill.scale.x=len;fill.position.x=x+len/2;
        if(i==null)return;
        text(comparison,j?'统筹':'就近',j?'gold':'ice',-2.138,y,.344,1.22,q);
        text(comparison,v==null?'未达':v.toFixed(2),'ivory',6.11,y,.402,1.73,q);
      });
    });
    const msg=!active.length?'按 L 选楼，再决定每处放几箱':failed?'缺水就调库存，断路就找备用通道':loss?'有楼急需用水，就要另设最晚送达时间':'判断方案好坏，还要看每栋楼等了多久';
    text(comparison,msg,'gold',0,-3.45,.356,12.5,q);
  }
  function render(which,t,opacity,age){
    const one=which===.2;
    intro.visible=one;plan.visible=which===4.84;comparison.visible=which===9.46;bg.material.uniforms.tick.value=t;
    const fit=Math.max(1,1.74/(innerWidth/innerHeight));
    cam.aspect=innerWidth/innerHeight;cam.position.set(.148*Math.sin(t*.48),.026*Math.sin(t*.4),fit*18+.35*(1-opacity));
    cam.lookAt(0,0,0);cam.updateProjectionMatrix();
    if(comparison.visible)contrast(opacity,age);
    else if(one){
      text(intro,'假如良乡停水','gold',-5.37,3,.387,3.2,opacity);
      text(intro,'两个人怎么给','ivory',-3.73,1.81,.897,6.7,opacity);
      text(intro,'六栋楼送水？','ivory',-3.73,.59,.923,6.7,opacity);
      text(intro,'每栋一箱，每人每趟带一箱','ice',-4.05,-.67,.412,6.14,opacity);
      text(intro,'先送齐，再让最后一栋少等','gold',-4.02,-1.6,.435,6.15,opacity);
      text(intro,'做个网页，排出取水点和送水路线','ivory',-3.89,-2.85,.374,6.5,opacity);
      model.rotation.set(.843+.051*Math.sin(t*.46),-.25+.117*Math.sin(t*.32),.021,'XYZ');
      for(const [i,{block,boxWater}] of doors.entries()){
        const u=ease((age-i*.093)/.69),fall=ease((age-.69-i*.182)/.59);
        block.scale.y=.01+.99*u;
        boxWater.position.set(0,.033+(1-fall)*2.83+.04*Math.sin(i+t*2.3)*(1-fall),.856);
        boxWater.visible=age>.69+i*.182;
      }
    }else{
      text(plan,'广场南路封了，六趟水怎么排？','ivory',-.04,3.44,.574,13,opacity);
      text(plan,'两名骑手，六箱水   /   从左到右看每人的送达顺序','gold',0,2.66,.298,13,opacity);
      for(const [i,label] of ['就近派单','统筹派单'].entries()){
        const y=1.22-3.06*i;
        text(plan,label,i?'gold':'ice',-5.12,y+.55,.699,3.63,opacity);
        text(plan,i?'一起排两人的任务':'谁空闲，谁先送','ivory',-5.116,y-.317,.359,4.36,opacity);
        text(plan,i?'让最后一栋尽早收水':'每次挑眼下最近的一趟','ivory',-5.09,y-.938,.359,4.43,opacity);
        for(const j of [0,1])text(plan,j?'乙':'甲',j?'gold':'ice',-1.32,y+.488-j*1.09,.436,.67,opacity);
      }
      for(const {slot,k,i,j,trip,x,y} of plates){
        const from=oldSlots.get(trip.dorm);
        const q=i?ease((age-1.62-.24*k-.092*j)/.88):ease((age-.12-.389*k-.17*j)/.48);
        slot.visible=q>.002;
        if(!slot.visible)continue;
        const arc=Math.sin(Math.PI*q);
        slot.position.set(x+(from.x-x)*(1-q)+arc*(j?.14:-.14),
          y+(from.y-y)*(1-q),i?arc*(.32+.12*k):-.85*(1-q));
        slot.rotation.x=i?-.27*arc:(1-q)*1.27;
        slot.rotation.y=(from.j-j)*.38*arc;
        text(slot,dorm(trip.dorm),j?'gold':'ice',.065,0,.384,1.55,Math.min(1,q*4)*opacity,.021);
      }
      text(plan,'甲先去勤园 D，最后一栋能早些收到水吗？','ice',-.006,-3.594,.309,12.5,opacity);
    }
    renderer.shadowMap.enabled=false;renderer.clear();renderer.render(world,cam);
  }
  return {render};
};

;
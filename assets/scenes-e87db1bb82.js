/* src/map.js */
/* 良乡东北区局部。以校方平面图长边 9000 px、左上 (3380,2300) 的局部读图坐标为基底。
 * 此比例仅用于课堂推演，不代表实测比例尺。x 向东，z 向南。仅 edges 参与寻路。
 * 校正时可移动节点，或在 links 中增加第 5 项实测米数。每条路双向。 */
(function () {
  'use strict';
  const scale = 0.24;
  const xy = (x,z) => [(x-1200)*scale,(z-832)*scale].map(n=>+n.toFixed(3));
  const positions = {
    WN:[462,300], W:[462,580], E:[462,834], WS:[462,1090],
    GA:[590,1152], SA:[590,1090], GD:[590,475], ND:[590,580],
    JN:[920,300], J:[920,580], P:[920,1080], JS:[920,1326],
    N:[988,558], NW:[988,420], NE:[1382,420], D:[1186,558], H:[1382,558],
    M:[1382,810], Q:[1382,918], S:[1382,1077], B:[1518,1077],
    A:[1190,1326], SE:[1654,1326], SB:[1654,1077], C:[1790,1077],
    EC:[1970,1077], EN:[1970,810]
  };
  const links = [
    ['w1','WN','W','甘棠园北巷'],['w2','WN','JN','甘棠园北路'],['w3','W','E','东区食堂北段'],
    ['w4','E','WS','东区食堂南段'],['w5','W','ND','甘棠园 D 栋西段'],['gd','ND','GD','甘棠园 D 栋接驳'],
    ['w6','ND','J','球场北路'],['w7','WS','SA','甘棠园 A 栋西段'],['ga','SA','GA','甘棠园 A 栋接驳'],
    ['w8','SA','P','球场南路'],['j1','JN','J','精工大道北段'],['j2','J','P','精工大道中段'],
    ['j3','P','JS','精工大道南段'],['jn','J','N','勤园西北路口'],['n1','N','NW','勤园 D 栋西路'],
    ['n2','NW','NE','勤园 D 栋北路'],['n3','NE','H','勤园 D 栋东路'],['n4','N','D','勤园 D 栋南路西段'],
    ['n5','D','H','勤园 D 栋南路东段'],['e1','H','M','下沉广场东路北段'],['e2','M','Q','勤园食堂西路北段'],
    ['e3','Q','S','勤园食堂西路南段'],['cross','P','S','下沉广场南路'],['s1','S','B','勤园 B 栋北路西段'],
    ['s2','B','SB','勤园 B 栋北路东段'],['s3','SB','C','勤园 C 栋南路西段'],['s4','C','EC','勤园 C 栋南路东段'],
    ['s5','EC','EN','勤园 C 栋东路'],['s6','EN','M','勤园食堂北路'],['a1','JS','A','勤园 A 栋南路西段'],
    ['a2','A','SE','勤园 A 栋南路东段'],['a3','SE','SB','勤园 B 栋东路']
  ];
  const dorms = [['A','勤园 A'],['B','勤园 B'],['C','勤园 C'],['D','勤园 D'],['GA','甘棠园 A'],['GD','甘棠园 D']].map(([id,name])=>({id,name}));
  const depots = [['Q','勤园食堂'],['E','东区食堂'],['P','广场西口']].map(([id,name])=>({id,name}));
  const campus = {
    scale, xy, dorms, depots, start:'P',
    nodes:Object.fromEntries(Object.entries(positions).map(([id,p])=>[id,xy(...p)])),
    edges:links.map(([id,a,b,name,meters])=>({id,a,b,name,...(meters?{meters}:{})}))
  };
  globalThis.Campus = campus;
  if(typeof module!=='undefined')module.exports=campus;
})();

;
/* src/atlas.js */
/* 良乡校区示意图校读。坐标为校图按长边 1850 像素渲染时的纸面位置，北朝上。
 * parts 仅拟合外轮廓。首矩形的中心用作标签锚点。楼高均为造型假设。
 * PDF 平面坐标乘 1850 / 1240.28，校对范围与简化误差见 tests/atlas.test.js。
 * 校图 https://www.bit.edu.cn/docs/2026-08/c6f75f72f5374c60b0ad965f86c07699.pdf */
(function(){
  'use strict';
  const buildings=[],byId={};
  let zone='西北区';
  function add(id,name,kind,h,...parts){
    const [a,b,c,d]=parts[0],x=(a+c)/2,z=(b+d)/2;
    const item={id,name,kind,h,parts,x,z,zone};
    buildings.push(item);byId[id]=item;
  }
  const dorm=(id,name,h,...parts)=>add(id,name,'dorm',h,...parts);
  dorm('DFA','丹枫园 A',17,[275.5,446,339,464.8],[275.5,414.7,283.5,446],[283.5,429,291,446],[324,443,340.4,446]);
  dorm('DFB','丹枫园 B',17,[274,368.6,359.8,397],[343.5,397,359.8,402.3],[292.5,359.2,297.5,368.6],[272,379.5,274,386.5]);
  dorm('DFC','丹枫园 C',17,[365,369.8,434.5,397.5],[363,397.5,380.2,402.3],[419,360.6,424.5,369.8],[390,366.5,405.5,369.8],
    [434.5,379.5,437,387]);
  dorm('JSA','劲松园 A',17,[593.3,434.5,664.5,453.1],[640.5,413.3,664.5,434.5]);
  dorm('JSB','劲松园 B',17,[595.4,361.6,664.4,392.3]);
  dorm('JSC','劲松园 C',17,[501.2,364.6,581.1,392.3],[581.1,361.6,585,376.4],[537,361.6,546,364.6]);
  dorm('JYA','静园 A',16,[302,1011.5,364,1024.6],[290,1009.5,302,1022.5],[276.5,1006.5,290,1019.5]);
  dorm('JYB','静园 B',16,[302,969,364,982],[290,967,302,980],[276.5,964,290,977]);
  dorm('JYC','静园 C',16,[302,839.5,364,852.5],[290,841.5,302,854.5],[276,845.5,290,858.5]);
  dorm('JYD','静园 D',16,[302,797,364,810],[290,799,302,812],[276,803,290,816]);
  add('north','北区食堂','canteen',11,[431,963,470.4,1018.5],[455.6,1018.5,468,1028]);
  add('halal','清真食堂','canteen',9,[395.6,968.5,411.4,1018.5],[411.4,975,431,983.5]);
  add('student','学生服务中心','landmark',15,[272.2,874.2,296.5,949.6],[296.5,879.3,312,944.5],[312,889,324,934]);
  add('clinic','校医院','landmark',12,[414.3,817.5,472.5,837.5],[434.5,799,445.5,817.5],[414.3,785.5,445.5,799],[445.5,792.5,472.5,805.5],
    [414.3,811,434.5,817.5]);
  add('teaching','综合教学楼','landmark',23,[499.5,833.5,638.5,863],[509,801.2,541.7,833.5],[622,808.5,644,833.5],[638.5,826,665.6,857]);
  add('library','徐特立图书馆','landmark',26,[502.6,952.8,641.6,1019.5]);
  add('admin','行政楼','landmark',21,[596.9,873.1,636.5,948.2],[636.5,873.1,650.7,894.5],[636.5,927,650.7,948.2]);
  add('northother','配套用房','other',7,[442,362.4,472.9,390.5]);
  add('nursery','绿化苗圃办公室','other',5,[522.8,274.2,563.5,293]);
  add('waste','生活垃圾处理中心','other',5,[571.1,274.9,625.3,293]);
  add('power4','4 号变电所','other',6,[380.8,788.7,399.8,828]);
  zone='东北区';
  dorm('GTA','甘棠园 A',17,[799.2,721,863.6,738.4],[847,698.7,863.6,721]);
  dorm('GTB','甘棠园 B',17,[721.6,721,786,738.6],[721.6,698.9,738.5,721]);
  dorm('GTC','甘棠园 C',17,[721.6,544.6,786,560.5],[721.6,560.5,738.5,581.8]);
  dorm('GTD','甘棠园 D',17,[799.7,544.6,864.1,560.5],[847.5,560.5,864.1,581.8]);
  dorm('QYA','勤园 A',21,[909.2,722.5,969.7,738.6],[909.3,705.6,927,722.5]);
  dorm('QYB','勤园 B',21,[978.8,699,1031,714.4]);
  dorm('QYC','勤园 C',21,[1031.5,660.2,1092.8,675.7]);
  dorm('QYD','勤园 D',21,[907.8,568,969.1,583]);
  add('PHA','博士后公寓 A','postdoc',15,[984.9,588.5,1021.6,597.9],[984.9,586.3,996,588.5],[1010.5,586.3,1021.6,588.5]);
  add('PHB','博士后公寓 B','postdoc',15,[1027.5,614,1103.1,627.8],[1027.5,609.7,1038.5,614],[1054,609.7,1076,614],[1092,609.7,1103.1,614]);
  add('east','东区食堂','canteen',12,[721.6,606,774.8,684.9]);
  add('qin','勤园食堂','canteen',10,[1004,648.7,1024.1,667.4],[1010.7,667.4,1022.8,672.9],[1001.9,652.3,1004,663]);
  add('boiler','锅炉房','other',7,[1075.8,720.6,1103.4,760.8]);
  add('sanitary','卫生设施','other',4,[718.4,503.9,749.7,518.3]);
  // 文萃楼的中庭和连廊由同一条外框路径中的负形校准，报告厅单列。
  add('wc','文萃楼','teaching',22,[722.6,787.1,779,875],[810,787.1,865.2,871.3],[779,800,810,818],[779,830.7,810,855.3],
    [779,865.9,810,875],[758,875,826,887],[722.6,875,736,881],[832.5,871.3,863,957.5],
    [773.5,887,788,925],[764,925,826,942],[722.6,930,739,957],[739,936.4,764,942],
    [739,942,753,957],[774.5,942,780.7,957],[808,942,814.5,957],[722.6,957,741.5,1025],
    [759,957,829,977.5],[778,977.5,784.3,989],[805.9,977.5,812.5,989],[746,989,784.3,1008],
    [805.9,989,842,1008],[784.3,995,805.9,1008],[778,1008,810.5,1012],[741.5,1008,778,1025],
    [810.5,1008,847,1025],[847,957.5,865.2,1025],[810,871.3,826,875],[779,818,783,830.7],
    [805,818,810,830.7]);
  add('auditorium','文萃报告厅','teaching',14,[725,882.9,770.3,928.2]);
  add('art','文博中心','landmark',21,[919,809,1100.2,877.9],[919,804.4,1005,809]);
  add('gym','文化体育中心','landmark',24,[1003,949.5,1096,1015],[1000,941.3,1048,949.5],[1096,949.5,1101.3,976],[1003,1015,1031,1018.5]);
  zone='西南区';
  for(const [k,a,b,r] of [['A',1299.2,1313.6,335.1],['B',1261.8,1276.6,335.3],['C',1205.2,1220.1,335.3],['D',1168.2,1183.4,329],['E',1131.8,1146.7,335.3]]){
    dorm('ST'+k,'疏桐园 '+k,16,[k==='D'?268:267.6,a,r,b]);
  }
  dorm('ZSA','至善园 A',17,[272.4,1591.5,336.6,1608.2],[272.4,1578,279.8,1591.5],[310.5,1588,318,1591.5]);
  dorm('ZSB','至善园 B',17,[272.4,1539,327,1555.3],[272.4,1555.3,279.8,1578],[320,1555.3,327,1569.5],[327,1565,331.5,1572],
    [311.5,1536.1,317.5,1539]);
  dorm('BY','博雅园',18,[363.5,1588.5,433.5,1605.9],[433.5,1596.5,457.5,1605.9],[442,1577.5,460.3,1596.5],[449.5,1573.3,460.3,1577.5],
    [359.5,1594,363.5,1605.9],[350.6,1593.8,359.5,1598.5],[385.5,1583.5,390,1588.5]);
  add('south','南区食堂','canteen',12,[273,1460.7,320.5,1528.4],[320.5,1460.7,323.1,1467],[320.5,1516.9,322.8,1528.4]);
  // 求实路贴近东南弧角。南侧圆角仅拟合至 z=1195，为示意路宽留余地。
  add('science','理科教学楼','teaching',19,[536.6,1133,663.9,1146.5],[557.5,1146.5,569.5,1172],[610,1146.5,626.7,1172],[557.5,1172,659,1193.5],
    [580,1146.5,598,1158.5],[557.5,1128.9,627,1133],[653.5,1167.5,663.9,1172],[642,1193.5,653,1195]);
  add('physics','物理实验中心','lab',15,[505.5,1280.5,573.5,1305],[512.5,1248,526,1280.5],[508,1230.5,574.1,1248],[529.5,1228,574.1,1230.5],
    [526,1248,559,1252.5],[500.7,1290,505.5,1305],[505.5,1305,559,1307.4]);
  add('scienceLab','理学楼','lab',20,[598.1,1210.7,654.5,1229],[605.5,1229,614,1293],[636,1229,644,1293],[598.1,1251.5,654.5,1269.5],
    [598.1,1293,658.6,1311.1],[644,1229,653,1237],[644,1269.5,652,1280]);
  add('chemistry','化学实验中心','lab',14,[505.1,1359.4,564.3,1380],[508,1380,531,1418.1],[539.6,1393.8,561.1,1416.9],[531,1380,533.5,1403]);
  add('structure','先进结构技术研究院','lab',16,[578.7,1350.5,638.5,1398.7],[638.5,1360.5,663.5,1408.5]);
  add('industry','工业生态楼','lab',16,[600.6,1423,663.1,1446],[600.6,1488,663.1,1511],[646.5,1446,658.5,1488],[646.5,1511,658.5,1550],
    [636,1550,663.1,1605.3],[500.1,1586,626.3,1605.9],[576.8,1574.9,591.7,1586]);
  add('power','配电室','other',6,[276.3,1360,297.7,1369],[308.5,1360,326.1,1377.6],[276.3,1369,283,1374.6]);
  zone='东南区';
  add('front1','前沿交叉科学研究院北楼','lab',20,[731.6,1132.7,865.7,1157],[731.6,1157,757,1193]);
  add('xin','信创楼 A','lab',23,[893.3,1147.3,1089.1,1192.5],[1057,1192.5,1089.1,1232.5]);
  add('front2','前沿交叉科学研究院南楼','lab',17,[731.1,1373.5,841.7,1393.5],[731.1,1393.5,752,1458],[785.5,1414.7,842,1458.9],[752,1434.3,785.5,1451.1],
    [817.4,1393.5,825.7,1414.7]);
  add('practice','大学生工程训练实践中心','lab',14,[730.7,1555.7,842.8,1574],[746,1574,827.5,1583.5],[731,1583.5,842,1611.8]);
  const dorms=buildings.filter(v=>v.kind==='dorm');
  const depots=['north','south','east','qin'].map(key=>byId[key]);
  const Atlas={buildings,byId,dorms,depots};
  globalThis.Atlas=Atlas;
  if(typeof module!=='undefined')module.exports=Atlas;
})();

;
/* src/network.js */
/* 智援 · 良乡全校推演。只读 Atlas 的宿舍与食堂数据，不调用六栋实验的求解器。
 * 坐标为校图长边 1850 像素时的 [x,z]，左上为原点，向东/南为正。比例只是假设。
 * 校图不能证明路口实际开放、楼门位置、坡度和过街权限。gate、bridge 仅用于课堂推演。
 * 不将紧急消防车出入口作为跨区通道。道路采用双向线段，未建模积水、拥堵和上下楼。
 */
(function(host){
  'use strict';
  const A=host.Atlas || (typeof require==='function' && require('./atlas.js'));
  const dorms=A.dorms,depots=A.depots,scale=1.16;
  const speed=60,load=.25,handoff=.25;
  const starts=['north','north','south','south','east','qin'];
  const stock=[10,8,4,4]; // 北部 10 栋、西南 8 栋、甘棠园和勤园各 4 栋
  const nodes={},edges=[],widths={main:9.2,local:5,gate:5,bridge:5.6,access:2.7};
  const designated={
    'WestLakeN/WestLakeS':'lakeWest','EastLakeN/EastLakeS':'lakeEast',
    'Bridge0/Bridge1':'bridgeN','Bridge1/Bridge2':'bridge','Bridge2/Bridge3':'bridgeS',
    'NorthGate/SouthGate':'gateWest','WestGate/EastGate':'gateEast',
    'SWGate/SEGate':'gateSouth','PowerE/SouthBase':'southCourt',
    'QySW/PlazaE':'plaza','EastCafe/EastField':'eastField'
  };
  function point([id,x,z]){
    if(nodes[id])throw Error('重复节点 '+id);
    nodes[id]=[x,z];return id;
  }
  function street(kind,name,...points){
    const ids=points.map(p=>typeof p==='string'?p:point(p));
    for(let i=1;i<ids.length;i++){
      const a=ids[i-1],b=ids[i],p=nodes[a],q=nodes[b];
      if(!p||!q)throw Error('缺少路口 '+a+' / '+b);
      const id=kind==='access'?'to_'+b:designated[a+'/'+b]||a+'_'+b;
      edges.push({id,a,b,name,kind,width:widths[kind],meters:scale*Math.hypot(q[0]-p[0],q[1]-p[1])});
    }
  }
  const main=(name,...points)=>street('main',name,...points);
  const local=(name,...points)=>street('local',name,...points);
  const stop=(from,id,x,z)=>street('access',A.byId[id].name+'接驳',from,[id,x,z]);
  function height(x,z){
    if(Math.abs(x-430)>3.2||z<1032||z>1124)return 0;
    return 5.6*Math.min(1,(z-1032)/28,(1124-z)/27);
  }

  // 西北区北侧。北湖湖滨步道和水上栈桥不加入通行图。
  local('北侧环路',['TopW',265,256],['TopM',488,256],['Top1',554,260],
    ['Top2',625,271],['Top3',660,287],['TopE',671,299]);
  local('丹枫园、劲松园北路',['DfNW',265,344],['DfB',317,344],['DfC',399,344],
    ['DfNE',488,344],['JsC',541,344],['JsN',590,344],['JsB',628,344],['JsNE',671,344]);
  local('丹枫园南路',['DfW',265,408],['DfA',310,408],['DfE',488,408]);
  local('劲松园南路','DfE',['JsS',590,408],['JsA',616,408],['JsE',671,408]);
  local('劲松园中路','JsN','JsS');
  main('团结路',['WestLakeN',265,477],['LakeView',304,477],['LakeN',488,477],['EastLakeN',671,477]);
  local('丹枫园西路','TopW','DfNW','DfW','WestLakeN');
  main('明理大道北段','TopM','DfNE','DfE','LakeN',['LakeCourts',488,593]);
  local('劲松园东环路','TopE','JsNE','JsE','EastLakeN');
  stop('DfA','DFA',310,440);stop('DfB','DFB',317,361);stop('DfC','DFC',399,362);
  stop('JsA','JSA',616,428);stop('JsB','JSB',628,356);stop('JsC','JSC',541,357);
  local('北湖西环路','WestLakeN',['WestLakeS',265,768]);
  local('北湖东环路','EastLakeN',['EastLakeS',671,768]);
  local('北湖观景区北路','LakeView',['LakeNW',304,593],'LakeCourts');

  // 静园、北区食堂、教学区。通行线沿校园示意图的留白通道布置。
  main('勤奋路西段','WestLakeS',['JingN',376,768],['MingN',488,768],'EastLakeS',['WestGate',681,768]);
  local('静园西环路','WestLakeS',['JdW',265,827],['JcW',265,839],['JbW',265,988],['JaW',265,1000],['JingSW',265,1032]);
  local('静园东侧路','JingN',['JdE',376,814],['JcE',376,834],['ClinicW',376,864],
    ['Center',376,911],['FoodW',376,956],['JbE',376,988],['JaE',376,1005],['JingS',376,1032]);
  local('静园 D 栋南路','JdW',['Jd',310,814],'JdE');
  local('静园 C 栋北路','JcW',['Jc',309,834],'JcE');
  local('静园 B 栋南路','JbW',['Jb',314,988],'JbE');
  local('静园 A 栋北路','JaW',['Ja',314,1005],'JaE');
  stop('Ja','JYA',314,1009);stop('Jb','JYB',314,985);stop('Jc','JYC',309,837);stop('Jd','JYD',310,812);
  main('明理大道中段','MingN',['ClinicE',488,867],['LibraryN',488,911],['FoodE',488,956],['NorthBase',488,1032],['NorthGate',488,1054]);
  local('校医院南路','ClinicW','ClinicE');
  local('学生服务中心东路','Center','LibraryN');
  local('北区食堂北路','FoodW',['FoodN',448,956],'FoodE');
  stop('FoodN','north',448,960);
  local('北区南环路','JingSW','JingS',['Bridge0',430,1032],'NorthBase',['LibraryS',671,1032]);
  local('教学区东环路','EastLakeS',['TeachSE',671,867],'LibraryS');
  local('综合教学楼南路','ClinicE','TeachSE');

  // 东北区。博士后公寓仅作定位，不进入全校 26 个公寓交接点的清单。
  street('gate','勤奋路两区门间过街（假设）','WestGate',['EastGate',708,768]);
  main('勤奋路东段','EastGate',['EastMainW',717,768],['JinggongN',884,768],
    ['JinggongTurn',947,768],['QySouth',1035,780],['CultureNE',1110,790]);
  local('甘棠园西路','EastMainW',['GtSW',717,751],['GtW',717,696],['GtNW',717,592],['GtTop',717,532]);
  local('甘棠园北路','GtTop',['GtMidN',789,532],['JinggongTop',884,532]);
  local('球场北路','GtNW',['GtC',770,592],['GtMid',789,592],['GtD',815,592],['JinggongMid',884,592]);
  local('甘棠园中路','GtMidN','GtMid',['EastCafe',789,643],['EastField',789,696],['GtMidS',789,751]);
  local('球场南路','GtW',['GtB',770,696],'EastField',['GtA',815,696],['PlazaW',884,696]);
  local('甘棠园南路','GtSW','GtMidS',['GtSE',884,751]);
  stop('GtA','GTA',815,715);stop('GtB','GTB',770,715);stop('GtC','GTC',770,566);stop('GtD','GTD',815,566);
  stop('EastCafe','east',779,643);
  main('精工大道北段','JinggongTop','JinggongMid','PlazaW','GtSE','JinggongN');
  local('勤园 D 栋南路','JinggongMid',['QyW',902,586],['QyD',939,586],['QyE',976,586]);
  local('勤园 D 栋北路','QyW',['QyNW',902,558],['QyNE',976,558],'QyE');
  local('下沉广场南路','PlazaW',['QySW',902,696],['PlazaE',976,696]);
  local('勤园食堂西路','QyE',['QyCafeN',976,639],['QyCafe',976,661],'PlazaE');
  local('勤园食堂北路','QyCafeN',['QyCafeE',1108,639]);
  local('勤园东环路','QyNE',['PostNW',992,573],['PostNE',1023,573],['PostB',1037,593],
    ['PostE',1097,593],['PostSE',1108,604],'QyCafeE',['QySE',1108,696],['QyEastS',1108,782],'CultureNE');
  local('勤园 B 栋北路','PlazaE',['QyB',1006,696],['QyExit',1035,696],['QyC',1064,696],'QySE');
  local('勤园 A 栋南路','QySW',['QyAW',902,747],['QyA',941,747],['QyAS',1035,747]);
  local('勤园 B 栋东路','QyExit','QyAS','QySouth');
  stop('QyD','QYD',939,584.5);stop('QyA','QYA',941,741);
  stop('QyB','QYB',1006,697.5);stop('QyC','QYC',1064,680);
  stop('QyCafe','qin',997,661);
  local('文萃楼西路','EastMainW',['WencuiSW',717,1030]);
  main('精工大道中段','JinggongN',['ArtW',884,904],['WencuiSE',884,1030]);
  local('文体中心东路','CultureNE',['ArtE',1108,904],['GymE',1108,1030]);
  local('文博中心南路','ArtW','ArtE');
  local('文萃楼南路','WencuiSW','WencuiSE','GymE');

  // 良乡东路的跨区通行仅选北理桥以及西北区南门与西南区北门之间的假设连接。
  street('bridge','北理桥（通行待核）','Bridge0',['Bridge1',430,1060],['Bridge2',430,1097],['Bridge3',430,1124]);
  street('gate','明理大道两区门间过街（假设）','NorthGate',['SouthGate',488,1102]);
  local('西南区北环路',['TrackNW',259,1124],['TrackN',346,1124],'Bridge3',['MingS',488,1124],['ScienceN',671,1124]);
  main('明理大道南段','SouthGate','MingS',['QiushiW',488,1198],['LabW',488,1315],
    ['ChuangxinW',488,1342],['TennisE',488,1558],['WestBottom',488,1618]);
  local('疏桐园西侧路','TrackNW',['StE',259,1153],['StD',259,1176],['StC',259,1198],
    ['StB',259,1282],['StA',259,1294],['SouthW',259,1342]);
  local('运动场西路','TrackN',['StSide',346,1153],['SouthCourt',348,1342]);
  local('疏桐园 E 栋南路','StE',['StLeafE',297,1153],'StSide');
  stop('StLeafE','STE',297,1149);stop('StD','STD',264,1176);
  stop('StC','STC',294,1198);stop('StB','STB',294,1282);stop('StA','STA',294,1294);
  main('创新路西段','SouthW','SouthCourt','ChuangxinW',['ChuangxinE',671,1342],['SWGate',680,1342]);
  local('南区食堂西路','SouthW',['PowerW',265,1393],['SouthSW',265,1533],['ZhishanW',265,1618]);
  local('南区食堂东路','SouthCourt',['PowerE',344,1393],['SouthBase',344,1491],['SouthSE',344,1533],['ZhishanE',344,1558],['Boyawest',344,1618]);
  local('配电室南路','PowerW','PowerE');
  local('至善园北路','SouthSW',['ZsB',300,1533],'SouthSE');
  local('博雅园北路','ZhishanE',['ByGate',401,1558],'TennisE');
  local('西南区南环路','ZhishanW',['ZsA',301,1618],'Boyawest','WestBottom',['IndustryE',671,1618]);
  stop('SouthBase','south',325,1491);stop('ZsB','ZSB',300,1536);
  stop('ZsA','ZSA',301,1612);stop('ByGate','BY',401,1585);
  local('西南区东环路','ScienceN',['QiushiE',671,1198],['LabE',671,1315],'ChuangxinE','IndustryE');
  local('求实路西段','QiushiW','QiushiE');
  local('理学楼南路','LabW','LabE');

  // 东南区未设交接点或假设取水点。沿待建设区外围走，不切穿地块。
  street('gate','创新路两区门间过街（假设）','SWGate',['SEGate',704,1342]);
  main('创新路东段','SEGate',['CampusSEW',717,1342],['JinggongS',882,1342],['CampusSEE',1101,1342]);
  local('东南区北环路',['CampusNW',717,1125],['CampusNC',882,1125],['CampusNE',1101,1125]);
  main('精工大道南段','CampusNC',['SELab',882,1196],['SEXin',882,1247],'JinggongS',
    ['SELabS',882,1477],['SEBottom',882,1618]);
  local('东南区西环路','CampusNW',['CrossLab',717,1196],'CampusSEW',['CrossLabS',717,1477],['CampusSW',717,1618]);
  local('东南区东环路','CampusNE',['SEXinE',1101,1247],'CampusSEE',['CampusSE',1101,1618]);
  local('东南区南环路','CampusSW','SEBottom','CampusSE');
  local('前沿交叉科学研究院北路','CrossLab','SELab');
  local('信创楼南路','SEXin','SEXinE');
  local('前沿交叉科学研究院南路','CrossLabS','SELabS');

  const scenarios=[
    {id:'open',name:'全路开放',closed:[],note:'校图上的跨区连接暂按可通行处理，待现场核验。'},
    {id:'lakeWest',name:'北湖西环路',closed:['lakeWest'],note:'西侧中断，比较东侧绕行与跨区支援。'},
    {id:'lakeEast',name:'北湖东环路',closed:['lakeEast'],note:'东侧中断，比较由西侧前往北部宿舍的代价。'},
    {id:'bridge',name:'北理桥',closed:['bridge'],note:'北理桥不可用，仅保留明理大道两门之间的假设过街。'},
    {id:'gateWest',name:'明理大道过街',closed:['gateWest'],note:'西北区与西南区之间暂只保留北理桥。'},
    {id:'gateEast',name:'勤奋路过街',closed:['gateEast'],note:'西北区东门至东北区西门的假设通道中断。'},
    {id:'isolate',name:'北湖两侧同时中断',closed:['lakeWest','lakeEast'],note:'丹枫园和劲松园均与四处库存失去连接。'},
    {id:'dorm',name:'疏桐园 A 接驳',closed:['to_STA'],note:'该楼仅设置一处示意接驳点，需现场核实其他入口。'}
  ];

  // 用每个取水点作源点求无向最短路，同时保留前驱，供逐趟回放。
  const ids=Object.keys(nodes),edgeIds=new Set(edges.map(e=>e.id));
  const supply=depots.map(p=>p.id),targets=dorms.map(d=>d.id);
  const D=targets.length,P=supply.length,R=starts.length,service=(load+handoff)*speed;
  const EPS=1e-7;
  function routesFrom(links,source){
    const remaining=new Set(ids), dist=Object.fromEntries(ids.map(id=>[id,Infinity])), parent={};
    dist[source]=0;
    while(remaining.size){
      let best=Infinity,here;
      for(const id of remaining)if(dist[id]<best){best=dist[id];here=id;}
      if(!here)break;
      remaining.delete(here);
      for(const [next,length] of links[here]){
        if(dist[next]>best+length+EPS){
          dist[next]=best+length;
          parent[next]=here;
        }
      }
    }
    return {dist,toDepot(id){
      if(!Number.isFinite(dist[id]))throw Error('试图连接不可达节点 '+id);
      const route=[id];
      while(id!==source){id=parent[id];route.push(id);}
      return route;
    }};
  }
  function graph(closed){
    const blocked=new Set(closed);
    for(const id of blocked)if(!edgeIds.has(id))throw Error('未知路段 '+id);
    const adj=Object.fromEntries(ids.map(id=>[id,[]]));
    for(const {id,a,b,meters} of edges){
      if(blocked.has(id))continue;
      adj[a].push([b,meters]);adj[b].push([a,meters]);
    }
    return supply.map(id=>routesFrom(adj,id));
  }
  // 一项任务用 p*D+d 编码。表项含空手去库、送至公寓、取货与交接的等效距离。
  const initial=starts.map(id=>D+supply.indexOf(id));
  function travel(trees){
    return [...targets,...supply].map(from=>{
      const row=new Float64Array(D*P);
      for(let p=0;p<P;p++)for(let d=0;d<D;d++){
        row[p*D+d]=trees[p].dist[from]+trees[p].dist[targets[d]]+service;
      }
      return row;
    });
  }
  // 先空闲的配送员先挑选从当前位置经有水的库到楼下合计最短的可行一趟。
  function nearest(cost,counts,demand){
    const left=counts.slice(),todo=demand.slice(),time=starts.map(()=>0),at=initial.slice();
    const plan=starts.map(()=>[]);
    while(true){
      let who=-1;
      for(let i=0;i<R;i++)if(Number.isFinite(time[i])&&(who<0||time[i]<time[who]-EPS))who=i;
      if(who<0)break;
      const row=cost[at[who]];
      let job=-1,best=Infinity;
      for(let d=0;d<D;d++)if(todo[d])for(let p=0;p<P;p++)if(left[p]){
        const t=p*D+d;
        if(row[t]<best-EPS){job=t;best=row[t];}
      }
      if(job<0){time[who]=Infinity;continue;}
      plan[who].push(job);at[who]=job%D;time[who]+=best;
      left[Math.floor(job/D)]--;todo[job%D]=0;
    }
    return plan;
  }
  // 第二个初始分工先安排离有水库最远的需求，逐单给预计最早完成的人。
  // 采用相同的送达楼栋集合，特别是在缺水或某一片区隔离时保持比较口径。
  function distantFirst(cost,counts,baseline){
    const left=counts.slice(),time=starts.map(()=>0),at=initial.slice(),plan=starts.map(()=>[]);
    const list=baseline.flat().map(job=>{
      const d=job%D;
      return {d,dist:Math.min(...counts.map((q,p)=>q?cost[D+p][p*D+d]:Infinity))};
    }).sort((a,b)=>b.dist-a.dist||a.d-b.d);
    for(const {d} of list){
      let best=Infinity,who=-1,job=-1;
      for(let i=0;i<R;i++)for(let p=0;p<P;p++)if(left[p]){
        const t=p*D+d,finish=time[i]+cost[at[i]][t];
        if(finish<best-EPS){best=finish;who=i;job=t;}
      }
      if(who<0)throw Error('缺少可用库存 '+targets[d]);
      plan[who].push(job);at[who]=d;time[who]=best;left[Math.floor(job/D)]--;
    }
    return plan;
  }
  function better(max,total,sq,b){
    if(Math.abs(max-b.max)>EPS)return max<b.max;
    if(Math.abs(total-b.total)>EPS)return total<b.total;
    return sq<b.sq-EPS;
  }
  // 两个初始分工分别做局部搜索。移动一趟、交换两趟、互换取货库、换用剩余库存。
  // 只接受严格改进，优先最晚完成，再比总路程和各人用时平方和。非全局最优证明。
  function improve(seed,cost,counts){
    function score(plan){
      let max=0,total=0,sq=0;
      for(let i=0;i<R;i++){
        let pos=initial[i],t=0;
        const route=plan[i];
        for(let j=0;j<route.length;j++){
          const job=route[j];
          t+=cost[pos][job];pos=job%D;
        }
        if(!Number.isFinite(t))return;
        if(t>max)max=t;
        total+=t;sq+=t*t;
      }
      if(!best||better(max,total,sq,best))best={max,total,sq,plan:plan.map(r=>r.slice())};
    }
    let best;
    score(seed);
    for(let iteration=0;iteration<32;iteration++){
      const previous=best,plan=previous.plan.map(a=>a.slice()),left=counts.slice();
      for(const route of plan)for(const t of route)left[Math.floor(t/D)]--;
      for(let a=0;a<R;a++)for(let i=0;i<plan[a].length;i++){
        const ra=plan[a],u=ra[i];
        // 允许改派给任何人，也允许同一人调整顺序。
        ra.splice(i,1);
        for(let b=0;b<R;b++){
          const rb=plan[b];
          for(let j=0;j<=rb.length;j++){
            if(a===b&&i===j)continue;
            rb.splice(j,0,u);score(plan);rb.splice(j,1);
          }
        }
        ra.splice(i,0,u);
        for(let p=0;p<P;p++)if(left[p]&&Math.floor(u/D)!==p){
          ra[i]=p*D+u%D;score(plan);ra[i]=u;
        }
        for(let b=a;b<R;b++){
          const rb=plan[b];
          for(let j=b===a?i+1:0;j<rb.length;j++){
            const v=rb[j];
            ra[i]=v;rb[j]=u;score(plan);
            if(Math.floor(v/D)!==Math.floor(u/D)){
              ra[i]=v-v%D+u%D;rb[j]=u-u%D+v%D;score(plan);
              ra[i]=u-u%D+v%D;rb[j]=v-v%D+u%D;score(plan);
            }
            ra[i]=u;rb[j]=v;
          }
        }
      }
      if(previous===best)break;
    }
    return best;
  }
  function detail(plan,trees,demand,counts){
    let meters=0;
    const times=targets.map(()=>null);
    const routes=plan.map((jobs,i)=>{
      let from=starts[i],clock=0;
      return jobs.map(job=>{
        const p=Math.floor(job/D),d=job%D,depot=supply[p],dorm=targets[d];
        const tree=trees[p],back=tree.toDepot(from),out=tree.toDepot(dorm).reverse();
        const start=clock,pickup=start+tree.dist[from]/speed;
        const length=tree.dist[from]+tree.dist[dorm];
        clock=pickup+load+tree.dist[dorm]/speed+handoff;
        const task={from,depot,dorm,start,pickup,finish:clock,meters:length,
          path:back.concat(out.slice(1)),pickupIndex:back.length-1};
        times[d]=clock;meters+=length;from=dorm;
        return task;
      });
    });
    const missed=targets.filter((id,d)=>demand[d]&&times[d]==null);
    const unreachable=missed.filter(id=>trees.every(t=>!Number.isFinite(t.dist[id])));
    const reasons=targets.map((id,d)=>{
      if(!demand[d]||times[d]!=null)return null;
      if(unreachable.includes(id))return '道路不通';
      const cap=trees.reduce((n,t,p)=>n+(Number.isFinite(t.dist[id])?counts[p]:0),0);
      return cap<counts.reduce((a,b)=>a+b,0)?'分区缺水':'库存不足';
    });
    const served=times.filter(t=>t!=null);
    const last=served.length&&!missed.length?Math.max(...served):null;
    // end 仅是动画时间轴长度。无任务时保持从 0 开始，未达时刻和全体送齐时刻仍为 null。
    return {routes,times,meters,last,missed,reasons,unreachable,starts:starts.slice(),
      end:served.length?Math.max(...served):0,covered:served.length};
  }
  function solve(options={}){
    const {closed=[],stock:counts=stock,demand=targets.map(()=>1)}=options;
    if(!Array.isArray(counts)||counts.length!==P||!counts.every(v=>Number.isSafeInteger(v)&&v>=0))
      throw Error('每处储备点须填写非负整数批数');
    if(!Array.isArray(demand)||demand.length!==D||!demand.every(v=>v===0||v===1))
      throw Error('各楼首批需求为 0 或 1');
    const trees=graph(closed),cost=travel(trees),baseline=nearest(cost,counts,demand);
    const a=improve(baseline,cost,counts),b=improve(distantFirst(cost,counts,baseline),cost,counts);
    const chosen=better(b.max,b.total,b.sq,a)?b:a;
    return [detail(baseline,trees,demand,counts),detail(chosen.plan,trees,demand,counts)];
  }
  const Network={nodes,edges,dorms,depots,scale,starts,stock,speed,load,handoff,height,scenarios,solve};
  host.Network=Network;
  if(typeof module!=='undefined')module.exports=Network;
})(globalThis);

;
/* src/terrain.js */
/* 良乡校区平面图坐标，北为 -Z。地表、庭院与植被单独绘制。
   校图只支持示意定位。步行网络取 Network，以下景观小径不参与寻路。 */
globalThis.makeCampusTerrain=function(T,A,root,tools){
  'use strict';
  const {box,cyl,rod,tree,random}=tools;
  const X=193,Z=193,W=976,H=1480,S=2.5, tau=2*Math.PI;
  const canvas=document.createElement('canvas');
  canvas.width=W*S; canvas.height=H*S;
  const c=canvas.getContext('2d',{alpha:false});
  c.scale(S,S); c.translate(-X,-Z);
  c.lineCap='round';c.lineJoin='round';
  function round(x,y,w,h,r){
    if(c.roundRect)return c.roundRect(x,y,w,h,r);
    const a=Math.min(w/2,h/2,r);
    c.moveTo(x+a,y);c.arcTo(x+w,y,x+w,y+h,a);c.arcTo(x+w,y+h,x,y+h,a);
    c.arcTo(x,y+h,x,y,a);c.arcTo(x,y,x+w,y,a);c.closePath();
  }
  function rect(x,z,w,d,color,r=0){
    c.fillStyle=color;
    if(r){c.beginPath();round(x,z,w,d,r);c.fill();}
    else c.fillRect(x,z,w,d);
  }
  function path(points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  }
  function fill(color){c.fillStyle=color;c.fill();}
  function stroke(color,width,dashes=[]){
    c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dashes);c.stroke();c.setLineDash([]);
  }
  function line(p,color,w,dashes){path(p);stroke(color,w,dashes);}
  function disk(x,z,r,color,rz=r){
    c.beginPath();c.ellipse(x,z,r,rz,0,0,tau);fill(color);
  }
  function arc(x,z,r,a,b,color,w){
    c.beginPath();c.arc(x,z,r,a,b);stroke(color,w);
  }
  const grass='#a6c588',pave='#e5dfcd',walk='#eee7d5',asphalt='#9fa8ae',milk='#fff8e7';
  const N=globalThis.Network||A.network;
  const lanes=N?.edges.filter(e=>e.kind!=='bridge').map(e=>({p:[...N.nodes[e.a],...N.nodes[e.b]],w:e.width||5,k:e.kind}))||[];
  // 连续铺装。区外街道和入口仅作背景。
  rect(X,Z,W,H,'#d4dfc2');
  for(const p of [
    [221,193,221,1673],[1140,462,1140,1650],[194,1078,1140,1078],
    [194,1649,1169,1649],[193,223,576,223,677,257,1140,454,1169,454],
    [693,263,693,1643],[697,481,1128,585]
  ]){
    line(p,'#f0eadb',30);line(p,'#a0a8aa',22);
    line(p,'#f3d490',.64);line(p,'#eceada',.35,[4,5]);
  }
  const perimeters=[
    [237,244,301,244,314,236,525,236,571,239,617,250,680,278,682,1056,239,1056,237,1012,237,244],
    [702,493,718,489,1109,588,1119,601,1119,1056,705,1056,702,493],
    [237,1103,680,1100,680,1626,238,1626,237,1103],
    [706,1100,1104,1100,1115,1164,1114,1626,702,1626,706,1100],
    [702,300,719,291,1120,463,1120,580,702,464,702,300]
  ];
  for(const p of perimeters){path(p);fill(grass);stroke('#f4eee1',1.7);}
  for(const [x,z,w,d,col] of [
    [265,261,214,74,'#b7ca8b'],[268,492,394,95,'#a1bf7a'],[270,598,388,152,'#90b779'],
    [269,780,211,244,'#9ebe82'],[496,776,171,251,'#a6bd80'],[717,781,153,250,pave],
    [717,1127,154,69,'#9fbf82'],[347,1132,131,198,pave],[361,1352,108,104,pave],
    [722,1199,151,138,'#dad2a2'],[887,1259,207,211,'#ded7aa'],[887,1481,207,133,'#d5d2a0'],
    [719,1370,146,93,pave],[910,943,189,79,pave],[919,803,182,94,pave],
    [905,603,61,85,'#d3c6ad'],[801,598,46,92,pave],[510,511,71,65,pave]
  ]) rect(x,z,w,d,col,5);
  for(let i=0;i<26000;i++){
    const x=237+random()*880,z=236+random()*1388;
    disk(x,z,.24+random()*1.1,i%2?'#6a89560f':'#fff8c31a');
  }
  // 地标附属广场和步道。
  for(const [x,z,w,h] of [
    [380,873,101,74],[501,864,162,87],[268,867,89,87],[572,1138,86,57],
    [710,794,159,228],[939,876,152,28],[893,1149,193,81],[719,605,60,83],
    [911,587,65,12],[982,642,51,54],[381,1036,78,19],[380,1103,84,16],
    [351,1518,114,90],[506,1545,122,60],[370,1125,109,26]
  ]) rect(x,z,w,h,pave,2);
  const paths=[
    [267,520,377,520,382,524,382,585],[304,481,304,553,382,553],[325,552,358,521],
    [278,593,655,593],[327,593,327,691,371,691,372,742,419,742,452,723,511,723],
    [266,631,321,631,321,693,271,693],[268,697,305,697,336,725,372,725],
    [398,593,400,611,383,638],[389,692,392,738,416,738,417,707],
    [644,598,664,618,664,724,646,740,598,747,552,747,519,729,491,728],
    [454,744,473,732,489,729,489,768],[341,812,377,864,477,884],
    [269,824,301,814,376,814],[269,866,304,856,374,856],[269,958,305,968,376,968],
    [269,997,303,1007,376,1007],[278,922,414,922,494,922],[383,860,413,914,383,954],
    [382,867,420,921,480,895],[380,952,421,922,481,946],[425,923,432,953],
    [898,546,913,548,961,558,1108,594],[981,591,1045,592,1057,608],
    [724,595,871,595],[724,695,864,695],[752,553,752,718],[1018,801,1018,939],
    [902,825,892,876,912,932,895,1011],[941,905,941,941],[1015,931,1015,945],
    [1067,906,1067,945],[730,284,726,359,742,411,736,452,762,476],
    [717,294,746,329,754,395,778,433,820,461,882,489,971,519,1118,525],
    [849,349,858,378,942,417,978,461,1007,474,1070,465,1104,484],
    [265,1166,343,1166],[265,1203,343,1203],[266,1251,338,1251],[265,1288,340,1288],
    [494,1140,497,1323],[506,1199,670,1199],[587,1199,587,1329],[494,1317,657,1317],
    [337,1489,450,1489,476,1519],[339,1539,383,1534,428,1511,483,1518],
    [325,1429,325,1460,283,1460],[395,1461,395,1491],[462,1447,462,1490],
    [495,1490,522,1493,577,1459],[559,1545,559,1491,593,1491],
    [739,1484,862,1484],[749,1382,749,1487],[829,1391,829,1443],
    [901,1218,1077,1218],[976,1189,976,1244],[888,1477,1110,1477]
  ];
  for(const p of paths) line(p,walk,3.25);
  // 湖泊。岸线和远处公园溪流使用平滑曲线，与用于配送的道路分开。
  const lake=()=>{
    c.beginPath();c.moveTo(323,644);
    c.bezierCurveTo(342,628,379,651,402,622);
    c.bezierCurveTo(420,600,454,617,475,619);
    c.bezierCurveTo(519,620,555,598,605,622);
    c.bezierCurveTo(660,624,636,663,637,685);
    c.bezierCurveTo(629,727,652,742,612,739);
    c.bezierCurveTo(553,744,554,711,510,707);
    c.bezierCurveTo(463,696,424,728,406,699);
    c.bezierCurveTo(390,666,356,702,323,661);
    c.closePath();
  };
  const stream=()=>{c.beginPath();c.moveTo(770,315);c.bezierCurveTo(740,451,891,517,1118,504);};
  stream();stroke('#d8dbad',20);stroke('#4ea9ab',16);stroke('#83d0cc',10);
  lake();stroke('#ece5ce',5.5);stroke('#427f77',2.5);
  const water=c.createLinearGradient(370,603,420,742);
  water.addColorStop(0,'#75c9c0');water.addColorStop(.48,'#399eac');water.addColorStop(1,'#71c9c1');
  fill(water);
  c.save();c.clip();
  for(let j=0;j<850;j++){
    const x=320+random()*330,z=602+random()*140;
    line([x,z,x+random()*7,z-.36],'#dcffff5c',.33+random()*.48);
  }
  c.restore();
  for(const [x,z,rx,rz] of [[581,666,22,15],[502,659,7,5],[514,696,13,9],[368,678,12,5]]){
    disk(x,z,rx+1.5,'#ccdec0',rz+1);disk(x,z,rx,'#81b16d',rz);
  }
  function field(x,z,w,d){
    rect(x,z,w,d,'#5fab76');
    for(let i=0;i<12;i+=2) rect(x,z+i*d/12,w,d/12,'#63b981');
    const lw=Math.max(.38,w*.008);
    line([x,z,x+w,z,x+w,z+d,x,z+d,x,z],milk,lw);
    line([x,z+d/2,x+w,z+d/2],milk,lw);
    arc(x+w/2,z+d/2,w*.138,0,tau,milk,lw);disk(x+w/2,z+d/2,lw,milk);
    for(const s of [-1,1]){
      const y=z+(s<0?0:d);
      for(const [dw,dd] of [[.58,.15],[.26,.054]])
        line([x+w*(.5-dw/2),y,x+w*(.5-dw/2),y-s*d*dd,x+w*(.5+dw/2),y-s*d*dd,x+w*(.5+dw/2),y],milk,lw);
      const a=w*.109, h=a*.34;
      for(const f of [-1,1])box(x+w/2+f*a*.5,h/2,y,.30,h,.30,'#f5f8eb');
      box(x+w/2,h,y,a,.28,.25,'#f5f8eb');
      for(let j=-2;j<=2;j++)box(x+w/2+j*a/5,h*.5,y+s*.57,.08,h,.09,'#d3dfdd');
    }
  }
  // 疏桐园东侧田径场。弯道、分道线、发令区及看台。
  rect(374,1141,93,178,'#be614a',46.3);
  for(let i=0;i<7;i++){
    const o=.7+i*1.44;
    c.beginPath();round(374+o,1141+o,93-2*o,178-2*o,46.3-o);
    stroke('#ffe7cf',.41);
    line([374+o,1157,374+o,1304],'#ffe7cf',.36);
  }
  rect(383.5,1150,74,160,'#ce7b61',36.8);
  line([374,1277,383,1277],milk,1);
  field(387,1175,67,109);
  rect(803,600,42,88,'#b96d5a',5);field(818,605,19,31);
  function court(x,z,w,d,kind){
    const hoop=kind===0;
    rect(x-.8,z-.8,w+1.6,d+1.6,'#508b8d',.8);
    rect(x,z,w,d,hoop?'#cc8062':kind===1?'#6298be':'#4eaba3');
    line([x,z,x+w,z,x+w,z+d,x,z+d,x,z],milk,.36);
    line([x,z+d/2,x+w,z+d/2],milk,.4);
    if(hoop){
      arc(x+w/2,z+d/2,w*.122,0,tau,milk,.34);
      for(const s of [-1,1]){
        const y=z+(s<0?0:d),cy=y-s*d*.18;
        rect(x+w*.33,Math.min(cy,y),w*.34,d*.18,'#599399');
        line([x+w*.33,y,x+w*.33,cy,x+w*.67,cy,x+w*.67,y],milk,.32);
        arc(x+w*.5,cy,w*.118,0,tau,milk,.31);
        arc(x+w*.5,y,w*.46,s<0?0:Math.PI,s<0?Math.PI:tau,milk,.31);
        box(x+w*.5,1.40,y,.2,2.8,.25,'#1b6975');
        box(x+w*.5,2.95,y-s*.3,1.64,.98,.16,'#f4ecd7');
        box(x+w*.5,2.57,y-s*.68,.58,.12,.59,'#e5552e');
      }
    }else{
      for(const k of [.13,.87])line([x+w*k,z,x+w*k,z+d],milk,.31);
      for(const k of [.24,.76])line([x+w*.13,z+d*k,x+w*.87,z+d*k],milk,.32);
      line([x+w*.5,z+.24*d,x+w*.5,z+.76*d],milk,.31);
      box(x+w*.5,.57,z+d*.5,w,.95,.13,'#54808a');
      box(x+w*.5,1.07,z+d*.5,w,.086,.15,'#e5efe3');
    }
  }
  for(const x of [809,824])court(x,654,12.8,26,0);
  for(const z of [606,624])court(808,z,6.2,11.8,2);
  for(const x of [509,528,547,566])for(const z of [516,545])court(x,z,12,24,0);
  for(const x of [397,415,433,451])court(x,1354,13,25,0);
  for(const x of [433,451])for(const z of [1383,1412])court(x,z,13,25,0);
  for(const x of [359,378,396,415])court(x,1431,13,24,1);
  for(const x of [359,415])court(x,1398,13,25,1);
  for(const x of [433,452])court(x,1442,11,14,2);
  court(363,1356,19,33,0);
  // 叠绘图上的内部街道与调度线网。按路宽分层，交叉口保持开放。
  const add=(p,w=6,k='local')=>{for(let i=0;i+3<p.length;i+=2)lanes.push({p:p.slice(i,i+4),w,k});};
  // 其余骨干道路已按 Network 铺设，不在北湖上补画贯通的明理大道。
  add([902,590,902,696],4.4);
  add([976,720,976,747],3);
  add([376,914,376,954],3.1);
  for(const {p,w} of lanes)line(p,'#ebe7da',w+2.3);
  for(const {p,w,k} of lanes)line(p,k==='access'?'#e3dbc6':w<5?'#d2cfc5':asphalt,w);
  for(const {p,w,k} of lanes)if(k==='main'&&w>7)line(p,'#f5f3de',.47,[4,4]);
  for(const [x,z] of [[487,344],[487,475],[487,766],[487,1030],[486,1340],[886,766],[879,1340]]){
    for(let k=0;k<6;k++)for(const s of [-1,1]){
      rect(x-4+k*1.4,z+s*8-1.2,.73,2.4,'#f2efe1');
      rect(x+s*8-1.2,z-4+k*1.4,2.4,.73,'#f2efe1');
    }
  }

  // 沿校园边界留出各校门及北理桥，围墙其余段连续衔接。
  const openings=[[487,1056],[487,1100],[487,1626],[430,1056],[430,1100],[682,768],[702,768],
    [682,1340],[702,1340],[681,473],[1117,782],[881,1625],[887,1056],[942,530]];
  for(const p of perimeters){
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,n=Math.ceil(Math.hypot(dx,dz)/7);
      for(let j=0;j<n;j++){
        const a=x+dx*(j+.5)/n,b=z+dz*(j+.5)/n;
        if(openings.some(([gx,gz])=>Math.hypot(a-gx,b-gz)<13)) continue;
        const x0=x+j*dx/n,z0=z+j*dz/n;
        rod(x0,.82,z0,x0+dx/n,.82,z0+dz/n,.64,1.64,'#c8b5a5');
        box(x0,1,z0,1,2,1,'#9c8170');
      }
    }
  }
  // 建筑周边接地阴影。仅作明暗造型，不作为道路或出入口。
  for(const b of A.buildings)for(const [l,t,r,d] of b.parts){
    const x=b.h*.39,z=b.h*.28;
    rect(l-1.2,t-1.2,r-l+2.4,d-t+2.4,'#36453c33',1);
    path([l,t,l+x,t-z,r+x,t-z,r+x,d-z,r,d,l,d]);fill('#253c4e34');
    rect(l,t,r-l,d-t,'#b4b5a8');
  }
  // 采样草地遮罩，仅在有足够退让距离的绿化带布置乔木。
  const mask=document.createElement('canvas');mask.width=W;mask.height=H;
  const m=mask.getContext('2d');m.drawImage(canvas,0,0,W,H);
  const colors=m.getImageData(0,0,W,H).data;
  const cells=new Set();
  function plant(x,z,size){
    const cell=Math.floor(x/5)+240*Math.floor(z/5);
    if(cells.has(cell)||x<241||x>1114||z<239||z>1622)return;
    for(const [dx,dz] of [[0,0],[3,0],[-3,0],[0,-3],[0,3]]){
      const i=((Math.round(z+dz-Z))*W+Math.round(x+dx-X))*4;
      if(colors[i+1]-colors[i]<14||colors[i+1]-colors[i+2]<26)return;
    }
    if((x>342&&x<484&&z>1125&&z<1464)||(x>794&&x<850&&z>598&&z<694)||
       (x>905&&x<971&&z>596&&z<694)||(x>424&&x<436&&z>1028&&z<1129))return;
    cells.add(cell);tree(x,z,size);
    disk(x+.27*size,z-.22*size,size*.62,'#314d3c3b',size*.45);
    disk(x,z,size*.37,'#37553d30');
  }
  for(const x of [255,274,476,498,661,714,864,894,1089,1110]){
    for(let z=271;z<1615;z+=9)plant(x,z,5.1+1.9*random());
  }
  for(const z of [267,332,354,463,485,602,741,781,1020,1044,1115,1208,1330,1350,1466,1490,1546,1614])
    for(let x=268;x<1112;x+=9.6)plant(x,z,4.4+2.8*random());
  for(let i=0;i<3600;i++)plant(241+random()*877,244+random()*1377,3.4+5.1*random());

  // 两个实体下沉空间。勤园 D 栋南侧的活动场与再往南的小广场分开。
  const holes=[[909,605,964,657],[908,665,951,689]];
  const positions=[],uv=[],idx=[];
  function surface(l,t,r,b,h){
    const i=positions.length/3;
    for(const [x,z] of [[l,t],[l,b],[r,b],[r,t]]){
      positions.push(x,h,z);uv.push((x-X)/W,1-(z-Z)/H);
    }
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  let offset=Z;
  for(const [l,t,r,b] of holes){
    surface(X,offset,X+W,t,0);surface(X,t,l,b,0);surface(r,t,X+W,b,0);offset=b;
    const w=r-l,d=b-t,x=(l+r)/2,z=(t+b)/2;
    const court=t===605,level=court?-5.4:-3.5;
    const stone='#c8b4a9',trim='#eee7d7';
    box(x,level-.22,z,w,.44,d,court?'#267f88':'#d2c9b7');
    for(const zz of [t,b])box(x,level/2,zz,w,-level,.55,stone);
    for(const xx of [l,r]){
      box(xx,level/2,z,.55,-level,d,stone);
      for(let j=t+1;j<b;j+=2)box(xx,.45,j,.12,.9,.14,'#546a71');
      box(xx,.95,z,.18,.17,d,'#739599');
      box(xx,level+2.2,z,.63,.1,d,'#897970');
    }
    if(court){
      for(let j=0;j<2;j++)for(let i=0;i<5;i++){
        const cx=915.6+i*9.3,cz=617+j*21;
        box(cx,level+.042,cz,7.2,.083,14.5,'#2868a9');
        for(const a of [-3.3,-2.79,2.79,3.3])box(cx+a,level+.118,cz,.114,.062,13.52,'#f8fcf5');
        for(const a of [-6.7,-5.96,-1.95,0,1.95,5.96,6.7])box(cx,level+.12,cz+a,6.62,.065,.11,'#f8fcf5');
        for(const s of [-1,1])box(cx,level+.118,cz+s*4.3,.112,.06,4.7,'#fffef1');
      }
      for(const zz of [615,625,636,646]){
        box(963.6,level+1.48,zz,.23,2.96,8.7,'#193c4b');
        for(let k=-4;k<5;k+=2)box(963.39,level+1.48,zz+k,.15,3.02,.14,'#b7c8c5');
      }
      for(let i=0;i<8;i++)box(928,level+.34*(i+1),656.2-i*.98,31,.68*(i+1),1.01,'#aa7455');
      for(let i=0;i<20;i++){
        for(const [xx,ww,cc] of [[951,12,trim],[959.1,3.4,'#56616d']])
          box(xx,level+.135*(i+1),647.3+i*.48,ww,.27*(i+1),.5,cc);
      }
      for(const xx of [957.3,960.9])rod(xx,level+1,647,xx,.99,657,.23,.18,'#adbac4');
      for(let i=0;i<4;i++)box(952,level+.83+1.29*i,649+i*2.15,3.5,1.41,1.6,'#b7aca2');
      for(const xx of [920,944])for(const zz of [627,648]){
        cyl(xx,-2.72,zz,.127,5.35,'#d6d5ca');box(xx,-.04,zz,1.76,.43,.45,trim);
      }
    }else{
      for(let i=0;i<13;i++)box(927,level+.135*(i+1),683+i*.46,25,.27*(i+1),.48,'#eddfcd');
      for(let j=0;j<4;j++){
        box(915+j*8,level+1.38,665.5,7.51,2.76,.6,'#366270');
        box(915+j*8,level+1.4,666,.15,2.84,.1,'#dad8cc');
      }
      box(943,-2.1,673,10,2.8,10,'#9e654e');
    }
  }
  surface(X,offset,X+W,Z+H,0);
  const ground=new T.BufferGeometry();
  ground.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  ground.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ground.setIndex(idx);ground.computeVertexNormals();
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const land=new T.Mesh(ground,new T.MeshLambertMaterial({map:tex}));
  land.name='良乡校区 · 街道、绿地与湖岸'; land.receiveShadow=true;
  root.add(land);
  // 下沉空间以外的台座侧壁仅包围轮廓，避免遮住负标高区域。
  box(X+W/2,-6.3,Z+H/2,W,.62,H,'#a5a599');
  for(const x of [X+.35,X+W-.35])box(x,-3,Z+H/2,.7,6,H,'#d4d0bb');
  for(const z of [Z+.35,Z+H-.35])box(X+W/2,-3,z,W,6,.7,'#d4d0bb');
};


;
/* src/panorama.js */
/* 良乡校区建筑与景观模型。平面和高度由 Atlas 提供，地上层数读取 Survey。
 * 未核实的分翼、开间、装饰与次要景观按校图和照片近似，不能用作工程量测。 */
globalThis.makePanorama=function makePanorama(T,Atlas){
  'use strict';
  const root=new T.Group();
  root.name='良乡校区 · 四片区全景';
  const pi=Math.PI,tau=2*pi,C=new T.Color(),q=new T.Quaternion(),pos=new T.Vector3();
  const up=new T.Vector3(0,1,0),size=new T.Vector3();
  const batches={},N=globalThis.Network;
  const matte=new T.MeshLambertMaterial();
  const shell='#f3eee2', white='#fffaf0',slate='#405462',bronze='#956149',steel='#647480';
  let seed=241213;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  function batch(name,geometry,material=matte){
    return batches[name]={name,geometry,material,m:[],col:[],tiles:[]};
  }
  const blocks=batch('体块、檐口与饰面',new T.BoxGeometry());
  const drums=batch('柱廊与曲面',new T.CylinderGeometry(1,1,1,16));
  const caps=batch('圆形屋顶',new T.CylinderGeometry(1,1,1,64));
  const leaves=batch('树冠',new T.IcosahedronGeometry(1,0));
  const pine=batch('松柏',new T.ConeGeometry(1,1,7));
  const pole=batch('乔木主干',new T.CylinderGeometry(.66,1,1,5));
  const gableGeo=new T.BufferGeometry();
  gableGeo.setAttribute('position',new T.Float32BufferAttribute([
    -.5,0,-.5, -.5,0,.5, -.5,1,0, .5,0,-.5, .5,1,0, .5,0,.5
  ],3));gableGeo.computeVertexNormals();
  const gables=batch('静园 · 山墙',gableGeo);
  const matrix=new T.Matrix4();
  function inst(b,x,y,z,w,h,d,color,angle=0){
    if(typeof angle==='number')q.setFromAxisAngle(up,angle);
    matrix.compose(pos.set(x,y,z),q,size.set(w,h,d));
    b.m.push(...matrix.elements);
    C.set(color); b.col.push(C.r,C.g,C.b);
  }
  function box(x,y,z,w,h,d,color,a=0){inst(blocks,x,y,z,w,h,d,color,a);}
  function cyl(x,y,z,r,h,color){inst(r>6?caps:drums,x,y,z,r,h,r,color);}
  function rod(x,y,z,b,v,d,w,h,color){
    const u=b-x,m=v-y,n=d-z,len=Math.hypot(u,m,n);
    if(len<.001)return;
    // A rectangular beam with its local Z axis along the segment.
    q.setFromEuler(new T.Euler(-Math.asin(m/len),Math.atan2(u,n),0,'YXZ'));
    inst(blocks,(x+b)/2,(y+v)/2,(z+d)/2,w,h,len,color,null);
  }
  function tree(x,z,h){
    const leaf=pick(['#448663','#62995a','#478051','#80a255','#739c51','#9eb954','#4e905f','#438067']);
    inst(pole,x,h*.243,z,h*.044,h*.49,h*.044,'#7a6046');
    if(random()<.18){
      inst(pine,x,h*.65,z,h*.29,h,h*.29,pick(['#347355','#406d54','#43855f']),random()*tau);
    }else{
      inst(leaves,x,h*.68,z,h*.435,h*.45,h*.398,leaf,random()*tau);
      inst(leaves,x+h*.208,h*.67,z+h*.12,h*.297,h*.329,h*.267,leaf,random()*tau);
    }
    if(x>900&&x<1100&&z>535&&z<749&&h>=2.75){
      // 参照新建公寓区景观照片的三脚护树支撑。
      const top=Math.min(1.41,h*.35);
      for(let k=0;k<3;k++){
        const a=k*tau/3;
        rod(x+.78*Math.sin(a),.03,z+.78*Math.cos(a),x,top,z,.085,.085,'#937156');
      }
    }
  }
  function finish(){
    let instances=0;
    for(const b of Object.values(batches)){
      const count=b.col.length/3;
      if(!count)continue;
      const obj=new T.InstancedMesh(b.geometry,b.material,count);
      obj.name=b.name;
      obj.instanceMatrix.array.set(b.m);
      obj.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.col),3);
      if(b.tiles.length)b.geometry.setAttribute('tileCount',new T.InstancedBufferAttribute(new Float32Array(b.tiles),2));
      obj.receiveShadow=true;
      obj.castShadow=b===blocks||b===leaves||b===pine||b===caps;
      root.add(obj);
      instances+=count;
    }
    root.userData={buildings:Atlas.buildings.length,instances,trees:pole.col.length/3,
      model:'校图位置示意',bounds:[193,193,1169,1673],floorPlan};
  }
  makeCampusTerrain(T,Atlas,root,{box,cyl,rod,tree,random});

  // 一种立面共用一张 4 开间 × 1 个地上层的贴图。层数直接决定竖向重复数。
  // 只在没有楼层记录时才按体量估算。局部低翼的位置和窗格尺寸依据校图造型。
  const skins={},floorPlan={},styles={};
  function style(name,family,wall,trim,glass,roof,pitch){
    styles[name]={name,family,wall,trim,glass,roof,pitch};
  }
  style('勤园','aluminium','#d7dce0','#aab2b8','#32495e','#b5bcc0',3.21);
  style('勤园竖窗','recess','#e8e9e6','#acb3b7','#324150','#b5bcc0',3.21);
  style('甘棠','panel','#e8e7df','#a5594b','#374b58','#c2beb9',3.31);
  style('博士后','panel','#eeeae3','#a15847','#364d60','#bbbcb5',3.53);
  style('丹枫','balcony','#e8ded0','#ab604b','#476979','#c2b8ad',3.53);
  style('劲松','panel','#e2e1d9','#a9a8a1','#475968','#c1c2ba',3.49);
  style('静园','balcony','#f0efe9','#a45641','#466272','#626b73',3.45);
  style('疏桐','balcony','#e1dcd0','#b4a995','#3c5669','#bcb9ae',3.44);
  style('至善','panel','#e4e1d8','#8c7870','#405966','#bcbab0',3.48);
  style('博雅','panel','#ece8e0','#984d42','#364d5c','#bfbdb8',3.32);
  style('教学楼','stone','#e5e0d5','#ac9277','#486678','#b5b7b1',3.86);
  style('文萃','limestone','#d8c9b7','#bcae9c','#345059','#bfb8ad',3.68);
  style('幕墙','glass','#5e7381','#c6cacc','#40657a','#b3b7b9',2.8);
  style('实验楼','lab','#d8e0e1','#80929d','#3f6476','#afbfc6',3.78);
  style('食堂','ribbon','#dfd9ce','#b5aa97','#354d5d','#c4c0b8',3.84);
  style('配套','panel','#d9d4c9','#867769','#5a6d73','#bdb6a9',4.31);
  const school={DF:'丹枫',JS:'劲松',JY:'静园',ST:'疏桐',ZS:'至善',BY:'博雅',GT:'甘棠',QY:'勤园',
    PH:'博士后',wc:'文萃',xin:'幕墙',art:'幕墙',library:'幕墙',student:'幕墙',gym:'幕墙',auditorium:'幕墙'};
  function floorsFor(item){
    const data=globalThis.Survey?.[item.id]||{};
    const n=data.floors??item.floors;
    const story=item.kind==='dorm'||item.kind==='postdoc'?3.02:item.kind==='canteen'?4.1:3.68;
    const main=n>0?Math.round(n):Math.max(1,Math.round(item.h/story));
    return item.parts.map((_,i)=>{
      const local=data.partFloors?.[i];
      if(local>0)return Math.round(local);
      // 文萃楼有局部七层，连廊和内院翼的分配为模型推定。
      if(item.id==='wc'&&![0,1,7,15,23,24,25].includes(i))return Math.min(7,main);
      return main;
    });
  }
  function profile(item){
    const id=item.id,data=globalThis.Survey?.[id]||{};
    const def=school[id]||school[id.slice(0,2)]||({lab:'实验楼',canteen:'食堂',other:'配套'})[item.kind]||'教学楼';
    const st=styles[data.facade]||styles[def];
    if(!data.wall&&!data.trim&&!data.glass)return st;
    return {...st,name:st.name+' '+id,wall:data.wall||st.wall,trim:data.trim||st.trim,glass:data.glass||st.glass};
  }
  function facade(st){
    if(skins[st.name]) return skins[st.name];
    const cv=document.createElement('canvas');cv.width=1024;cv.height=256;
    const c=cv.getContext('2d');c.scale(2,2);
    const glass=st.family==='glass',lab=st.family==='lab',
      qin=st.family==='aluminium',balcony=st.family==='balcony',ribbon=st.family==='ribbon';
    const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h);};
    rect(0,0,512,128,st.wall);
    if(!glass){
      for(let x=0;x<512;x+=qin?64:128)rect(x,0,1.45,128,'#37434c42');
      rect(0,0,512,1.7,'#2838445c');
    }
    // 勤园相邻两开间的横向深窗之间有铝板分格和窄竖带。
    const court=st.family==='limestone',recess=st.family==='recess';
    const margin=glass||ribbon?0:qin?5:lab?6:balcony?9:court?20:15;
    const wy=glass?3:qin?32:ribbon?30:lab?19:balcony?11:23;
    const wh=glass?121:qin?57:ribbon?73:lab?74:balcony?104:court?78:66;
    for(let k=0;k<4;k++){
      const x=k*128+margin,w=128-2*margin;
      if(recess){
        rect(9+k*128,0,110,128,'#475765');
        rect(9+k*128,5,110,14,st.wall);
        rect(9+k*128,94,110,34,st.wall);
      }
      const pane=c.createLinearGradient(0,wy,0,wy+wh);
      pane.addColorStop(0,glass?'#9ebac6':qin?'#526577':'#7997a6');
      pane.addColorStop(.57,st.glass);pane.addColorStop(1,['#324757','#506572','#304354','#445663'][k]);
      rect(x-2,wy-3,w+4,wh+6,'#2b3742');
      rect(x,wy,w,wh,pane);
      if(!glass)rect(x,wy,w,wh*.16,'#15253365');
      if(k===1&&!glass&&!ribbon)rect(x+3,wy+3,w*.4,wh*.83,'#f9efde44');
      const trim=court||recess?'#283d44':qin||ribbon?'#52616d':glass?'#aebdc0':'#c8cfcb';
      const panes=qin?[.33,.66]:glass||lab||ribbon?[.25,.5,.75]:[.48];
      for(const u of panes)rect(x+w*u,wy,2.5,wh,trim);
      if(!court)rect(x,wy+wh*.29,w,2,trim);
      if(qin){
        rect(x+w*.69,wy,w*.31,wh,'#222d36');
        for(let j=0;j<10;j++)rect(x+w*.69,wy+j*5.6,w*.31,1.9,'#485965');
      }
      if(qin&&k%2===1)rect(x+w-11,0,19,128,st.wall);
      if(glass||ribbon){
        rect(x,wy,2.6,wh,trim);
        rect(x,wy+wh-4,w,4,st.trim);
      }else if(!court){
        rect(x-3,wy+wh+2,w+6,3,'#f4f2e9');
        rect(x-3,wy+wh+5,w+6,3,'#3944514a');
      }
      if(balcony){
        rect(x-5,5,w+10,12,'#19283088');
        rect(x-5,89,w+10,3,'#d8dfde');
        for(let j=0;j<14;j++)rect(x+j*w/14,90,1.65,28,'#d5d8d1');
        rect(0,119,512,9,st.trim);
      }
    }
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    const mat=new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-1});
    mat.onBeforeCompile=s=>{
      s.vertexShader='attribute vec2 tileCount;\n'+s.vertexShader.replace('#include <uv_vertex>',
        '#include <uv_vertex>\n vMapUv *= tileCount;');
      // 一张贴图内按层、按开间变化玻璃明暗，避免所有窗帘同时重复。
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 bay = floor(vMapUv*vec2(4.,1.));
        float drape = fract(52.982 * fract(dot(bay, vec2(.06711,.00584))));
        float windowMask = smoothstep(.035,.095,diffuseColor.b-diffuseColor.r);
        diffuseColor.rgb += windowMask * (drape*drape*.083-.013)*vec3(.98,.95,.89);`);
    };
    mat.customProgramCacheKey=()=> 'BIT-window-bays-2';
    return skins[st.name]=batch(st.name+' · 窗格',new T.PlaneGeometry(1,1),mat);
  }
  function wall(style,x,z,w,bottom,h,angle,rows,pitch){
    if(w<.65||h<1)return;
    const st=typeof style==='string'?styles[style]:style,b=facade(st);
    inst(b,x,bottom+h/2,z,w,h,1,'#ffffff',angle);
    b.tiles.push(Math.max(1,Math.round(w/(pitch||st.pitch)))/4,rows);
  }
  function sign(text,x,y,z,w,h,color='#ebce8b'){
    const cv=document.createElement('canvas');cv.width=640;cv.height=96;
    const c=cv.getContext('2d');
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
    c.font='bold 76px "Microsoft YaHei",sans-serif';c.fillText(text,320,50,630);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    panel.name=text;panel.position.set(x,y,z);root.add(panel);
  }
  function roof(x,z,y,w,d,house=true,tint='#b9c0bd'){
    box(x,y+.23,z,w+.58,.46,d+.58,'#e7e4db');
    box(x,y+.52,z,w-.88,.17,d-.88,tint);
    for(const k of [-1,1]){
      box(x,y+.64,z+k*(d/2-.12),w,.44,.37,shell);
      box(x+k*(w/2-.12),y+.64,z,.37,.44,d,shell);
    }
    if(w<12||d<9||!house)return;
    const n=Math.min(5,Math.ceil(w/28));
    for(let i=0;i<n;i++){
      const a=x-w*.39+(i+.5)*w*.78/n;
      box(a,y+1.23,z,4.1,1.3,3.1,'#d9d5c7');
      box(a,y+1.98,z,4.51,.25,3.4,'#f3eee3');
      box(a+2.86,y+.93,z,1.14,.69,1.63,'#86959b');
    }
    if(d>17&&w>22&&(Math.floor(x+2*z)%4)!==0){
      let num=Math.min(14,Math.floor(w/5));
      for(let i=0;i<num;i++){
        const xx=x+(i-(num-1)/2)*3.59;
        box(xx,y+.92,z-d*.27,3.31,.23,2.4,'#527080');
        box(xx,y+1.06,z-d*.27,.1,.06,2.4,'#bac4bd');
      }
    }
  }
  function porch(x,z,dir,st,clearance,level){
    const dx=Math.sin(dir),dz=Math.cos(dir),width=5.68;
    const slab=(u,y,v,w,h,d,color)=>box(x+dx*v+u*dz,y,z+dz*v-u*dx,w,h,d,color,dir);
    const e=Math.max(.64,Math.min(2.18,clearance-.42)),h=Math.min(3.52,Math.max(2.56,level-.23));
    slab(0,h*.5,.19,4.35,h,.47,st.glass);
    slab(0,h+.12,e*.46,width,.24,e+.15,st.trim);
    slab(0,h+.31,e*.46,width+.21,.14,e+.28,st.wall);
    for(const i of [-1.96,0,1.96])slab(i,h*.49,.46,.13,h,.13,shell);
    slab(0,h*.76,.44,4.14,.11,.14,shell);
    for(const i of [-1,1])slab(i*.22,h*.42,.55,.061,.64,.07,'#d5b890');
  }
  function doorway(item,st,level){
    if(item.id==='BY'){
      // 博雅园两处入口。门厅位置按主翼和东翼估排，接驳节点仍由路网单独定义。
      for(const [x,z] of [[378,1588.5],[455,1573.3]])porch(x,z,pi,st,3.5,level);
      return;
    }
    const p=N?.nodes[item.id];if(!p)return;
    let distance=Infinity,best;
    for(const [l,t,r,b] of item.parts){
      const x=Math.max(l,Math.min(r,p[0])),z=Math.max(t,Math.min(b,p[1]));
      const v=Math.hypot(p[0]-x,p[1]-z);
      if(v<distance){distance=v;best=[x,z];}
    }
    const [x,z]=best;
    porch(x,z,Math.atan2(p[0]-x,p[1]-z),st,distance,level);
  }
  function skylight(x,z,h,w,d){
    box(x,h+.78,z,w+.91,.37,d+.91,'#909793');
    box(x,h+.99,z,w,.18,d,'#7596a2');
    const n=Math.ceil(w/3.8),m=Math.ceil(d/4.8);
    for(let i=0;i<=n;i++)box(x+(i/n-.5)*w,h+1.11,z,.17,.19,d+.21,'#dedfda');
    for(let i=0;i<=m;i++)box(x,h+1.11,z+(i/m-.5)*d,w+.19,.19,.15,'#dedfda');
  }
  // 与同高或更高的邻翼完全贴合时，不生成两层背靠背的窗和阳台。
  function interior(item,index,rows,side,edge){
    const horizontal=side===0||side===pi,spans=[];
    const [l,t,r,b]=item.parts[index];
    const from=horizontal?l:t,to=horizontal?r:b;
    item.parts.forEach(([x,z,a,c],j)=>{
      if(j===index||floorPlan[item.id][j]<rows)return;
      if(horizontal?z>edge||c<edge:x>edge||a<edge)return;
      spans.push(horizontal?[x,a]:[z,c]);
    });
    let end=from;
    for(const [a,b] of spans.sort((x,z)=>x[0]-z[0])){
      if(a>end+.05)break;
      end=Math.max(end,b);
    }
    return end>=to-.05;
  }
  // 单个楼翼可以整体转向，窗带、屋顶机房和开放阳台始终沿局部轴线对齐。
  function wing(item,st,rows,part,index,angle=0){
    const {id,kind}=item,[l,t,r,b]=part;
    const x=(l+r)/2,z=(t+b)/2,w=r-l,d=b-t,level=item.h/floorPlan[id][0];
    const h=rows*level-(index%4)*.021;
    const dorm=kind==='dorm'||kind==='postdoc',qin=id.startsWith('QY'),gt=id.startsWith('GT');
    const wc=id==='wc',xin=id==='xin',canteen=kind==='canteen';
    const jy=id.startsWith('JY'),stDorm=id.startsWith('ST');
    const co=Math.cos(angle),si=Math.sin(angle);
    const piece=(a,y,k,c,dy,e,color)=>box(x+a*co+k*si,y,z-a*si+k*co,c,dy,e,color,angle);
    piece(0,h/2,0,w,h,d,st.wall);
    piece(0,.29,0,w+.22,.58,d+.22,'#817e75');
    const base=.52,clear=h-base-.53,bay=clear/rows;
    for(const [len,depth,side] of [[w,d,0],[w,d,pi],[d,w,-pi/2],[d,w,pi/2]]){
      if(len<1.8)continue;
      if(!jy&&id!=='teaching'&&item.parts.length>1){
        const edge=side===0?b+.07:side===pi?t-.07:side<0?l-.07:r+.07;
        if(interior(item,index,rows,side,edge))continue;
      }
      const rot=angle+side,nx=Math.sin(rot),nz=Math.cos(rot);
      const xx=x+nx*(depth/2+.085),zz=z+nz*(depth/2+.085);
      const strip=(u,y,v,width,dy,e,color)=>box(xx+u*nz+nx*v,y,zz-u*nx+nz*v,width,dy,e,color,rot);
      const end=dorm&&len<24&&w>d;
      const depthGap=qin&&end?len*.23:.17;
      const skin=qin&&side===pi&&len>=24?styles['勤园竖窗']:st;
      const face=len-2*depthGap;
      const groundGlass=(wc||xin||id==='clinic'||id==='admin')&&rows>1;
      const baseH=groundGlass?Math.min(clear*.59,level*1.19):0;
      if(groundGlass){
        wall('幕墙',xx,zz,face,base,baseH,rot,1,3.91);
        strip(0,base+baseH,-.15,len+.42,.49,1.19,st.wall);
      }
      wall(skin,xx,zz,face,base+baseH,clear-baseH,rot,rows-Number(groundGlass));
      const bays=Math.max(1,Math.round(face/skin.pitch)),module=face/bays;
      if(qin&&end){
        // 山墙窄窗只有一段红色面板，长立面保留灰铝板及其水平分缝。
        for(let j=0;j<rows;j++)
          strip(-face*.24,base+(j+.53)*bay,.085,face*.48,bay*.43,.18,'#a04c41');
        for(let k of [-1,1])strip(k*len*.45,h*.5,.04,.11,h,.12,'#b6bbba');
      }else if(qin){
        const stride=side===pi?1:2;
        for(let j=0;j<=bays;j+=stride){
          const u=(j-bays/2)*module;
          strip(u,h*.5,.075,.51,h,.27,'#ebece9');
          if(j&&j<bays&&j%5===0&&side===pi)
            for(const k of [-1,1])strip(u+.36*k,h*.506,.14,.12,h*.944,.155,'#35444f');
        }
        strip(0,h-.19,.24,len+.52,.41,.81,'#d4d8d7');
      }else if(st.family==='balcony'&&!end&&len>=11&&rows>1){
        // 阳台楼板、栏杆和分户挡板均有真实进深，窗位仍按楼内层数一次铺满。
        for(let j=1;j<rows;j++){
          strip(0,base+j*bay,.48,face,.18,1.13,white);
          if(jy||stDorm)strip(0,base+j*bay+.31,1.03,face,.69,.13,white);
          strip(0,base+j*bay+.88,1.01,face,.095,.105,jy?'#d5cebc':st.trim);
          strip(0,base+j*bay+.39,1.01,face,.075,.085,'#a79e92');
          if(!jy&&!stDorm)for(let k=0;k<bays;k++)
            strip((k+.5-bays/2)*module,base+j*bay+.43,1.01,.075,.85,.084,'#ada899');
        }
        for(let k=0;k<=bays;k++)strip((k-bays/2)*module,base+(clear+bay)*.5,.45,.18,clear-bay,1.12,st.wall);
        if(jy){
          const u=face*.5-2.48;
          // 实景中的砖红楼梯间穿过白色阳台，最外层为楼梯平台和护栏。
          if(index===0||side===0){
            const a=index===0?u:-u;
            strip(a,h*.5,.55,4.93,h+1.1,1.27,st.trim);
            strip(a,h*.48,1.23,3.01,h*.92,.17,'#4b5660');
            for(let j=0;j<rows;j++){
              strip(a,base+j*bay,1.43,4.51,.23,1.34,'#ead9ce');
              strip(a,base+j*bay+.71,2.03,3.97,.085,.09,white);
            }
          }
        }
      }else if((jy||stDorm)&&end){
        for(const s of [-1,1]){
          strip(s*(len*.5-1.67),h*.5,.05,3.51,h,.23,jy?st.trim:st.wall);
          strip(s*1.93,h*.5,.08,.62,h,.3,st.wall);
        }
      }else if(gt||id==='BY'||id.startsWith('PH')){
        const accent=end?Math.max(1.8,len*.22):1.44;
        for(const k of [-1,1]){
          strip(k*(len*.5-accent*.5),h*.5,.092,accent,h,.39,st.trim);
          if(!end)strip(k*(len*.5-accent-1.03),h*.506,.09,1.32,h*.93,.26,'#71828d');
        }
        if(!end)for(let j=1;j<rows;j++)
          strip(0,base+j*bay,.04,len,.15,.21,st.wall);
      }else if(canteen||xin){
        for(let j=1;j<rows;j++){
          const y=groundGlass?base+baseH+(j-1)*(clear-baseH)/(rows-1):base+bay*j;
          strip(0,y,.24,len+.98,canteen?.71:.38,canteen?1.43:.77,st.wall);
        }
        for(let k=0;k<=bays;k+=2)
          strip((k-bays/2)*module,h*.5,.11,xin?.56:.29,h,.55,xin?'#d3d7d6':st.trim);
      }else if(wc){
        for(const k of [-1,1])strip(k*(len/2-.5),h*.5,.03,.96,h,.24,st.wall);
        if(len>30)strip(0,h-.44,.06,len,.71,.35,st.wall);
      }else{
        const n=Math.max(1,Math.round(len/(dorm?21:26)));
        for(let j=0;j<n;j++){
          const u=((j+.5)/n-.5)*len;
          strip(u,h*.5,.09,dorm?1.47:.67,h,.41,st.trim);
          if(dorm)strip(u,h*.51,.32,.82,h*.86,.11,st.glass);
        }
      }
    }
    piece(0,h-.31,0,w+.36,.35,d+.36,st.trim);
    const glassRoof=wc&&Math.min(w,d)>=13&&Math.max(w,d)>25;
    if(jy){
      piece(0,h+.08,0,w+.61,.28,d+2.45,white);
      const rise=2.05;
      inst(gables,x,h+.1,z,w+.08,rise,d+2.37,st.wall,angle);
      for(const s of [-1,1]){
        const t=s*(d/2+1.41);
        rod(x,h+rise+.16,z,x+si*t,h+.16,z+co*t,w+1.12,.25,st.roof);
      }
      piece(0,h+rise+.21,0,w+1.27,.31,.36,'#727c85');
      for(const k of [-1,1])piece(k*w*.22,h+rise+.33,0,1.94,.69,1.28,'#c6c3bb');
    }else{
      roof(x,z,h,w,d,kind!=='other'&&!glassRoof,st.roof);
      if(glassRoof)skylight(x,z,h,w*.57,d*.55);
    }
    if(qin&&w>=45){
      for(const k of [-1,1]){
        const a=x+k*w*.29;
        // 校图北缘两个楼梯间凸口和高于女儿墙的机房。
        if(id==='QYD'){
          box(a,h*.5,t-.57,5.38,h,1.42,st.wall);
          wall('勤园竖窗',a,t-1.35,2.73,base,clear,pi,rows);
        }
        box(a,h+1.57,t+2.22,5.48,2.21,5.17,st.wall);
        box(a,h+2.74,t+2.22,5.88,.26,5.44,st.trim);
        for(let j=0;j<4;j++)box(a,h+1.37+j*.22,t+4.87,3,.14,.18,'#71828a');
      }
    }
  }
  function building(item){
    const {id,parts,h}=item,st=profile(item),plan=floorPlan[id];
    const isJY=id.startsWith('JY');
    const slices=isJY?parts.slice(0,1):id==='teaching'?[...parts.slice(0,2),[622,810,638,834]]:parts;
    slices.forEach((part,i)=>wing(item,st,plan[i],part,i));
    if(isJY){
      const [l,t,,b]=parts[0],dir=(id==='JYA'||id==='JYB')?-1:1;
      const xx=l-11.43,zz=(t+b)/2+dir*3.04;
      wing(item,st,plan[1],[xx-13.125,zz-6.4,xx+13.125,zz+6.4],1,dir*.267);
    }
    if(id==='boiler')for(const x of [1083,1094]){
      cyl(x,10,751,1.61,20,'#c78868');cyl(x,19,751,1.73,1.75,'#ece1cb');
    }
    if(id==='clinic'){
      box(446,h-1.92,837.6,3.7,.93,.39,'#31866d');box(446,h-1.92,837.6,.92,3.67,.41,'#31866d');
    }
    if(id==='teaching')curvedHall(638,834,24.7,23,h*plan[3]/plan[0],plan[3]);
    doorway(item,st,h/plan[0]);
  }
  function curvedHall(x,z,rx,rz,h,rows){
    inst(caps,x,h/2,z,rx,h,rz,'#516979');
    for(let j=0;j<=rows;j++)inst(caps,x,.65+(h-.72)*j/rows,z,rx+.68,.44,rz+.68,shell);
    inst(caps,x,h+.39,z,rx*.89,.54,rz*.89,'#b6bbb2');
    inst(caps,x,h+.91,z,rx*.43,.52,rz*.43,'#71909c');
    for(let i=0;i<22;i++){
      const a=(i+.5)*pi/22;
      const tx=x+rx*Math.sin(a),tz=z+rz*Math.cos(a);
      box(tx,h/2,tz,.66,h,.88,'#d3c4ae',a);
      wall('幕墙',tx+.08*Math.sin(a),tz+.08*Math.cos(a),Math.hypot(rx*Math.cos(a),rz*Math.sin(a))*.139,
        .65,h-.72,a,rows,3);
    }
  }
  function student(b){
    const n=floorPlan[b.id][0];
    box(285.5,b.h*.5,b.z,27,b.h,68,'#d0b89f');
    for(const side of [-1,1])wall('幕墙',285.5,b.z+side*34.1,26,1,b.h-1.4,side===1?0:pi,n);
    wall('教学楼',271.9,b.z,67,1,b.h-1.4,-pi/2,n);
    curvedHall(299,b.z,24,33.8,b.h-.39,n);
    roof(285.5,b.z,b.h,27,68,false);
    box(320,3.72,b.z,11,.72,18,shell);
    for(const s of [-1,1])box(324,1.83,b.z+7*s,.54,3.66,.56,slate);
  }

  // 徐特立图书馆。南立面每翼三跨，中央悬梁下保留向天空打开的凹进空间。
  // 侧面逐层收进，前后两道开间用窄高窗。梁宽、收进量按校图与校图书馆正门照片拟合。
  function library(b){
    const [l,t,r,d]=b.parts[0],h=b.h,mid=(l+r)*.5,n=floorPlan[b.id][0];
    const st=profile(b),stone='#d4cbc0',cap='#dfd7cf',shade='#a49d99',frame='#4d555e';
    const opening=(r-l)*.318,wingW=((r-l)-opening)*.5,span=wingW/3;
    const base=1.06,front=d-1.28,level=(h-base)/n,atriumZ=front-21;
    const backStep=(d-t)*.053;
    box(mid,base/2,b.z,r-l,base,d-t,'#a4978c');
    // 南侧整幅石阶和入口前的二级平台。
    for(let j=0;j<6;j++)box(mid,(6-j)*base/12,d+.28+j*.63,r-l+1.24,(6-j)*base/6,.66,cap);
    for(const s of [-1,1]){
      const inner=mid+s*opening/2,x=inner+s*wingW/2,outer=inner+s*wingW;
      for(let k=0;k<n;k++){
        const back=t+k*backStep,a=base+k*level,y=a+level/2,depth=front-back;
        // 用分层体块构成退台，下层露出的屋面起水平檐口作用。
        box(x,y-.04,(front+back)/2-.66,wingW,level-.08,depth-1.32,stone);
        box(x,a+level-.091,back+backStep/2,wingW+.32,.18,backStep+.43,cap);
        box(x,a+level-.083,(back+front)/2-.74,wingW+.07,.165,depth-1.53,shade);
        wall(st,x,back-.07,wingW-.6,a+.36,level-.76,pi,1,3.17);
        const paneH=level*(k===n-1?.68:.71);
        // 前后立面玻璃后退，窗洞上缘设深色遮阳底和石材挑板。
        const glassZ=front-1.21;
        wall(st,x,glassZ,wingW-.6,y-paneH/2,paneH,0,1,3.86);
        box(x,y+paneH/2+.09,front-.46,wingW,.16,1.69,shade);
        box(x,a+level-.17,front-.56,wingW,k===n-1?.79:.47,1.67,stone);
        box(x,a+level*.124,front-.6,wingW,.245*level,1.62,stone);
        for(let m=0;m<3;m++){
          const cx=x+(m-1)*span;
          for(let j=-3;j<=3;j++)box(cx+j*span/8,y,glassZ+.17,.135,paneH,.38,frame);
          box(cx,y+.15,glassZ+.25,span-1.7,.148,.21,frame);
          if(k===n-1)box(cx,y-.64,glassZ+.47,span-1.27,.24,.73,frame);
        }
        for(const side of [1,-1]){
          const xWall=side>0?outer:inner;
          const run=front-back-3.6,num=Math.max(2,Math.round(run/2.33)),step=run/num;
          for(let j=0;j<num;j++){
            const z=back+1.06+(j+.5)*step;
            if(side<0&&z<atriumZ-2)continue;
            const a=xWall+side*s*.08;
            box(a,y,z,.23,paneH,step*.4,frame);
            box(a+side*s*.126,y-.16,z,.05,paneH-.55,step*.31,k%2?'#586974':'#4c5d6a');
          }
        }
      }
      // 贯通楼层的几根石柱与整幅悬梁齐平。
      for(let j=0;j<=3;j++){
        const u=inner+s*(1+(wingW-2)*j/3);
        box(u,(h+base)*.5,front-.43,j===0||j===3?2.07:1.78,h-base,2.74,stone);
        box(u,(h+base)*.5,front+.97,1.55,h-base,.13,cap);
      }
      for(let j=0;j<=n;j++)box(x,base+j*level,front+.74,wingW,.056,.17,shade);
      const rear=t+(n-1)*backStep,dep=front-rear;
      roof(x,(front+rear)*.5,h,wingW,dep,false,'#b8b5b0');
      skylight(x,(front+rear)*.5,h,wingW*.55,dep*.49);
    }
    const beamH=Math.min(2.47,.62*level);
    box(mid,h-beamH*.5+.24,front-.75,opening+3.61,beamH,3.47,stone);
    box(mid,h+.36,front-.75,r-l+.32,.28,3.63,cap);
    box(mid,h-beamH+.11,front-.68,opening,.21,3.42,shade);
    for(let i=-8;i<=8;i++)box(mid+i*opening/17,h-beamH*.5+.24,front+1.02,.047,beamH,.06,shade);
    // 中庭玻璃屋面低于两翼，南侧玻璃门廊凹入两翼之间。
    const lower=Math.max(1,n-2),height=base+lower*level,z0=t+1;
    box(mid,(height+base)*.5,(z0+atriumZ)/2,opening,height-base,atriumZ-z0,slate);
    for(const s of [-1,1]){
      const f=s>0?atriumZ+.09:z0-.09;
      wall(st,mid,f,opening-.24,base,height-base,s>0?0:pi,lower,3.08);
      for(let j=-7;j<=7;j++)box(mid+j*opening/15,(height+base)*.5,f+s*.14,.21,height-base,.46,frame);
      for(let j=1;j<=lower;j++)box(mid,base+j*level,f+s*.27,opening,.23,.84,frame);
    }
    skylight(mid,(z0+atriumZ)/2,height-.62,opening-1.46,atriumZ-z0-1.68);
    box(mid,base+level,atriumZ+2.08,opening*.89,.46,5.57,shade);
    box(mid,base+level+.49,atriumZ+4.73,opening*.89,.97,.47,frame);
    sign('徐 特 立 图 书 馆',mid,base+level+.52,atriumZ+5.01,12.77,.91);
    for(let j=-3;j<=3;j++){
      box(mid+j*3.01,base+level*.42,atriumZ+.5,2.81,level*.84,.43,'#314658');
      box(mid+j*3.01,base+level*.42,atriumZ+.75,.102,level*.84,.08,'#d0c9bf');
    }
    for(const s of [-1,1])box(mid+s*opening*.41,base+level*.5,atriumZ+3.94,.54,level,.63,frame);
  }
  // 明理大道北侧校门石构。左右柱顶部向内折出，校名沿西侧石柱竖排。
  function libraryGate(x,z){
    const stone='#cbb2a1',edge='#ae9382',gold='#ba914d';
    for(const s of [-1,1]){
      const a=x+10.72*s,dir=-s;
      const outline=new T.Shape();
      outline.moveTo(0,.37);
      for(const [u,y] of [[4.68,.37],[4.68,4.57],[3.93,5.25],[3.93,8.74],[5.01,9.83],
        [5.01,11.47],[0,11.9],[0,.37]])outline.lineTo(u*dir,y);
      const geo=new T.ExtrudeGeometry(outline,{depth:1.69,bevelEnabled:true,bevelThickness:.085,bevelSize:.085,bevelSegments:1});
      const pillar=new T.Mesh(geo,new T.MeshLambertMaterial({color:stone}));
      pillar.name='明理大道校门 · '+(s===1?'东':'西')+'石柱';
      pillar.castShadow=pillar.receiveShadow=true;pillar.position.set(a,0,z-.85);root.add(pillar);
      box(a+dir*2.3,.28,z,5.28,.56,2.58,edge);
      box(a-dir*.42,5.79,z-.71,.63,11.21,1.86,edge);
      rod(a+dir*1.61,7,z+.94,a+dir*4.99,9.83,z+.94,.15,.17,edge);
      if(s>0)continue;
      const cv=document.createElement('canvas');cv.width=192;cv.height=1024;
      const ctx=cv.getContext('2d');ctx.font='bold 134px KaiTi, "Microsoft YaHei", serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      for(const [i,glyph] of [...'北京理工大学'].entries()){
        ctx.fillStyle='#705038';ctx.fillText(glyph,100,90+i*167);
        ctx.fillStyle='#fed678';ctx.fillText(glyph,94,85+i*167);
      }
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
      const name=new T.Mesh(new T.PlaneGeometry(1.34,6.49),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
      name.name='校名石刻';name.position.set(a+1.02,4.64,z+1.005);root.add(name);
      for(const [r,h,c] of [[.75,.95,gold],[.65,1.03,'#176653'],[.37,1.09,'#e5dfce']]){
        q.setFromAxisAngle(new T.Vector3(1,0,0),pi/2);
        inst(drums,a+2.99,7.39,z+h,r,.13,r,c,null);
      }
    }
  }
  function museum(b){
    const [l,t,r,d]=b.parts[0],x=(l+r)/2,z=(t+d)/2,w=r-l,h=b.h;
    const frame='#b5b3af',n=floorPlan[b.id][0],depth=d-t;
    const face=depth*.5-2.84,side=w/2-2.84;
    box(x,h/2,z,w-6,h-2,d-t-6,'#345367');
    for(const s of [-1,1]){
      wall('幕墙',x,z+s*face,w-7,1,h-3,s===1?0:pi,n,3.4);
      wall('幕墙',x+s*side,z,d-t-7,1,h-3,s*pi/2,n,3.4);
      for(let i=0;i<=16;i++){
        const u=l+6+i*(w-12)/16;
        box(u,h/2,z+s*(face+1.1),1.74,h,3.7,shell);
        if(i<16)for(let j=1;j<4;j++)
          box(u+j*(w-12)/64,h/2,z+s*(face+.46),.42,h-4.5,.96,'#8e9394');
      }
      for(let i=0;i<=7;i++){
        const v=t+5+i*(depth-10)/7;
        box(x+s*(side+1.34),h/2,v,3.49,h,1.68,shell);
        if(i<7)for(let j=1;j<4;j++)
          box(x+s*(side+.44),h/2,v+j*(depth-10)/28,.97,h-4.5,.39,'#8f9395');
      }
      for(const side of [-1,1])box(x+s*(w/2-4),h/2,z+side*29,8,h,10,frame);
      box(x,1,z+33*s,w,2,2.17,lightStone);
      box(x,h-1.4,z+(face+1.11)*s,w,2.8,4,frame);
      box(x+s*(side+1.31),h-1.4,z,3.85,2.8,depth,frame);
    }
    if(b.parts[1]){
      const [a,y,c,f]=b.parts[1];
      box((a+c)/2,h*.5,(y+f)/2,c-a,h,f-y,frame);
      wall('幕墙',(a+c)/2,y-.09,c-a-5,1,h-3,pi,n,3.4);
      for(let i=0;i<=8;i++)box(a+2+i*(c-a-4)/8,h*.5,y-.38,1.52,h,.91,shell);
    }
    roof(x,z,h,w,d-t,false);
    for(let k=-4;k<=4;k++){
      box(x+k*16,h+1,z,12,.71,46,'#839497');
      for(let j=-3;j<=3;j++)box(x+k*16,h+1.46,z+j*6.2,12,.27,.33,shell);
    }
    sign('文 博 中 心',x,h-1.31,d+.63,16,2.8);
    for(let j=0;j<7;j++)box(x,.92-.128*j,d+1+j*.8,43,.28,.84,shell);
  }
  function gym(b){
    const [l,t,r,d]=b.parts[0],cx=(l+r)/2,cz=(t+d)/2,H=b.h,n=floorPlan[b.id][0];
    const top=(u,v)=>H*(.62-.35*Math.cos(pi*(1.5*u-.27))+.055*u-.092*v*v);
    const xs=u=>l-6+(r-l+12)*u,zs=v=>cz+v*((d-t)*.5+5.46);
    const pts=[],ids=[];
    for(let a=0;a<=50;a++)for(let b=0;b<=18;b++){
      const u=a/50,v=b/9-1;
      pts.push(xs(u),top(u,v),zs(v));
      if(a&&b){
        const j=a*19+b;ids.push(j-20,j-19,j,j-20,j,j-1);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setIndex(ids);g.computeVertexNormals();
    const roof=new T.Mesh(g,new T.MeshPhongMaterial({color:'#d5dadc',specular:'#8b9ba2',shininess:29,side:T.DoubleSide}));
    roof.name='文化体育中心 · 银色铝合金悬挑屋面';roof.castShadow=roof.receiveShadow=true;root.add(roof);
    // 主体玻璃向内收，屋面两侧挑出，西侧低檐下为开敞柱廊。
    const pitch=(r-l)/42,strip=2.47;
    for(let i=0;i<42;i++){
      const x=l+pitch*(i+.5),u=(x-xs(0))/(xs(1)-xs(0));
      const h=Math.min(top(u-.011,.82),top(u+.011,.82))-.14;
      if(i>6){
        box(x,h/2,cz,pitch+.044,h-.13,d-t-12.46,'#3d5c6f');
        if(h>7)box(x,(h+3.62)/2,cz,pitch+.044,h-3.73,d-t-5.1,'#4f7586');
      }
      for(const s of [-1,1]){
        const edge=cz+s*((d-t)/2-strip);
        if(i>=7&&h>7){
          box(x,h*.5+1.81,edge,.22,h-3.62,.53,'#d8dedf');
          box(x,3.61,edge+s*.44,pitch+.03,.48,2.32,'#dfe4e4');
          for(let j=1;j<n;j++){
            const y=H*.785*j/n;
            if(y<h-1)box(x,y,edge,pitch+.03,.37,1.15,'#c6cdd0');
          }
        }
        if(i%2===0){
          box(x,h*.5,edge+s*2.18,.42,h,.55,'#dde1df');
          if(i>6)box(x,1.83,edge-s*3.47,.23,3.67,.42,steel);
        }
      }
    }
    for(let j=0;j<=12;j++){
      const v=j/6-1;
      for(let i=1;i<=50;i++){
        const a=(i-1)/50,b=i/50,rim=j===0||j===12;
        rod(xs(a),top(a,v),zs(v),xs(b),top(b,v),zs(v),rim?1.09:.13,rim?.97:.17,rim?'#b8c1c5':'#eef1f1');
      }
    }
    for(const u of [0,1])for(let j=-9;j<9;j++){
      const a=j/9,b=(j+1)/9;
      rod(xs(u),top(u,a),zs(a),xs(u),top(u,b),zs(b),.95,.87,'#c5ced2');
    }
    for(const u of [.07,.945])for(let j=-7;j<=7;j++){
      const h=top(u,j/9)-.38,z=zs(j/9);
      if(u>.5)box(xs(u),h/2,z,.83,h,4.22,'#486576');
      if(j%2===0||u>.5)box(xs(u)+(u>.5?.55:-.55),h/2,z,.6,h,.6,white);
    }
    for(let j=0;j<5;j++)box(cx+7,.91-j*.175,d-2+j*.97,61,.29,1.06,lightStone);
    box(cx+7,4.01,d-1.53,65,.56,5.71,'#d5dcde');
    // 西侧的国防文化主题广场保留铺装和边缘绿化。
    for(let j=-3;j<=3;j++)box(963,.062,981+j*7,67,.12,.46,'#ad9780');
    for(let j=-2;j<=2;j++)box(962+8*j,.118,981,.48,.13,52,'#ceb9a7');
  }
  function hall(b){
    const [l,t,r,d]=b.parts[0],x=b.x,z=b.z,h=b.h,radius=Math.min(r-l,d-t)/2;
    const n=floorPlan[b.id][0],count=80;
    cyl(x,h*.5,z,radius,h,'#637f91');
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      const dx=Math.sin(a),dz=Math.cos(a);
      const ux=x+dx*(radius+.17),uz=z+dz*(radius+.17);
      wall('幕墙',ux,uz,radius*tau/count+.05,.55,h-1.16,a,n);
      box(ux+.38*dx,h*.5,uz+.38*dz,.27,h,.91,'#ede4d6',a+.23);
      if(i%4===0)box(ux+.61*dx,h*.5,uz+.61*dz,.46,h,1.48,'#c4b39f',a);
    }
    for(let j=0;j<=n;j++)cyl(x,.55+j*(h-.55)/n,z,radius+1.42,j===n?.81:.29,'#e7d7bf');
    cyl(x,h+.95,z,radius*.74,1.47,'#b3a18c');
    cyl(x,h+1.84,z,radius*.57,.55,'#729eae');
    for(let i=0;i<8;i++)box(x,h+2.17,z,.28,.19,radius*1.15,shell,i*pi/8);
  }
  const lightStone='#dbcfbb';
  for(const item of Atlas.buildings){
    floorPlan[item.id]=floorsFor(item);
    const special={library,gym,art:museum,auditorium:hall,student}[item.id];
    if(special)special(item);
    else building(item);
  }

  // 北理桥的三个坡段与 Network.height 保持一致，桥顶以上留出显示线路的位置。
  const spans=[[1032,0],[1060,5.6],[1097,5.6],[1124,0]];
  for(let i=1;i<spans.length;i++){
    const [a,h]=spans[i-1],[b,k]=spans[i],n=Math.round((b-a)/2.5);
    rod(430,h-.28,a,430,k-.28,b,6.1,.56,'#ede3ce');
    for(const x of [427.1,432.9]){
      rod(x,h+1.02,a,x,k+1.02,b,.22,.26,'#447686');
      rod(x,h+.50,a,x,k+.50,b,.12,.15,'#57979c');
      for(let j=0;j<=n;j++)box(x,h+(k-h)*j/n+.52,a+(b-a)*j/n,.19,1.1,.18,steel);
    }
  }
  for(const s of [-1,1]){
    const x=430+2.85*s;
    for(let j=1;j<=20;j++){
      const p=(j-1)/20,q=j/20;
      const h=f=>6.6+3.7*Math.sin(pi*f);
      rod(x,h(p),1060+37*p,x,h(q),1060+37*q,.52,.53,'#3b8299');
      if(j%2===0)box(x,(h(q)+6.57)/2,1060+37*q,.11,h(q)-6.57,.13,'#f7f0dc');
    }
  }
  for(const z of [1059,1098]){
    cyl(430,2.63,z,1.18,5.26,slate);
    box(430,4.78,z,6,.71,2.1,'#b6c3c4');
  }
  libraryGate(488,1052);
  for(const [x,z,a] of [[488,1106,0],[488,1624,0],[680,768,1],
     [705,768,1],[680,1342,1],[705,1342,1]]){
    for(const s of [-1,1]){
      const xx=x+(a?0:10*s),zz=z+(a?10*s:0);
      box(xx,2.24,zz,5.6,4.48,5.6,'#90674d');
      box(xx,4.62,zz,7,.46,7,'#e6d7be');
      box(xx,2.54,zz+2.87,3.96,1.56,.21,'#527181');
    }
  }
  // 湖上拱桥、栈道、临水亭台。
  for(let i=0;i<19;i++){
    const x=332+i*2.9,u=i/18,y=1.18+4.35*Math.sin(pi*u);
    box(x,y,654,2.98,.7,4.25,'#e8e0c8');
    for(const z of [652.14,655.86]){
      cyl(x,y+.83,z,.22,1.3,'#e5daca');
      if(i){
        const prev=1.18+4.35*Math.sin(pi*(i-1)/18);
        rod(x-2.9,prev+1.46,z,x,y+1.46,z,.28,.32,shell);
      }
    }
  }
  for(const [x,z,a,b] of [[494,631,470,671],[470,671,514,696],[514,696,543,716],[588,625,611,639]]){
    rod(x,.62,z,a,.62,b,3.62,.44,'#b88558');
    const d=Math.hypot(a-x,b-z);
    for(const s of [-1,1]){
      const u=s*(z-b)*1.6/d,v=s*(a-x)*1.6/d;
      rod(x+u,1.86,z+v,a+u,1.86,b+v,.16,.19,'#5a4839');
      for(let i=0;i<d;i+=3)cyl(x+u+i*(a-x)/d,1.18,z+v+i*(b-z)/d,.107,1.48,bronze);
    }
  }
  for(const [x,z] of [[358,613],[598,628],[583,667]]){
    cyl(x,.44,z,6.8,.88,'#dfd0b8');
    for(let i=0;i<8;i++)cyl(x+4.43*Math.cos(i*pi/4),2.79,z+4.43*Math.sin(i*pi/4),.31,4.12,'#993e2b');
    const cone=new T.Mesh(new T.ConeGeometry(7.17,3.4,8),new T.MeshLambertMaterial({color:'#4e6267'}));
    cone.name='临湖凉亭';cone.position.set(x,6.3,z);root.add(cone);
    cyl(x,8.21,z,.37,.92,'#c09851');
  }
  // 步道凉亭、校训石、双喷泉。
  for(const z of [903,919]){
    box(441,.36,z,45,.72,9.48,'#ad9d85');
    box(441,5.68,z,49,.41,11.04,'#65503e');
    box(441,6,z,41,.44,8.5,'#bd996e');
    for(let i=-6;i<=6;i++)for(const s of [-1,1])box(441+i*3.18,3,z+3.4*s,.34,5,.44,'#916240');
  }
  box(520,1.67,912,7,3.33,22,'#8e7160');
  for(const z of [892,935]){
    box(556,.15,z,44,.3,22,'#c9c5b4');
    box(556,.44,z,38,.51,16,'#60b8c2');
    cyl(556,.92,z,6.53,.55,'#e2e1cf');cyl(556,1.25,z,5.84,.24,'#54b6c9');
    cyl(556,2.15,z,1.22,1.84,'#e7ddc2');cyl(556,3,z,3.9,.6,'#fcf5db');
    cyl(556,3.42,z,3.61,.29,'#7bd6dd');cyl(556,5,z,.47,3.66,'#a3e5ec');
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      for(let j=0;j<5;j++){
        const arc=u=>[556+u*5.4*Math.sin(a),4.83+4*u-7.6*u*u,z+u*5.4*Math.cos(a)];
        rod(...arc(j/5),...arc((j+1)/5),.13,.13,'#b3f2f0');
      }
    }
  }
  // 主席台、看台与田径场灯架。
  for(let i=0;i<10;i++){
    box(371.2-i*1.76,(i+1)*.285,1228,1.8,(i+1)*.57,106,lightStone);
    for(let j=0;j<4;j++)box(371.52-i*1.76,(i+1)*.57+.106,1189+j*26,1.12,.23,23.4,i%2?'#477887':'#5e92a9');
  }
  for(const z of [1177,1203,1229,1255,1281]){
    box(354,6.25,z,1.16,12.5,1.1,steel);
    rod(354,12.5,z,370,14.4,z,.6,.55,steel);
  }
  box(361,13.87,1229,18,.65,108,'#e8e7dd');
  for(const x of [371,469])for(const z of [1163,1297]){
    cyl(x,9,z,.32,18,'#c5c5bc');box(x,18.3,z,5.21,2.13,.38,steel);
    for(let k=-2;k<=2;k++)box(x+k,18.38,z+.31,.72,1.37,.32,'#fff8cf');
  }
  // 疏桐园临运动场一侧的方形廊架、攀藤与低篱，跨越接驳支路处留口。
  for(const [a,b] of [[1159,1221],[1233,1313]]){
    const n=Math.round((b-a)/8.13);
    for(const x of [337.7,341.6]){
      box(x,4.42,(a+b)/2,.47,.56,b-a+.48,'#ece3d3');
      box(x,.38,(a+b)/2,.89,.71,b-a+.17,'#638043');
      for(let j=0;j<=n;j++){
        const z=a+j*(b-a)/n;
        box(x,2.19,z,.44,4.39,.44,'#e9e1d4');
        inst(pine,x,1.87,z,.93,4.17,.91,j%2?'#507039':'#537d3c');
        if(x<340)box(339.65,4.42,z,3.93,.56,.45,'#e8dfcd');
      }
    }
  }
  // 文萃首层通廊外侧的庭院灯。
  for(const x of [744,756,768,780,792,804,816,828,840,852]){
    cyl(x,1.82,780.5,.097,3.64,'#65605d');
    cyl(x,3.96,780.5,.33,.69,'#ffd891');
    cyl(x,4.32,780.5,.39,.084,'#736550');
  }
  // 只在较长的主路两侧放置景观路灯，避免侵入道路与楼体。
  for(const edge of N?.edges||[]){
    if(edge.kind!=='main')continue;
    const [x,z]=N.nodes[edge.a],[a,b]=N.nodes[edge.b],dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
    for(let j=14;j<len-10;j+=28){
      const side=j%56===14?1:-1;
      const u=dz/len*side,v=-dx/len*side;
      const tx=x+dx*j/len+u*7.4,tz=z+dz*j/len+v*7.4;
      if(Atlas.buildings.some(obj=>obj.parts.some(([l,t,r,d])=>tx>l-2&&tx<r+2&&tz>t-2&&tz<d+2)))continue;
      if(Object.values(N.nodes).some(p=>Math.hypot(tx-p[0],tz-p[1])<7))continue;
      box(tx,2.47,tz,.18,4.94,.18,steel);
      rod(tx,4.76,tz,tx-1.83*u,5.28,tz-1.83*v,.22,.22,steel);
      box(tx-1.68*u,5.14,tz-1.68*v,.86,.19,.42,'#fff3d5',Math.atan2(-v,u));
    }
  }
  for(const [x,z] of [[346,628],[385,629],[553,739],[337,694],[456,596],[584,597],[978,919],[991,919]]){
    for(const s of [-1,1])box(x+s*1.5,.37,z,.36,.74,.94,steel);
    box(x,.8,z,4,.21,1.11,'#a47447');
    box(x,1.26,z-.53,4,.81,.18,'#b18152');
  }
  // 东区食堂与勤园食堂的门廊、逐层退台。只作外观提示。
  for(const [x,z,w] of [[748,685.8,27],[1013,673.4,14]]){
    box(x,3.69,z,w,.41,2.2,'#bfbfba');
    for(const s of [-1,1])box(x+s*(w/2-1),1.84,z+.63,.33,3.68,.37,shell);
  }
  finish();
  return root;
};

;
/* src/story.js */
/* 帧号是场景时间线上的锚点，目录只显示实际需要观众前进的镜头。 */
globalThis.Story=(()=>{
  const extra={
    9.46:["送齐更快，谁却多等了","先看最后一栋的等待时间，再找因改派而多等的楼。需要优先保障的楼，应另外设定最晚到达时限。",1.8,9,30],
    0.2:["两人怎样送完六箱水","六栋楼各等一箱水，两位骑手每人每趟只能带一箱。先保证不漏送，再让最后收到水的那栋楼少等。",1.65,9,28],
    2.6:["穿过良乡校区","2023 年校区停水，后勤为每栋宿舍的一层供应瓶装水。沿精工大道进入勤园 D 南侧，楼下的下沉球场说明平面图上的空白未必能直接穿过。",3.7,17.8,3],
    4.5:["一条封路消息值多少时间","重度积水是独立的课堂假设。左边奶娃临近阻断才折返，右边蓝色大肥鱼提前得知。两艇同速、同起终点，比较的差异来自消息早晚。小浣熊和灭霸在艇上装卸，装卸不计入航行时间。",2.4,6,27],
    4.84:["就近送，还是一起排","回到地面可通行的情形。拿一条封路举例。上排每次选眼前最近的一趟，下排把两个人的任务放在一起比较。看两人的第一趟和最后一趟发生什么变化。",1.7,11,29],
    10.3:["四个食堂，六人送二十六箱","扩大到全校。26 个交接点各需一箱水。四个食堂按区备货，依次放 10、8、4、4 箱。",3.6,7,21],
    10.45:["全校就近送","沿路网看六人的派送。有人早已完成，有人仍需在两区间往返。",2,2.6,22],
    10.6:["全校一起排","给同样的六个人调整任务和交换顺序。全校方案是启发式改进，无法证明全局最优。",2,2.6,23],
    10.75:["备货放错了怎么办","切到近似均分，看看断路后哪些片区缺水。可打开规划器修改条件。",2,10,24],
    10.9:["没有路的六栋楼","独立压力测试。按区备货，同时封闭北湖两侧环路，北岸六个交接点在模型内不可达。",2.65,9,25]
  };
  const keys=[-2,-1,0,0.2,1,2,2.6,4,4.5,4.84,5,6,7,8,9,9.46,10,10.3,10.45,10.6,10.75,10.9,11];
  const titles=["校园停水了","平均值漏掉了谁","最后一栋等多久","两人怎样送完六箱水","为什么要做暴雨预案","两所大学的送水经历","穿过良乡校区","路断了，骑手知道吗","一条封路消息值多少时间","就近送，还是一起排","先分好六箱水","请老师封一条路","谁空闲谁送最近一趟","把两人的任务一起排","最后一栋少等多久","送齐更快，谁却多等了","每次封一条路，试三十二次","四个食堂，六人送二十六箱","全校就近送","全校一起排","备货放错了怎么办","没有路的六栋楼","下一步，去楼下验证"];
  const idx=n=>keys.indexOf(n),inAtlas=n=>n===2.6||n>10&&n<11;
  // 各镜共用横向画幅。保留亚像素，旋转屏幕只改变画框，不改变相机取景。
  const aspect=16/9;
  function fit(viewWidth,viewHeight){
    const width=Math.min(viewWidth,viewHeight*aspect),height=width/aspect;
    return {width,height,left:(viewWidth-width)/2,top:(viewHeight-height)/2};
  }
  return {keys,idx,inAtlas,extra,titles,aspect,fit};
})();

;
/* src/wide.js */
/* 全校独立实验，保留东北区六楼对照的参数。切换预设后同步求解两种方法。 */
globalThis.makeWide=function(){
  const N=Network,A=Atlas,$=id=>document.getElementById(id);
  const w={method:1,minute:0,playing:false,speed:1,focus:'',hover:'',phase:0,targets:[],stock:N.stock.slice(),
    demand:A.dorms.map(()=>1),closed:[],results:null,scenario:'open',turn:0};
  const view=()=>({x:0,z:0,yaw:0,tilt:0,zoom:1,flat:false});
  const block=n=>n>=10.45&&n<=10.75;
  const tag=id=>A.byId[id]?.name||id,sc=id=>N.scenarios.find(q=>q.id===id);
  const val=v=>v==null?'未齐':v.toFixed(2);
  function run(play=false){
    w.results=N.solve(w);
    w.minute=play?0:w.results[w.method].end;
    w.playing=play&&w.results[w.method].end>0;
    w.turn++;
  }
  function preset(id,play=false){
    w.scenario=id;w.closed=sc(id).closed.slice();run(play);
  }
  function init(){w.demand=A.dorms.map(()=>1);w.stock=N.stock.slice();w.method=1;w.speed=1;w.saved=null;preset('open')}
  init();
  function resetView(){w.focus='';w.view=view();w.hover='';w.targets=[]}
  resetView();
  function enter(n,old){
    resetView();w.playing=false;w.phase=n;
    if(old===10.9&&w.saved){
      Object.assign(w,w.saved);w.saved=null;run();
    }
    if(n===10.3){init()}
    if(n===10.45||n===10.6){
      w.method=n===10.45?0:1;
      if(old<10.3){w.stock=N.stock.slice();w.demand=A.dorms.map(()=>1);w.scenario='open';w.closed=[]}
      run(true);
    }
    if(n===10.75){
      w.method=1;
      if(old!==10.9)preset('gateEast');else run();
    }
    if(n===10.9){
      if(old!==10.9)w.saved={stock:w.stock,demand:w.demand,closed:w.closed,scenario:w.scenario,method:w.method};
      w.method=1;w.demand=A.dorms.map(()=>1);w.stock=N.stock.slice();preset('isolate');
    }
  }
  function act(k){
    if(k==='home')resetView();
    if(k==='flat'){const flat=!w.view.flat;resetView();w.view.flat=flat}
    if(k==='toggle'){if(w.minute>=w.results[w.method].end)w.minute=0;w.playing=!w.playing}
    if(k==='speed')w.speed=w.speed===1?2:w.speed===2?.5:1;
    if(k==='switch'){w.method=1-w.method;run(w.phase!==10.75)}
    if(k==='equal'||k==='zone'){w.stock=k==='zone'?N.stock.slice():[7,7,6,6];run()}
    if(k.startsWith('case-')){resetView();preset(k.slice(5))}
    if(k.startsWith('at-')){const id=k.slice(3);resetView();w.focus=id}
    if(k.startsWith('close-')){
      const id=k.slice(6);
      w.closed=w.closed.includes(id)?w.closed.filter(x=>x!==id):[...w.closed,id];
      w.scenario=N.scenarios.find(s=>s.closed.slice().sort().join()===w.closed.slice().sort().join())?.id||'custom';
      run();
    }
  }
  function advance(dt,music){
    if(!w.playing)return;
    const current=w.results[w.method],before=w.minute;
    const rate=Math.max(2.4,current.end/18)*w.speed;
    w.minute=Math.min(current.end,w.minute+dt*rate);
    if(current.times.some(t=>t!=null&&t>before&&t<=w.minute))music.fx('arrive');
    if(w.minute>=current.end)w.playing=false;
  }
  const btn=(k,label,on=false)=>'<button data-act="w-'+k+'"'+(on?' class="choice"':'')+'>'+label+'</button>';
  const next=(name='下一镜')=>'<button data-act="next">'+name+' →</button>';
  const record='<button data-act="wideData">全校记录</button>';
  function chooser(){
    const items=[...A.dorms,...A.buildings.filter(b=>b.kind==='postdoc'),...A.depots,...A.buildings.filter(b=>['landmark','teaching','lab'].includes(b.kind))];
    return '<select id="campusPlace" aria-label="定位公寓或地标"><option value="">定位公寓或地标</option>'+
      items.map(b=>'<option value="'+b.id+'" '+(b.id===w.focus?'selected':'')+'>'+b.name+'</option>').join('')+'</select>';
  }
  const dock=html=>'<div class="dock campusDock">'+html+'</div>';
  function html(n){
    const r=w.results[w.method];
    const zone=w.stock.join()===N.stock.join();
    const mini=()=>'<div class="stack">'+btn('flat','俯视',w.view.flat)+btn('home','复位')+'</div>';
    if(w.focus)return dock(chooser()+btn('home','返回全景',true)+record+next());
    if(n<3)return dock('<button data-act="tour">重看穿楼</button>'+chooser()+btn('flat','俯视',w.view.flat)+btn('home','复位')+next());
    if(n===10.3)return dock(chooser()+btn('zone','按区备货',zone)+btn('equal','近似均分',w.stock.join()==='7,7,6,6')+record+next('出发'))+mini();
    if(n===10.45||n===10.6){
      return dock('<span id="wclock"></span>分 <span id="wcount"></span><span id="wprogress"><i></i></span>'+btn('toggle',w.playing?'暂停':'播放')+'<input aria-label="全校回放时间" id="wideTime" type="range" min="0" max="'+r.end+'" step="any" value="'+w.minute+'">'+
          btn('speed',w.speed+'×')+btn('switch',w.method?'看就近':'看统筹')+record+next(n===10.45?'换分工':'请选路'))+mini();
    }
    if(n===10.75){
      return dock('<select id="campusCase" aria-label="切换全校路况">'+(w.scenario==='custom'?'<option value="custom">自选路段</option>':'')+
          N.scenarios.map(q=>'<option value="'+q.id+'" '+(q.id===w.scenario?'selected':'')+'>'+q.name+'</option>').join('')+'</select>'+
          btn('zone','按区备货',zone)+btn('equal','近似均分',w.stock.join()==='7,7,6,6')+btn('switch','切换路线')+record+next('北湖断路'))+mini();
    }
    if(n===10.9)return dock(chooser()+record+btn('home','复位')+next());
    return dock(chooser()+record+'<button data-act="sources">核验依据</button>'+next());
  }
  function tick(){
    const r=w.results[w.method],need=w.demand.reduce((a,b)=>a+b,0);
    if(!$('wclock'))return;
    $('wclock').textContent=w.minute.toFixed(2);
    const i=r.times.filter(t=>t!=null&&t<=w.minute).length;
    $('wcount').textContent='已送 '+i+' / '+need+' 处';
    $('wideTime').value=w.minute;$('wprogress').firstChild.style.width=i/Math.max(1,need)*100+'%';
    document.querySelector('[data-act="w-toggle"]').textContent=w.playing?'暂停':w.minute>=r.end?'重播':'播放';
  }
  return Object.assign(w,{init,enter,act,advance,block,html,tick,restore({method,stock,closed,demand}){Object.assign(w,{method,stock,closed,demand,scenario:N.scenarios.find(q=>q.closed.slice().sort().join()===closed.slice().sort().join())?.id||'custom'});run(true)}});
};

;
/* src/national.js */
/* 全校推演记录。仿真、导出和复现实验共用相同的列定义。
 * 显示独立于动画播放位置，不修改已锁定的备货与封路状态。
 */
globalThis.makeCampusRecord=function(s){
  'use strict';
  const N=globalThis.Network;
  const methods=['就近','统筹（启发式）'];
  const labels=Object.fromEntries([...N.depots,...N.dorms,...N.edges].map(v=>[v.id,v.name]));
  const name=id=>labels[id]||id;
  const fmt=t=>t.toFixed(2);
  const last=r=>r.last==null?(r.missed.length?'未齐':'无需求'):fmt(r.last);
  const arrival=(r,i)=>r.times[i]==null?(r.reasons[i]||'无需求'):fmt(r.times[i]);
  const details=r=>r.missed.map(id=>name(id)+'（'+r.reasons[N.dorms.findIndex(d=>d.id===id)]+'）').join('、')||'无';
  const road=closed=>closed.map(id=>name(id)+'〔'+id+'〕').join('、')||'全路开放';
  const who=i=>'配送员 '+(i+1);
  const route=tasks=>tasks.map(t=>name(t.depot)+'→'+name(t.dorm)).join('，')||'无任务';
  const esc=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function table(head,rows){
    return '<table><thead><tr>'+head.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(([title,...cells])=>'<tr><th scope="row">'+esc(title)+'</th>'+
        cells.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function compare(near,team){
    if(!near.covered&&!near.missed.length)return '本轮未选择交接点。';
    if(near.last==null||team.last==null)return '有交接点未收到水。未齐时不把部分完成时间当作全体完成时间。';
    const diff=near.last-team.last;
    if(Math.abs(diff)<1e-7)return '这次就近和统筹在同一时刻送齐。';
    const t=Math.abs(diff)<.005?'不足 0.01':fmt(Math.abs(diff));
    const lastPoint=N.dorms.filter((_,i)=>team.times[i]!=null&&Math.abs(team.times[i]-team.last)<1e-7);
    return '统筹比就近'+(diff>0?'提前':'晚')+' '+t+' 分钟送齐。统筹最后交接的是'+lastPoint.map(d=>d.name).join('、')+'。';
  }
  function html(){
    const {stock,closed,results,method,demand}=s.wide;
    const selected=results[method];
    const prepared=[[10,8,4,4],[7,7,6,6]];
    const rows=prepared.map((vector,i)=>{
      const same=vector.join()===stock.join();
      const plans=same?results:N.solve({stock:vector,closed,demand});
      return [[i?'尽量均分':'分区预置',same?' · 本轮':''].join(''),vector.join(' / '),
        ...plans.flatMap(r=>[r.missed.length,last(r)])];
    });
    return '<h3>全校 26 个公寓交接点 · 课堂仿真</h3>'+
      '<p>道路情况　'+esc(road(closed))+'<br>假设取水点　'+N.depots.map((p,i)=>p.name+' '+stock[i]+' 箱').join('，')+'。</p>'+
      table(['方案','已达（点）','未达（点）','送齐（分）','总行程（米）'],results.map((r,i)=>
        [methods[i],r.covered,r.missed.length,last(r),r.meters.toFixed(1)]))+
      '<p><strong>'+esc(compare(...results))+'</strong></p>'+
      (selected.missed.length?'<p>本轮未送达　'+esc(details(selected))+'</p>':'')+
      '<button type="button" data-campus-record="summary">导出逐点对照 CSV</button>'+
      '<button type="button" data-campus-record="tasks">导出六人逐趟记录 CSV</button>'+
      '<p>导出本轮两种方法的完整计算结果，不受当前播放进度影响。</p>'+
      '<h3>同一封路下，先把 26 箱水放在哪儿？</h3>'+
      table(['备货方式','北 / 南 / 东 / 勤','就近未达','就近用时','统筹未达','统筹用时'],rows)+
      '<p>未达按点计，用时按分钟计。两轮各自先备货，再施加同一封路，六人的出发点保持一致。全校有水也可能因两区不通而出现分区缺水。</p>'+
      '<h3>'+methods[method]+' · 六人分工</h3>'+
      table(['人员','出发点','趟数','结束（分）','每趟取水点 → 交接点'],selected.routes.map((tasks,i)=>
        [who(i),name(N.starts[i]),tasks.length,tasks.length?fmt(tasks[tasks.length-1].finish):'无任务',route(tasks)]))+
      '<h3>首次交接时间 · 分钟</h3>'+
      table(['公寓交接点','校区方位',...methods],N.dorms.map((d,i)=>
        [d.name,d.zone,...results.map(r=>arrival(r,i))]))+
      '<h3>怎样排这六个人的任务</h3>'+
      '<p>每点一箱，每人每趟一箱。六人同时出发，北区、南区食堂各两人，东区、勤园食堂各一人。低速配送暂按每分钟 60 米，取水与交接各 15 秒。空手去取水也算行程，最后一趟不计返程。</p>'+
      '<p><strong>就近</strong>　先空闲的人选择从当前位置经有水的取水点到公寓合计最短的一趟。接单时预留库存。</p>'+
      '<p><strong>统筹</strong>　保持相同的送达点集合，从就近分工和远点优先两种安排出发，调整先后顺序、换人和取水点。优先缩短最长等待，再比总行程。每组最多调整 32 轮，启发式结果不保证全局最优。</p>'+
      '<p>全校实验与东北区六点实验各自计算。交接点按校图公寓标注设置，至善园包含教师周转功能，博雅园按一个交接点计算，博士后公寓仅用于定位。模型不推断居住人数和实际用水量。</p>'+
      '<p>校图每单位暂按 1.16 米估算。北理桥、校门间过街和楼前接驳均为通行假设，不经紧急消防车出入口跨区。取水点、实际通行条件、车速与交接时间待现场核实。</p>';
  }

  function rows(){
    const {stock,closed,results}=s.wide;
    const common=['数据性质','封闭编号','路况',...N.depots.map(p=>p.name+'（箱）'),'派单方法'];
    const summary=[[...common,'已送达点数','未送达点数','未送达原因','送齐（分）','总行程（米）',
      ...N.dorms.map(d=>d.name+'（分）'),...N.starts.map((id,i)=>who(i)+'从'+name(id)+'出发')]];
    const tasks=[[...common,'人员','起点','趟次','本趟出发点','取水点','交接点','开始（分）','到库（分）',
      '取完（分）','到楼（分）','交接完成（分）','本趟行程（米）','取水路径（节点）','送达路径（节点）']];
    results.forEach((r,i)=>{
      const prefix=['全校26个公寓交接点·课堂仿真',closed.join('、')||'无',road(closed),...stock,methods[i]];
      summary.push([...prefix,r.covered,r.missed.length,details(r),last(r),r.meters.toFixed(1),
        ...N.dorms.map((_,j)=>arrival(r,j)),...r.routes.map(route)]);
      r.routes.forEach((list,k)=>{
        const root=[...prefix,who(k),name(N.starts[k])];
        if(!list.length)tasks.push([...root,'无任务',...Array(11).fill('')]);
        list.forEach((t,j)=>tasks.push([...root,j+1,name(t.from),name(t.depot),name(t.dorm),
          fmt(t.start),fmt(t.pickup),fmt(t.pickup+N.load),fmt(t.finish-N.handoff),fmt(t.finish),
          t.meters.toFixed(1),t.path.slice(0,t.pickupIndex+1).join('→'),t.path.slice(t.pickupIndex).join('→')]));
      });
    });
    return {summary,tasks};
  }
  function csv(data){
    return '\uFEFF'+data.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
  }
  function bind(container){
    for(const b of container.querySelectorAll('[data-campus-record]')){
      b.onclick=()=>{
        const key=b.dataset.campusRecord,records=rows()[key];
        const link=document.createElement('a');
        const url=URL.createObjectURL(new Blob([csv(records)],{type:'text/csv;charset=utf-8'}));
        link.href=url;link.download='智援_全校26点_'+(key==='tasks'?'逐趟记录':'逐点对照')+'_'+Date.now()+'.csv';
        document.body.appendChild(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),5000);
      };
    }
  }
  return {html,bind,rows,csv};
};

;
/* src/letters.js */
/* 字体来自当前系统。Canvas 只在首遇字符时用于取得灰度轮廓，
 * 最终是带内孔、前后盖与独立倒角的三维网格，不依赖网络字体或文字贴图。
 * const type=makeLetters(THREE), title=type.line(text,'gold');
 * title.reveal(progress,time);  移除单行时 title.dispose()，销毁整场时 type.dispose()。
 */
globalThis.makeLetters=function makeLetters(T){
  'use strict';
  const N=256,ox=32,oy=192,em=176,thickness=.15,bevel=.006;
  const cv=document.createElement('canvas');cv.width=cv.height=N;
  const ctx=cv.getContext('2d',{willReadFrequently:true});
  ctx.font='800 '+em+'px "Microsoft YaHei","PingFang SC","DengXian","SimHei","Noto Sans CJK SC",sans-serif';
  ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle='#fff';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const cache=new Map(),mats=new Map(),limit=156;
  let closed=false;
  const palette={
    ivory:['#fff8e6','#b0703f','#fff6cf'],
    gold: ['#ffd065','#bb5422','#fff39d'],
    ice:  ['#d7fbff','#17739e','#affbff'],
    red:  ['#ff6250','#962639','#ffbc83'],
    ink:  ['#132e48','#135c73','#68d4dc']
  };
  function material(style){
    if(!Object.prototype.hasOwnProperty.call(palette,style))style='ivory';
    if(mats.has(style))return mats.get(style);
    const [face,side,edge]=palette[style];
    // 在标准材质着色器中单独处理正面。一个字只需一次绘制；
    // 侧壁同时保留现场光、环境补光和随视角移动的窄高光。
    const m=new T.MeshStandardMaterial({color:side,metalness:.21,roughness:.33,
      emissive:side,emissiveIntensity:.26,toneMapped:false,fog:false});
    m.name='字块 · '+style;
    m.customProgramCacheKey=()=> 'relief-letters-1';
    m.onBeforeCompile=s=>{
      s.uniforms.letterFace={value:new T.Color(face)};
      s.uniforms.letterEdge={value:new T.Color(edge)};
      s.vertexShader='varying vec3 letterCoord;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        letterCoord=vec3(normal.z,position.y,position.z);
      `);
      s.fragmentShader='varying vec3 letterCoord;\nuniform vec3 letterFace,letterEdge;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float front=step(.998,letterCoord.x);
        float lip=smoothstep(.04,.86,letterCoord.x);
        vec3 viewRay=normalize(vViewPosition);
        vec3 reflection=reflect(-viewRay,normal);
        float strip=pow(max(0.,dot(reflection,normalize(vec3(-.78,.51,.34)))),22.);
        float studio=.27+.34*max(0.,dot(normal,normalize(vec3(-.60,.78,.33))));
        vec3 wall=outgoingLight+diffuse*studio+letterEdge*strip*.42;
        wall*=.78+.22*smoothstep(-.148,-.076,letterCoord.z);
        vec3 rim=mix(wall,letterEdge,.27+.49*smoothstep(-.75,.85,normal.y));
        vec3 enamel=letterFace*(.93+.07*smoothstep(-.55,.42,letterCoord.y));
        outgoingLight=mix(mix(wall,rim,lip),enamel,front);
        #include <opaque_fragment>
      `);
    };
    mats.set(style,m);
    return m;
  }

  // 每条像素边仅有一个交点，编号为 2*(y*N+x)+方向。
  // 亚像素插值抑制台阶，斜向接触的四交点单元采用双线性鞍点判定。
  const left=new Int32Array(N*N*2),right=new Int32Array(N*N*2),used=[];
  function link(a,b){
    if(left[a]===-1){left[a]=b;used.push(a);}else right[a]=b;
    if(left[b]===-1){left[b]=a;used.push(b);}else right[b]=a;
  }
  function loops(alpha){
    left.fill(-1);used.length=0;
    for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){
      const id=y*N+x, k=id*4+3;
      const a=alpha[k],b=alpha[k+4],d=alpha[k+N*4],e=alpha[k+N*4+4];
      const mask=(a>>7)|((b>>7)<<1)|((e>>7)<<2)|((d>>7)<<3);
      if(!mask||mask===15)continue;
      const n=id*2,w=n+1,r=n+3,s=n+2*N;
      switch(mask){
        case 1:case 14:link(w,n);break;
        case 2:case 13:link(n,r);break;
        case 3:case 12:link(w,r);break;
        case 4:case 11:link(r,s);break;
        case 6:case 9:link(n,s);break;
        case 7:case 8:link(w,s);break;
        default:
          if((a-127.5)*(e-127.5)>(b-127.5)*(d-127.5)){link(n,r);link(w,s);}
          else {link(w,n);link(s,r);}
      }
    }
    const rings=[];
    for(const start of used){
      if(left[start]<0)continue;
      const loop=[];
      let prev=-1,j=start;
      do{
        const id=j>>>1,vertical=j&1,k=id*4+3;
        const t=(127.5-alpha[k])/(alpha[k+(vertical?4*N:4)]-alpha[k]);
        loop.push(new T.Vector2((id%N)+.5+(vertical?0:t),oy-(id>>8)-.5-(vertical?t:0)));
        const next=left[j]===prev?right[j]:left[j];
        left[j]=-1;prev=j;j=next;
      }while(j!==start&&j>=0&&left[j]>=0);
      if(j!==start||loop.length<4)continue;
      const pts=simplify(loop),area=Math.abs(T.ShapeUtils.area(pts));
      if(pts.length>=3&&area>1.15)rings.push({pts,area});
    }
    return rings;
  }
  // 对一条闭合线的两半分别做 Ramer–Douglas–Peucker 简化。
  function simplify(loop){
    const n=loop.length;
    let max=0,split=0;
    for(let i=1;i<n;i++){
      const d=loop[0].distanceToSquared(loop[i]);
      if(d>max){max=d;split=i;}
    }
    const out=[];
    function visit(a,b){
      const p=loop[a], q=loop[b%n],dx=q.x-p.x,dy=q.y-p.y,den=dx*dx+dy*dy||1;
      let best=.48*.48,mid=-1;
      for(let i=a+1;i<b;i++){
        const x=loop[i].x-p.x,y=loop[i].y-p.y,t=clamp((x*dx+y*dy)/den);
        const dist=(x-dx*t)**2+(y-dy*t)**2;
        if(dist>best){best=dist;mid=i;}
      }
      if(mid<0)out.push(p);
      else {visit(a,mid);visit(mid,b);}
    }
    visit(0,split);visit(split,n);
    return out;
  }
  function inside(p,pts){
    let hit=false;
    for(let i=0,j=pts.length-1;i<pts.length;j=i++){
      const a=pts[i],b=pts[j];
      if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;
    }
    return hit;
  }
  function reference(ch,minPx){
    const m=ctx.measureText(ch);
    const a=m.actualBoundingBoxAscent||minPx*.81,d=m.actualBoundingBoxDescent||0;
    return {scale:1/Math.max(minPx,a+d),center:(a-d)/2};
  }
  const han=reference('国',em*.95),latin=reference('0',em*.764);
  function create(ch){
    const ref=/^[\x21-\x7e]$/.test(ch)?latin:han;
    const advance=ctx.measureText(ch).width*ref.scale;
    if(/^\s+$/.test(ch))return {advance};
    ctx.clearRect(0,0,N,N);ctx.fillText(ch,ox,oy);
    const rings=loops(ctx.getImageData(0,0,N,N).data).sort((a,b)=>b.area-a.area);
    if(!rings.length)return {advance};
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for(const ring of rings)for(const p of ring.pts){
      x0=Math.min(p.x,x0);x1=Math.max(p.x,x1);y0=Math.min(p.y,y0);y1=Math.max(p.y,y1);
    }
    const cx=(x0+x1)/2,cy=(y0+y1)/2,shapes=[];
    // 最近包含关系决定奇偶深度。字腔中再次出现的笔画作为新的实心岛。
    for(let i=0;i<rings.length;i++){
      const ring=rings[i],pts=ring.pts;
      for(const p of pts){p.x=(p.x-cx)*ref.scale;p.y=(p.y-cy)*ref.scale;}
      let parent=null;
      for(let k=i-1;k>=0;k--)if(inside(pts[0],rings[k].pts)){parent=rings[k];break;}
      ring.hole=parent?!parent.hole:false;
      if(T.ShapeUtils.isClockWise(pts)===ring.hole)pts.reverse();
      if(ring.hole)parent.shape.holes.push(new T.Path(pts));
      else{ring.shape=new T.Shape(pts);shapes.push(ring.shape);}
    }
    const raw=new T.ExtrudeGeometry(shapes,{
      depth:thickness-2*bevel,steps:1,bevelEnabled:true,
      bevelSegments:2,bevelSize:.0046,bevelThickness:bevel,curveSegments:1
    });
    raw.translate(0,0,-thickness+bevel);
    // 丢弃 UV 和轮廓对象，压缩单位法线。所有笔画合成一个批次。
    const g=new T.BufferGeometry(),src=raw.attributes.normal.array;
    const compressed=new Int8Array(src.length);
    for(let i=0;i<src.length;i++)compressed[i]=Math.round(127*src[i]);
    g.setAttribute('position',raw.attributes.position);
    g.setAttribute('normal',new T.BufferAttribute(compressed,3,true));
    g.computeBoundingBox();g.computeBoundingSphere();raw.dispose();
    const punct=/^[，。！？：；、（）【】“”《》]$/.test(ch);
    const width=punct?Math.min(advance,(x1-x0)*ref.scale+.17):advance;
    return {g,advance:width,mid:punct?width/2:(cx-ox)*ref.scale,lift:(cy-ref.center)*ref.scale,
      refs:0,holes:rings.length-shapes.length};
  }

  // 缓存上限只影响离开最近使用序列的字形。仍在场的字符由各行持有，
  // 最后一个引用释放时再回收，避免切镜头时重建同一个字。
  function get(ch){
    let record=cache.get(ch);
    if(record)cache.delete(ch);
    else record=create(ch);
    cache.set(ch,record);
    if(cache.size>limit){
      const oldest=cache.keys().next().value,r=cache.get(oldest);
      cache.delete(oldest);r.retired=true;
      if(!r.refs)r.g?.dispose();
    }
    return record;
  }
  function line(text,style='ivory'){
    if(closed)throw Error('字形引擎已释放');
    const group=new T.Group(),blocks=[],mat=material(style);
    group.name=String(text);
    let x=0,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(const ch of group.name){
      const record=get(ch);
      if(record.g){
        const {g,lift,mid}=record;
        const xx=x+mid,bb=g.boundingBox;
        minX=Math.min(minX,xx+bb.min.x);maxX=Math.max(maxX,xx+bb.max.x);
        minY=Math.min(minY,lift+bb.min.y);maxY=Math.max(maxY,lift+bb.max.y);
        const mesh=new T.Mesh(g,mat);
        mesh.name=ch;
        mesh.rotation.order='YXZ';
        group.add(mesh);record.refs++;
        blocks.push({mesh,record,xx,yy:lift});
      }
      x+=record.advance+(/^[A-Za-z0-9]$/.test(ch)?.016:.038);
    }
    const count=blocks.length;
    const height=count?maxY-minY:0;
    const zoom=height>.72?1/height:1;
    group.width=count?(maxX-minX)*zoom:Math.max(0,x-.038);
    group.height=height*zoom;
    group.depth=thickness;
    for(let i=0;i<count;i++){
      const b=blocks[i],f=count>1?i/(count-1):0;
      b.x=(b.xx-(maxX+minX)/2)*zoom;
      b.y=(b.yy-(maxY+minY)/2)*zoom;
      b.dir=i%2===0?1:-1;
      b.turn=(i%3-1)*.46+b.dir*.29;
      b.delay=count<2?0:f*.38+.026*Math.sin(f*Math.PI)*b.dir;
    }
    let previous=-1,disposed=false;
    group.reveal=function(progress=1,time=0){
      if(disposed)return group;
      const p=clamp(progress);
      if((p===0||p===1)&&p===previous)return group;
      previous=p;
      for(let i=0;i<count;i++){
        const b=blocks[i],m=b.mesh;
        const u=clamp((p-b.delay)/(count<2?1:.62));
        m.visible=u>0;
        if(u===0)continue;
        if(u===1){
          m.position.set(b.x,b.y,0);m.rotation.set(0,0,0);m.scale.set(zoom,zoom,1);
          continue;
        }
        const drift=Math.sin(time*3.3+i*1.41)*.047*Math.sin(Math.PI*u);
        const flight=(1-u)**3, snap=Math.sin(Math.PI*u)*Math.sin(Math.PI*u*2.1);
        const a=flight+.085*snap,scale=1-flight-.045*snap;
        m.position.set(b.x+b.turn*.37*flight,b.y+b.dir*(.91*a+drift),.59*a+.18*Math.sin(Math.PI*u));
        m.rotation.set(b.dir*1.72*a,b.turn*1.08*a+drift,b.dir*.19*a);
        m.scale.set(zoom*scale,zoom*scale,scale);
      }
      return group;
    };
    group.dispose=function(){
      if(disposed)return;
      disposed=true;group.removeFromParent();group.clear();
      for(const b of blocks)if(!--b.record.refs&&b.record.retired)b.record.g.dispose();
      blocks.length=0;
    };
    return group.reveal(1);
  }
  function dispose(){
    if(closed)return;
    closed=true;
    for(const r of cache.values())r.g?.dispose();
    cache.clear();
    for(const m of mats.values())m.dispose();
    mats.clear();cv.width=cv.height=1;
  }
  return {line,dispose};
};

;
/* src/sculpture.js */
/* 字不是屏幕字幕。原点、字号、倾角、遮挡及倒影都取自所在世界。 */
globalThis.makeSculpture=function(T,state){
  const font=makeLetters(T),pool=new Map(),live=[];
  let time=0,count=0;
  const ease=q=>q<=0?0:q>=1?1:q*q*(3-2*q);
  function frame(p){
    let i=Story.keys.findIndex(n=>n>=p);
    if(i<1)return [p,1];
    const a=Story.keys[i-1],b=Story.keys[i],q=(p-a)/(b-a);
    return q<.5?[a,1-ease(q/.29)]:[b,ease((q-.56)/.44)];
  }
  function begin(t){
    time=t;count++;
    for(const g of live)g.visible=false;
    live.length=0;
    if(pool.size>104)for(const [id,m] of pool){
      if(m.last<count-8){m.group.removeFromParent();m.group.dispose?.();pool.delete(id)}
      if(pool.size<74)break;
    }
  }
  function write(scene,label,style,x,y,z,size,yaw=0,pitch=0,q=1){
    if(!label||q<.002)return;
    let id=scene.uuid+style+label;
    while(pool.get(id)?.last===count)id+='/';
    let row=pool.get(id);
    if(!row){
      const group=font.line(label,style);group.name=label;scene.add(group);
      row={group};pool.set(id,row);
    }
    row.last=count;
    const g=row.group;
    live.push(g);g.visible=true;
    g.rotation.set(-pitch,yaw,0,'YXZ');
    g.position.set(x,y,z);g.scale.setScalar(size);
    g.reveal(q,time);
    return g;
  }
  function sea(scene,p,end){
    const [n,q]=frame(p);
    const k=Math.min(1,Story.aspect/1.74);
    if(!end&&n===0){
      write(scene,'平均 10 分钟','ink',-1.396*k,1.00,-.19,.159*k,.187,.047,q);
      write(scene,'最后一栋','ink',-1.391*k,.566,-.09,.281*k,.16,.105,q);
      write(scene,'却等了 35 分钟','ink',-1.37*k,.176,-.008,.158*k,.126,.089,q);
    }
    if(end&&n===11){
      write(scene,'智援  /  配送规划器','ink',-1.028*k,.804,-.11,.101*k,.21,.032,q);
      write(scene,'先送齐，再少等','ink',-1.037*k,.545,-.13,.173*k,.224,.06,q);
      write(scene,'选楼、填库存、标出封路','ink',-1.036*k,.329,-.071,.067*k,.193,.069,q);
      write(scene,'按 L 看分工、路线和到达时间','ink',-1.031*k,.211,-.057,.068*k,.171,.059,q);
      write(scene,'下一步  到楼下实测路长和交接时间','ink',-1.034*k,.054,-.052,.057*k,.16,.055,q);
    }
  }
  function earth(world,p){
    const [n,q]=frame(p);
    if(n===1){
      const k=Math.min(1,Story.aspect/1.74);
      write(world.scene,'厄尔尼诺','ivory',-1.983*k,.118,-.18,.285*k,.48,.017,q);
      write(world.scene,'赤道太平洋海水异常变暖','gold',-1.93*k,-.194,-.18,.098*k,.39,.044,q);
      write(world.scene,'降雨风险因地而异','ice',-1.94*k,-.369,-.18,.088*k,.39,.044,q);
      write(world.scene,'具体哪条路会断，得看现场','ice',-1.927*k,-.516,-.18,.079*k,.39,.044,q);
    }
    if(n===2){
      write(world.scene,'武汉','ivory',-.104,-.055,1.014,.027,.24,-.16,q);
      write(world.scene,'2016  暴雨中送水送餐','ivory',-.123,-.088,1.012,.012,.24,-.16,q);
      write(world.scene,'良乡','ice',.062,.089,1.011,.026,-.14,.19,q);
      write(world.scene,'2023  校园停水','ice',.063,.06,1.016,.014,-.14,.19,q);
      write(world.scene,'瓶装水送到每栋宿舍一层','gold',.076,.033,1.023,.012,-.14,.19,q);
    }
  }
  function local(world,p,actors,chart,track){
    const [n,progress]=frame(p),C=Campus;
    const [,a,b]=state.results,rez=state.results[state.method],fmt=v=>v==null?'未达':v.toFixed(2);
    const put=(str,x,y,z,h,tilt=.8,yaw=-.07,col='ivory',q=progress)=>write(world,str,col,x,y,z,h,yaw,tilt,q);
    if(n===3){
      put('甘棠园',-164,48,-91,32,.36,-.17);
      put('勤园',26,53,-87,39,.36,-.17,'gold');
    }
    if(n===3.24)put('勤园 D',-6,5,-51,7,.54,0,'ivory');
    if(n===3.47)put('地下入口',.46,-.51,-39.746,.72,0,0,'gold');
    if(n===4&&Math.abs(state.view.yaw)<.363&&state.view.zoom<1.09){
      const [x,z]=C.nodes[C.start];
      put('路断了，谁先知道？',x,8.235,z+2.4,.774,.028,-.02,'ink');
    }
    // 说明区与沙盘处于同一三维空间。手动旋转时退场，让地图可以自由检查。
    const g=state.view,clean=!g.flat&&Math.abs(g.yaw)<.105&&Math.abs(g.tilt)<.085&&Math.abs(g.x)+Math.abs(g.z)<6&&Math.abs(g.zoom-1)<.07;
    if(n>=5&&n<=8&&clean){
      const f=progress*Math.max(0,1-track*4);
      const left=(str,d,h,color='ink')=>{
        const yaw=n===5?-.25:n===6?-.038:-.082,el=n===5?.89:n===6?1.398:1.17;
        const side=-417,tx=-26+side*Math.cos(yaw)-d*Math.sin(yaw)*Math.sin(el);
        const tz=-9-side*Math.sin(yaw)-d*Math.cos(yaw)*Math.sin(el);
        put(str,tx,16+d*Math.cos(el),tz,h,el-.093,yaw,color,f);
      };
      const all=state.stock.reduce((x,y)=>x+y,0),need=state.demand.reduce((x,y)=>x+y,0);
      if(n===5){
        left('先把水放在哪？',140,26);
        left(all+' 箱水   '+need+' 栋楼',83,19);
        left('集中放，还是分开放？',25,15.2);
        left('封路前先锁定库存',-15,15.6);
        left('再算每个人怎么走',-63,17.5);
        left('按 L 打开配送规划器',-114,14);
      }else if(n===6){
        left('哪条路不通？',150,26);
        left(state.closed.length?'已封 '+state.closed.length+' 段路':'道路全开',94,18);
        left('点路封闭，再点重开',52,14.4);
        left('两种分工共用同一批水',18,14.3);
        left('先看能否送齐',-20,18);
        left('就近  '+(a.last==null?'未齐':fmt(a.last)+' 分'),-71,18);
        left('统筹  '+(b.last==null?'未齐':fmt(b.last)+' 分'),-116,18);
      }else{
        const headline=['照清单送','就近派单','统筹派单'][state.method];
        const done=rez.times.filter(v=>v!=null&&v<=state.minute).length;
        left(headline,151,29);
        const example=state.closed.join()==='cross'&&state.stock.join()==='2,1,3'&&need===6;
        if(example&&state.method&&state.minute>=state.total()){
          left(state.method===1?'最后两趟都去勤园':'甲留在勤园送三栋',95,17.6);
          left(state.method===1?'甲送 B 栋，乙送 C 栋':'乙转去甘棠园送两栋',55,15.5);
        }else{
          left(['照楼号依次派送','谁空闲，谁先选','把两人的任务一起排'][state.method],95,17.2);
          left(['先取有库存的水','先取水再送，挑最近的','先求最短路，再比较分工'][state.method],55,14.9);
        }
        left('已送 '+done+' / '+need+' 栋',-18,20);
        left(state.minute>=state.total()?(need===0?'无需求':rez.last==null?'未送齐':'用时 '+fmt(rez.last)+' 分'):'同样的水和路况',-76,17.9);
        left('蓝线是甲   红线是乙',-142,14.6);
      }
    }
    if(n===5){
      actors.dests.forEach((v,i)=>put(C.depots[i].name+' '+state.stock[i],v.x,v.y+28,v.z-6,17,.68,-.11,i===2?'gold':'ivory'));
    }
    if(n>=6&&n<=8){
      chart.bars.forEach(({src:v,name},i)=>{
        const val=rez.times[i],missed=state.demand[i]&&val==null,done=n>6&&val!=null&&val<=state.minute;
        const show=progress*Math.max(0,1-track*3);
        put(name,v.x,v.y+9,v.z,14,1.23,-.025,missed?'red':done?'gold':'ivory',show);
        if(done||missed||!state.demand[i])put(done?fmt(val):missed?'未达':'无需求',v.x,v.y+8,v.z+18,11,1.22,0,missed?'red':'ivory',show);
      });
      if(n===6)for(const {center,e} of actors.lines)if(state.closed.includes(e.id))put('×',center.x,13,center.z,24,1.38,0,'red');
    }
    if(n===9){
      chart.bars.forEach(({name,q,stem},i)=>{
        if(!q)return;
        put(name,q.x,-4,483,6.1,.27,0,'ink');
        if(!state.demand[i])return;
        stem.forEach(({top},j)=>{
          const v=top.position;
          put(fmt(state.results[j+1].times[i]),v.x,v.y+5,v.z,4.7,.18,0,'ink');
        });
      });
      put('就近',-112,119,463,10,.1,.05,'red');put('统筹',-80,119,463,10,.1,.05,'ink');put('分钟',-50,119,463,6.3,.1,0,'ink');
      const gap=(a.last-b.last)*60;
      const msg=!state.demand.some(Boolean)?'无需求':a.last==null||b.last==null?'未送齐':Math.abs(gap)<.001?'同时送齐':(gap>0?'提前':'晚到')+Math.round(Math.abs(gap))+'秒';
      put(msg.length>=4&&msg.endsWith('秒')?'送齐'+msg:msg,60,119,460,12.4,.1,-.11,'ink');
    }
    if(n===10){
      put('统筹都更快吗？',-163,21,401,14.8,.72,-.16,'ink');put('每次封一条路',-163,21,436,17.2,.72,-.16,'ink');put('共试 32 次',-163,21,470,19,.72,-.16,'ink');
      chart.counts.forEach((v,i)=>put(v+[' 次提前',' 次持平',' 次未齐'][i],-163,12,510+31*i,16,.74,-.16,['ink','gold','red'][i]));
    }
  }
  return {frame,write,begin,sea,earth,local};
};

;
/* src/vista.js */
/* 良乡全景。飞行、模型、投影拾取和交接点共用校图坐标。每一段路在模型内挤出。 */
globalThis.makeVista=function(T,s,renderer,camera,tide,look,type){
  const A=Atlas,N=Network,w=s.wide,scene=new T.Scene(),campus=makePanorama(T,A);
  scene.add(campus);
  const sun=new T.DirectionalLight(0xffd2a5,2.6),sky=new T.HemisphereLight(0xe3f3ff,0xefcbb4,1.68);
  sun.position.set(-640,1520,1510);sun.target.position.set(674,0,933);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-995,right:995,top:995,bottom:-995,near:350,far:3400});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00019;sun.shadow.normalBias=.21;
  sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
  scene.add(sun,sun.target,sky);
  scene.fog=new T.FogExp2(0xb6d1df,.00011);
  const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,q)=>a+(b-a)*q;
  const ease=x=>x<0?0:x>1?1:x*x*(3-2*x),step=(a,b,x)=>ease((x-a)/(b-a));
  const node=(id,y=1.2)=>{const [x,z]=N.nodes[id];return V(x,N.height(x,z)+y,z)};
  const aerial=[680,928,2865,1.39,-.045,.645,.448];
  const shots=[
    [2.34,660,985,4850,1.51,.45,.51,.47],
    [2.6,680,928,3040,1.12,-.32,.59,.445],
    [10.16,679,950,4540,.83,-.6,.54,.51],
    [10.3,680,938,3090,1.16,-.146,.64,.438],
    [10.45,...aerial],[10.6,...aerial],[10.75,...aerial],
    [10.9,468,554,966,1.01,-.15,.617,.48],
    [10.96,450,1065,309,.441,.53,.53,.54],
    [10.98,428,1062,154,.29,.03,.5,.53]
  ];
  let pose=aerial,focus=0,focusOn=null,night=0;
  // 一条弧线穿过文萃楼、文博中心和宿舍区。第一段从全景镜位起步，
  // 低空镜头沿精工大道中线走，最后一次右转飞至下沉球场上方。
  const entry=V(680+3040*Math.cos(1.12)*Math.sin(-.32),6+3040*Math.sin(1.12),928+3040*Math.cos(1.12)*Math.cos(-.32));
  const track=new T.CatmullRomCurve3([entry,V(514,916,1686),V(839,151,1196),V(881,36,1025),V(886,14,926),V(884,10,839),V(886,15,762),V(892,23,705),V(923,35,689),V(949,45,711)]);
  const aim=new T.CatmullRomCurve3([V(680,6,928),V(769,7,951),V(886,9,988),V(883,12,887),V(881,14,814),V(887,13,739),V(891,15,687),V(929,10,624),V(940,5,619),V(939,3,631)]);
  function fly(p,t,dt){
    const i=Math.max(1,shots.findIndex(a=>a[0]>=p));
    const a=shots[i-1],b=shots[i],f=step(a[0],b[0],p),arc=Math.sin(f*Math.PI);
    const m=a.map((x,j)=>lerp(x,b[j],f));let [,x,z,d,el,az,u,v]=m;
    d+=Math.min(480,.18*(a[3]+b[3]))*arc;
    el-=.12*arc;az+=Math.sign(b[2]-a[2])*.155*arc;
    if(p>=10.9)az+=.043*Math.sin(t*.27);
    if(p===2.6&&s.trip<=15){
      const u=Math.max(0,Math.min(1,(s.trip-1.875)/13.125));
      const q=Math.min(1,Math.max(0,u-.062*Math.sin(2*Math.PI*u)*(1-u)));
      const a=track.getPoint(q),b=aim.getPoint(q),delta=a.clone().sub(b);
      pose=[b.x,b.y,b.z,delta.length(),Math.asin(delta.y/delta.length()),Math.atan2(delta.x,delta.z),lerp(.59,.5,step(0,.31,q)),lerp(.445,.52,step(0,.42,q))];
      look(...pose);return;
    }
    if(w.focus)focusOn=A.byId[w.focus];
    focus=lerp(focus,w.focus?1:0,1-Math.exp(-dt*5.4));
    if(focus<.001&&!w.focus){focus=0;focusOn=null}
    if(focusOn){
      const b=focusOn,[l,k,r,h]=b.parts[0],gate=b.id==='library';
      x=lerp(x,b.x,focus);z=lerp(z,b.z,focus);d=lerp(d,(gate?207:Math.max(166,(r-l)*1.98,(h-k)*2.25)),focus);
      el=lerp(el,gate?.255:.493,focus);az=lerp(az,(gate?-.165:-.4)+.116*Math.sin(t*.28),focus);u=lerp(u,.5,focus);v=lerp(v,.607,focus);
    }
    const g=w.view;
    d/=g.zoom;
    pose=[x+g.x,6+5*focus,z+g.z,d,g.flat?1.566:Math.min(1.56,Math.max(.215,el+g.tilt)),az+g.yaw,u,v];
    look(...pose);
  }
  // 批量绘制三维路带、仓柱和接驳点，不用屏幕坐标模拟轨迹。
  const obj=new T.Object3D(),color=new T.Color(),mid=V(),axis=V(0,0,1),dir=V();
  function batch(geo,n){
    const material=new T.MeshBasicMaterial({fog:false});
    const mesh=new T.InstancedMesh(geo,material,n);mesh.frustumCulled=false;scene.add(mesh);
    function put(c,x,y,z,r,h=r,d=r,q=null){
      obj.position.set(x,y,z);obj.scale.set(r,h,d);if(q)obj.quaternion.copy(q);else obj.quaternion.identity();
      obj.updateMatrix();mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,color.set(c));
    }
    return {mesh,put,begin(){mesh.count=0},end(){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}};
  }
  const rails=batch(new T.BoxGeometry(1,1,1),3200),dots=batch(new T.SphereGeometry(1,12,8),230);
  const ringGeo=new T.TorusGeometry(1,.075,6,36);ringGeo.rotateX(Math.PI/2);
  const rings=batch(ringGeo,95),towers=batch(new T.CylinderGeometry(.74,1,1,12),50),quat=new T.Quaternion();
  function strip(c,a,b,size,offset=0){
    dir.subVectors(b,a);const len=dir.length();if(len<.01)return;
    mid.lerpVectors(a,b,.5);quat.setFromUnitVectors(axis,dir.normalize());
    rails.put(c,mid.x,mid.y+offset,mid.z,size,size*.52,len+.19,quat);
  }
  const dash=N.edges.map(e=>({e,a:node(e.a,1.83),b:node(e.b,1.83)}));
  const cool=[0x25dff5,0x4492ff,0xffb55d,0xff6c9c,0x98ed9b,0xcf9bff];
  let turn=-1,journeys=[];
  function flows(t,p){
    const r=w.results[w.method],minute=w.minute;
    const on=w.phase>=10.3&&w.phase<=10.9&&p>10.17&&p<10.94;
    const unit=Math.min(1,pose[3]/2320);
    if(!on)return;
    for(const {e,a,b} of dash){
      if(w.closed.includes(e.id)){
        strip(0xff4038,a,b,Math.max(5,9*unit),4);
        const h=V().lerpVectors(a,b,.5);h.y+=17;
        const size=Math.max(9,unit*19);
        for(const i of [-1,1])strip(0xff3528,h.clone().add(V(-size,0,i*size)),h.clone().add(V(size,0,-i*size)),size*.54);
        rings.put(0xff4134,h.x,h.y,h.z,size*1.66);
      }else if(w.phase===10.75||w.phase===10.3)strip(0x709eb6,a,b,unit*3+.74);
    }
    if(turn!==w.turn){
      turn=w.turn;
      journeys=r.routes.map((tasks,k)=>{
        const legs=[];
        for(const task of tasks){
          let start=task.start;
          for(let j=1;j<task.path.length;j++){
            if(task.pickupIndex===j-1)start+=N.load;
            const a=node(task.path[j-1],3.3+k*.72),b=node(task.path[j],3.3+k*.72);
            const span=Math.hypot(a.x-b.x,a.z-b.z)*N.scale/N.speed;
            legs.push({a,b,start,span});start+=span;
          }
        }
        return legs;
      });
    }
    if(w.block(w.phase))journeys.forEach((legs,k)=>{
      let h=legs[0]?.a;
      for(const {a,b,start,span} of legs){
        if(start>minute)break;
        const f=Math.min((minute-start)/span,1);
        h=f<1?a.clone().lerp(b,f):b;strip(cool[k],a,h,Math.max(2,5*unit));
      }
      if(!h||w.phase===10.75||minute>=r.routes[k][r.routes[k].length-1]?.finish)return;
      dots.put(cool[k],h.x,h.y+10,h.z,15*unit);
      dots.put(0xfffffc,h.x,h.y+21,h.z,8*unit);
      rings.put(cool[k],h.x,h.y+17,h.z,(17+9*(.5+.5*Math.sin(t*5+k)))*unit);
    });
    A.dorms.forEach(({id},i)=>{
      if(!w.demand[i])return;
      const h=node(id,3.2),missed=r.times[i]==null,done=w.phase!==10.3&&r.times[i]!=null&&r.times[i]<=minute;
      const col=missed?0xff4833:done?0x73f7de:0xffe1ae;
      dots.put(col,h.x,h.y+3,h.z,Math.max(4,unit*9));
      if(missed||done)rings.put(col,h.x,h.y+6,h.z,(missed?18+3*Math.sin(4*t):13)*unit+3);
    });
    A.depots.forEach(({id},i)=>{
      const h=node(id),ht=w.phase===10.3?24+w.stock[i]*8:24;
      towers.put(0xfba338,h.x,h.y+ht*.5,h.z,8*unit,ht,8*unit);
      dots.put(0xfff6bf,h.x,h.y+ht,h.z,10*unit);rings.put(0xffde77,h.x,h.y+6,h.z,(23+3*Math.sin(2*t))*unit);
    });
  }
  function names(n,t,show){
    w.targets.length=0;
    if(w.focus){
      const b=A.byId[w.focus];
      type.write(scene,b.name,'ivory',b.x,b.h+17,b.z,Math.min(14,120/b.name.length),-.23,.37,focus);
      if(focus<.88)rings.put(0xffca43,b.x,b.h+1,b.z,24*(1-focus));
      return;
    }
    const sign=(str,x,y,z,h,tilt=.84,yaw=0,col='ivory')=>type.write(scene,str,col,x,y,z,h,yaw,tilt,show);
    if(n===2.6){
      const sec=s.trip;
      if(sec>15){
        for(const id of ['DFA','JSA','QYD','library','STA','wc','BY']){
          const b=A.byId[id],y=b.h+41;
          sign(b.name,b.x,y,b.z,39,1.04,0,'ivory');w.targets.push({v:V(b.x,y,b.z),id});
        }
      }else{
        const f=show*(1-step(1.91,3.37,sec));
        type.write(scene,'良乡校区','ivory',-63,90,837,134,-.22,1.1,f);
        type.write(scene,'停水后，水要送到每一栋','gold',-77,59,995,50,-.22,1.1,f);
        if(sec>11.1){
          const q=step(11.36,13.51,sec)*show;
          type.write(scene,'勤园 D','gold',938,13.4,586,4.42,.018,.297,q);
          type.write(scene,'下沉场地，骑车能穿过吗？','ice',938.95,6.17,592,3.25,.027,.363,q);
        }
      }
    }
    if(n===10.9)sign('北湖',473,14,663,38,.76,0,'gold');
    if(n<10.3||n>10.9)return;
    if(n===10.3){
      for(const [i,b] of A.depots.entries()){
        const h=node(b.id),offset=i===3?130:-135;
        sign(['北区','南区','东区','勤园'][i]+' '+w.stock[i],h.x+offset,h.y+110,h.z,51,1.015,-.16);
      }
    }
    const r=w.results[w.method],total=r=>!w.demand.some(Boolean)?'无需求':r.last==null?r.missed.length+'处未达':r.last.toFixed(2)+'分';
    const tower=(str,z,h,col='ivory')=>sign(str,-438,78,z,h,1.13,-.082,col);
    if(n===10.3){
      tower('把任务放大到全校',539,77);tower('4 个食堂',823,129,'ice');tower('6 位骑手',1029,129,'gold');tower('26 处要水',1250,112);tower('人和水都够，路呢？',1481,61,'ice');
    }else if(n===10.45||n===10.6){
      tower(w.method?'六人一起排':'每趟挑最近',597,101);tower(w.method?'交换任务，减少绕路':'谁先空闲谁先接单',776,54,'ice');tower(r.last==null?'交接结果':'全部送齐要',1001,73);tower(total(r),1194,120,'gold');
      const gap=w.results[0].last-w.results[1].last;
      if(w.method&&w.results.every(b=>b.last!=null))tower(gap>.004?'少等 '+gap.toFixed(2)+' 分钟':'两种方案同时送齐',1440,63,'ice');
    }else if(n===10.75){
      const name=N.scenarios.find(x=>x.id===w.scenario)?.name||'自选路段';
      tower(name,605,Math.min(93,670/name.length),'gold');
      tower('就近',797,67,'ice');tower(total(w.results[0]),932,108);
      tower('统筹',1125,67,'ice');tower(total(w.results[1]),1260,108);
      const test=w.scenario==='gateEast'&&w.demand.every(Boolean);
      const tip=test?'西侧有 '+(w.stock[0]+w.stock[1])+' 箱，需 18 箱':r.missed.length?'查缺水和断路':'换种备货试试';
      tower(tip,1470,test?51:64,'gold');
    }else if(n===10.9){
      sign('北湖两侧断路',118,36,469,29,.95,-.04,'ivory');
      sign('6 处未达',118,42,549,47,.95,-.04,'red');
      sign('先找备用通道',113,27,620,26,.95,-.04,'ivory');
      sign('丹枫园',345,40,405,22,.67);sign('劲松园',589,40,406,22,.67);
    }
  }
  // 路灯保留真实空间位置。黄昏时让微小光点从路肩和窗格中浮现。
  const xyz=[];
  for(const {a,b} of dash){
    const n=Math.ceil(a.distanceTo(b)/23);
    for(let i=0;i<n;i++){
      const c=a.clone().lerp(b,i/n);xyz.push(c.x+4,c.y+3.6,c.z+5);
    }
  }
  for(const b of A.buildings)for(const [x,z,r,d] of b.parts){
    for(let i=x+2.5;i<r;i+=5)for(let y=3;y<b.h-1;y+=3.1)if(Math.sin(i*74+y*31)>-.2)xyz.push(i,y,d+.5);
  }
  const streetlamp=new T.BufferGeometry();streetlamp.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  const lights=new T.Points(streetlamp,new T.PointsMaterial({color:0xffdc94,transparent:true,sizeAttenuation:false,size:1.65,depthWrite:false,blending:T.AdditiveBlending}));scene.add(lights);
  function render(p,t,dt){
    fly(p,t,dt);
    night=step(10.17,10.4,p)*(1-step(10.9,10.955,p));const wet=(1-step(2.57,2.69,p))*(1-step(1,5,s.trip));
    sky.intensity=1.27-.78*night;sun.intensity=2.45-1.95*night-1.08*wet;
    sky.color.setRGB(.81-.65*night,.907-.57*night,1);sky.groundColor.setRGB(.76-.60*night,.74-.48*night,.7);
    sun.color.setRGB(1-.79*night-.41*wet,.82-.38*night,.60+.35*night+.35*wet);
    lights.material.opacity=night*.6;lights.visible=night>.01;
    scene.fog.density=.000091+wet*.000089+(p===2.6&&s.trip<=15?step(3.7,7.4,s.trip)*.0016:0);scene.fog.color.setRGB(.62-.61*night,.77-.74*night,.86-.78*night);
    for(const b of [rails,dots,rings,towers])b.begin();
    flows(t,p);
    const [n,q]=type.frame(p);
    names(n,t,q);
    for(const b of [rails,dots,rings,towers])b.end();
    renderer.shadowMap.enabled=true;
    tide.water(scene,camera,t,{base:-11,scale:.0017,studio:.94,mirror:false,weather:Math.max(wet,night),night:Math.max(night,.33*wet)});
  }
  function xy(v){const pt=v.clone().project(camera);return [(pt.x+1)*s.frame.width*.5,(1-pt.y)*s.frame.height*.5,pt.z]}
  function hit(x,y){
    if(w.focus)return '';
    if(w.phase===10.75){
      let best='',d=10;
      for(const {a,b,e} of dash){
        const [l,m,h]=xy(a),[u,v,k]=xy(b);if(Math.abs(h)>1||Math.abs(k)>1)continue;
        const dx=u-l,dy=v-m,f=Math.min(1,Math.max(0,((x-l)*dx+(y-m)*dy)/(dx*dx+dy*dy||1)));
        const dist=Math.hypot(l+dx*f-x,m+dy*f-y);
        if(dist<d){best='w-close-'+e.id;d=dist}
      }
      return best;
    }
    let nearest='',distance=Infinity;
    for(const {v,id} of w.targets){
      const [u,r,h]=xy(v),d=Math.hypot(u-x,r-y);
      if(Math.abs(h)<1&&Math.abs(u-x)<38&&Math.abs(r-y)<15&&d<distance){nearest='w-at-'+id;distance=d}
    }
    return nearest;
  }
  return {render,hit,get pose(){return pose}};
};

;
/* src/grade.js */
/* 一次 GPU 内复制。接在世界与倒影渲染之后、二维字幕之前。
 * 主画面保留默认帧缓冲抗锯齿，避免自写的显示色和 Three 标准材质重复转码。
 * 仅亮部在小尺寸纹理模糊，原始影像始终逐像素读取。
 */
globalThis.makeGrade=function makeGrade(T,renderer){
  'use strict';
  const scene=new T.Scene(),camera=new T.Camera(),size=new T.Vector2(),origin=new T.Vector2();
  const tri=new T.BufferGeometry();
  tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3));
  const vs=`
    varying vec2 st;
    void main(){
      st=position.xy*.5+.5;
      gl_Position=vec4(position.xy,0.,1.);
    }`;
  function pass(uniforms,fs){
    return new T.ShaderMaterial({
      uniforms,vertexShader:vs,fragmentShader:'varying vec2 st;\n'+fs,
      depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending
    });
  }
  const buffer=()=>new T.WebGLRenderTarget(1,1,{
    depthBuffer:false,stencilBuffer:false,
    minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false
  });
  const glow=buffer(),intermediate=buffer();
  const frame={value:null};
  const texel={value:new T.Vector2()};
  // 线性过滤的四组采样覆盖约 4×4 个像素。以柔和阈值提取高光，压低白色大面积铺装的散射。
  const extract=pass({source:frame,stepUV:texel},`
    uniform sampler2D source;
    uniform vec2 stepUV;
    vec3 bright(vec2 q){
      vec3 c=texture2D(source,q).rgb;
      float l=dot(c,vec3(.2126,.7152,.0722));
      return c*c*smoothstep(.684,.968,l);
    }
    void main(){
      vec2 d=stepUV*.26;
      gl_FragColor=vec4(.25*(bright(st+d)+bright(st-d)+bright(st+vec2(d.x,-d.y))
                     +bright(st+vec2(-d.x,d.y))),1.);
    }`);
  const blur=pass({source:{value:null},stepUV:{value:new T.Vector2()}},`
    uniform sampler2D source;
    uniform vec2 stepUV;
    void main(){
      vec2 a=stepUV*1.384615,b=stepUV*3.230769;
      vec3 c=.227027*texture2D(source,st).rgb;
      c+=.316216*(texture2D(source,st-a).rgb+texture2D(source,st+a).rgb);
      c+=.070270*(texture2D(source,st-b).rgb+texture2D(source,st+b).rgb);
      gl_FragColor=vec4(c,1.);
    }`);
  const finish=pass({source:frame,halo:{value:glow.texture},clock:{value:0},phase:{value:0}},`
    uniform sampler2D source,halo;
    uniform float clock,phase;
    float noise(vec2 p){
      vec3 t=fract(p.xyx*vec3(.1031,.11369,.13787));
      t+=dot(t,t.yzx+19.19);
      return fract((t.x+t.y)*t.z);
    }
    void main(){
      vec4 raw=texture2D(source,st);
      vec3 c=raw.rgb;
      float l=dot(c,vec3(.2126,.7152,.0722));
      float storm=smoothstep(2.1,2.7,phase)*(1.-smoothstep(3.12,4.06,phase));
      float lab=smoothstep(4.06,4.86,phase)*(1.-smoothstep(8.07,8.81,phase));
      float flood=smoothstep(4.215,4.31,phase)*(1.-smoothstep(4.64,4.74,phase));
      float gold=1.-.85*storm-.46*lab-.36*flood;
      vec3 haloRGB=texture2D(halo,st).rgb;
      // toe 保留深蓝层次，亮面保持纸白。随镜头转换缓慢收放冷暖分离。
      float mid=4.*l*(1.-l);
      c+=(c-vec3(l))*(.046-.018*lab);
      c+=mid*(.049*(l-.42)+.009);
      c+=vec3(-.006,.007,.017)*(.55+.45*storm)*(1.-smoothstep(.19,.64,l));
      c+=vec3(.021,.006,-.015)*gold*smoothstep(.21,.79,l)*(1.-smoothstep(.86,1.,l));
      c+=vec3(.009,.014,.018)*storm*mid;
      // 仅将柔光混入邻近暗部，避免蓝天和白墙大面积过曝。
      c+=(vec3(1.)-c)*haloRGB*(.148-.066*lab)*vec3(1.,.979,.951);
      c+=flood*mid*((c-.5)*.072+vec3(-.023,.003,.024)*(1.-smoothstep(.21,.58,l)));
      vec2 q=st-.5;
      float edge=smoothstep(.105,.516,dot(q,q));
      c*=1.-edge*(.061-.027*lab+.126*flood);
      float grain=noise(gl_FragCoord.xy+clock*vec2(19.61,11.17))-.5;
      c+=grain*(.005+.006*mid)*(1.-.31*lab);
      gl_FragColor=vec4(clamp(c,0.,raw.a),raw.a);
    }`);
  const screen=new T.Mesh(tri,extract);
  screen.frustumCulled=false;scene.add(screen);
  let active=false;
  function begin(p,t){
    active=false;
    if(p<0 || renderer.getRenderTarget()!==null)return;
    renderer.getDrawingBufferSize(size);
    const x=size.x,y=size.y;
    if(!x||!y)return;
    if(!frame.value||frame.value.image.width!==x||frame.value.image.height!==y){
      if(frame.value)frame.value.dispose();
      const tex=new T.FramebufferTexture(x,y);
      tex.name='银幕 · 原帧';tex.flipY=false;tex.colorSpace=T.NoColorSpace;
      tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
      frame.value=tex;
      const factor=Math.max(4,Math.max(x,y)/528);
      const w=Math.max(1,Math.ceil(x/factor)),h=Math.max(1,Math.ceil(y/factor));
      glow.setSize(w,h);intermediate.setSize(w,h);
      texel.value.set(1/w,1/h);
    }
    active=true;
  }
  function draw(target,shader){
    renderer.setRenderTarget(target);
    screen.material=shader;renderer.render(scene,camera);
  }
  function end(p,t){
    if(!active||p<0)return;
    active=false;
    if(renderer.getRenderTarget()!==null)return;
    renderer.copyFramebufferToTexture(origin,frame.value);
    const shadows=renderer.shadowMap.enabled;
    try{
      renderer.shadowMap.enabled=false;
      draw(glow,extract);
      blur.uniforms.source.value=glow.texture;
      blur.uniforms.stepUV.value.set(1.5/glow.width,0);
      draw(intermediate,blur);
      blur.uniforms.source.value=intermediate.texture;
      blur.uniforms.stepUV.value.set(0,1.5/glow.height);
      draw(glow,blur);
      finish.uniforms.phase.value=p;
      finish.uniforms.clock.value=Math.floor((t||0)*24)%127;
      draw(null,finish);
    }finally{
      renderer.shadowMap.enabled=shadows;
      if(renderer.getRenderTarget()!==null)renderer.setRenderTarget(null);
    }
  }
  function dispose(){
    active=false;
    if(frame.value)frame.value.dispose();
    frame.value=null;
    for(const resource of [tri,extract,blur,finish,glow,intermediate])resource.dispose();
  }
  return {begin,end,dispose};
};

;
/* src/architecture.js */
/* 建筑、球场和水面独立于可通行路网。矩形格式 [西,北,东,南]，
   高度为造型假设，非校方楼高。坐标基准见 map.js。 */
(function(){
  const buildings=[
    {id:'A',label:'勤园 A',h:24,parts:[[1043,1215,1337,1292],[1043,1132,1129,1215]]},
    {id:'B',label:'勤园 B',h:24,parts:[[1381,1100,1636,1176]]},
    {id:'C',label:'勤园 C',h:24,parts:[[1638,912,1936,987]]},
    {id:'D',label:'勤园 D',h:24,parts:[[1036,464,1334,540]]},
    {id:'GA',label:'甘棠园 A',h:20,parts:[[510,1207,822,1291],[739,1101,822,1207]]},
    {id:'GD',label:'甘棠园 D',h:20,parts:[[510,349,824,427],[742,427,824,530]]},
    {id:'Q',label:'勤园食堂',h:11,kind:'store',parts:[[1494,856,1602,946],[1536,946,1594,974]]},
    {id:'E',label:'东区食堂',h:14,kind:'store',parts:[[131,648,389,1032]]},
    {id:'GB',h:20,parts:[[131,1207,442,1292],[131,1102,212,1207]]},
    {id:'GC',h:20,parts:[[131,349,444,427],[131,427,212,530]]},
    {id:'postA',h:22,parts:[[1412,553,1590,608]]},
    {id:'postB',h:22,parts:[[1618,666,1987,757]]},
    {id:'heat',h:9,parts:[[1854,1206,1986,1402]]},
    {id:'service',h:5,parts:[[116,152,267,221]]}
  ];
  const water=[[805,0],[835,42],[1210,136],[1430,185],[1760,194],[2150,194],[2150,0]];
  // 精工大道以西甘棠园的两块运动场保留。东侧下沉球场参考走访照片绘羽毛球线，不设篮架。
  const courts=[[532,626,731,806],[532,866,731,1048]];
  // 位置参照校图。开口、深度、台阶和地下店面构造为模型示意，不能据此判断实际通行。
  const plaza={opening:[1047,942,1204,1004],rim:[1019,915,1231,1032],depth:4.2};
  // 实地走访记录指出勤园 D 南侧北部场地同在地下一层，周边建筑有出入口并设扶梯。
  // 东西方位、数量和各项尺寸尚未实测，和南面的小广场分别构建。
  const courtyard={opening:[1042,660,1280,880],rim:[1021,629,1300,900],depth:4.2};
  const value={buildings,water,courts,plaza,courtyard};
  globalThis.Architecture=value;
  if(typeof module!=='undefined')module.exports=value;
})();

;
/* src/survey.js */
/* 外部证据对应“哪些楼”“哪些部分”单独记录。floorZ 为米制造型层高，非建筑实测。
   校园全景一图上单位按 1.16 m，局部采用近似米制。没有逐栋证据的数值标成推估。 */
(function(g){
  const info={},mark=(ids,floors,floorZ,evidence,level='估计')=>{
    for(const id of ids.split(' '))info[id]={floors,floorZ,evidence,level};
  };
  mark('QYB',11,3.18,'勤园 B 实访者到达第 11 层，灰色外墙参照校方照片','现场记录');
  mark('QYA QYC QYD',11,3.18,'参照校方组团实景及 B 栋，不将四栋全部视为已核准');
  mark('GTA GTB GTC GTD',10,3.2,'以 7B 的高层宿舍报道和学生反馈作体量参考，四栋分别待核');
  mark('STA STB STC STD STE',5,3.24,'BIT101 宿舍全介绍，外观按校报跑道一侧照片','学生资料');
  mark('BY',10,3.23,'BIT101 宿舍全介绍记录 10 层和东西入口','学生资料');
  mark('JYA JYB JYC JYD',6,3.15,'校报静园照片可辨六排楼层、白色阳台和红砖楼梯间，按同组造型','照片估读');
  mark('DFA DFB DFC',9,3.22,'北岸体量暂估，开放阳台有学生描述');
  mark('JSA JSB JSC',9,3.21,'按北岸公寓成组拟合，待核');
  mark('library',5,5.15,'校图书馆馆舍风貌、五层特藏报道，顶梁及退台按照片重建','照片估读');
  mark('wc',10,3.94,'东区教学楼组团地上 10 层、局部 7 层，地下 1 层。分翼落位为估计','学校报道');
  mark('art',3,7.13,'文博中心三层体量拟合，屋面与入口位置待核');
  mark('gym',2,12.4,'时境建筑项目页及场馆设计图，内部大跨层高按体量估计');
  g.Survey=info;
  const atlas=g.Atlas,campus=g.Architecture;
  if(atlas)for(const b of atlas.buildings){
    const rec=info[b.id];if(rec)b.h=+(rec.floors*rec.floorZ/1.16).toFixed(2);
  }
  if(campus)for(const b of campus.buildings){
    const id=b.id.length===1?'QY'+b.id:'GT'+b.id.slice(1),rec=info[id];
    if(rec&&/^(G?[A-D])$/.test(b.id)){
      b.stories=rec.floors;b.h=+(rec.floors*rec.floorZ).toFixed(2);
    }
  }
  if(typeof module!=='undefined')module.exports=info;
})(globalThis);

;
/* src/solver.js */
/* 智援 · 离线调度模型。浏览器经典脚本和 Node 测试运行同一份代码。 */
(function (root) {
  'use strict';
  const speed = 60;              // 米 / 分钟
  const load = 0.25, handoff = 0.25;
  const perStop = speed * (load + handoff);
  const EPS = 1e-8;

  function check(ok, message) {
    if (!ok) throw new Error('智援模型：' + message);
  }

  // 无向道路。取货点是每趟行程的中间节点，故只需从各库做最短路。
  function graphFor(map, closed) {
    const nodes = map.nodes;
    const adjacency = new Map(Object.keys(nodes).map(id => [id, []]));
    const used = new Set();
    const blocked = new Set(closed);
    for (const {id, a, b, meters} of map.edges) {
      check(!used.has(id) && id != null, '路段编号缺失或重复 ' + id);
      used.add(id);
      check(adjacency.has(a) && adjacency.has(b), '路段端点缺失 ' + id);
      const dist = meters ?? Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
      check(Number.isFinite(dist) && dist > 0, '路长应为正数 ' + id);
      if (blocked.has(id)) continue;
      adjacency.get(a).push([b, dist]);
      adjacency.get(b).push([a, dist]);
    }
    for (const id of blocked) check(used.has(id), '不存在的封路编号 ' + id);
    const reachable = new Set([map.start]);
    for (const id of reachable) {
      check(adjacency.has(id), '起点缺失 ' + id);
      for (const [next] of adjacency.get(id)) reachable.add(next);
    }
    return {adjacency, reachable};
  }

  function shortest(graph, source) {
    const todo = new Set(graph.keys());
    const distance = new Map([[source, 0]]), parent = new Map();
    while (todo.size) {
      let here, cost = Infinity;
      for (const id of todo) {
        const d = distance.get(id);
        if (d < cost) { here = id; cost = d; }
      }
      if (cost === Infinity) break;
      todo.delete(here);
      for (const [next, meters] of graph.get(here)) {
        if (cost + meters < (distance.get(next) ?? Infinity)) {
          distance.set(next, cost + meters);
          parent.set(next, here);
        }
      }
    }
    // 返回从目标沿最短路走到库的路径，包含两端。
    function toDepot(id) {
      check(distance.has(id), '无法还原路径 ' + id);
      const path = [id];
      while (id !== source) { id = parent.get(id); path.push(id); }
      return path;
    }
    return {distance, toDepot};
  }

  function model(map, options) {
    const dorm = map.dorms.map(d => d.id), depot = map.depots.map(p => p.id);
    const n = dorm.length, m = depot.length;
    const {stock, demand, closed = []} = options;
    check(Array.isArray(stock) && stock.length === m &&
      stock.every(q => Number.isSafeInteger(q) && q >= 0), '各库库存需为非负整数');
    check(Array.isArray(demand) && demand.length === n &&
      demand.every(q => q === 0 || q === 1), '每栋需求为 0 或 1 批');
    check(m && n && n < 31 && Number.isSafeInteger(n * (n + 1) ** m),
      '此模型面向小规模宿舍分配，请检查宿舍和库的数量');
    check(new Set(dorm).size === n && new Set(depot).size === m, '宿舍或储备点编号重复');
    const {adjacency, reachable} = graphFor(map, closed);
    for (const id of [...dorm, ...depot]) check(adjacency.has(id), '服务节点缺失 ' + id);
    const active = stock.map((q, p) => reachable.has(depot[p]) ? q : 0);
    const trees = depot.map((id, p) => active[p] > 0 ? shortest(adjacency, id) : null);
    const available = active.reduce((a, b) => a + b, 0);
    const stranded = depot.filter((id, p) => stock[p] > active[p]);
    const unreachable = dorm.filter((id, d) => demand[d] && !reachable.has(id));
    let mask = 0, requested = 0;
    for (let d = 0; d < n; d++) if (demand[d] && reachable.has(dorm[d])) {
      mask |= 1 << d;
      requested++;
    }
    const target = Math.min(requested, available);
    const from = [...dorm, map.start]; // n 代表起点
    const legs = from.map(id => trees.map(tree => dorm.map(dest =>
      tree ? tree.distance.get(id) + tree.distance.get(dest) : Infinity)));
    return {n, m, dorm, depot, active, demand, trees, mask, target, from, legs,
      stranded, unreachable, enough: stock.reduce((a, b) => a + b, 0) >= requested};
  }

  // 人工模拟按清单派送，就近比较包含空手去库在内的整趟路程。
  // 先空闲的人先选，同时空闲时甲优先，选中即预留这一批库存。
  function sequential(ctx, nearest) {
    const {n, m, legs, target} = ctx;
    const routes = [[], []], busy = [0, 0], position = [n, n];
    const left = ctx.active.slice();
    let todo = ctx.mask;
    for (let i = 0; i < target; i++) {
      const who = busy[0] <= busy[1] ? 0 : 1;
      let best = Infinity, p, d;
      for (let j = 0; j < n; j++) if (todo & (1 << j)) {
        for (let k = 0; k < m; k++) if (left[k]) {
          const meters = legs[position[who]][k][j];
          if (meters < best - EPS) { best = meters; p = k; d = j; }
          if (!nearest) break;
        }
        if (!nearest) break;
      }
      routes[who].push({d, p});
      busy[who] += best + perStop;
      position[who] = d;
      left[p]--;
      todo ^= 1 << d;
    }
    return routes;
  }

  // 一人动态规划：给定已送集合、各库取用量和末站，只保留最短前缀。
  // 结束派送后无返程要求，再按集合与取用量合并不同末站。
  function optimal(ctx, quota = ctx.target) {
    const {n, m, mask, active, legs} = ctx;
    const target = Math.min(ctx.target, quota);
    const base = n + 1;
    const digits = active.map((_, p) => base ** p);
    const partial = Array.from({length: 1 << n}, () => new Map());
    const complete = partial.map(() => new Map());
    const size = new Uint8Array(1 << n);
    partial[0].set(0, {d: n, code: 0, used: active.map(() => 0), cost: 0});
    for (let sub = 0; sub <= mask; sub++) {
      if (sub & ~mask) continue;
      if (sub) size[sub] = size[sub & (sub - 1)] + 1;
      for (const state of partial[sub].values()) {
        const best = complete[sub].get(state.code);
        if (!best || state.cost < best.cost - EPS) complete[sub].set(state.code, state);
        if (size[sub] >= target) continue;
        for (let p = 0; p < m; p++) {
          if (state.used[p] >= active[p]) continue;
          const code = state.code + digits[p];
          const used = state.used.slice();
          used[p]++;
          for (let todo = mask ^ sub; todo; todo &= todo - 1) {
            const bit = todo & -todo;
            const d = 31 - Math.clz32(bit);
            const pool = partial[sub | bit], key = code * n + d;
            const cost = state.cost + legs[state.d][p][d] + perStop;
            const previous = pool.get(key);
            if (!previous || cost < previous.cost - EPS)
              pool.set(key, {d, p, code, used, cost, prev: state});
          }
        }
      }
    }
    // 两人起点相同，只需比较不重复的无序划分。缺货时也枚举漏送哪一栋。
    let bestMax = Infinity, bestSum = Infinity, bestSpread = Infinity, pair;
    for (let left = 0; left <= mask; left++) {
      if ((left & ~mask) || size[left] > target) continue;
      const rest = mask ^ left;
      for (let right = rest; right >= left; right = (right - 1) & rest) {
        if (size[left] + size[right] === target) {
          for (const a of complete[left].values()) {
            nextPair: for (const b of complete[right].values()) {
              const latest = Math.max(a.cost, b.cost), sum = a.cost + b.cost;
              if (latest > bestMax + EPS) continue;
              let spread = 0;
              for (let p = 0; p < m; p++) {
                const q = a.used[p] + b.used[p];
                if (q > active[p]) continue nextPair;
                spread += q * q;
              }
              if (latest < bestMax - EPS || sum < bestSum - EPS ||
                  (Math.abs(sum - bestSum) <= EPS && spread < bestSpread)) {
                pair = [a, b];
                bestMax = latest; bestSum = sum; bestSpread = spread;
              }
            }
          }
        }
        if (right === 0) break;
      }
    }
    check(pair, '无法组合两人任务');
    if (!pair[0].prev) pair.reverse();
    return pair.map(end => {
      const tasks = [];
      for (let node = end; node.prev; node = node.prev) tasks.push({d: node.d, p: node.p});
      return tasks.reverse();
    });
  }

  function describe(ctx, plans) {
    const {dorm, depot, from, n, demand, trees, legs, unreachable, stranded, enough} = ctx;
    const times = Array(n).fill(null);
    let meters = 0;
    const routes = plans.map(tasks => {
      let at = n, clock = 0;
      return tasks.map(({p, d}) => {
        const tree = trees[p], inbound = tree.toDepot(from[at]);
        const path = inbound.concat(tree.toDepot(dorm[d]).reverse().slice(1));
        const start = clock, dist = legs[at][p][d];
        const pickup = start + tree.distance.get(from[at]) / speed;
        clock += dist / speed + load + handoff;
        times[d] = clock;
        at = d; meters += dist;
        return {depot: depot[p], dorm: dorm[d], path, pickupIndex: inbound.length - 1,
          meters: dist, start, pickup, finish: clock};
      });
    });
    const missed = dorm.filter((_, d) => demand[d] && times[d] === null);
    const reasons = dorm.map((id, d) => {
      if (!demand[d] || times[d] !== null) return null;
      if (unreachable.includes(id)) return '道路不通';
      return stranded.length && enough ? '库存隔断' : '库存不足';
    });
    const served = times.filter(t => t !== null);
    const last = missed.length || !served.length ? null : Math.max(...served);
    return {times, missed, last, meters, routes, unreachable: unreachable.slice(),
      stranded: stranded.slice(), reasons};
  }

  function solve(map, options) {
    const ctx = model(map, options);
    return [sequential(ctx, false), sequential(ctx, true), optimal(ctx)]
      .map(plans => describe(ctx, plans));
  }

  // 只用未封路的地图和总库存。去掉各库上限后求全需求最优调度，
  // 再按实际取用量反推备货。多余的库存依次补给库存最少的可达库。
  function prepare(map, total) {
    check(Number.isSafeInteger(total) && total >= 0, '总库存需为非负整数');
    const ctx = model(map, {
      demand: map.dorms.map(() => 1),
      stock: map.depots.map(() => map.dorms.length)
    });
    const stock = ctx.depot.map(() => 0);
    const plans = optimal(ctx, total);
    for (const tasks of plans) for (const {p} of tasks) stock[p]++;
    const choices = stock.map((_, p) => p).filter(p => ctx.active[p]);
    if (!choices.length) return stock.map((_, p) => p ? 0 : total);
    let extra = total - Math.min(ctx.target, total);
    while (extra) {
      choices.sort((a, b) => stock[a] - stock[b] || a - b);
      if (stock[choices[0]] === stock[choices[choices.length - 1]]) {
        choices.forEach((p, i) => {
          stock[p] += Math.floor(extra / choices.length) + Number(i < extra % choices.length);
        });
        break;
      }
      stock[choices[0]]++;
      extra--;
    }
    return stock;
  }

  const api = Object.freeze({solve, prepare, speed, load, handoff});
  root.Solver = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);

;
/* src/tide.js */
/* 视线与海平面求交，叠加风浪法线、太阳和倒像。水面与相机同一空间。 */
globalThis.makeTide = function(T,renderer){
  const plane=new T.PlaneGeometry(2,2);
  const backdrop=new T.Scene(),screenCamera=new T.Camera();
  const mirrorCam=new T.PerspectiveCamera(), reflected=new T.WebGLRenderTarget(780,440,{depthBuffer:true});
  reflected.texture.colorSpace=T.SRGBColorSpace;
  const bytes=new Uint8Array(256*256*4);
  let seed=913;
  for(let i=0;i<bytes.length;i++)bytes[i]=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>24;
  const tex=new T.DataTexture(bytes,256,256,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  const U={
    noiseMap:{value:tex},image:{value:reflected.texture},sun:{value:new T.Vector3()},
    positionEye:{value:new T.Vector3()},screenToRay:{value:new T.Matrix4()},
    night:{value:0},uTime:{value:0},storm:{value:0},distanceScale:{value:1},reflecting:{value:1},studio:{value:0},
    center:{value:new T.Vector2()},closeup:{value:0}
  };
  const vs='varying vec2 uv2d;void main(){uv2d=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const fs=`
    varying vec2 uv2d;
    uniform mat4 screenToRay;
    uniform vec3 positionEye,sun;
    uniform float night,uTime,storm,distanceScale,reflecting,studio,closeup;
    uniform vec2 center;
    uniform sampler2D noiseMap,image;
    float noise(vec2 p){return texture2D(noiseMap,p*.00390625).r;}
    float clouds(vec2 p){
      mat2 r=mat2(1.62,1.23,-1.23,1.62);
      float v=noise(p)*.5;p=r*p;
      v+=.27*noise(p);p=r*p;
      v+=.135*noise(p);p=r*p;
      v+=.066*noise(p);p=r*p;
      return v+.032*noise(p);
    }
    vec3 sky(vec3 d,float glow){
      float h=max(0.,d.y),g=clamp(dot(sun,d),0.,1.);
      float nearSun=pow(g,9.);
      vec3 zen=mix(vec3(.16,.385,.655),vec3(.105,.174,.247),storm);
      vec3 warm=vec3(1.,.825,.676);
      vec3 band=mix(vec3(.86,.81,.81),warm,nearSun);
      band=mix(band,vec3(.68,.727,.764),storm);
      vec3 col=mix(band,zen,1.-exp(-h*3.8));
      if(glow>.2){
        vec2 q=(d.xz/(.074+h))*vec2(2.,3.)+vec2(.04,-.012)*uTime;
        float c=clouds(q+vec2(4.3,0.))+.13*noise(q*.22);
        float puff=smoothstep(.49-.14*storm,.70-.14*storm,c);
        vec3 cloud=mix(vec3(.97,.89,.82),vec3(.68,.77,.88),smoothstep(.53,.86,c));
        cloud=mix(cloud,mix(vec3(.51,.58,.67),vec3(.21,.27,.35),puff),storm);
        col=mix(col,cloud,puff*(.63+.3*storm)*smoothstep(.02,.12,h));
      }
      col+=vec3(1.,.66,.27)*(.19*pow(g,9.)+.36*pow(g,108.)+1.75*pow(g,3600.))*(1.-.91*storm);
      return col;
    }
    vec2 wave(vec2 p,float time){
      vec2 uv=p*vec2(.026,.103);
      vec2 n=texture2D(noiseMap,uv+vec2(time*.0038,time*.008)).rg-.5;
      n+=.56*(texture2D(noiseMap,uv*2.46+vec2(.05,time*-.016)).gb-.5);
      n+=.34*(texture2D(noiseMap,uv*5.41+n*.08+vec2(.07,time*.026)).ba-.5);
      n+=.13*(texture2D(noiseMap,uv*11.61+time*.033).rg-.5);
      return n;
    }
    void main(){
      vec2 uv=uv2d;
      vec3 rd=normalize((screenToRay*vec4(uv*2.-1.,1.,1.)).xyz);
      vec3 c;
      if(rd.y>=0.) c=sky(rd,1.);
      else{
        float l=positionEye.y/max(.0005,-rd.y);
        vec2 p=(positionEye.xz+l*rd.xz)*distanceScale;
        float r=length(p-center);
        float horizon=smoothstep(.0,.24,-rd.y);
        vec2 n=wave(p,uTime)*(.095+.055*storm)*(.26+.74*horizon);
        n+=p/max(.001,r)*cos(r*31.-uTime*3.)*exp(-r*1.65)*.09*closeup;
        vec3 normal=normalize(vec3(n.x,1.,n.y));
        vec3 reflected=reflect(rd,normal);
        float f=pow(1.-clamp(dot(-rd,normal),0.,1.),3.);
        vec3 sea=mix(vec3(.13,.43,.55),vec3(.095,.24,.35),storm);
        sea=mix(sea,vec3(.83,.898,.903)+n.y*.45,studio);
        c=mix(sea,sky(reflected,0.),.16+.82*f);
        c+=vec3(1.,.81,.49)*pow(max(0.,dot(sun,reflected)),360.)*.54*(1.-storm);
        c+=n.x*.3+n.y*.19;
        if(reflecting>.5){
          vec2 st=vec2(uv.x,1.-uv.y)+vec2(n.x,n.y*1.65)*(.29+.12*studio);
          vec4 reflection=texture2D(image,clamp(st,.001,.999));
          vec3 rc=pow(max(reflection.rgb,vec3(0.)),vec3(.4545));
          c=mix(c,rc,reflection.a*(.24+.56*f));
        }
        c=mix(sky(vec3(rd.x,0.,rd.z),0.),c,smoothstep(.0,.036,-rd.y));
      }
      c=mix(c,c*vec3(.056,.133,.235)+vec3(.002,.015,.028),night);
      c-=.083*pow(length(uv-.5),2.);
      c+=.018*(texture2D(noiseMap,gl_FragCoord.xy/256.).a-.5);
      gl_FragColor=vec4(c,1.);
    }`;
  function quad(scene,uniforms,fragmentShader,transparent=false){
    const mesh=new T.Mesh(plane,new T.ShaderMaterial({vertexShader:vs,fragmentShader,uniforms,transparent,depthWrite:false,depthTest:false}));
    mesh.frustumCulled=false;scene.add(mesh);
  }
  quad(backdrop,U,fs);
  const haze=new T.Scene(),veil={noiseMap:{value:tex},t:{value:0},alpha:{value:0},shade:{value:0}};
  quad(haze,veil,`
    varying vec2 uv2d;uniform sampler2D noiseMap;uniform float t,alpha,shade;
    void main(){
      vec2 uv=(uv2d-.5)*vec2(1.7,1.)*(.44+.15*sin(t*1.7))+.012*t;
      float a=texture2D(noiseMap,uv*.027).r*.52+texture2D(noiseMap,uv*.063).g*.28+
       texture2D(noiseMap,uv*.173).b*.14+texture2D(noiseMap,uv*.33).a*.06;
      float val=smoothstep(.02,.92,alpha*1.65+a-.72);
      gl_FragColor=vec4(mix(vec3(.68,.755,.831)+a*.34,vec3(.018,.041,.068),shade),val);
    }`,true);
  const mat=new T.Matrix4(),pivot=new T.Vector3(),dir=new T.Vector3();
  function water(scene,camera,time,opt){
    const {base=0,scale=1,weather=0,studio=0,hero=0,mirror=true}=opt;
    camera.updateMatrixWorld();
    U.night.value=opt.night||0;U.storm.value=weather;U.studio.value=studio;U.uTime.value=time;
    U.positionEye.value.copy(camera.position);U.positionEye.value.y-=base;
    U.closeup.value=hero;U.distanceScale.value=scale;
    U.sun.value.set(.37,.086,-1).normalize();
    mat.copy(camera.matrixWorld).setPosition(0,0,0);
    U.screenToRay.value.multiplyMatrices(mat,camera.projectionMatrixInverse);
    const reflect=mirror&&camera.getWorldDirection(dir).y>-.65;
    U.reflecting.value=reflect?1:0;
    if(reflect){
      mirrorCam.copy(camera);
      mirrorCam.position.y=2*base-camera.position.y;
      dir.y=-dir.y;mirrorCam.lookAt(pivot.copy(mirrorCam.position).add(dir));
      mirrorCam.projectionMatrix.elements[9]*=-1;
      const shadow=renderer.shadowMap.enabled;
      renderer.shadowMap.enabled=false;
      renderer.setRenderTarget(reflected);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,mirrorCam);
      renderer.setRenderTarget(null);renderer.shadowMap.enabled=shadow;
    }
    renderer.clear();renderer.render(backdrop,screenCamera);renderer.clearDepth();renderer.render(scene,camera);
  }
  function mist(amount,time,shade=0){
    if(amount<=0)return;
    veil.alpha.value=amount;veil.t.value=time;veil.shade.value=shade;
    renderer.render(haze,screenCamera);
  }
  return {water,mist};
};

;
/* src/earth.js */
// Pacific → East Asia → Liangxiang. Geometry and labels are generated locally.
// NASA Earth Observatory 光学影像、地形和云层，全部从本地数据包解码。Natural Earth 只作水陆遮罩。
(() => {
  'use strict';
  const rad = Math.PI / 180;
  const ramp = (start, end, x) => {
    const t = Math.min(1, Math.max(0, (x - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };

  function makeCoasts(T) {
    const canvas = document.createElement('canvas');
    canvas.width = 4096;
    canvas.height = 2048;
    const ctx = canvas.getContext('2d', {alpha: false});
    const bytes = atob(globalThis.EarthLand);
    let index = 0;
    function read() {
      let value = 0, byte, shift = 0;
      do {
        byte = bytes.charCodeAt(index++);
        value |= (byte & 127) << shift;
        shift += 7;
      } while (byte & 128);
      return (value >>> 1) ^ -(value & 1);
    }
    const rings = new Path2D();
    while (index < bytes.length) {
      const count = read(), first = read(), last = read();
      const points = new Float32Array(count*2);
      let x = 0, y = 0;
      for (let k = 0; k < count; k++) {
        x += read(); y += read();
        points[2*k] = (x + 36000) / 72000 * canvas.width;
        points[2*k+1] = (18000 - y) / 36000 * canvas.height;
      }
      for (let copy = first; copy <= last; copy++) {
        const shift = copy * canvas.width;
        rings.moveTo(points[0]+shift,points[1]);
        for (let k = 2; k < points.length; k+=2) rings.lineTo(points[k]+shift,points[k+1]);
        rings.closePath();
      }
    }
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f00';
    ctx.fill(rings, 'evenodd');
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#00f';
    ctx.lineWidth = 11;
    ctx.stroke(rings);
    ctx.strokeStyle = '#0f0';
    ctx.lineWidth = 1.6;
    ctx.stroke(rings);
    const texture = new T.CanvasTexture(canvas);
    texture.wrapS = T.RepeatWrapping;
    texture.anisotropy = 2;
    return texture;
  }

  const skyFragment = `
    varying vec2 screenUV;
    uniform float ratio, radius, intro, centerX, reveal;
    float hash(vec2 p){
      vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      p3 += dot(p3, p3.yzx + 19.19);
      return fract((p3.x + p3.y) * p3.z);
    }
    float stars(vec2 p, float freq){
      vec2 f = p*freq;
      float intensity = hash(floor(f));
      vec2 uv = fract(f)-.15-.7*vec2(hash(floor(f)+32.1),hash(floor(f)-18.0));
      return smoothstep(.69, 1., intensity) * (1.-smoothstep(0.,.055+intensity*.025,length(uv)));
    }
    void main(){
      vec2 delta = (screenUV - vec2(centerX,.5))*vec2(ratio,1.);
      float r = length(delta)/radius;
      float edge = max(0., r-1.);
      vec3 color = vec3(.012,.039,.082) + vec3(.014,.044,.060)*screenUV.y;
      color += vec3(.014,.09,.16)*exp(-edge*1.8);
      color += vec3(.015,.18,.34)*exp(-edge*25.);
      color += vec3(.08,.42,.52)*exp(-edge*130.);
      vec2 uv = screenUV*vec2(ratio,1.);
      color += vec3(.61,.82,.95) * (.68*stars(uv,28.)+.48*stars(uv+8.2,49.));
      // Thin azimuth graduations outside the atmosphere.
      float angle = atan(delta.y,delta.x);
      float major = 1.-smoothstep(.04,.15,abs(sin(angle*18.)));
      float minor = 1.-smoothstep(.07,.19,abs(sin(angle*90.)));
      float ticks = major * (1.-smoothstep(.006,.009,abs(r-1.062)))
                 + minor * (1.-smoothstep(.003,.005,abs(r-1.059)));
      float ring = 1.-smoothstep(.0003,.002,abs(r-1.047));
      color += intro * vec3(.10,.41,.46)*(.03*ring+.03*ticks);
      gl_FragColor = vec4(color,reveal);
    }
  `;

  // 经纬网格在东亚加密，沿每个顶点的真实经纬取样。经度从 0 到 360 以避免太平洋接缝。
  function grid(T){
    function ticks(lo,hi,a,b,base,extra){
      const list=[];
      for(let i=0;i<=base;i++)list.push(lo+(hi-lo)*i/base);
      for(let i=0;i<=extra;i++)list.push(a+(b-a)*i/extra);
      return [...new Set(list.map(x=>+x.toFixed(8)))].sort((x,y)=>x-y);
    }
    const lon=ticks(0,360,99,133,288,338),lat=ticks(-90,90,22,47.5,144,252);
    const pos=[],uv=[],indices=[],w=lon.length;
    lat.forEach((q,j)=>lon.forEach((p,i)=>{
      const row=j*w+i,si=Math.sin(p*rad),co=Math.cos(p*rad),r=Math.cos(q*rad);
      pos.push(si*r,Math.sin(q*rad),co*r);
      uv.push(p/360+.5,q/180+.5);
      if(j&&i)indices.push(row-w-1,row-w,row,row-w-1,row,row-1);
    }));
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
    return g;
  }
  const terrain=`
    uniform sampler2D dem,localDEM;
    vec3 regional(vec2 uv){
      vec2 q=((uv-.5)*vec2(360.,180.)-vec2(99.,22.))/vec2(34.,25.5);
      vec2 f=smoothstep(vec2(0.),vec2(.054),min(q,1.-q));
      return vec3(q,f.x*f.y);
    }
    float elevation(vec2 uv){
      vec3 a=regional(uv);
      return mix(texture2D(dem,uv).r,texture2D(localDEM,a.xy).r,a.z);
    }`;
  const surfaceFragment=terrain+`
    varying vec2 mapUV;
    varying vec3 sphereNormal, viewPosition;
    uniform sampler2D coast,weather,albedo,localColor;
    uniform float intro, seconds, focus, reveal,heatOn;
    vec2 cloudAt(vec2 p){
      return p-vec2(seconds*.000074,0.);
    }
    void main(){
      vec3 n=normalize(sphereNormal),ray=normalize(viewPosition);
      float facing=clamp(dot(n,ray),0.,1.),edge=1.-facing;
      vec3 sun=normalize(mix(vec3(-.91,.54,.39),vec3(-.47,.566,.94),focus));
      float diffuse=dot(n,sun);
      float daylight=smoothstep(-.145,.19,diffuse);
      vec2 uv=mapUV, lonlat=(mapUV-.5)*vec2(360.,180.);
      vec3 zone=regional(uv);
      vec3 photo=mix(texture2D(albedo,uv).rgb,texture2D(localColor,zone.xy).rgb,zone.z);
      float land=smoothstep(.06,.68,texture2D(coast,uv).r);
      float ground=elevation(uv);
      vec2 px=mix(1./vec2(2560.,1280.),vec2(34./360.,25.5/180.)/vec2(3072.,2304.),zone.z);
      float dx=elevation(uv-vec2(px.x,0.))-elevation(uv+vec2(px.x,0.));
      float dy=elevation(uv-vec2(0.,px.y))-elevation(uv+vec2(0.,px.y));
      float relief=clamp((dx+dy)*mix(.32,1.31,zone.z),-.24,.29);
      vec3 soil=pow(max(photo,vec3(.002)),vec3(.812)) * vec3(1.2,1.16,1.14);
      soil*=1.+relief*.91;
      soil+=vec3(.032,.043,.061)+ground*vec3(.017,.023,.036);
      vec3 sea=vec3(.009,.076,.171)+photo*vec3(.27,.57,.71);
      vec3 spec=normalize(sun+ray);
      float glint=pow(max(dot(n,spec),0.),118.);
      sea+=vec3(.99,.842,.672)*(.51*glint+.074*sqrt(glint));
      // 颜色编码在卫星底图上分时显隐。仅作海温异常位置说明，不代表观测温度。
      float x=mod(lonlat.x-228.+180.,360.)-180.;
      float y=lonlat.y+1.4+.7*sin(x*.125)+.023*x;
      float spread=6.1+.036*x;
      float heat=exp(-x*x/1210.-y*y/max(2.,spread*spread));
      float window=.69+.31*smoothstep(-.67,.42,sin(seconds*.54-1.7));
      float front=smoothstep(.1,.87,intro)*smoothstep(.38,1.,reveal)*heatOn*window;
      vec3 warm=mix(vec3(.949,.22,.063),vec3(1.,.752,.21),smoothstep(.3,.95,heat));
      float anomaly=smoothstep(.012,.71,heat)*front*(1.-land);
      vec3 surface=mix(sea,soil,land);
      vec2 shadowCoord=cloudAt(uv+vec2(-.0014,.0010));
      float cloudShadow=texture2D(weather,shadowCoord).r;
      float haze=pow(edge,1.9);
      float key=.24+.78*smoothstep(-.17,.90,diffuse);
      vec3 color=surface*(.32+.68*daylight)*key*(1.-.43*cloudShadow*(1.-focus*.91));
      color+=vec3(.025,.062,.124)*daylight*(1.-.79*focus);
      color=mix(color,vec3(.061,.35,.71)*(.25+.75*daylight),haze*.79);
      float golden=pow(max(0.,1.-abs(diffuse+.01)),27.);
      color+=vec3(.95,.32,.076)*golden*(.053+.14*edge);
      color+=vec3(.238,.592,.97)*pow(edge,5.)*(.33+.57*daylight);
      color=mix(color,warm,anomaly*.9);
      color+=vec3(.29,.12,.023)*smoothstep(.001,.26,heat)*front*(1.-land);
      color+=vec3(.63,.83,.94)*pow(edge,25.)*.42;
      gl_FragColor=vec4(color,reveal);
    }
  `;
  // 独立的云壳与云影。镜头穿越云层时逐步淡出，保证地名和山地纹理可辨。
  const atmosphere=`
    varying vec2 st;
    varying vec3 norm,eye;
    uniform sampler2D weather;
    uniform float seconds,focus,reveal;
    void main(){
      vec3 n=normalize(norm),d=normalize(eye);
      float g=max(0.,dot(n,d)),e=1.-g;
      vec3 sun=normalize(mix(vec3(-.91,.54,.39),vec3(-.47,.566,.94),focus));
      float l=dot(n,sun);
      vec2 q=st-vec2(.000074*seconds,0.);
      float v=texture2D(weather,q).r;
      float shade=texture2D(weather,q+vec2(-.00066,.00064)).r;
      float scattering=.064+.98*smoothstep(-.12,.72,l);
      vec3 cloud=mix(vec3(.69,.792,.923),vec3(1.,.99,.94),v)*scattering;
      cloud+=vec3(.91,.37,.102)*pow(max(0.,1.-abs(l-.03)),14.)*.42;
      cloud+=(v-shade)*.23;
      float density=smoothstep(.095,.901,v)*.875*(1.-.888*focus);
      float rim=pow(e,5.)*.68;
      vec3 sky=vec3(.42,.70,1.)*(.27+.73*scattering);
      gl_FragColor=vec4(mix(cloud,sky,rim),reveal*(density+rim*(1.-density)));
    }`;
  globalThis.createEarth = function createEarth(T) {
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32,16/9,.002,32);
    const loader=new T.TextureLoader();
    function atlas(key,repeat=false){
      const layer=EarthData[key],tex=loader.load(layer.src,()=>{new T.ImageLoader().load(layer.detail,img=>{tex.image=img;tex.needsUpdate=true})});
      tex.anisotropy=4;
      tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
      if(repeat)tex.wrapS=T.RepeatWrapping;
      tex.name='NASA Earth Observatory · '+key;return {value:tex};
    }
    const vars = {
      albedo:atlas('world',true),localColor:atlas('east'),dem:atlas('height',true),
      localDEM:atlas('eHeight'),weather:atlas('cloud',true),heatOn:{value:1},
      ratio:{value:16/9}, radius:{value:.44}, intro:{value:1}, centerX:{value:.685},
      reveal:{value:1},focus:{value:0}, seconds:{value:0},
      coast:{value:makeCoasts(T)}
    };
    const sky = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:vars, transparent:true, depthWrite:false, depthTest:false,
      vertexShader:`varying vec2 screenUV; void main(){ screenUV=uv; gl_Position=vec4(position.xy,1.,1.); }`,
      fragmentShader:skyFragment
    }));
    sky.frustumCulled = false;
    sky.renderOrder = -100;
    scene.add(sky);
    // Put the procedural texture seam at Greenwich, outside the visible flight.
    const sphere = new T.Mesh(grid(T),new T.ShaderMaterial({
      uniforms:vars, transparent:true,
      vertexShader:terrain+`
        varying vec2 mapUV;
        varying vec3 sphereNormal,viewPosition;
        void main(){
          mapUV=uv;
          float r=1.+elevation(uv)*.0032;
          vec4 p=modelViewMatrix*vec4(position*r,1.);
          sphereNormal=normalMatrix*position;
          viewPosition=-p.xyz;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:surfaceFragment
    }));
    scene.add(sphere);
    const cloud=new T.Mesh(new T.SphereGeometry(1.0072,192,112,Math.PI/2),new T.ShaderMaterial({
      uniforms:vars,transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 st;
        varying vec3 norm,eye;
        void main(){
          st=uv+vec2(.5,0.);
          vec4 p=modelViewMatrix*vec4(position,1.);
          norm=normalMatrix*normal;eye=-p.xyz;
          gl_Position=projectionMatrix*p;
        }`,fragmentShader:atmosphere
    }));
    cloud.renderOrder=3;sphere.add(cloud);
    const markers=[[114.3,30.5,0xffb557],[116.17,39.73,0x97fcff]].map(([lon,lat,color])=>{
      const m=new T.Mesh(new T.SphereGeometry(.0059,16,10),new T.MeshBasicMaterial({color}));
      m.position.setFromSphericalCoords(1.006,(90-lat)*rad,lon*rad);sphere.add(m);return m;
    });
    let free=0,aim={lon:116,lat:28,zoom:1};
    function update(progress, time, aspect,show=1,custom,dt=0) {
      if(custom)aim=custom;
      free+=((custom?1:0)-free)*(1-Math.exp(-dt*5.4));
      if(!custom&&free<.002)free=0;
      if(custom&&free>.998)free=1;
      const blend=(a,b)=>a*(1-free)+b*free;
      vars.heatOn.value=1.-free;
      vars.reveal.value=show;sky.material.transparent=show<1;sphere.material.transparent=show<1;
      const pan = ramp(0,1,progress), fly = ramp(1,2,progress);
      const from = Math.min(.43,.288*aspect)*(.72+.28*show);
      const radius = blend((from + (1.459-from)*pan*pan) * Math.exp(1.51*fly),.445*aim.zoom);
      const lon = blend(207 - 90.5*pan - .33*fly + 5*Math.sin(time*.154)*(1.-pan),aim.lon);
      const lat = blend(9 + 25.5*pan + 5.23*(1.-Math.pow(1.-fly,3)),aim.lat);
      const centerX = blend(.685 - .185*pan,.5);
      camera.position.z = Math.hypot(1,.5/(radius*Math.tan(camera.fov*rad*.5)));
      camera.setViewOffset(aspect,1,(.5-centerX)*aspect,0,aspect,1);
      camera.updateMatrixWorld();
      sphere.rotation.set(lat*rad,-lon*rad,(.148+.056*Math.sin(time*.143))*(1.-pan)*(1.-free),'ZXY');
      vars.ratio.value = aspect; vars.radius.value = radius;
      vars.intro.value = 1.-ramp(.22,.86,progress);
      vars.centerX.value = centerX;
      vars.focus.value = blend(pan,ramp(1,3,aim.zoom));
      vars.seconds.value = time;
      for(const m of markers){m.visible=free<.012&&progress>.57&&progress<1.66;m.scale.setScalar(ramp(.57,1,progress)*(1-ramp(1.12,1.66,progress)))}
    }
    update(0,0,16/9);
    return {scene,camera,update,vars,get exploring(){return free>.012}};
  };
})();

;
/* src/atelier.js */
/* 良乡东北区 · 实体微缩沙盘。入口和立面细节为示意，通行线只依赖 C.edges。
   长度采用模型米，水平坐标为 x、z，建筑与球场从原图像素换算。无远程资源。 */
globalThis.makeAtelier = function makeAtelier(T,C,A) {
  'use strict';
  const root = new T.Group();
  root.name='良乡校园沙盘';
  const P=C.xy, pi=Math.PI, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const [west,north]=P(10,0),[east,south]=P(2150,1580), W=east-west,D=south-north;
  const rect=([x,z,u,v])=>[...P(x,z),...P(u,v)];
  let seed=1869;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const pick=palette=>palette[Math.floor(rand()*palette.length)];
  function mesh(name,g,m,cast=false,receive=true) {
    const part=new T.Mesh(g,m);
    part.name=name;part.castShadow=cast;part.receiveShadow=receive;
    root.add(part);return part;
  }
  const paint=color=>new T.MeshLambertMaterial({color});
  function texture(w,h,data){
    const map=new T.DataTexture(data,w,h,T.RGBAFormat);
    map.colorSpace=T.SRGBColorSpace;
    map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
    map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;return map;
  }
  // 共用一组窗格贴图。深窗框、透光百叶和反射色按窗洞位置生成。
  function glazing(lit=false) {
    const w=128,h=96,pix=new Uint8Array(w*h*4);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=i/(w-1), y=j/(h-1);
      const rim=Math.min(x,1-x,.76*y,.76*(1-y));
      const strip=Math.min(Math.abs(x-.34),Math.abs(x-.68),.8*Math.abs(y-.76));
      const sky=.62+.55*y+.1*Math.sin(6*x+3*y)+(x>.34&&x<.68?.1:0);
      const reflected=x<.34&&y<.76&&y>.17? .72+.08*Math.sin(j*1.3) : 1;
      const value=sky*reflected*(1-.36*Math.exp(-rim*35));
      const c=rim<.033?[38,49,55]:strip<.012?[66,75,79]:
        lit?[255,207-39*y,144-45*y]:[60*value,115*value,143*value];
      pix.set([...c,255],(j*w+i)*4);
    }
    return new T.MeshLambertMaterial({map:texture(w,h,pix)});
  }

  // 分材质批量实例化。细窗框和地面标线只接收投影。
  const cube=new T.BoxGeometry(), panel=new T.PlaneGeometry(), pillar=new T.CylinderGeometry(.5,.5,1,10);
  const flat=new T.CylinderGeometry(.5,.5,1,24), clay=paint(0xffffff);
  const batch={};
  function bucket(name,geometry,material=clay,cast=false) {
    batch[name]={geometry,material,cast,items:[]};
  }
  bucket('体块',cube,clay,true);bucket('细部',cube);bucket('地坪',cube);
  bucket('路口',flat);bucket('圆柱',pillar,clay,true);bucket('小件',pillar);
  bucket('窗',panel,glazing());bucket('暖窗',panel,glazing(true));
  // 层次丰富的叶团。顶面偏暖，底面冷暗，几何略有起伏。
  function crown(geo) {
    const pos=geo.attributes.position, colors=[];
    for(let i=0;i<pos.count;i++) {
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      const amp=1+.068*Math.sin(13*x-6*z)*Math.cos(7*y+z);
      pos.setXYZ(i,x*amp,y*amp,z*amp);
      const k=1.14+.41*y+.173*Math.sin(5*x-2*y+5*z)+.135*Math.cos(16*y-13*x+7*z);
      colors.push(.95*k+.07*y,k,.90*k+.08-.085*y);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return geo;
  }
  // 以可重复的枝叶簇模拟斑驳透光。独立种子使纹理修改不移动街树、灯杆和楼门。
  function canopy(){
    const n=256, data=new Uint8Array(n*n*4),value=new Float32Array(n*n);
    let a=271003;const prng=()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296);
    value.fill(.6);
    for(let i=0;i<16000;i++){
      const x=Math.floor(prng()*n),y=Math.floor(prng()*n),angle=prng()*pi;
      const co=Math.cos(angle),si=Math.sin(angle),r=1.6+prng()*3.6,o=Math.ceil(r);
      const shade=.462+prng()*.56;
      for(let v=-o;v<=o;v++)for(let u=-o;u<=o;u++){
        const k=(u*co-v*si)/r,l=(u*si+v*co)*2.2/r;
        if(k*k+l*l>1)continue;
        const j=((x+u)&255)+n*((y+v)&255);
        value[j]=.27*value[j]+.73*(shade+.094*l+.08*k);
      }
    }
    for(let j=0;j<value.length;j++){
      const x=j%n,y=j>>8;
      const light=clamp(value[j]+.044*(Math.cos(.19635*x+.12272*y)+Math.sin(.07363*x-.09817*y)),.33,1.);
      data.set([255*light,255*light,255*(.127+.85*light),255],4*j);
    }
    const tex=texture(n,n,data);tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.repeat.set(1.85,1.06);return tex;
  }
  const leaves=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,map:canopy()});
  bucket('树冠',crown(new T.IcosahedronGeometry(1,2)),leaves,true);
  bucket('叶簇',crown(new T.IcosahedronGeometry(1,1)),leaves);
  bucket('针叶',crown(new T.ConeGeometry(1,1,17,3)),leaves,true);
  const unit=new T.Object3D();
  function part(type,x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0) {
    unit.position.set(x,y,z); unit.rotation.set(pitch,yaw,roll,'YXZ');
    unit.scale.set(w,h,d); unit.updateMatrix();
    batch[type].items.push([unit.matrix.clone(),c]);
  }
  const block=(x,y,z,w,h,d,c,rot=0)=>part('体块',x,y,z,w,h,d,c,rot);
  const detail=(x,y,z,w,h,d,c,rot=0)=>part('细部',x,y,z,w,h,d,c,rot);
  const floor=(x,z,w,d,y,c,rot=0)=>part('地坪',x,y/2,z,w,y,d,c,rot);
  const pole=(x,z,y,h,w,c)=>part('圆柱',x,y+h/2,z,w,h,w,c);
  function line(p,q,w,y,c,extend=0) {
    const dx=q[0]-p[0], dz=q[1]-p[1];
    floor((p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(dx,dz)+extend,w,y,c,-Math.atan2(dz,dx));
  }
  function along(p,q,t,offset=0) {
    const dx=q[0]-p[0], dz=q[1]-p[1], l=Math.hypot(dx,dz);
    return [p[0]+dx*t-dz*offset/l,p[1]+dz*t+dx*offset/l];
  }

  // 切圆角的瓷白台座与青铜细腰线。最低点 -9.60，顶部 0。
  const opening=rect(A.plaza.opening);
  function outline(inset,r,cut=true) {
    const a=west+inset,b=east-inset,c=-south+inset,d=-north-inset;
    const s=new T.Shape();
    s.moveTo(a+r,c);s.lineTo(b-r,c);s.quadraticCurveTo(b,c,b,c+r);
    s.lineTo(b,d-r);s.quadraticCurveTo(b,d,b-r,d);
    s.lineTo(a+r,d);s.quadraticCurveTo(a,d,a,d-r);
    s.lineTo(a,c+r);s.quadraticCurveTo(a,c,a+r,c);s.closePath();
    if(cut){
      // 从草坪到砂岩层共用同一真实洞口，留出侧墙和倒角余量。
      for(const [x,z,u,v] of [opening,rect(A.courtyard.opening)]) {
        const gap=.78,hole=new T.Path();
        hole.moveTo(x-gap,-z+gap);hole.lineTo(u+gap,-z+gap);
        hole.lineTo(u+gap,-v-gap);hole.lineTo(x-gap,-v-gap);
        hole.closePath();s.holes.push(hole);
      }
    }
    return s;
  }
  function plinth(name,bottom,top,inset,r,bevel,color) {
    const g=new T.ExtrudeGeometry(outline(inset+bevel,r,top>-Math.max(A.plaza.depth,A.courtyard.depth)),{
      depth:top-bottom-2*bevel,curveSegments:10,bevelEnabled:true,
      bevelSegments:3,bevelSize:bevel,bevelThickness:bevel
    });
    g.rotateX(-pi/2);g.translate(0,bottom+bevel,0);
    mesh(name,g,paint(color),true);
  }
  plinth('嵌底',-9.60,-7.9,.85,8,.45,0x495659);
  plinth('砂岩底座',-7.9,-2.04,0,8,.68,0xe3d6bc);
  plinth('嵌铜条',-2.04,-1.42,.12,8,.14,0xb08753);
  plinth('象牙白封边',-1.42,-.02,0,8,.34,0xfff5df);

  // 草坪与水面同一 UV 空间。先铺草色，再按建筑、树木、路灯位置烘焙接触阴影。
  const tw=1344,th=992,dx=W/tw,dz=D/th;
  const pixels=new Uint8ClampedArray(tw*th*4);
  const bank=A.water.slice(0,-1).map(p=>P(...p));
  function shoreline(x) {
    for(let k=1;k<bank.length;k++){
      const [x0,z0]=bank[k-1], [x1,z1]=bank[k];
      if(x>=x0 && x<=x1) return z0+(z1-z0)*(x-x0)/(x1-x0);
    }
    return north-40;
  }
  const shore=Array.from({length:tw},(_,i)=>shoreline(west+(i+.5)*dx));
  for(let j=0;j<th;j++){
    const z=north+(j+.5)*dz;
    const wave=Math.cos(z*.11)*5,bands=2*(Math.floor(z/5.2)%2);
    for(let i=0;i<tw;i++){
      const x=west+(i+.5)*dx,off=(j*tw+i)*4,depth=shore[i]-z;
      const grain=rand()-.5;
      if(depth>=0){
        const q=Math.min(1,depth/13),v=grain*6+Math.sin(z*4.6+x*.51)*1.6;
        pixels[off]=111-49*q+v; pixels[off+1]=198-46*q+v; pixels[off+2]=188-16*q+v;
      } else {
        const v=wave+bands+Math.sin(.065*x+.04*z)*4+Math.sin(.2*x-.17*z)*2+grain*17;
        pixels[off]=155+v*1.2;pixels[off+1]=183+v;pixels[off+2]=123+v;
      }
      pixels[off+3]=255;
    }
  }
  function contact(x,z,w,d,reach,opacity,pave=0) {
    const x0=Math.max(0,Math.floor((x-w*.5-reach-west)/dx)),x1=Math.min(tw,Math.ceil((x+w*.5+reach-west)/dx));
    const z0=Math.max(0,Math.floor((z-d*.5-reach-north)/dz)),z1=Math.min(th,Math.ceil((z+d*.5+reach-north)/dz));
    for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++) {
      const xx=west+(i+.5)*dx,zz=north+(j+.5)*dz;
      const a=Math.max(0,Math.abs(xx-x)-w*.5), b=Math.max(0,Math.abs(zz-z)-d*.5);
      const dist=Math.sqrt(a*a+b*b);
      if(dist>=reach)continue;
      const k=(j*tw+i)*4, shadow=1-opacity*(1-dist/reach)**2;
      if(dist<pave) {
        const v=(pixels[k+1]-183)*.48;
        pixels[k]=219+v; pixels[k+1]=209+v; pixels[k+2]=190+v;
      }
      pixels[k]*=shadow;pixels[k+1]*=shadow;pixels[k+2]*=Math.sqrt(shadow);
    }
  }
  function finishGround() {
    const geometry=new T.ShapeGeometry(outline(.62,7.6),12);
    geometry.rotateX(-pi/2);
    const {position,uv}=geometry.attributes;
    for(let i=0;i<position.count;i++)
      uv.setXY(i,(position.getX(i)-west)/W,(position.getZ(i)-north)/D);
    mesh('草坪与浅岸',geometry,new T.MeshLambertMaterial({map:texture(tw,th,new Uint8Array(pixels.buffer))}));
  }
  // 水岸步道和浅水反光。
  const corridors=[];
  for(let i=1;i<bank.length;i++){
    const a=bank[i-1],b=bank[i];
    const p=along(a,b,i===1?.19:0,3.35),q=along(a,b,i===bank.length-1?.985:1,3.35);
    line(p,q,3.15,.066,0xd8c7a9,.4);corridors.push([p,q,1.65]);
    line(along(p,q,0,-1.69),along(p,q,1,-1.69),.44,.46,0xf0e3ce,.32);
    line(along(p,q,0,-2.12),along(p,q,1,-2.12),.5,.19,0x829896,.1);
    const n=Math.floor(Math.hypot(q[0]-p[0],q[1]-p[1])/4.5);
    for(let j=0;j<n;j++){
      const [x,z]=along(p,q,j/n,-1.68);
      pole(x,z,.46,.41,.24,0x635e54);
    }
  }
  for(let i=0;i<168;i++){
    const x=bank[0][0]+14+rand()*(east-bank[0][0]-27);
    const depth=shoreline(x)-north-4;
    if(depth<2)continue;
    const z=north+2+rand()*depth;
    floor(x,z,.65+rand()*4,.055+rand()*.15,.033,pick([0x98d3d3,0x6cb4bf,0xd3eeeb]),-.1);
  }

  // 两侧浅色人行带低于沥青面，供投影的封路与送水线叠在最上方。
  const paper=0xfbf1d4, graphite=0x45606a, stone=0xd8cbb7;
  function road(p,q,w,main=false) {
    corridors.push([p,q,w*.5+(w>10?1.7:.6)]);
    const broad=w>10,color=broad?0x747f84:main?0x89959a:0xa2a9a6;
    const margin=broad?3.25:main?1.22:1;
    const height=(broad?.145:main?.128:.105);
    line(p,q,w+margin,.085,0xe5dcc8);
    line(p,q,w,height,color);
    for(const [x,z] of [p,q]){
      part('路口',x,.04,z,w+margin,.08,w+margin,0xe5dcc8);
      part('路口',x,height/2,z,w,height,w,color);
    }
    if(broad) {
      const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
      for(const dir of [-1,1]){
        const beam=(a,b,off,width,col)=>line(along(p,q,a,dir*off),along(p,q,b,dir*off),width,.18,col);
        if(len>18){
          beam(6/len,1-6/len,.17,.14,0xf4d594);
          beam(6/len,1-6/len,w/2-.31,.15,paper);
        }
        for(let i=8;i<len-9;i+=7.5)beam(i/len,(i+3.2)/len,w*.25,.16,paper);
      }
    }
  }
  const context=[[72,54,2100,568,12],[72,300,72,1440,8],[72,300,462,300,5],
    [72,580,462,580,5],[72,1090,462,1090,6],[72,1360,920,1360,6],
    [462,1090,462,1360,5],[920,1326,920,1524,13],[50,1440,1170,1440,13],
    [1170,1440,2094,1535,13],[1654,1326,1654,1488,6],[2042,606,2042,1530,7],
    [1382,498,1590,498,6],[1590,498,1640,606,6],[1640,606,2042,606,7],
    [1970,810,2042,810,6],[1970,1077,2042,1077,6],
    [1357,1077,1357,1223,3],[1357,1223,1654,1223,3]];
  for(const [x,z,u,v,w] of context)road(P(x,z),P(u,v),w);
  for(const e of C.edges)road(C.nodes[e.a],C.nodes[e.b],/^j[123]$/.test(e.id)?13:/^g[ad]$/.test(e.id)?4:5.5,true);
  function zebra(x,z,rotation) {
    const [u,v]=P(x,z);
    for(let i=-5;i<=5;i++)floor(u+Math.cos(rotation)*i*1.11,v-Math.sin(rotation)*i*1.11,.54,3.2,.205,0xfff5de,rotation);
  }
  for(const z of [343,542,618,1040,1120,1286,1368])zebra(920,z,0);
  for(const x of [416,862,978,1140])zebra(x,1440,pi/2);

  // 外墙朝向采用局部横坐标和向外深度。L 形拼接处剔除内墙。
  const occupied=A.courts.map(rect);
  const matte=0xf4eee0, cream=0xfff8e8, slate=0x506674;
  function perimeter(boxes,i) {
    const [x,z,u,v]=boxes[i],faces=[];
    for(const [axis,s,base,start,end] of [[0,-1,x,z,v],[0,1,u,z,v],[1,-1,z,x,u],[1,1,v,x,u]]){
      let spans=[[start,end]];
      for(const b of boxes) {
        if(Math.abs(b[axis+(s<0?2:0)]-base)>.005)continue;
        const m=b[1-axis],n=b[3-axis];
        spans=spans.flatMap(([p,q])=>[[p,Math.min(q,m)],[Math.max(p,n),q]]).filter(([p,q])=>q-p>.15);
      }
      for(const [a,b] of spans) {
        const center=(a+b)/2;
        faces.push({x:axis?center:base,z:axis?base:center,L:b-a,angle:axis?(s>0?0:pi):s*pi/2});
      }
    }
    return faces;
  }
  function facade(f,h,theme,door){
    const {x,z,L,angle}=f,{brick,dining,focus,accent,qin}=theme;
    const co=Math.cos(angle),si=Math.sin(angle);
    const at=(t,d)=>[x+co*t+si*d,z-si*t+co*d];
    function tile(t,y,off,w,height,depth,c,type='细部') {
      const [u,v]=at(t,off);
      part(type,u,y,v,w,height,depth,c,angle);
    }
    if(L<1.25)return;
    const n=Math.max(1,Math.floor((L-.7)/(dining?3.15:3.56))),spacing=(L-.62)/n;
    const stories=theme.stories||Math.max(1,Math.round(h/(dining?4:3.38))),step=(h-.32)/stories;
    const sill=brick?0xf0dabc:0xd9d7cd;
    const entry=door && door.face===f ? door.t : null;
    for(let level=0;level<stories;level++){
      const y=.32+level*step;
      tile(0,y+.07,.065,L,.14,.22,brick?0xb4775b:0xced0ca);
      if(qin)tile(0,y+step*.52,.013,L-.33,step*.539,.034,0x7b8b99);
      if(dining)tile(0,y+step-.09,.21,L,.19,.51,cream,'体块');
    }
    for(let i=0;i<n;i++) {
      const t=(i-(n-1)/2)*spacing;
      const rib=i%4===0&&!dining, stair=!qin&&i%7===3&&n>=8;
      const balconies=brick&&!stair&&focus&&n>5&&(i%5===1||i%5===2);
      if(qin){
        const channel=n>8&&(i===2||i===n-2);
        tile(t-spacing/2,h*.5,.048,channel?.91:.325,h-.27,.123,channel?0x222e41:0xe5e6e7);
        if(channel)tile(t-spacing/2+.48,h*.5,.12,.11,h-.28,.16,0x61707b);
      }
      if(stair)tile(t,h/2,.146,spacing-.06,h-.45,.32,accent,'体块');
      if(rib&&!qin)tile(t-spacing/2+.08,h/2,.19,.34,h-.1,.4,brick?0xe3ba96:cream,'体块');
      const offset=stair?.333:.046;
      for(let j=0;j<stories;j++) {
        if(entry!==null && j===0 && Math.abs(t-entry)<4.5)continue;
        const y=.32+step*j,wh=step*(stair?.77:dining?.72:qin?.49:.58);
        const ww=spacing*(stair?.55:dining?.92:brick?.63:qin?.83:.72);
        const glow=rand()<(dining?.23:.048);
        const tint=glow?0xffefd3:pick([0xe8ecf0,0xffffff,0xcfdbd9,0xe5f7ff,0xf9fffe]);
        tile(t,y+step*.52,offset,ww,wh,1,tint,glow?'暖窗':'窗');
        if(!dining){
          tile(t,y+step*.52-wh/2-.064,offset+.07,ww+.17,.12,.25,sill);
          if(qin){tile(t,y+step*.52+wh/2+.043,.11,ww+.11,.065,.185,slate);tile(t,y+step*.798,.072,ww,.13,.079,0x5e7079);}

          if(balconies&&j>0){
            const bal=spacing-.04;
            tile(t,y+.03,.42,bal,.17,.95,cream,'体块');
            tile(t,y+.52,.865,bal,.58,.079,0x78969c);
            tile(t,y+.9,.865,bal,.105,.093,matte);
            tile(t-bal*.5+.04,y+.49,.46,.08,.88,.82,cream);
          }
        }
      }
    }
    tile(0,h-.2,.13,L,.14,.39,0x838987);
    tile(0,h+.075,.21,L+.45,.36,.51,cream,'体块');
    if(entry===null)return;
    const t=entry,canopy=clamp(door.depth*.56,1.35,3.1),height=step-.27;
    tile(t,height/2+.11,.44,6.25,height,.27,0x304a54);
    for(const i of [-1,1]) {
      tile(t+i*1.02,1.54,.59,1.94,2.72,1,0xe3f1ea,'窗');
      tile(t+i*2.72,height/2,.66,.49,height,.46,accent,'体块');
      tile(t+i*3.04,height/2,canopy-.24,.24,height,.24,stone,'体块');
      tile(t+i*1.1,1.48,.66,.055,.68,.11,0xebe5cb);
    }
    tile(t,height+.01,canopy*.5,7.8,.37,canopy,cream,'体块');
    tile(t,height+.24,canopy*.5,7.84,.12,canopy+.04,accent);
    tile(t,.14,canopy*.5,7.6,.28,canopy+.25,stone);
    const a=at(t,.2),b=door.point;
    line(a,b,5.8,.07,0xdfd4bd);
    corridors.push([a,b,3.4]);
  }
  function roof([x,z,u,v],h,theme,main) {
    const w=u-x,d=v-z,cx=(u+x)/2,cz=(v+z)/2;
    const axis=d>w,rot=axis?pi/2:0,L=Math.max(w,d),B=Math.min(w,d);
    const origin=(t,s)=>[cx+(axis?s:t),cz+(axis?-t:s)];
    function top(t,s,y,ww,dd,height,color,cast=true) {
      const [a,b]=origin(t,s);
      (cast?block:detail)(a,h+y+height/2,b,ww,height,dd,color,rot);
    }
    top(0,0,.01,L-.28,B-.28,.09,theme.brick?0xc7ae97:0xc0c5bf,false);
    for(const m of [-1,1]){
      top(0,m*(B/2-.15),0,L,.32,.59,cream);
      top(m*(L/2-.15),0,0,.32,B,.59,cream);
      top(0,m*(B/2-.54),.1,L-1,.5,.035,0x949e9d,false);
    }
    if(L<11||B<6)return;
    const unitW=Math.min(7,L*.25),unitD=Math.min(B*.35,4.7);
    const t=-L*.23;
    top(t,0,.11,unitW+.66,unitD+.58,.17,0x849292,false);
    top(t,0,.25,unitW,unitD,2.35,theme.wall);
    top(t,0,2.59,unitW+.46,unitD+.48,.24,cream);
    top(t,0,2.84,unitW-.52,unitD-.56,.04,0x9eacae,false);
    for(let i=-1;i<=1;i++)top(t+i*unitW*.26,unitD/2+.04,.78,unitW*.18,.1,1.08,slate,false);
    top(0,-B*.18,.14,L*.82,.48,.42,0xeaebe5);
    for(let i=0;i<Math.min(5,Math.floor(L/11));i++) {
      const a=L*.06+i*2.63, b=-B*.18;
      top(a,b,.18,2.25,2.57,1.06,0xa8b3b4);
      top(a,b,1.23,2.37,2.73,.13,0xe5e9e4,false);
      const [X,Z]=origin(a,b);
      part('小件',X,h+1.42,Z,1.75,.13,1.75,0x374c54);
      part('小件',X,h+1.50,Z,.57,.095,.57,0x9aa6a7);
      for(let j=0;j<3;j++)detail(X,h+1.515,Z,1.6,.05,.092,0x83989c,j*pi/3);
    }
    if(!main||B<10||L<26)return;
    // 倾斜的蓝灰集热板与浅色铝框。
    for(let i=0;i<Math.min(10,Math.floor(L/5.4));i++){
      const t=-L*.04+i*2.95,s=B*.27;
      top(t,s,.14,.29,2.45,.64,slate);
      const [X,Z]=origin(t,s);
      part('细部',X,h+.83,Z,2.92,.12,3.12,matte,rot,.25);
      part('细部',X,h+.91,Z,2.77,.06,2.95,0x415f76,rot,.25);
      part('细部',X,h+.958,Z,.07,.053,2.95,0x93a6b0,rot,.25);
    }
  }
  for(const b of A.buildings){
    const brick=/^G/.test(b.id),dining=b.kind==='store',focus=!!b.label,qin=/^[A-D]$/.test(b.id);
    const wall=brick?0xcf8968:dining?0xd2c1ae:qin?0xe0e1e0:0xd4c6b0;
    const accent=brick?0x9b5540:dining?0xb05a33:qin?0x97a9a9:0xc5a789;
    const theme={brick,dining,focus,wall,accent,qin,stories:b.stories},h=b.h;
    const areas=b.parts.map(rect),faces=areas.flatMap((_,i)=>perimeter(areas,i));
    const point=C.nodes[b.id];
    let door;
    if(point)for(const face of faces){
      if(face.L<8.4)continue;
      const {x,z,L,angle}=face,dx=point[0]-x,dz=point[1]-z;
      const depth=dx*Math.sin(angle)+dz*Math.cos(angle);
      if(depth<1.5)continue;
      const t0=dx*Math.cos(angle)-dz*Math.sin(angle),t=clamp(t0,-L/2+4.1,L/2-4.1);
      const d=Math.hypot(depth,t0-t);
      if(!door||d<door.d)door={face,t,point,depth,d};
    }
    for(const [i,r] of areas.entries()){
      const [x,z,u,v]=r,w=u-x,d=v-z,cx=(x+u)/2,cz=(z+v)/2;
      occupied.push(r);
      contact(cx,cz,w,d,7,.56,3.35);
      block(cx,h/2,cz,w,h,d,wall);
      detail(cx,.22,cz,w+.48,.44,d+.48,brick?0x93614e:0x9b9c92);
      roof(r,h,theme,!i);
    }
    for(const face of faces)facade(face,h,theme,door);
  }

  // 运动区。球场标线、篮架、网柱与看台均为实体模型。
  const chalk=0xfff8e0;
  function ring(x,z,r,start=0,end=2*pi,width=.134){
    const n=Math.ceil((end-start)*5);
    for(let i=0;i<n;i++) {
      const point=j=>[x+r*Math.cos(start+(end-start)*j/n),z+r*Math.sin(start+(end-start)*j/n)];
      line(point(i),point(i+1),width,.191,chalk,.035);
    }
  }
  function lamp(x,z,large=false,rot=0) {
    const h=large?10.8:5.6;
    pole(x,z,0,h,large?.23:.133,graphite);
    pole(x,z,0,.85,.35,0x71807b);
    if(large){
      block(x,h,z,2.95,.87,.35,graphite,rot);
      for(let i=-1;i<=1;i++){
        const dx=.9*i*Math.cos(rot)+.19*Math.sin(rot);
        const dz=-.9*i*Math.sin(rot)+.19*Math.cos(rot);
        detail(x+dx,h,z+dz,.75,.57,.095,0xffefbe,rot);
      }
    }else {
      detail(x,h,z,.23,.16,1.3,graphite,rot);
      detail(x+.5*Math.sin(rot),h-.06,z+.5*Math.cos(rot),.4,.17,.65,paper,rot);
    }
    contact(x,z,.3,.3,1.35,.38);
  }
  for(const [i,bounds] of A.courts.map(rect).entries()){
    const [x,z,u,v]=bounds,w=u-x,d=v-z,cx=(x+u)/2,cz=(z+v)/2;
    contact(cx,cz,w,d,3,.34,1.6);
    floor(cx,cz,w,d,.1,0x996255);
    floor(cx,cz,w-7,d-7,.117,i===1?0x538f88:0x55988c);
    // 西侧运动区。北场东侧为足球，西侧两片羽毛球，南场为两片篮球。
    for(let lane=0;lane<3;lane++){
      const off=.66+lane*.94, r=5.4-off;
      for(const s of [-1,1]) {
        floor(cx,cz+s*(d/2-off),w-10.8,.08,.19,chalk);
        floor(cx+s*(w/2-off),cz,.08,d-10.8,.19,chalk);
        for(const t of [-1,1]){
          const a=Math.atan2(t,s);
          ring(cx+s*(w/2-5.4),cz+t*(d/2-5.4),r,a-pi/4,a+pi/4,.08);
        }
      }
    }
    const n=i===0?1:2;
    for(let j=0;j<n;j++){
      const X=i?cx+(j-.5)*18.6:x+.607*w,w2=i?15:21.5,d2=i?28:34.6;
      if(!i){
        floor(X,cz,w2+1.2,d2+.8,.131,0x438668);
        for(let k=-4;k<=4;k+=2)floor(X,cz+k*d2/9,w2,d2/9,.153,0x5a9d6e);
        for(const sign of [-1,1]){
          const Xb=x+10,Zb=cz+sign*8.7;
          floor(Xb,Zb,7.9,15.4,.138,0x418572);
          for(const t of [-6.7,-5.95,-1.98,0,1.98,5.95,6.7])floor(Xb,Zb+t,6.1,.1,.19,chalk);
          for(const t of [-3.05,-2.59,0,2.59,3.05])floor(Xb+t,Zb,.098,13.4,.19,chalk);
          for(const t of [-1,1])pole(Xb+t*3.13,Zb,.155,1.55,.091,graphite);
          detail(Xb,1.71,Zb,6.26,.08,.065,cream);
          for(let k=0;k<4;k++)detail(Xb,1.05+k*.16,Zb,6.26,.019,.043,graphite);
        }
      }else floor(X,cz,w2,d2,.133,0xc57857);
      const left=X-w2/2,right=X+w2/2;
      for(const edge of [left,right])floor(edge,cz,.15,d2,.19,chalk);
      for(const edge of [cz-d2/2,cz,cz+d2/2])floor(X,edge,w2,.15,.19,chalk);
      for(const dir of [-1,1]){
        const Z=cz+dir*d2/2;
        {
          const boxW=i?5.3:11,boxD=i?5.6:5;
          if(i)floor(X,Z-dir*boxD/2,boxW,boxD,.143,0x58938f);
          for(const a of [-1,1])floor(X+a*boxW/2,Z-dir*boxD/2,.15,boxD,.19,chalk);
          floor(X,Z-dir*boxD,boxW,.15,.19,chalk);
          if(i){
            pole(X,Z+dir*1.37,.1,3.5,.18,matte);
            detail(X,3.47,Z,.16,.16,2.94,matte);
            detail(X,3.46,Z-dir*1.36,1.85,1.05,.13,cream);
            detail(X,3.45,Z-dir*1.45,.77,.52,.07,0xde6639);
            part('小件',X,3.1,Z-dir*1.82,.62,.11,.62,0xe0754b);
            ring(X,Z-dir*boxD,1.83);
          } else {
            for(const a of [-1,1])pole(X+a*2.1,Z,.19,2.14,.13,cream);
            detail(X,2.36,Z,4.34,.15,.17,cream);
            for(let k=-4;k<=4;k++)detail(X+k*.43,1.24,Z+dir*.34,.045,2.1,.045,paper);
            for(let k=0;k<5;k++)detail(X,.36+k*.41,Z+dir*.34,4.22,.043,.041,paper);
          }
        }
      }
      ring(X,cz,i?1.9:3.2);
    }
    for(const Z of [z,v]){
      const rot=Z===z?0:pi;
      for(const X of [x+.42,u-.42])lamp(X,Z,true,rot);
      detail(cx,2.65,Z,w,.073,.085,0x527d73);
      for(let k=0;k<=10;k++)pole(x+w*k/10,Z,.1,2.58,.096,0x426658);
    }
  }
  // 下沉广场。街面从切开的砂岩基座下探至负标高，地下廊道和楼梯独立成型。
  // 铺装、栏杆、进深和灯带用于解释空间，具体构造及现场开放情况仍待核实。
  bucket('廊下灯带',cube,new T.MeshBasicMaterial({toneMapped:false}));
  bucket('广场玻璃',panel,new T.MeshPhongMaterial({
    transparent:true,opacity:.40,side:T.DoubleSide,depthWrite:false,
    shininess:72,specular:0xe8f8ff
  }));
  const tintGlass=(x,y,z,w,h,color,angle=0)=>part('广场玻璃',x,y,z,w,h,1,color,angle);
  const lightBar=(x,y,z,w,h,d)=>part('廊下灯带',x,y,z,w,h,d,0xffdda2);
  const paving=rect(A.plaza.rim);
  const mainRim=rect(A.courtyard.rim);
  occupied.push(paving,mainRim);
  function pave(x,z,u,v,y,base=true) {
    const nx=Math.max(1,Math.round((u-x)/1.52)), nz=Math.max(1,Math.round((v-z)/1.04));
    const X=(x+u)/2,Z=(z+v)/2;
    detail(X,y-.09,Z,u-x,.18,v-z,base?0xd1c3ae:0xcac6b9);
    for(let i=0;i<=nx;i++)detail(x+i*(u-x)/nx,y+.005,Z,.022,.012,v-z,0xa39f94);
    for(let i=0;i<=nz;i++)detail(X,y+.005,z+i*(v-z)/nz,u-x,.012,.022,0xa7a299);
  }
  function seatBed(x,z,y,w,d,withTree=false) {
    const shadow=0x596667;
    detail(x,y+.08,z,w+.08,.16,d+.08,shadow);
    block(x,y+.31,z,w,.41,d,0xd3cbb9);
    detail(x,y+.54,z,w+.13,.093,d+.12,0xf1e5d0);
    detail(x,y+.596,z,w-.27,.044,d-.32,0x62644b);
    for(let i=0;i<4;i++)detail(x,y+.624,z+d/2-.31+.097*i,w-.16,.064,.088,0xb57446);
    const count=Math.max(2,Math.floor(w/.39));
    const greens=[0x78a753,0x799964,0x9ab563,0x769850,0xb4bb61];
    for(let i=0;i<count;i++){
      const X=x+(w-.71)*(i/(count-1)-.5),height=.24+.11*Math.cos(i);
      part('叶簇',X,y+.709,z-.12,.36,height,.34,greens[i%5],i*.45);
    }
    if(withTree){
      pole(x,z,y+.57,2.45,.15,0x785539);
      part('树冠',x,y+3.35,z,1.37,1.53,1.45,0x78a658,.56);
      for(let j=0;j<5;j++)part('叶簇',x+Math.cos(j*1.26)*.89,y+3.24+.46*Math.sin(j*1.83),
        z+Math.sin(j*1.26)*.79,.88,1.17,.91,greens[j],j*.73);
    }
  }
  function fence(x,z,u,v,y){
    const len=Math.hypot(u-x,v-z),angle=-Math.atan2(v-z,u-x),n=Math.ceil(len/1.43);
    for(let i=0;i<=n;i++)pole(x+(u-x)*i/n,z+(v-z)*i/n,y,1.08,.077,0x3c5052);
    detail((x+u)/2,y+1.10,(z+v)/2,len+.09,.084,.092,0x394e53,angle);
    detail((x+u)/2,y+.14,(z+v)/2,len,.063,.074,0x7a8c89,angle);
    tintGlass((x+u)/2,y+.60,(z+v)/2,len-.06,.86,0x7bafb7,angle);
  }
  // 勤园 D 南面的地下一层。场地颜色、玻璃门、木看台及扶梯参考走访照片。
  // 两排各五片白线按学校示意图布置。立面朝向、间距与层高不是测绘数据。
  {
    const [x,z,u,v]=rect(A.courtyard.opening),[l,t,r,b]=mainRim;
    const X=(x+u)*.5,Z=(z+v)*.5,w=u-x,d=v-z,top=.09,low=-A.courtyard.depth,h=top-low;
    const concrete=0xcac4bf,steel=0x63767b,metal=0xaab7b9;
    const ends=[X-8.42,X+5.62],steps=28,run=8.96,dt=run/steps,dh=h/steps;
    const escalator=X-7.05;
    pave(l,t,r,z,top);pave(l,v,r,b,top);pave(l,z,x,v,top);pave(u,z,r,v,top);
    for(const [a,c] of [[[X,t],[X,C.nodes.D[1]]],[[X,b],[X,paving[1]]],
      [[l,Z],[C.nodes.P[0],Z]],[[r,Z],[C.nodes.H[0],Z]]]) {
      line(a,c,4.16,.063,0xe0d4bf);corridors.push([a,c,2.24]);
    }
    // 真实开挖后的四面挡墙和底板。灰缝、四周投影、塑胶面颗粒均按局部坐标烘焙。
    for(const side of [-1,1]){
      block(X,low+h/2,Z+side*(d/2+.49),w+2,h-.004,1,0x605e61);
      block(X+side*(w/2+.49),low+h/2,Z,1,h-.004,d+.06,0x605e61);
    }
    block(X,low-.25,Z,w+.42,.39,d+.4,0x555e66);
    const size=1152,data=new Uint8ClampedArray(size*size*4);
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const ax=(i+.5)*w/size, az=(j+.5)*d/size;
      const a=Math.min(ax,w-ax),s=Math.min(az,d-az);
      const grit=Math.sin(13*i+109*j)*3+Math.cos(7*j-5*i)*2;
      const blue=a>2.7&&s>9.46;
      const tone=blue?grit+1.7*Math.sin(.06*j+.023*i):grit+
        (ax%1.23<.034||az%.71<.019?-21:0)+4*Math.sin(3*Math.floor(ax/1.23)-5*Math.floor(az/.71));
      const shade=1-.37*Math.exp(-.82*a)-.19*Math.exp(-s*.7)-
        .26*Math.exp(-Math.abs(s-run)*1.72)*(ax>w*.5-9&&ax<w*.5+6?1:0);
      const k=(j*size+i)*4;
      data[k]=((blue?46:202)+tone)*shade; data[k+1]=((blue?126:195)+tone)*shade;
      data[k+2]=((blue?143:179)+tone)*shade; data[k+3]=255;
    }
    const base=mesh('勤园 D 南侧 · 下沉场地',new T.PlaneGeometry(w,d),
      new T.MeshLambertMaterial({map:texture(size,size,new Uint8Array(data.buffer))}));
    base.rotation.x=-pi/2;base.position.set(X,low,Z);
    const stripe=(a,c,sw,sd)=>detail(a,low+.035,c,sw,.016,sd,0xeff5e8);
    for(const sign of [-1,1])for(let j=-2;j<=2;j++){
      const a=X+j*10.17, c=Z+sign*8.92;
      // 不设球架和球网。每侧各自的发球中线止于前发球线。
      detail(a,low+.009,c,6.24,.026,13.54,0x365eaa);
      for(const p of [-3.05,-2.59,2.59,3.05])stripe(a+p,c,.081,13.46);
      for(const p of [-6.7,-5.94,-1.98,1.98,5.94,6.7])stripe(a,c+p,6.16,.082);
      for(const p of [-1,1])stripe(a,c+p*4.34,.076,4.72);
      for(const p of [-1,1])stripe(a+p*2.89,c,.35,.088);
    }
    // 纵向灯柱布置在场地间隙。暖白发光面不依赖额外场景光源。
    for(const row of [-1,1])for(const i of [-1.5,1.5]){
      const a=X+i*10.17,c=Z+row*8.92;
      pole(a,c,low,5.73,.094,0xe4e0d4);
      pole(a,c,low,.59,.18,0xced0ce);
      detail(a,low+5.71,c,.94,.13,.15,0xd3d6d9);
      for(const s of [-1,1]){
        detail(a+s*.38,low+5.83,c,.55,.19,.43,0x809294);
        lightBar(a+s*.38,low+5.728,c,.48,.044,.365);
      }
    }
    // 四周分格浅灰石材。各入口留出后退的门廊，窗后有进深和暗部。
    function wall(a,c,angle,length,inside){
      const cos=Math.cos(angle),sin=Math.sin(angle);
      const unit=(p,y,off,W,H,D,col)=>detail(a+p*cos+off*sin,y,c-p*sin+off*cos,W,H,D,col,angle);
      const n=Math.max(1,Math.round(length/1.64)),bw=length/n;
      for(let j=0;j<n;j++){
        const p=(j+.5)*bw-length/2;
        const glass=inside && j>0 && j<n-1;
        for(let k=glass?3:0;k<4;k++){
          unit(p,low+(k+.5)*h/4,.052,bw-.027,h/4-.028,.101,k===3?0xb8a9a2:0xc7b8b2);
        }
        if(!glass)continue;
        const door=j%6===3||j%6===4;
        unit(p,low+1.51,.076,bw-.032,2.99,.076,door?0x263740:0x40535a);
        if(j%3!==1){
          unit(p,low+.65,.24,bw-.024,.91,.25,0x758452);
          unit(p,low+1.19,.26,bw,.097,.34,0xeeeadd);
        }
        if(j%6===2) {
          const px=a+p*cos+.46*sin,pz=c-p*sin+.46*cos;
          pole(px,pz,low,3.04,.34,0xeee9e4);
        }
        unit(p,low+2.98,.53,bw,.12,1.02,0x927756);
        const L=a+p*cos+.41*sin,M=c-p*sin+.41*cos;
        part('廊下灯带',L,low+2.885,M,bw*.74,.046,.073,0xffeed1,angle);
        const G=a+p*cos+1.06*sin,F=c-p*sin+1.06*cos;
        tintGlass(G,low+1.51,F,bw-.028,2.96,door?0x67898f:0x528895,angle);
        unit(p-bw*.5,low+1.53,1.06,.077,3.11,.136,0x2a343b);
        unit(p,low+2.47,1.06,bw,.069,.133,0x364247);
        unit(p,low+.096,1.06,bw,.17,.13,0x374348);
        if(door)unit(p+(j%6===3?.63:-.63),low+1.3,1.17,.056,.68,.071,metal);
        unit(p,low+3.12,.65,bw,.17,1.46,0x423d39);
        unit(p,top-.522,1.21,bw-.023,.99,.36,0xb4aaa2);
      }
      unit(0,top-.08,inside?.63:.105,length,.16,inside?1.64:.43,0xd9d9d4);
    }
    wall(x,Z,pi/2,d,false);
    wall(u,Z,-pi/2,d,true);
    wall((x+ends[0])/2,z,0,ends[0]-x,true);
    wall((u+ends[1])/2,z,0,u-ends[1],true);
    wall(X,v,pi,w,false);
    fence(x,z,x,v,top);fence(u-1.13,z,u-1.13,v,top);
    fence(x,z+1.04,ends[0],z+1.04,top);
    fence(ends[1],z+1.04,u-1.13,z+1.04,top);
    for(const s of [-1,1]){
      const a=X+s*w*.5, y=X+s*16.4;
      fence(a,v,y,v,top);fence(y,v,y,v-1.7,top);
      for(const q of [-1,1])seatBed(X+s*16.8,Z+q*(d/2+3.04),top,4.1,1.43,true);
      seatBed(X+s*(w/2+2.75),Z+12.2,top,3.17,1.75,true);
      seatBed(X+s*(w/2+2.75),Z-12.2,top,3.17,1.75,true);
      seatBed(x+1.25,Z+s*8.7,low,1.6,2);
    }
    // 中央有浅色踏步的木色看台。十排木面，两端各有不穿模的挡墙。
    for(const side of [-1,1]){
      const a=X+side*9.11;
      for(let i=0;i<10;i++){
        const high=top-(i+1)*h/10,c=v-(i+.5)*run/10;
        block(a,(high+low-.14)/2,c,14.58,high-low+.14,run/10,0x89796d);
        for(let j=0;j<5;j++)
          detail(a,high+.03,c+(j-2)*run/50,14.57,.081,run/50-.009,j%2?0xac7856:0xb77e59);
      }
      const L=Math.hypot(h,run);
      part('体块',X+side*16.46,(top+low)/2+.37,v-run/2,.26,1.35,L,concrete,0,-Math.atan2(h,run));
    }
    // 北面的大台阶和南看台中间的步行梯。
    for(const [s,width] of [[1,11.25],[-1,3.64]]){
      for(let i=0;i<steps;i++){
        const high=top-(i+1)*dh,c=(s===1?z:v)+s*(i+.5)*dt;
        block(X,(high+low-.18)*.5,c,width,high-low+.18,dt+.003,0xafa9a1);
        detail(X,high+.014,c,width,.03,dt-.004,0xe5e0d6);
        detail(X,high+.031,c+s*dt*.4,width,.016,.035,0xaca299);
      }
    }
    for(let i=0;i<5;i++){
      const c=z+(i+.5)*run/5,level=top-h*i/5;
      block(X,level-.26,c,2.28,1.43,run/5-.063,0xbebbb0);
      detail(X,level+.473,c,2.36,.077,run/5-.021,0xe1ded4);
      detail(X,level+.526,c,2.04,.076,run/5-.38,0x73904a);
    }
    // 单条静态扶梯与相邻步道。走访照片只表明设施存在，未据此假设可用。
    const incline=Math.atan2(h,run),span=Math.hypot(run,h);
    function slope(a,offset,width,height,color,cast=false) {
      part(cast?'体块':'细部',a,(top+low)/2+offset,z+run/2,width,height,span,color,0,incline);
    }
    slope(escalator,-.63,1.81,.76,0x36434b,true);
    for(let i=0;i<steps;i++){
      const c=z+(i+.5)*dt,level=top-(i+1)*dh;
      detail(escalator,level-.092,c,1.18,.179,dt,0x455157);
      detail(escalator,level,c+dt*.45,1.14,.025,.041,0xe8b954);
    }
    for(const s of [-1,1]){
      const a=escalator+s*.768;
      slope(a,.04,.31,.31,0xd4d9d9);
      slope(a,.143,.277,.089,0x7c898f);
      slope(a,.585,.044,.87,0x91adb5);
      slope(a,1.047,.152,.107,0x23353c);
      for(const side of [-1,1]){
        const c=side===1?z-dt:z+run+dt,level=side===1?top:low;
        detail(a,level+.185,c,.35,.36,1.14,0x39474c);
        detail(a,level+.595,c,.065,.91,.77,0x91adb5);
        detail(a,level+1.047,c,.149,.107,.84,0x212e36);
        detail(a,level+.611,c-side*.4,.149,.906,.093,0x212e36);
      }
      const railing=X+s*5.51;
      slope(railing,1.03,.091,.098,steel);
      for(let j=0;j<=steps;j+=4)pole(railing,z+j*dt,top-dh*j-.17,1.2,.078,steel);
    }
    for(const s of [-1,1]){
      const a=ends[s<0?0:1]+s*.08;
      slope(a,.12,.235,1.01,concrete,true);
      slope(a,1.018,.083,.092,steel);
      for(let j=0;j<=steps;j+=4)pole(a,z+j*dt,top-dh*j+.27,.78,.071,steel);
      for(let j=0;j<4;j++)detail(escalator,(s===1?top:low)+.031,
        (s===1?z:z+run)-s*(.31+.19*j),1.13,.039,.078,0xe2bf67);
    }
  }
  {
    const [x,z,u,v]=opening,[l,t,r,b]=paving;
    const X=(x+u)/2,Z=(z+v)/2,w=u-x,d=v-z;
    const bottom=-A.plaza.depth, top=.09, h=top-bottom;
    const rise=h/24,step=.334,landing=1.24,run=24*step+landing;
    const bronze=0x896744,granite=0xc6bcaa,steel=0x4b6060;
    contact(X,Z,r-l,b-t,2.24,.23);
    pave(l,t,r,z,top);pave(l,v,r,b,top);
    pave(l,z,x,v,top);pave(u,z,r,v,top);
    // 过渡步道留有两侧出入口，连接到示意路网的西侧与广场南侧。
    const westEnd=P(920,975),southEnd=P(1125,1079);
    for(const [start,end] of [[[l,Z],westEnd],[[X,b],southEnd]]) {
      line(start,end,4.62,.071,0xd6c6a9);corridors.push([start,end,2.4]);
    }
    // 洞壁填满基座的留缝，使全景回转时也看不到台座截层。
    for(const dir of [-1,1]){
      block(X,bottom+h*.5,Z+dir*(d/2+.49),w+2,h-.01,1,0x5d6c6d);
      block(X+dir*(w/2+.49),bottom+h*.5,Z,1,h-.01,d+.1,granite);
    }
    block(X,bottom-.21,Z,w+.27,.34,d+.18,0x545c59);
    // 深色踢脚、反射和边缘接触阴影烘入石材纹理。纹理与实体台阶使用同一坐标。
    const pw=1024,ph=416,tile=new Uint8ClampedArray(pw*ph*4);
    for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){
      const a=(i+.5)/pw, f=(j+.5)/ph;
      const px=a*w,pz=f*d,edgeZ=Math.min(pz,d-pz),edgeX=Math.min(px,w-px);
      const seamX=px/1.21,seamZ=pz/.76;
      const gap=Math.abs(seamX-Math.round(seamX))<.008 || Math.abs(seamZ-Math.round(seamZ))<.013;
      const grain=Math.cos((Math.floor(seamX)+18*Math.floor(seamZ))*73)*4+Math.cos(4*i+j)*3;
      const fade=.43*Math.exp(-edgeZ*.91)+.17*Math.exp(-Math.abs(edgeX-run)*1.45);
      const inlay=edgeZ>2.18&&edgeZ<2.49;
      const tone=grain+(inlay?-46:0)+(gap?-35:0);
      const off=(j*pw+i)*4;
      tile[off]=(204+tone)*(1-fade);tile[off+1]=(189+tone)*(1-fade);
      tile[off+2]=(165+tone)*(1-fade*.72);tile[off+3]=255;
    }
    const tiles=mesh('下沉广场 · 负一层',new T.PlaneGeometry(w,d),
      new T.MeshLambertMaterial({map:texture(pw,ph,new Uint8Array(tile.buffer))}));
    tiles.rotation.x=-pi/2;tiles.position.set(X,bottom,Z);
    for(const dir of [-1,1]){
      const edgeZ=Z-dir*d*.5,angle=dir===1?0:pi;
      // 一层连廊具有真实的檐深、侧柱、内墙、玻璃门及门后照明。
      const n=9,B=(w-1.2)/n;
      detail(X,bottom+.18,edgeZ+dir*.19,w,.36,.38,0x445359);
      block(X,top-.18,edgeZ+dir*.65,w+.35,.46,1.56,0xc7b99f);
      detail(X,top-.422,edgeZ+dir*.7,w,.056,1.35,0x836344);
      lightBar(X,top-.46,edgeZ+dir*1.27,w-.66,.059,.063);
      detail(X,top-.32,edgeZ+dir*1.424,w,.12,.07,0x835636);
      fence(x+.12,edgeZ+dir*1.2,u-.12,edgeZ+dir*1.2,top);
      for(let i=0;i<n;i++) {
        const a=X+(i-(n-1)/2)*B,door=i===4 || i===1 || i===7;
        const wall=door?0x2e4149:(i%3===0?0x93623a:0x516877);
        detail(a,bottom+1.97,edgeZ+dir*.08,B-.14,3.64,.10,wall);
        for(let j=0;j<5;j++){
          const s=a+(j-2)*B*.162;
          detail(s,bottom+1.77,edgeZ+dir*.20,.094,2.78,.12,i%3===0?0xc79357:0x82939c);
        }
        if(i%3===0||door)lightBar(a,bottom+3.24,edgeZ+dir*.24,B-.44,.08,.08);
        if(!door) {
          detail(a,bottom+.84,edgeZ+dir*.235,B-.42,.77,.1,0xa3917c);
          detail(a,bottom+1.28,edgeZ+dir*.26,B-.42,.13,.14,0xdbc09b);
        }
        tintGlass(a,bottom+1.91,edgeZ+dir*.40,B-.17,3.36,door?0xc5dad4:0x7cbbcb,angle);
        for(let j=-1;j<=1;j++){
          const s=a+j*B*.248;
          detail(s,bottom+1.92,edgeZ+dir*.43,.073,3.52,.10,steel);
          if(door && j)detail(a+j*.13,bottom+1.21,edgeZ+dir*.54,.049,.64,.095,0xe4cdb2);
        }
        detail(a,bottom+2.77,edgeZ+dir*.45,B-.15,.107,.125,steel);
        detail(a,bottom+3.62,edgeZ+dir*.48,B-.09,.34,.25,bronze);
        for(let j=0;j<2;j++){
          const s=a+(j-.5)*B;
          detail(s,bottom+1.96,edgeZ+dir*.42,.24,3.86,.61,0xcbbba1);
          detail(s,bottom+1.94,edgeZ+dir*.752,.106,3.74,.064,0x8a765c);
        }
      }
      // 从广场两端各走两跑，每跑十二级，中部留水平休息平台。
      const side=dir===1?x:u, stairWidth=dir===1?7.1:5.24;
      const rail=(a,ay,b,by,k)=>{
        const length=Math.hypot(b-a,by-ay);
        part('细部',(a+b)*.5,(ay+by)*.5,k,length,.091,.089,steel,0,0,Math.atan2(by-ay,b-a));
      };
      for(let i=0;i<24;i++){
        const xx=side+dir*(step*(i+.5)+(i>=12?landing:0));
        const level=top-rise*(i+1);
        block(xx,(level+bottom-.14)/2,Z,step+.005,level-bottom+.14,stairWidth,0xb9b09c);
        detail(xx,level+.011,Z,step-.011,.029,stairWidth,0xe0d8c6);
        detail(xx+dir*(step*.5-.024),level+.028,Z,.045,.019,stairWidth,0x9a886f);
      }
      const x0=side+dir*step*12,x1=x0+dir*landing;
      block((x0+x1)/2,bottom+h/4,Z,landing,h/2,stairWidth,0xd5cab6);
      for(const r0 of [-1,0,1]){
        const k=Z+r0*(stairWidth/2-.19);
        for(const j of [0,1]){
          const start=j===0?side:x1,y=top-rise*12*j;
          rail(start,y+1.01,start+dir*step*12,y+1.01-rise*12,k);
          for(let p=0;p<=12;p+=3)pole(start+dir*step*p,k,y-p*rise-.18,1.2,.07,steel);
        }
        rail(x0,bottom+h*.5+1.01,x1,bottom+h*.5+1.01,k);
      }
      for(const s of [-1,1]){
        const a=Z+s*stairWidth*.5, b=Z+s*(d*.5-1.21);
        fence(side,b,side,a,top);
        const strip=Math.abs(b-a);
        // 两侧台地与间接照明形成明暗层级，避开楼梯和底层门扇。
        for(let j=0;j<6;j++){
          const L=run/6,X0=side+dir*L*(j+.5),Y=top-(j+1)*h/6;
          block(X0,(Y+bottom-.21)/2,(a+b)/2,L,Y-bottom+.21,strip,0xa0927f);
          detail(X0,Y+.017,(a+b)/2,L-.018,.073,strip,0xe4d7bb);
          if(j<5){
            const q=X0+dir*(L/2-.26);
            detail(q,Y+.10,(a+b)/2,.53,.085,strip-.16,0xa26d45);
            lightBar(X0+dir*(L/2+.045),Y-.083,(a+b)/2,.095,.052,strip-.22);
          }
        }
        seatBed(X+dir*5,Z+s*(d/2-2.49),bottom,3.6,1.02);
        seatBed(X+dir*10,Z+s*(d/2+3.04),top,4.94,1.55,true);
        const L=side-dir*3.6;
        lamp(L,Z+s*5.33,false,-dir*pi/2);
      }
    }
  }

  // 根据占地与道路净距决定行道树、林下灌木与路灯的位置。
  const flanks=occupied.map(([a,b,c,d])=>[a,b,c,d]);
  function vacant(x,z,r) {
    if(x<west+4+r||x>east-4-r||z>south-4-r||z<Math.max(north+4,shoreline(x)+4)+r)return false;
    for(const [a,b,c,d] of flanks)if(x>a-r&&x<c+r&&z>b-r&&z<d+r)return false;
    for(const [[a,b],[c,d],w] of corridors){
      if(x<Math.min(a,c)-w-r||x>Math.max(a,c)+w+r||z<Math.min(b,d)-w-r||z>Math.max(b,d)+w+r)continue;
      const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
      if((x-a-t*dx)**2+(z-b-t*dz)**2<(w+r)**2)return false;
    }
    return true;
  }
  for(const X of [879,961])for(let j=360;j<1420;j+=98){
    const [x,z]=P(X,j);
    if(vacant(x,z,.48)){
      lamp(x,z,false,X<920?pi/2:-pi/2);
      flanks.push([x-.3,z-.3,x+.3,z+.3]);
    }
  }
  function bench(X,Z,ang=0){
    const [x,z]=P(X,Z);
    if(!vacant(x,z,1.2))return;
    for(const i of [-1,1])block(x+i*.83*Math.cos(ang),.24,z-i*.83*Math.sin(ang),.18,.48,.62,graphite,ang);
    for(const s of [-1,0,1])detail(x+s*.21*Math.sin(ang),.53,z+s*.21*Math.cos(ang),2.43,.13,.176,0xb97744,ang);
    detail(x-.34*Math.sin(ang),.81,z-.34*Math.cos(ang),2.43,.62,.14,0xc58250,ang);
    contact(x,z,1.1,1.1,1,.4);
    flanks.push([x-1.12,z-1.12,x+1.12,z+1.12]);
  }
  for(let j=0;j<5;j++){
    bench(1055+j*32,1014);bench(754,679+j*53,pi/2);bench(1610+j*44,1023);
  }
  const foliage=[0x5a9469,0x8cb564,0x90b975,0x609772,0x578d65,0x9cba63,0xa6bd72,0x629c74,0x549174];
  const evergreen=[0x38745e,0x4f8465,0x4a846b,0x47775b];
  const bush=[0x8bb357,0x88a952,0x719559,0x699a63,0xb8c567];
  const placed=[];
  function plant(x,z,r,kind){
    const shrub=kind==='shrub',fir=kind==='pine';
    const radius=r*(fir?1:1.18);
    if(!vacant(x,z,radius+.39))return;
    for(const [xx,zz,rr] of placed)if((x-xx)**2+(z-zz)**2<(.72*(r+rr))**2)return;
    placed.push([x,z,r]);
    contact(x,z,0,0,r*(shrub?1.45:1.86),shrub?.43:.62);
    const rot=rand()*pi*2;
    if(shrub){
      part('叶簇',x,r*.48,z,r,r*.81,r*.86,pick(bush),rot);
      return;
    }
    const h=1.9+r*.73+rand()*.8;
    pole(x,z,0,h,.16+r*.065,0x796448);
    if(fir){
      const c=pick(evergreen);
      for(let i=0;i<3;i++){
        const size=r*(1-i*.18);
        part('针叶',x,h+(i-.37)*r*.83,z,size,2.36*size,size,c,rot+i*.22);
      }
      return;
    }
    const c=rand()<.066?pick([0xdab664,0xde9b55,0xcf8055]):pick(foliage);
    part('树冠',x,h,z,r*.88,r*(.99+rand()*.48),r*.87,c,rot);
    for(let k=0;k<4;k++){
      const a=rot+k*pi/2,size=r*(.48+rand()*.19);
      part('叶簇',x+Math.sin(a)*r*.56,h+(rand()-.54)*r,z+Math.cos(a)*r*.56,size,.97*size,size,c,a);
    }
  }
  function avenue(x,z,u,v,n,r,kind='tree'){
    for(let i=0;i<n;i++){
      const t=i/(n-1),[a,b]=P(x+(u-x)*t,z+(v-z)*t);
      plant(a+(rand()-.5)*.89,b+(rand()-.5)*.89,r*(.84+rand()*.3),kind);
    }
  }
  for(const x of [862,980])for(const [z,v] of [[338,510],[643,1004],[1130,1270]])
    avenue(x,z,x,v,Math.round((v-z)/27),2.55);
  for(const z of [611,1051])avenue(501,z,781,z,11,1.85);
  for(const a of [
    [499,240,864,240,13],[105,1397,855,1397,31],[1015,1394,1764,1394,29],
    [107,326,107,1318,38],[2087,671,2087,1449,24],[203,256,429,256,9],
    [109,585,109,1088,15],[471,1494,1124,1494,23],[1030,386,1353,386,13],
    [1037,605,1315,605,11],[1350,635,1350,1018,14],[1030,907,1220,907,8],
    [1633,853,1919,853,11],[1666,1013,1943,1013,11],[1702,1123,1930,1123,10],
    [1463,766,1939,766,18],[1402,1199,1602,1199,10],[1170,1140,1309,1140,6],
    [535,1180,707,1180,8],[534,520,713,520,7],[132,323,430,323,13],
    [144,1070,389,1070,10],[196,42,721,169,22],[926,108,1492,241,21],
    [1518,242,2087,242,22],[1046,345,1677,506,22],[1418,349,2055,510,24]
  ])avenue(...a,2.48);
  for(const a of [[804,638,804,996,14],[993,677,993,958,10],[1456,868,1456,1014,6],
    [1798,1177,1798,1415,10],[1738,562,1956,562,9],[448,629,448,975,14]])avenue(...a,1.96,'pine');
  for(const a of [[876,621,876,1030],[968,638,968,1043],[508,1134,724,1134],
    [1247,904,1247,1034],[1038,133,1492,245],[1599,244,2086,244],
    [641,1360,849,1360],[1045,1360,1326,1360],[1417,1040,1578,1040],
    [1708,1032,1927,1032],[149,1047,405,1047],[1074,569,1309,569]])
    avenue(...a,Math.ceil(Math.hypot(a[2]-a[0],a[3]-a[1])/6),.97,'shrub');
  for(let i=0;i<410;i++){
    const x=west+8+(W-16)*rand(),z=north+9+(D-18)*rand();
    plant(x,z,1.8+1.5*rand(),rand()<.25?'pine':'tree');
    if(i%3===0)plant(x+3.6,z+2,1.18,'shrub');
  }

  finishGround();
  const color=new T.Color();
  for(const [label,{items,geometry,material,cast}] of Object.entries(batch)){
    if(!items.length)continue;
    const obj=new T.InstancedMesh(geometry,material,items.length);
    obj.name=label;obj.castShadow=cast;obj.receiveShadow=true;
    items.forEach(([matrix,tint],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,color.setHex(tint))});
    obj.computeBoundingSphere();root.add(obj);
  }
  return root;
};


;
/* src/bottle.js */
// Procedural PET bottle and macroscopic drop. The studio highlights, liquid
// and label are all local. Units are normalized to one closed bottle height.
(() => {
  'use strict';
  const TAU = Math.PI*2;
  const clamp = x => Math.max(0,Math.min(1,x));
  const ease = x => { x=clamp(x); return x*x*(3-2*x); };
  const varying = `
    varying vec3 vN, vEye, vP;
    varying vec2 vUV;
  `;
  const vertex = `
    uniform float uRound, uClock;
    #ifdef DROP_SHAPE
      attribute vec3 ballP, ballN;
    #endif
    ` + varying + `
    void main(){
      vec3 p = position, n = normal;
      #ifdef DROP_SHAPE
        p = mix(position,ballP,uRound);
        n = mix(normal,ballN,uRound);
      #endif
      #ifdef USE_INSTANCING
        p = (instanceMatrix*vec4(p,1.)).xyz;
        n = mat3(instanceMatrix)*n;
      #endif
      vP = p;
      vUV = uv;
      #ifdef MENISCUS
        p.y += .00115*sin(27.*p.x+uClock*2.)*cos(21.*p.z-uClock*1.3);
      #endif
      vec4 mv = modelViewMatrix*vec4(p,1.);
      vN = normalMatrix*n;
      vEye = -mv.xyz;
      gl_Position = projectionMatrix*mv;
    }
  `;
  const studio = `
    uniform float uClock, uFade;
    void finish(vec3 color,float alpha){
      gl_FragColor = vec4(clamp(color,0.,1.),clamp(alpha*uFade,0.,1.));
    }
    float strip(float d, float w, float feather) {
      return 1.-smoothstep(w,w+feather,abs(d));
    }
    // Two tall softboxes, a thin strip light and a warm ceiling panel.
    vec3 lights(vec3 r){
      float l = r.z + .24*r.x - .06*r.y;
      float q = r.z - .62*r.x + .075*r.y;
      float a = (strip(l,.061,.106)*.74 + strip(l-.21,.004,.016)*.69)
              * smoothstep(.12,.82,-r.x)*(1.-smoothstep(.60,.96,abs(r.y-.04)));
      float b = (strip(q,.018,.048)*.59 + strip(q+.098,.012,.063)*.21)
              * smoothstep(.1,.67,r.x)*(1.-smoothstep(.55,.98,abs(r.y-.08)));
      float top = smoothstep(.74,.96,r.y+.16*r.x);
      return vec3(.93,.985,1.)*a+vec3(.65,.86,1.)*b+vec3(1.,.964,.84)*top*.72;
    }
    float spec(vec3 r,vec3 dir,float power){
      return pow(max(0.,dot(r,normalize(dir))),power);
    }
  `;

  // Direct sRGB studio shaders. No environment maps or framebuffer copies.
  function shader(T,body,uniforms={},options={}) {
    const material = new T.ShaderMaterial({
      transparent:true, depthWrite:false, toneMapped:false,
      uniforms:{...uniforms,uFade:{get value(){return material.opacity;}}},
      vertexShader:vertex, fragmentShader:varying+studio+body,
      ...options
    });
    return material;
  }
  function mount(T,parent,name,g,m,order=0) {
    const obj = new T.Mesh(g,m);
    obj.name = name;
    obj.renderOrder = order;
    parent.add(obj);
    return obj;
  }
  function spin(T,profile,steps=128){
    return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),steps,-Math.PI);
  }
  // Sculpt a lathed profile and weld the normal at its UV seam.
  function sculpt(geo,rows,fn) {
    const p=geo.attributes.position;
    const columns=p.count/rows-1;
    for(let i=0;i<p.count;i++){
      const a=(Math.floor(i/rows)/columns-.5)*TAU;
      const [r,h] = fn(Math.hypot(p.getX(i),p.getZ(i)),p.getY(i),a,i%rows);
      p.setXYZ(i,Math.sin(a)*r,h,Math.cos(a)*r);
    }
    geo.computeVertexNormals();
    const n=geo.attributes.normal;
    for(let i=0;i<rows;i++){
      const end=i+columns*rows;
      const x=n.getX(i)+n.getX(end), y=n.getY(i)+n.getY(end), z=n.getZ(i)+n.getZ(end);
      const length=Math.hypot(x,y,z)||1;
      n.setXYZ(i,x/length,y/length,z/length);
      n.setXYZ(end,x/length,y/length,z/length);
    }
    return geo;
  }

  function labelTexture(T) {
    const canvas=document.createElement('canvas');
    canvas.width=2048; canvas.height=512;
    const c=canvas.getContext('2d');
    const paper=c.createLinearGradient(0,0,0,512);
    paper.addColorStop(0,'#dbf6ff'); paper.addColorStop(.21,'#ffffff');
    paper.addColorStop(.63,'#f7fdff'); paper.addColorStop(1,'#d8f4ff');
    c.fillStyle=paper; c.fillRect(0,0,2048,512);
    for(const x of [0,1024,2048]){
      c.save(); c.translate(x,0);
      // Linework repeats every half turn, so front and back read the same.
      c.beginPath(); c.rect(-512,0,1024,512); c.clip();
      for(let i=0;i<10;i++){
        c.beginPath(); c.moveTo(-512,72+18*i);
        c.bezierCurveTo(-245,88+19*i,-415,452+11*i,22,508+12*i);
        c.bezierCurveTo(422,560+5*i,259,72+18*i,512,72+18*i);
        c.strokeStyle='#86d8ec53'; c.lineWidth=2; c.stroke();
      }
      for(const [height,offset,color] of [[407,-73,'#a5edf5'],[434,67,'#34cce5'],[451,-35,'#168bd8'],[474,37,'#0750a7']]){
        c.fillStyle=color; c.beginPath(); c.moveTo(-512,height-56);
        c.bezierCurveTo(-351,height-56-offset,-163,height+offset,0,height);
        c.bezierCurveTo(163,height-offset,351,height-56+offset,512,height-56);
        c.lineTo(512,516); c.lineTo(-512,516); c.closePath(); c.fill();
      }
      c.fillStyle='#126bba'; c.fillRect(-512,0,1024,5);
      c.fillStyle='#3cd5e8'; c.fillRect(-512,11,1024,3);
      // The mark is a blue drop over a white current.
      c.save(); c.translate(0,93);
      const blue=c.createLinearGradient(-40,-28,28,54);
      blue.addColorStop(0,'#16dcdb'); blue.addColorStop(.51,'#009bdf');
      blue.addColorStop(1,'#084aa9');
      c.fillStyle=blue;
      c.beginPath(); c.moveTo(0,-63);
      c.bezierCurveTo(-11,-44,-46,-15,-46,10);
      c.bezierCurveTo(-46,66,43,70,46,11);
      c.bezierCurveTo(47,-13,15,-42,0,-63);
      c.closePath(); c.fill();
      c.fillStyle='white'; c.beginPath(); c.moveTo(-43,8);
      c.bezierCurveTo(-6,24,10,-12,44,1);
      c.bezierCurveTo(10,1,4,39,-43,8);
      c.fill(); c.restore();

      c.fillStyle='#064b9e'; c.textAlign='center'; c.textBaseline='middle';
      c.font='900 176px "Microsoft YaHei","PingFang SC",sans-serif';
      c.fillText('智',-99,248); c.fillText('援',99,248);
      c.font='bold 33px Arial, sans-serif'; c.fillStyle='#147fb1';
      [...'ZHIYUAN'].forEach((letter,i)=>c.fillText(letter,(i-3)*41,370));
      c.restore();
    }
    const texture=new T.CanvasTexture(canvas);
    texture.anisotropy=4;
    texture.wrapS=T.RepeatWrapping;
    return texture;
  }

  const paperShader = `
    uniform sampler2D uPaper;
    void main(){
      vec3 n=normalize(vN), eye=normalize(vEye);
      float face=max(0.,dot(eye,n));
      float side=dot(n,normalize(vec3(-.55,.65,.74)));
      vec3 artwork=texture2D(uPaper,vUV).rgb;
      vec3 color=artwork*(.77+.20*face+.13*side);
      color += lights(reflect(-eye,n))*.095+.05*pow(1.-face,5.);
      finish(color,1.);
    }
  `;
  const capShader = `
    void main(){
      vec3 n=normalize(vN), eye=normalize(vEye), r=reflect(-eye,n);
      float f=1.-abs(dot(n,eye));
      float key=dot(n,normalize(vec3(-.51,.72,.54)));
      float val=smoothstep(-.48,.94,key);
      vec3 blue=mix(vec3(.007,.121,.357),vec3(.026,.536,.96),val);
      blue += lights(r)*.105 + vec3(.19,.31,.33)*pow(f,3.);
      blue += vec3(.24,.33,.37)*spec(r,vec3(-.74,.62,.34),27.);
      blue *= .84+.16*smoothstep(.914,.93,vP.y);
      finish(blue,1.);
    }
  `;
  const petShader = `
    void main(){
      vec3 n=normalize(vN), eye=normalize(vEye), r=reflect(-eye,n);
      float face=clamp(abs(dot(n,eye)),0.,1.), fres=pow(1.-face,2.4);
      float rim=1.-smoothstep(.012,.22,face);
      float bend=smoothstep(.035,.56,abs(n.y));
      vec3 soft=lights(r);
      float sun=spec(r,vec3(-.52,.70,.53),58.);
      float band=strip(r.y+.29,.026,.077)*bend;
      float beam=strip(r.y-.57,.013,.035)*bend;
      vec3 glass=mix(vec3(.54,.89,.99),vec3(.036,.38,.66),rim);
      glass+=soft*.88+sun*vec3(1.,.93,.73)+.35*beam;
      glass-=vec3(.30,.26,.19)*band;
      float a=.104+.69*fres+.69*soft.r+.62*sun+.31*band+.32*beam+.13*bend;
      #ifdef INSIDE
        a=.038+.25*fres+.146*soft.g+.055*bend;
      #endif
      #ifdef THREAD
        a=.47+.44*fres+.54*soft.g;
      #endif
      finish(glass,a);
    }
  `;
  const waterShader = `
    uniform float uLevel;
    void main(){
      float surface=uLevel+.00115*sin(27.*vP.x+uClock*2.)*cos(21.*vP.z-uClock*1.3);
      if(vP.y>surface) discard;
      vec3 n=normalize(vN), eye=normalize(vEye), r=reflect(-eye,n);
      float face=clamp(abs(dot(n,eye)),0.,1.);
      float edge=1.-face;
      float height=clamp(vP.y/max(.025,uLevel),0.,1.);
      float wave=sin(18.*vP.y+4.*n.x-.4*uClock);
      float arc=strip(edge-.41-.063*wave,.0,.072);
      float bend=smoothstep(.12,.82,abs(n.y));
      float line=1.-smoothstep(.0,.007,surface-vP.y);
      vec3 water=mix(vec3(.021,.525,.829),vec3(.39,.893,.968),height*.85+.10*wave);
      water=mix(water,vec3(.007,.208,.52),smoothstep(.34,1.,edge)*.86);
      water+=vec3(.18,.15,.10)*arc + vec3(.10,.13,.16)*bend + lights(r)*.30;
      water+=vec3(.21,.28,.23)*line;
      water+=vec3(.16,.13,.07)*(1.-smoothstep(.04,.17,vP.y));
      finish(water,.55+.26*edge+.11*bend+.13*line);
    }
  `;
  const poolShader = `
    void main(){
      float rho=length(vP.xz);
      float ripple=sin(rho*31.-uClock*3.+vP.x*1.5);
      float rim=smoothstep(.90,.99,rho);
      vec3 water=mix(vec3(.27,.776,.918),vec3(.91,1.,1.),.32+.16*ripple+.44*rim);
      water+=.24*strip(rho-.77-.032*sin(uClock*2.),.006,.025);
      finish(water,.56+.35*rim+.08*ripple);
    }
  `;
  const beadShader = `
    void main(){
      vec3 n=normalize(vN), eye=normalize(vEye);
      float f=pow(1.-abs(dot(n,eye)),1.34);
      vec3 r=reflect(-eye,n);
      float s=spec(r,vec3(-.69,.56,.33),9.)+.73*spec(r,vec3(.5,-.75,-.48),6.);
      vec3 glass=mix(vec3(.56,.86,1.),vec3(.052,.34,.56),f);
      finish(glass+s,.14+.61*f+.89*s);
    }
  `;

  function bodyProfile(){
    const p=[[0,.037],[.045,.033],[.083,.014],[.098,.004],[.111,0],[.121,0],[.134,.004],
      [.145,.014],[.151,.027],[.154,.042],[.155,.055],[.154,.064]];
    const rib=(y,r,depth)=>{
      for(const [delta,dip] of [[-.018,0],[-.011,.03],[-.006,.52],[-.002,1],[.002,1],
                                  [.006,.52],[.011,.03],[.018,0]]) p.push([r-dip*depth,y+delta]);
    };
    for(const y of [.098,.17,.242,.314]) rib(y,.154,.0068);
    p.push([.154,.351],[.1535,.359],[.151,.365],[.150,.372],[.150,.622],
      [.151,.629],[.1535,.634],[.154,.640]);
    rib(.666,.154,.005);
    rib(.713,.152,.004);
    p.push([.149,.741],[.145,.753],[.139,.767],[.129,.783],[.117,.797],[.101,.809],
      [.084,.821],[.073,.832],[.067,.842],[.064,.854],[.064,.864]);
    return p;
  }
  function radiusAt(profile,y){
    for(let i=1;i<profile.length;i++){
      const [r1,h1]=profile[i];
      if(y>h1) continue;
      const [r0,h0]=profile[i-1];
      return r0+(r1-r0)*clamp((y-h0)/(h1-h0||1));
    }
    return profile[profile.length-1][0];
  }

  globalThis.makeBottle=function makeBottle(T){
    const root=new T.Group(); root.name='智援 · 水瓶';
    const clock={value:0}, level={value:.846};
    const common={uClock:clock};
    const profile=bodyProfile();
    const outer=[...profile,[.065,.868],[.078,.870],[.080,.873],[.079,.878],[.064,.881],
      [.063,.887],[.063,.936],[.062,.941],[.059,.943],[.055,.942],[.054,.939],[.054,.895]];
    const shell=sculpt(spin(T,outer,144),outer.length,(r,y,a)=>{
      const indent=(.5+.5*Math.cos(a*6))*ease((.065-y)/.064)*ease(r/.089);
      return [r-.012*indent,y+.018*indent];
    });
    mount(T,root,'PET · 背光面',shell,shader(T,petShader,common,
      {side:T.BackSide,defines:{INSIDE:1}}),1);
    mount(T,root,'PET · 正面',shell,shader(T,petShader,common),7);

    const side=profile.filter(([,y],i)=>i>7 && y>=.042);
    const liquid=[[0,.027],[.081,.027],[.122,.031],[.142,.037],
      ...side.map(([r,y])=>[r-.0055,y])];
    const water=mount(T,root,'水体',spin(T,liquid),shader(T,waterShader,{...common,uLevel:level}),3);
    const disk=new T.CircleGeometry(1,128);
    disk.rotateX(-Math.PI/2);
    const pool=mount(T,root,'水面',disk,shader(T,poolShader,common,
      {side:T.DoubleSide,defines:{MENISCUS:1},forceSinglePass:true}),6);

    const paper=shader(T,paperShader,{...common,uPaper:{value:labelTexture(T)}},{depthWrite:true});
    mount(T,root,'智援 · 环绕标签',new T.CylinderGeometry(.151,.151,.248,160,1,true,-Math.PI),
      paper,10).position.y=.497;
    const capMat=shader(T,capShader,common,{depthWrite:true});
    const cap=new T.Group(); cap.name='旋盖'; root.add(cap);
    // Keep all transparent children in the same sorting group.
    cap.renderOrder=root.renderOrder;
    const lid=[[.068,.912],[.078,.912],[.081,.914],[.082,.918],[.082,.922],
      [.082,.928],[.082,.981],[.082,.987],[.081,.992],[.078,.997],[.074,1],
      [.066,1],[.064,.998],[.062,.997],[.060,.998],[.057,.999],[0,.999]];
    const lidGeo=sculpt(spin(T,lid,384),lid.length,(r,y,a,i)=>{
      const grip=i===5||i===6 ? .00145*Math.cos(a*96):0;
      return [r+grip,y];
    });
    mount(T,cap,'防滑纹',lidGeo,capMat,11);
    mount(T,cap,'盖内沿',spin(T,[[0,.955],[.065,.955],[.068,.951],[.068,.912]]),capMat,11);
    const seal=[[.064,.885],[.075,.885],[.078,.887],[.078,.904],[.077,.907],[.065,.908]];
    mount(T,root,'防拆环',spin(T,seal),capMat,11);
    const turns=[];
    for(let i=0;i<=160;i++){
      const a=i*TAU*2.25/160;
      turns.push(new T.Vector3(.064*Math.sin(a),.904+.030*i/160,.064*Math.cos(a)));
    }
    mount(T,root,'瓶口螺纹',new T.TubeGeometry(new T.CatmullRomCurve3(turns),140,.0032,8,false),
      shader(T,petShader,common,{defines:{THREAD:1}}),8);

    const beadGeo=new T.SphereGeometry(1,14,10), beadMat=shader(T,beadShader,common);
    function cloud(count,name,order){
      const obj=new T.InstancedMesh(beadGeo,beadMat,count);
      obj.frustumCulled=false;
      obj.name=name; obj.renderOrder=order; root.add(obj);
      return obj;
    }
    const bubbles=cloud(30,'气泡',5);
    const dew=cloud(42,'凝露',12);
    const helper=new T.Object3D();
    let seed=184931;
    const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296;};
    for(let i=0;i<dew.count;i++){
      const y=rand()>.54 ? .646+.137*rand() : .073+.266*rand();
      const a=TAU*rand(), r=radiusAt(side,y), size=.0012+.0042*Math.pow(rand(),2);
      helper.position.set(Math.sin(a)*r,y,Math.cos(a)*r);
      helper.rotation.set(0,a,0);
      helper.scale.set(size,size*(1+.45*rand()),size*.65);
      helper.updateMatrix(); dew.setMatrixAt(i,helper.matrix);
    }
    const foam=Array.from({length:bubbles.count},()=>({
      phase:rand(),speed:.038+rand()*.063,angle:rand()*TAU,
      orbit:.22+.63*rand(),size:.00135+.0042*rand()**2
    }));
    helper.rotation.set(0,0,0);
    function update(t=0,fill=1,lift=0){
      fill=clamp(fill); lift=clamp(lift);
      clock.value=t;
      level.value=.028+.818*fill;
      const r=radiusAt(liquid,level.value);
      pool.scale.set(r,1,r);
      pool.position.y=level.value;
      water.visible=pool.visible=fill>.002;
      bubbles.visible=fill>.036;
      cap.position.y=.24*(lift*.42+.58*lift*lift);
      cap.rotation.y=lift*TAU*1.32;
      for(let i=0;i<foam.length;i++){
        const b=foam[i], f=(b.phase+t*b.speed)%1;
        const y=.046+Math.max(0,level.value-.055)*f;
        const a=b.angle+.087*Math.sin(1.5*t+i);
        const orbit=radiusAt(liquid,y)*b.orbit;
        helper.position.set(orbit*Math.sin(a),y,orbit*Math.cos(a));
        helper.scale.setScalar(b.size*ease(f*9)*ease((1-f)*10));
        helper.updateMatrix();
        bubbles.setMatrixAt(i,helper.matrix);
      }
      bubbles.instanceMatrix.needsUpdate=true;
    }
    update();
    return {root,update};
  };

  const dropShader = `
    void main(){
      vec3 n=normalize(vN), eye=normalize(vEye);
      vec3 r=reflect(-eye,n);
      float face=clamp(dot(n,eye),0.,1.);
      float edge=1.-face;
      // Follow a ray through two interfaces. At the exit, use the osculating
      // sphere as a local approximation, without a screen-space readback.
      vec3 inside=refract(-eye,n,1./1.333);
      vec3 exitN=normalize(n-2.*dot(n,inside)*inside);
      vec3 lens=refract(inside,-exitN,1.333);
      float clock=uClock*.7;
      float horizon=lens.y+.095*lens.x+.033*sin(clock+.65*lens.x);
      vec3 glass=mix(vec3(.02,.28,.60),vec3(.13,.747,.94),
                     smoothstep(-.86,.15,horizon));
      glass=mix(glass,vec3(.90,.99,1.),smoothstep(.06,.76,horizon));
      float ring=strip(face-.40-.047*r.x,.01,.10);
      float side=smoothstep(.04,.86,abs(n.x));
      float bow=strip(face-.56+.12*n.x,.004,.056)
               *smoothstep(.10,.63,-n.y);
      float arc=strip(horizon-.32-.15*lens.x*lens.x,.004,.053)
               *smoothstep(-.58,.52,-n.x);
      vec3 reflected=lights(r);
      float sun=spec(r,vec3(-.72,.62,.3),34.);
      float twin=spec(r,vec3(.62,-.72,-.19),69.);
      float ray=spec(lens,vec3(.51,.69,-.57),16.);
      float sparkle=spec(r,vec3(-.55,.78,.34),240.);
      glass+=vec3(.072,.22,.26)*ring+vec3(.31,.22,.14)*bow+.22*arc;
      glass+=vec3(.44,.29,.08)*ray;
      glass=mix(glass,vec3(.014,.23,.45),smoothstep(.56,.95,edge)*.95);
      glass+=vec3(.07,.17,.2)*side;
      glass+=reflected*.61+vec3(1.,.97,.88)*(sun+sparkle)+vec3(.61,.82,1.)*twin;
      glass+=vec3(.64,.93,1.)*pow(edge,11.);
      float alpha=.49+.48*pow(edge,.84)+.37*reflected.g+.53*sun+.16*arc+.18*bow;
      finish(glass,alpha);
    }
  `;
  function dropGeometry(T){
    const points=[];
    const cubic=(a,b,c,d,s)=>a*(1-s)**3+3*b*s*(1-s)**2+3*c*s*s*(1-s)+d*s**3;
    function curve(a,b,c,d,steps){
      for(let i=points.length?1:0;i<=steps;i++){
        points.push(a.map((v,j)=>cubic(v,b[j],c[j],d[j],i/steps)));
      }
    }
    curve([0,-.625],[.270,-.625],[.47,-.438],[.47,-.173],44);
    curve([.47,-.173],[.47,.033],[.309,.161],[.202,.323],36);
    curve([.202,.323],[.083,.506],[.019,.625],[0,.625],32);
    const ball=points.map((_,i)=>{
      const theta=(i/(points.length-1)-.5)*Math.PI;
      return [.5*Math.cos(theta),.5*Math.sin(theta)];
    });
    const geo=spin(T,points,144), round=spin(T,ball,144);
    const unit=new T.Vector3();
    for(const shape of [geo,round]){
      const n=shape.attributes.normal;
      for(let i=0;i<n.count;i++){
        const row=i%points.length;
        if(row===0 || row===points.length-1) n.setXYZ(i,0,row===0?-1:1,0);
        else {
          unit.fromBufferAttribute(n,i).normalize();
          n.setXYZ(i,unit.x,unit.y,unit.z);
        }
      }
    }
    geo.setAttribute('ballP',round.attributes.position);
    geo.setAttribute('ballN',round.attributes.normal);
    return geo;
  }
  globalThis.makeDrop=function makeDrop(T){
    const root=new T.Group(); root.name='智援 · 水滴';
    const clock={value:0}, sphere={value:0};
    const material=shader(T,dropShader,{uClock:clock,uRound:sphere},{defines:{DROP_SHAPE:1}});
    mount(T,root,'折射水滴',dropGeometry(T),material,15);
    function update(t=0,round=0){
      clock.value=t; sphere.value=clamp(round);
    }
    return {root,update};
  };
})();

;
/* src/whale.js */
/* 小鲸配送员。+Z 为车头，模型以鞍座、车把、脚踏为约束。
 * 眼睛、虹膜与表情在曲面上程序绘制，发束、蕾丝、裙褶、鲸尾均为实体几何。
 */
globalThis.makeBlueRider=(()=>{
const modelCache=new WeakMap();
return function makeBlueRider(T){
  'use strict';
  if(modelCache.has(T))return modelCache.get(T)();
  const pi=Math.PI,tau=2*pi,unit=.00210;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const P=(x,y,z)=>V(x,276-y,z);
  const group=(name,parent)=>{
    const g=new T.Group();g.name=name;if(parent)parent.add(g);return g;
  };
  const root=group('小鲸 · 蓝发骑手'),model=group('小鲸',root),head=group('发饰与脸庞',model);
  model.scale.setScalar(unit);model.position.set(0,1.49,.02);
  const skin=0xffdfd4,white=0xfffaff,lav=0xdad9f7,navy=0x30305f,
    ink=0x202044,gold=0xf6bf89;
  const sat=x=>Math.max(0,Math.min(1,x));
  const colors=new Map();
  function linear(col){
    if(col.isColor)return col;
    if(!colors.has(col))colors.set(col,new T.Color(col));
    return colors.get(col);
  }
  // 通过窄阴影带及观察方向决定描边明暗，保证阴天和逆光镜头的角色辨识度。
  const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  paint.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 whaleN, whaleV;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      whaleN=normalMatrix*normal;
      whaleV=-mvPosition.xyz;
    `);
    s.fragmentShader='varying vec3 whaleN, whaleV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(whaleN);
      vec3 eye=normalize(whaleV);
      if(dot(n,eye)<0.)n=-n;
      float soft=smoothstep(-.28,.33,dot(n,normalize(vec3(-.46,.80,.51))));
      float rim=1.-smoothstep(.045,.23,dot(n,eye));
      float shine=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(-.52,.67,.57)))),24.);
      outgoingLight*=mix(vec3(.64,.66,.81),vec3(1.02,1.02,1.05),soft);
      outgoingLight+=shine*vec3(.047,.071,.10);
      outgoingLight=mix(outgoingLight,vec3(.012,.009,.043),rim*.76);
      #include <opaque_fragment>
    `);
  };
  paint.customProgramCacheKey=()=> 'whale-enamel-1';

  // 原点取头心，控制点沿用角色画稿的纵坐标，横轴以脸中线为基准。
  // 每个可动部件合并为一个网格，颜色沿发束纵向渐变。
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
      g.scale(a,b,d);g.rotateX(tilt);g.rotateZ(roll);g.translate(x,276-y,z);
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
    function strand(path,color,steps=18,sides=9){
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
      strand(points.map(v=>[...v,r,r]),c,Math.max(5,points.length*3),6);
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
  function ribbon(b,x,y,z,size,color,center,angle=0){
    const transform=(a,h,d,r,w)=>[x+size*(a*Math.cos(angle)-h*Math.sin(angle)),y+size*(a*Math.sin(angle)+h*Math.cos(angle)),z+d*size,r*size,w*size];
    for(const s of [-1,1]){
      b.strand([transform(s*2,0,0,4,3),transform(s*12,-1,2,9,5),
        transform(s*24,-2,2,14,7),transform(s*29,-2,1,12,4),transform(s*31,-2,0,.4,.2)],color,9,9);
      b.strand([transform(s*3,3,-3,4,2),transform(s*12,14,-4,7,3),
        transform(s*20,25,-4,9,1.4)],color,6,7);
      b.strand([transform(s*8,0,7,1,1),transform(s*15,1,8,2,.9),transform(s*20,0,9,.1,.1)],center===gold?bronze:navy,5,6);
    }
    b.blob(center,x,y,z+6*size,6.8*size,7.26*size,5*size,-angle);
  }
  const bronze=0xad6958;
  // 贴合脸部曲率的虹膜、睫毛、眼神光、腮红和笑口。眨眼只交换三张本地表情。
  function expression(open){
    const canvas=document.createElement('canvas');canvas.width=816;canvas.height=726;
    const c=canvas.getContext('2d');c.scale(3,3);c.translate(136,-176);
    function fill(color){c.fillStyle=color;c.fill();}
    function ellipse(x,y,a,b,color,rot=0){
      c.beginPath();c.ellipse(x,y,a,b,rot,0,tau);fill(color);
    }
    function line(color,width){
      c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();
    }
    const skin=c.createRadialGradient(-6,320,18,0,312,148);
    skin.addColorStop(0,'#fff6f0');skin.addColorStop(.65,'#ffebe5');skin.addColorStop(1,'#efada6');
    c.fillStyle=skin;c.fillRect(-136,176,272,242);
    for(const s of [-1,1]){
      c.save();c.translate(s*52,333);c.scale(s,1);
      const blush=c.createRadialGradient(23,35,0,23,35,25);
      blush.addColorStop(0,'#ff8f93cc');blush.addColorStop(1,'#ff9b9600');
      ellipse(23,35,33,19,blush);
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(17+j*4.6,31);c.lineTo(13+j*4.6,38);line('#ee9696b0',1.13);
      }
      c.beginPath();c.moveTo(-26,-70);c.bezierCurveTo(-10,-76,12,-65,26,-51);line('#58609b',2.5);
      if(open<.1){
        c.beginPath();c.moveTo(-20,9);c.quadraticCurveTo(0,-10,27,6);line('#29172d',4.1);
        c.beginPath();c.moveTo(19,3);c.lineTo(26,-2);line('#29172d',3.3);
        c.restore();continue;
      }
      c.translate(0,7*(1-open));c.scale(1,open);
      const outer=()=>{
        c.beginPath();c.moveTo(-23,5);c.bezierCurveTo(-20,-25,5,-39,27,-20);
        c.bezierCurveTo(40,-7,27,20,11,25);c.bezierCurveTo(-5,31,-20,22,-23,5);c.closePath();
      };
      outer();fill('#fff');
      c.save();c.clip();
      const white=c.createLinearGradient(0,-27,0,24);
      white.addColorStop(0,'#c2b6d7');white.addColorStop(.44,'#fcfbff');white.addColorStop(1,'#fff');
      c.fillStyle=white;c.fillRect(-30,-33,72,70);
      const iris=c.createLinearGradient(0,-23,0,30);
      iris.addColorStop(0,'#141238');iris.addColorStop(.33,'#222973');iris.addColorStop(.63,'#395cc3');
      iris.addColorStop(.85,'#74d9fb');iris.addColorStop(1,'#c8f9ff');
      ellipse(-1,4,20.35,26.1,'#192049');ellipse(-1,4.8,19.15,25.55,iris);
      ellipse(-1,2.5,8,11.75,'#162655');ellipse(-1,-1.4,5.7,8.4,'#14214d');
      for(let j=-3;j<=3;j++){
        c.beginPath();c.moveTo(-1+5.2*j,20-j*j*.95);c.lineTo(-1+3.9*j,15-j*j*.7);
        line('#98dfff9a',1.26);
      }
      ellipse(-1,19,11.9,7.75,'#8ee4ffb0');
      ellipse(-1,24,7,4.9,'#b8f8ffcf');
      ellipse(-s*7.2-1,-10.8,5.1,5.4,'#fff');
      ellipse(-s*13,-5.6,1.67,1.67,'#fffdfe');
      ellipse(s*13.4,10.9,2.4,2.25,'#e6fbff');
      ellipse(-s*7.5,-10,8.1,8.2,'#ffffff22');
      c.restore();
      c.beginPath();c.moveTo(-23,3);
      c.bezierCurveTo(-19,-25,3,-38,26,-23);c.lineTo(33,-30);c.lineTo(32,-21);
      c.quadraticCurveTo(37,-11,43,-12);c.lineTo(35,-5);c.quadraticCurveTo(33,5,25,12);
      c.bezierCurveTo(35,-16,6,-26,-9,-17);c.quadraticCurveTo(-17,-11,-23,3);fill('#25172b');
      c.beginPath();c.moveTo(12,-26);c.lineTo(19,-35);c.lineTo(18,-24);fill('#23192d');
      c.beginPath();c.moveTo(-19,-24);c.quadraticCurveTo(-8,-37,9,-35);line('#d4979f',1.24);
      c.restore();
    }
    ellipse(0,356,1.48,1.05,'#efb3a9');
    c.beginPath();c.moveTo(-18,367);c.quadraticCurveTo(-7,363,0,365);c.quadraticCurveTo(19,361,18,372);
    c.bezierCurveTo(17,393,-12,399,-18,374);c.closePath();fill('#af505d');line('#9e4e56',1.22);
    ellipse(1.9,379,14.75,10.9,'#ff9f99');
    ellipse(2,382,12.8,7.5,'#ffb3ac');ellipse(9.5,368,3.1,1.3,'#fff7f0',.22);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  const faces=[expression(0),expression(.52),expression(1)];
  const faceGeometry=new T.SphereGeometry(1,56,36);
  const fp=faceGeometry.attributes.position,uv=faceGeometry.attributes.uv;
  for(let i=0;i<fp.count;i++){
    const v=fp.getY(i),x=121*fp.getX(i)*(1+.129*Math.min(v,0)**2),y=110*v-21,z=101*fp.getZ(i)+54;
    fp.setXYZ(i,x,y,z);uv.setXY(i,(x+136)/272,(y+142)/242);
  }
  faceGeometry.computeVertexNormals();
  const face=new T.Mesh(faceGeometry,new T.MeshBasicMaterial({map:faces[2],toneMapped:false}));
  face.name='小鲸 · 水蓝眼眸';face.castShadow=true;head.add(face);

  const sample=new T.Color();
  function hair(t,l,w,p){
    const y=276-p.y;
    const band=Math.abs(y-211+9*Math.sin(p.x*.081)+4*Math.cos(p.x*.18));
    sample.copy(linear(0x283a87)).lerp(linear(0x536ccd),sat(.94*t+.20));
    if(y>360)sample.lerp(linear(0x87d8ff),sat((y-366)/292)*.85);
    if(y>388&&t>.6)sample.lerp(linear(0x9bd9ff),sat((t-.6)*2.7)*.61);
    sample.multiplyScalar(.53+.47*Math.max(w,0)+.067*Math.sin(24*l+t*3.4));
    if(w>.21&&band<13)sample.lerp(linear(0x9cdafa),sat(1-band/13)*(.45+.17*Math.cos(p.x*.38)));
    return sample;
  }
  function lock(b,path,s=1,shader=hair,length=29,n=12){
    b.strand(path.map(([x,...rest])=>[s*x,...rest]),shader,length,n);
  }
  const skull=batch();
  skull.blob(0x243578,0,275,-27,177,156,129,0,0,36);
  skull.blob(0x243473,0,378,-53,140,92,94,0,0,22);
  const cape=[];
  for(const s of [-1,1]){
    // 长发按内外层分别扫掠，发梢向后飘开，露出车座和踏板。
    const b=batch();
    lock(b,[[76,240,-82,45,34],[103,339,-92,79,47],[142,424,-119,79,54],
      [153,504,-135,70,49],[124,589,-154,57,41],[91,639,-135,33,28],[55,640,-110,.6,.3]],s);
    lock(b,[[130,277,-38,23,14],[149,359,-61,44,21],[198,429,-68,48,30],
      [211,502,-72,38,31],[178,566,-76,29,24],[194,612,-83,17,15],[227,590,-106,.7,.4]],s);
    lock(b,[[25,285,-122,50,35],[42,351,-148,68,49],[57,420,-153,73,42],
      [86,500,-165,62,38],[54,588,-180,56,35],[41,632,-159,24,22],[68,625,-127,.4,.2]],s,hair,28,11);
    lock(b,[[151,344,-63,12,10],[160,387,-20,17,12],[217,469,-26,24,16],
      [204,528,-40,22,15],[225,562,-66,11,8],[243,545,-78,.3,.2]],s,hair,25,9);
    lock(b,[[180,434,-69,11,9],[245,487,-51,20,11],[223,559,-78,17,11],
      [238,591,-103,12,10],[222,620,-101,9,8],[203,606,-101,.2,.1]],s,hair,25,9);
    lock(b,[[151,307,-42,19,11],[181,371,-64,22,14],[236,410,-90,16,11],
      [247,446,-102,12,9],[232,462,-100,8,6],[205,456,-92,.5,.3]],s,hair,24,9);
    lock(b,[[135,329,-58,17,10],[162,408,-65,23,19],[233,466,-69,28,21],
      [258,521,-100,27,17],[248,561,-114,17,12],[265,584,-126,8,7],[278,571,-149,1,.7]],s);
    lock(b,[[184,431,-86,16,9],[246,458,-76,17,11],[279,490,-85,11,9],
      [277,524,-86,10,6],[259,540,-90,6,3],[251,526,-93,.2,.2]],s,hair,24,9);
    lock(b,[[125,395,-139,33,25],[130,471,-157,59,37],[169,555,-174,44,26],
      [162,619,-185,38,24],[133,647,-176,19,14],[125,624,-171,.1,.1]],s);
    lock(b,[[132,359,-46,7,4],[159,398,-47,9,6],[209,458,-36,6,5],[223,493,-35,.2,.1]],s,0x617fdb,16,6);
    cape.push(b.seal(model,'渐变长卷发',P(121*s,303,-65)));
    // 侧翼。深靛色上缘，五枚白色短羽。
    for(let i=0;i<5;i++){
      const x=161+i*17,y=320+Math.sin(i*.74)*8;
      skull.blob(0xededff,x*s,y,11,30-i*1.3,20-i*2,11,s*(-.74+.20*i),0,12);
    }
    lock(skull,[[125,270,-4,4,6],[154,282,14,30,23],[189,299,23,27,17],
      [231,315,21,13,11],[260,316,18,.4,.4]],s,(t,l,w)=>sample.copy(linear(0x272652)).lerp(linear(0x4b518b),sat(w)*.65),18,12);
    lock(skull,[[82,163,-22,3,4],[128,174,1,16,12],[155,200,16,23,21],
      [171,243,0,16,18],[166,265,0,2,1]],s);
    // 刘海由外层至鬓发，略微不对称。
    lock(skull,[[12,135,37,10,6],[76,163,73,38,28],[111,223,93,38,27],
      [131,303,88,34,22],[125,354,84,23,16],[96,381,110,10,6],[79,377,114,.3,.2]],s);
    lock(skull,[[14,142,56,7,5],[64,182,107,35,24],[88,231,124,31,24],
      [103,288,126,27,17],[109,338,115,18,14],[93,367,126,8,5],[71,373,125,.3,.2]],s);
    lock(skull,[[7,141,64,6,7],[36,169,113,25,18],[51,212,139,26,16],
      [64,252,144,16,12],[79,285,140,8,7],[91,303,132,.3,.2]],s,hair,23,11);
    lock(skull,[[115,340,24,18,17],[111,382,62,23,20],[87,414,74,16,12],
      [81,443,85,12,10],[94,467,88,8,6],[106,459,84,.4,.3]],s,hair,25,10);
    lock(skull,[[102,362,83,12,8],[99,408,97,11,7],[86,427,105,6,5],
      [88,442,101,.16,.2]],s,0x7097e7,15,7);
    // 太阳穴两枚天蓝色蝴蝶结。
    ribbon(skull,166*s,262,78,1.08,0x509de4,0x3567ae,-s*.12);
    skull.blob(0x9de6ff,183*s,250,87,4.7,2.25,1.9,s*.23);
  }
  lock(skull,[[0,137,65,7,8],[-6,162,121,28,21],[-10,196,149,43,23],
    [-10,255,161,43,21],[-10,290,165,31,17],[-5,311,167,17,10],[10,324,166,.1,.2]],1,hair,35,16);
  lock(skull,[[6,155,118,7,4],[25,196,154,18,13],[26,245,169,19,13],
    [19,287,167,11,9],[6,311,173,.2,.22]],1,hair,23,9);
  lock(skull,[[-19,169,133,9,8],[-42,220,152,16,11],[-43,272,157,10,7],
    [-33,305,159,5,3],[-15,328,162,.1,.1]],1,hair,23,9);
  // 头箍和立体荷叶边。
  const band=[];
  for(let i=0;i<=26;i++){
    const a=-1.43+2.86*i/26;
    band.push([159*Math.sin(a),276-160*Math.cos(a),61+15*Math.cos(a)]);
  }
  skull.cord(band,5.56,navy);skull.cord(band.map(([x,y,z])=>[x,y-2,z+4]),3.68,white);
  for(let i=0;i<17;i++){
    const a=-1.391+i*2.782/16;
    const x=165*Math.sin(a),y=276-168*Math.cos(a),z=42+16*Math.cos(a);
    skull.blob(lav,x,y,z,20.8,20.8,13.4,-a);
    skull.blob(white,x+4*Math.sin(a),y-5*Math.cos(a),z+2,18.2,19,13.9,-a);
    skull.blob(0xf6edff,x-5*Math.sin(a),y+5*Math.cos(a),z+12,6.5,8.4,3.1,-a);
  }
  skull.seal(head,'藏蓝发冠 · 侧翼 · 白蕾丝');
  const curl=batch();
  lock(curl,[[1,125,77,4,5],[18,99,83,9,8],[16,66,80,11,8],
    [-12,51,68,11,9],[-50,56,52,10,7],[-79,79,47,7,5],[-81,101,42,3,3],[-71,111,45,.2,.2]],1,
    (t,l,w)=>sample.copy(linear(0x2f438e)).lerp(linear(0x587cd7),sat(w)*.7),38,10);
  const crown=curl.seal(head,'弯月呆毛',P(0,122,68));
  const fin=batch();
  const marine=(t,l,w,p)=>sample.copy(linear(0x2c448c)).lerp(linear(0x5576c7),sat(w)*.62);
  const tailPath=[[53,590,-147,18,16],[97,646,-169,34,28],[145,673,-175,38,26],
    [211,679,-168,31,23],[254,654,-141,23,18],[277,607,-112,10,10]];
  lock(fin,tailPath,1,(t,l,w,p)=>l<-.2?0x9caee4:marine(t,l,w,p),31,14);
  lock(fin,[[277,614,-111,8,8],[259,598,-112,20,16],[244,565,-123,24,15],
    [239,538,-133,13,9],[236,522,-136,1,.7]],1,marine,20,10);
  lock(fin,[[276,615,-110,9,8],[300,589,-110,24,16],[320,553,-117,25,19],
    [331,527,-128,15,12],[334,510,-136,.4,.3]],1,marine,20,11);
  fin.blob(0x7398ec,304,558,-97,5.5,10,2,-.66);
  const tail=fin.seal(model,'蓝紫鲸尾',P(55,594,-147));

  const dress=batch();
  dress.blob(skin,0,412,-8,37,33,35);
  dress.blob(navy,0,475,-28,78,78,64,-.02,-.13,22);
  dress.blob(white,0,461,10,53,50,37,0,-.09,18);
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const y=416+13*i;
      dress.blob(i%2?lav:white,s*(53+8*Math.sin(pi*i/6)),y,21-i*2,12,12.61,11,-s*.25);
    }
    dress.cord([[s*51,410,33],[s*47,432,39],[s*43,463,39],[s*49,488,33]],2.64,ink);
  }
  dress.blob(ink,0,495,-32,82,15.6,75,0,0,20);
  for(const y of [447,458,469,480])dress.blob(ink,0,y,49,3,3.7,3.1);
  for(const x of [-21,21])for(const y of [492,500])dress.blob(gold,x,y,41,2.2,2.2,2.3);
  ribbon(dress,0,425,55,1.19,navy,gold);
  dress.blob(gold,0,426,68,9.13,11.7,5);
  dress.blob(0x1d62b8,0,425,72,7.1,9.1,4.6);
  dress.blob(0xabf6ff,-1.6,420,76,3,2.5,1.6);
  // 坐姿下的裙摆沿大腿向前铺开。滚边、下摆和围裙分别有独立曲面。
  function skirt(a,t,layer=0){
    const pleat=Math.cos(19*a)*t;
    const front=Math.max(0,Math.cos(a));
    const r=76+100*t+pleat*5.5+layer;
    const d=66+109*t+pleat*3+layer+front*28*t;
    return P(r*Math.sin(a),500+t*(147-42*front-17*Math.max(0,-Math.cos(a)))-pleat*2.3,-35-26*t+d*Math.cos(a));
  }
  dress.grid(10,95,(t,u)=>[skirt(tau*u,t),Math.cos(19*tau*u)<-.56?0x282751:navy],true);
  dress.grid(1,95,(t,u)=>[skirt(tau*u,.93+t*.014,1.08),gold],true);
  dress.grid(3,174,(t,u)=>{
    const wave=Math.cos(29*tau*u);
    const v=skirt(tau*u,1+.076*t,2.6*t+5*wave);
    v.y-=t*(9+2.4*wave);return [v,wave<-.48?lav:white];
  },true);
  dress.grid(10,33,(t,u)=>{
    const f=(u-.5)*2;
    return [skirt(f*(.79-.154*t),.064+t*(.688-.266*f**4),5.6),0xfffcff];
  });
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const t=.06+j*.072,p=skirt(s*(.79-.154*j/6),t,7);
      dress.blob(j%2?lav:white,p.x,276-p.y,p.z,10.7,10,9.4);
    }
    for(let j=1;j<8;j++){
      const f=1-j/7,p=skirt(s*f*.636,.75-.266*f**4,6.3);
      dress.blob(j%2?white:0xf3f1ff,p.x,276-p.y,p.z,10,8.6,9);
    }
    const p=skirt(s*.87,.78,8);
    ribbon(dress,p.x,276-p.y,p.z,.68,gold,bronze,-s*.25);
    for(let j=0;j<6;j++){
      const a=s*(.18+.17*j),v=skirt(a,.865,3);
      dress.blob(gold,v.x,276-v.y,v.z,1.14,3.1,1.26);
      dress.blob(gold,v.x,276-v.y,v.z,3.27,1.06,1.5);
    }
  }
  const whale=skirt(.025,.522,11);
  const wy=276-whale.y;
  dress.blob(0x3683d2,-3,wy,whale.z,19.9,10.4,9.8,0,-.65);
  dress.blob(white,-7,wy+5.4,whale.z+6,10.3,3.63,4.7);
  dress.blob(ink,-12,wy-2,whale.z+8,1.23,1.23,1.23);
  dress.blob(0x3683d2,15,wy-5,whale.z+4,4.6,8.19,4.2,.37);
  dress.blob(0x3683d2,20,wy-9,whale.z+4,4.31,7.45,3.12,-.83);
  dress.seal(model,'藏青洋装 · 鲸鱼围裙 · 金边');
  const arms=[],legs=[];
  for(const s of [-1,1]){
    const shoulder=batch(),sleeve=batch(),palm=batch();
    shoulder.blob(navy,0,232,0,34,56,32,0,0,14);
    shoulder.blob(0x353469,0,192,0,30.75,23,29);
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      shoulder.blob(lav,Math.sin(a)*25,262,Math.cos(a)*25,10,9.4,9.6,0,0,8);
    }
    sleeve.blob(navy,0,234,0,31.5,56,32.6,0,0,16);
    sleeve.blob(ink,0,196,0,30.5,17.8,31.5);
    sleeve.blob(gold,0,186,0,26.6,2.64,26.6);
    sleeve.blob(white,0,179,0,25.6,12,26.8);
    for(let i=0;i<10;i++){
      const angle=tau*i/10;
      sleeve.blob(i%2?white:lav,Math.cos(angle)*22,175,Math.sin(angle)*22,7.14,7.48,7.14,0,0,8);
      sleeve.blob(gold,Math.cos(angle)*30,197,Math.sin(angle)*30,1.49,3.54,1.49,0,0,7);
    }
    palm.blob(skin,0,276,0,18,14.13,17.6);
    for(let j=-1;j<=2;j++)palm.blob(skin,(j-.5)*7.5,281,9.5,5.2,8.71,8.93,0,.55,9);
    palm.blob(skin,-s*12.8,271,6,8.61,7.31,14.1,s*.3);
    arms.push([shoulder.seal(model,'肩袖'),sleeve.seal(model,'袖口'),palm.seal(model,'握把')]);

    const thigh=batch(),shin=batch(),shoe=batch();
    thigh.blob(0xebe5f5,0,224,0,31,56,30,0,0,14);
    thigh.blob(white,0,196,0,28.5,28,29.7);
    shin.blob(skin,0,236,0,24.5,53,25.1);
    shin.blob(white,0,207,0,24,39,24.75);
    for(let j=0;j<11;j++){
      const a=tau*j/11;
      shin.blob(j%2?lav:white,Math.sin(a)*21,231,Math.cos(a)*21,7,7.21,7,0,0,8);
    }
    shoe.blob(ink,0,269,5,31,7.2,43,0,0,15);
    shoe.blob(0x202f6a,0,258,5,31.7,15.3,42.76,0,0,16);
    shoe.blob(white,0,245,-2,23,10,22);
    shoe.blob(navy,0,243,4,25.1,5,10);
    shoe.blob(0x829ed9,3,247,32,5.7,2.5,4.4);
    ribbon(shoe,s*23,249,12,.36,gold,bronze,s*.26);
    legs.push([thigh.seal(model,'裙下衬裤'),shin.seal(model,'袜口蕾丝'),shoe.seal(model,'海军蓝搭扣鞋')]);
  }
  // 取景、两人对照与全校回放共享几何及纹理，单独保存各骑手的关节与眼睑状态。
  function bind(root){
  const parts={};
  root.traverse(obj=>(parts[obj.name]||(parts[obj.name]=[])).push(obj));
  const model=parts['小鲸'][0],head=parts['发饰与脸庞'][0],face=parts['小鲸 · 水蓝眼眸'][0];
  face.material=face.material.clone();
  const cape=parts['渐变长卷发'],tail=parts['蓝紫鲸尾'][0],crown=parts['弯月呆毛'][0];
  const arms=[0,1].map(i=>['肩袖','袖口','握把'].map(n=>parts[n][i]));
  const legs=[0,1].map(i=>['裙下衬裤','袜口蕾丝','海军蓝搭扣鞋'].map(n=>parts[n][i]));
  const up=V(0,1,0),tmp=V(),elbow=V(),knee=V(),ankle=V();
  const defaults=[-1,1].map(s=>({hand:V(s*.295,1.025,.325),foot:V(s*.17,.355,.03)}));
  const local=v=>v.clone().sub(model.position).divideScalar(unit);
  function span(mesh,a,b){
    tmp.subVectors(b,a);
    mesh.position.copy(a);mesh.scale.y=tmp.length()*.01;
    mesh.quaternion.setFromUnitVectors(up,tmp.normalize());
  }
  function pose({hands,feet,time=0,phase='',pace=0,progress=1}={}){
    const t=time,speed=sat(pace);
    const glance=(1-speed)*.44*Math.pow(Math.max(0,Math.sin(t*1.24)),4);
    const transfer=phase==='loading'||phase==='unloading'?Math.sin(pi*sat(progress)):0;
    head.rotation.set(-.068+.021*Math.sin(2.3*t)-.029*speed+.21*transfer,
      -.033+.078*Math.sin(1.53*t)-glance*(1-transfer)+.19*transfer,.039*Math.cos(1.42*t));
    head.position.y=1.51*Math.sin(2.3*t)+1.7*speed*Math.sin(9.2*t);
    const blink=Math.abs(((t+.716)%3.74)-1.87);
    face.material.map=faces[blink<.046?0:blink<.106?1:2];
    crown.rotation.z=.108*Math.sin(t*3.1)+speed*.14*Math.sin(5.8*t);
    tail.rotation.x=.16*Math.sin(3.33*t+.67)+.10*speed;
    tail.rotation.z=.155*Math.sin(t*3.45);
    for(let i=0;i<2;i++){
      const s=i===0?-1:1;
      cape[i].rotation.x=.064*Math.sin(2.62*t+s)-.035+.18*speed;
      cape[i].rotation.z=s*(.035+.052*Math.sin(2.96*t+s)+speed*.09);
      const target=local(hands?.[i]||defaults[i].hand),sh=P(s*59,437,-9);
      elbow.copy(sh).lerp(target,.52);elbow.x+=s*19;elbow.y-=28;elbow.z-=13;
      const [upper,fore,hand]=arms[i];
      span(upper,sh,elbow);span(fore,elbow,target);hand.position.copy(target);
      const foot=local(feet?.[i]||defaults[i].foot),hip=P(s*52,583,-66);
      ankle.copy(foot);ankle.y+=32;ankle.z-=9;
      tmp.subVectors(ankle,hip);
      const distance=tmp.length(),reach=146;
      tmp.normalize();
      const bend=V(s*.05,0,1);bend.addScaledVector(tmp,-bend.dot(tmp)).normalize();
      knee.copy(hip).lerp(ankle,.5).addScaledVector(bend,Math.sqrt(Math.max(0,reach*reach-distance*distance*.25)));
      const [thigh,shin,shoe]=legs[i];
      span(thigh,hip,knee);span(shin,knee,ankle);shoe.position.copy(foot);
      shoe.rotation.y=s*.08;
    }
  }
  pose();
  return {root,pose};
  }
  const fresh=()=>bind(root.clone(true));
  modelCache.set(T,fresh);
  return fresh();
};
})();

;
/* src/yellow.js */
/* 奶娃。参照用户所给双人图绘制的梨形轮廓、奶油色肚皮、绿眼和渐变爪尖。
 * 单车局部坐标。双脚踩曲柄，手掌随转向把手，手肘和膝盖跟着触点弯折。 */
globalThis.makeYellowRider=function(T){
  const root=new T.Group(),body=new T.Group(),V=(...a)=>new T.Vector3(...a),pi=Math.PI;
  root.name='乙 · 奶娃';root.add(body);
  const color=s=>new T.Color(s),mix=(a,b,q)=>a+(b-a)*q,clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const warm=color('#f7b523'),tip=color('#693f16'),gold=color('#ffc431'),honey=color('#d88b17');
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.78});
  const flat=(hex,gloss=.46)=>new T.MeshStandardMaterial({color:hex,roughness:gloss});
  const palm=flat(0x754418),ink=flat(0x1b110e),iris=flat(0xa3c75a,.31),pupil=flat(0x101416,.19),shine=new T.MeshBasicMaterial({color:0xfffce6});
  const sphere=new T.SphereGeometry(1,24,16);
  function item(g,m,parent){
    const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
    return mesh;
  }
  function ball(parent,m,x,y,z,w,h,d){
    const obj=item(sphere,m,parent);obj.position.set(x,y,z);obj.scale.set(w,h,d);
    return obj;
  }
  function skin(n,segments,parent,fn){
    const geo=new T.BufferGeometry(),attr=(name)=>{const a=new T.Float32BufferAttribute(new Float32Array(3*(n+1)*segments),3);geo.setAttribute(name,a);return a};
    const pos=attr('position'),rgb=attr('color'),ix=[];
    for(let j=0;j<n;j++)for(let k=0;k<segments;k++){
      const a=j*segments+k,b=j*segments+(k+1)%segments,c=a+segments,d=b+segments;
      ix.push(a,b,c,b,d,c);
    }
    geo.setIndex(ix);
    function update(){
      for(let j=0;j<=n;j++){
        const row=fn(j/n);
        for(let k=0;k<segments;k++){
          const [x,y,z,c]=row(k*2*pi/segments),i=j*segments+k;
          pos.setXYZ(i,x,y,z);rgb.setXYZ(i,c.r,c.g,c.b);
        }
      }
      pos.needsUpdate=rgb.needsUpdate=true;geo.computeVertexNormals();
    }
    const obj=item(geo,cloth,parent);obj.frustumCulled=false;
    return {obj,update};
  }
  // 一体肩颈和近乎水平的前吻，不以球形头部覆盖躯干。
  const silhouette=[
    [.77,.022,.032,-.13],[.805,.164,.176,-.103],[.90,.269,.262,-.072],
    [1.045,.307,.291,-.058],[1.179,.287,.269,-.053],[1.297,.249,.229,-.051],
    [1.441,.205,.194,-.046],[1.532,.187,.178,-.02],[1.61,.184,.186,.003],
    [1.671,.174,.177,.01],[1.739,.132,.146,.004],[1.78,.062,.072,.0],[1.789,.001,.001,0]
  ];
  const shape=new T.CatmullRomCurve3(silhouette.map(([y,x,r])=>V(x,y,r)),false,'catmullrom');
  const shift=new T.CatmullRomCurve3(silhouette.map(([y,,,z])=>V(0,y,z)),false,'catmullrom');
  const tint=color('#ffe3a1'),top=color('#ffcd36');
  const trunk=skin(108,98,body,u=>{
    const {x:w,y,z:d}=shape.getPoint(u),origin=shift.getPoint(u).z;
    const paint=honey.clone().lerp(gold,smooth((y-.77)/.37)).lerp(top,smooth((y-1.49)/.29));
    return a=>{
      const cs=Math.cos(a),x=Math.sin(a)*w;
      const z=origin+d*cs+.029*Math.exp(-((y-1.568)**2)/.0011)*Math.max(0,cs)**9;
      const patch=(Math.sin(a)/.822)**2+((y-1.128)/.225)**2;
      const light=paint.clone().lerp(tint,cs>0?smooth((1.12-patch)*4.5)*.85:0);
      return [x,y,z,light];
    };
  });
  trunk.update();
  const eyes=[];
  for(const s of [-1,1]){
    const eye=new T.Group();body.add(eye);
    eye.position.set(s*.114,1.64,.14);eye.rotation.y=s*.635;
    ball(eye,iris,0,0,0,.047,.045,.026);
    ball(eye,pupil,-s*.003,.001,.021,.0255,.026,.013);
    ball(eye,shine,-.01,.012,.034,.004,.004,.002);
    eyes.push(eye);
  }
  const lip=new T.CatmullRomCurve3([V(-.057,1.554,.188),V(0,1.559,.213),V(.057,1.554,.188)]);
  item(new T.TubeGeometry(lip,22,.0034,7,false),ink,body);
  // 平滑插值臂、腿的中心线和截面。相邻截面的方向取同一侧，防止扭转。
  function limb(arm,s){
    const origin=arm?V(.151*s,1.32,-.046):V(s*.166,.899,-.103);
    const a=origin.clone(),b=V(),c=V(),axis=V(),first=V(1,0,0);
    const mesh=skin(16,14,root,u=>{
      const v=1-u,center=a.clone().multiplyScalar(v*v).addScaledVector(b,2*v*u).addScaledVector(c,u*u);
      axis.subVectors(b,a).multiplyScalar(v).addScaledVector(c,u).addScaledVector(b,-u).normalize();
      const tangent=V().crossVectors(first,axis).normalize(),right=V().crossVectors(axis,tangent).normalize();
      const r=arm?.086-.036*u+.016*Math.sin(u*pi):.115-.066*u+.013*Math.sin(u*pi);
      const tint=(arm?gold:honey).clone().lerp(warm,.42).lerp(tip,smooth((u-.63)*3)*.91);
      return t=>{
        const p=center.clone().addScaledVector(right,Math.sin(t)*r).addScaledVector(tangent,Math.cos(t)*r);
        return [p.x,p.y,p.z,tint];
      };
    });
    const end=new T.Group();root.add(end);
    if(arm){
      ball(end,palm,0,.014,-.016,.064,.055,.059);
      for(let i=0;i<4;i++)ball(end,palm,(i-1.5)*.028,.009,.026,.016,.043,.025).rotation.x=-.26;
      ball(end,palm,-s*.047,-.008,-.006,.023,.033,.041);
    }else{
      ball(end,palm,0,.044,.026,.074,.046,.103);
      for(let i=-1;i<2;i++)ball(end,palm,i*.041,.033,.094-.012*Math.abs(i),.026,.031,.051);
    }
    return (goal,turn,t)=>{
      a.copy(origin).applyMatrix4(body.matrix);c.copy(goal);
      if(arm){
        b.set(s*.388,1.05+.018*Math.sin(t),.064);
        c.y+=.012;c.z-=.026;
      }else{
        c.y+=.05;c.z-=.005;
        const dist=a.distanceTo(c),reach=Math.sqrt(Math.max(.01,.342**2-dist**2*.25));
        b.lerpVectors(a,c,.5).add(V(.054*s,0,0));
        b.addScaledVector(V(0,c.z-a.z,a.y-c.y).normalize(),reach*1.7);
      }
      mesh.update();end.position.copy(goal);end.rotation.y=arm?turn:s*.054;
      if(!arm)end.rotation.x=.113*Math.cos(17.7*(goal.y-.35));
    };
  }
  const arms=[limb(true,-1),limb(true,1)],legs=[limb(false,-1),limb(false,1)];
  function pose({hands,feet,time:t=0,pace=0,carrying,phase}){
    const gain=pace*.023,turn=Math.atan2(hands[0].z-hands[1].z,hands[1].x-hands[0].x);
    body.rotation.set(.035*pace+.008*Math.sin(2.3*t),turn*.49+.078*Math.sin(t*1.8+.42),gain*Math.sin(5*t));
    body.position.set(0,.0035*Math.sin(2.3*t)+.005*pace*Math.sin(t*8),-.029*pace);
    body.updateMatrix();
    const blink=1-.93*Math.pow(Math.max(0,Math.cos(1.94*t+2.3)),164);
    for(let i=0;i<2;i++){
      eyes[i].scale.y=blink;arms[i](hands[i],turn,t);legs[i](feet[i],turn,t);
    }
  }
  return {root,pose};
};

;
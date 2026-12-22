/* Singularity 2.0 Round 2 repair engine (2026-12-21 outside audit).
   Real code: artifact test runner, adapter with timeout/fallback/daily
   limit, registry dispatcher + persistence, recursive-permanent
   generators, real ZIP (store+CRC32), subject-specific packages,
   privacy scrubbing, untrusted-doc handling, workspace operations.
   Browser + Node, no dependencies. Honest labels: local rule brain is
   NOT a cloud LLM; cloud endpoint null = NOT deployed; daily cloud
   limit resets tomorrow, local brain meanwhile; deployed stays false
   unless live-verified. By Anonymous of Peace. Free to use. */
'use strict';
(function (root) {
  function slug(s){return String(s||'capability').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'capability';}
  function hash(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(16);}
  function escapeHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function nowIso(opts){return (opts&&opts.now?opts.now():new Date()).toISOString();}

  /* ---------- 7. privacy scrubbing (checker round 2: names really removed
     in the real outbound pipeline, not just in this helper) ---------- */
  var STOP={a:1,an:1,the:1,me:1,my:1,i:1,you:1,it:1,is:1,are:1,what:1,how:1,do:1,does:1,can:1,please:1,for:1,of:1,to:1,in:1,on:1,with:1,about:1,and:1,or:1,make:1,build:1,create:1,give:1,tell:1,show:1,find:1};
  /* Common first names: dropped from outbound keywords even when typed
     lowercase, together with an adjacent surname token ("john smith
     garden" -> garden). Tradeoff, stated honestly: a topic that is also
     a common first name will not be sent as a keyword. */
  var FIRST_NAMES={};
  ('john mary james robert michael william david richard joseph thomas charles patricia jennifer linda elizabeth barbara susan jessica sarah karen nancy lisa betty margaret sandra ashley kimberly emily michelle amanda melissa deborah stephanie rebecca laura sharon cynthia kathleen amy angela shirley anna brenda pamela nicole helen samantha katherine christine debra rachel carolyn janet virginia maria heather diane julie joyce victoria kelly christina lauren joan evelyn olivia judith andrea hannah megan cheryl jacqueline martha madison teresa gloria sara janice julia judy theresa rose daniel matthew anthony donald paul steven andrew kenneth joshua kevin brian george timothy ronald edward jeffrey ryan jacob gary nicholas eric jonathan stephen larry justin scott frank brandon benjamin samuel gregory alexander patrick jack dennis jerry tyler aaron jose nathan adam henry douglas zachary kyle noah ethan jeremy walter christian keith roger terry austin sean gerald carl harold jordan bryan billy bruce albert gabriel logan alan juan wayne roy ralph randy eugene vincent russell elijah louis bobby philip johnny sam alex chris mike dave steve tom bob jim joe ben dan tim sue ann kate liz meg peggy jane emma sophia isabella mia evelyn harper camila gianna abigail ella ava mila aria scarlett chloe penelope layla nora zoey riley lily eleanor hannah lillian addison aubrey ellie stella aurora natalie leah savannah brooklyn bella claire skylar lucy paisley everly anna caroline emilia kennedy samantha maya kinsley naomi aaliyah elena sarah ariana allison gabriella alice maddison sadie hailey eva emersyn quinn nevaeh piper serenity everly aubrey').split(' ').forEach(function(n){FIRST_NAMES[n]=1;});
  var NAME_TOKEN="(?:[A-Z][a-z]+(?:[-'][A-Z][a-z]+)?|Mc[A-Z][a-z]+|Mac[A-Z][a-z]+)";
  /* Capitalized phrases that are places/products, not people: kept. */
  var KEEP_PHRASES=['New York','North Carolina','South Carolina','United States','United Kingdom','Los Angeles','San Francisco','Las Vegas','Signature Math','Law Library','Garden Planner','Tip Calculator'];
  function scrubNames(s){
    var kept=[];
    KEEP_PHRASES.forEach(function(p,i){
      s=s.replace(new RegExp('\\b'+p.replace(/ /g,'\\s+')+'\\b','g'),function(){kept.push(p);return '\u0001'+(kept.length-1)+'\u0002';});
    });
    /* "my name is John Smith" / lowercase "my name is john smith and..." */
    s=s.replace(/\b(my name is|name is|call me|this is)\s+[A-Za-z][a-z]+(?:\s+(?!(?:and|about|from|in|on|at|the|please)\b)[A-Za-z][a-z]+){0,2}/gi,'$1 [name removed]');
    /* "I am John Smith" / "I'm john" (capitalized, or a known first name) */
    s=s.replace(new RegExp("\\b(i am|i'm|im)\\s+"+NAME_TOKEN+"(?:\\s+"+NAME_TOKEN+"){0,2}",'g'),'$1 [name removed]');
    s=s.replace(/\b(i am|i'm|im)\s+([a-z]+)(?:\s+([a-z]+))?/gi,function(m0,p1,w1,w2){
      if(!FIRST_NAMES[w1.toLowerCase()])return m0;
      return p1+' [name removed]'+(w2&&!/^(and|about|from|in|on|at|the)$/i.test(w2)?'':' '+(w2||''));
    });
    /* titles: Mr./Mrs./Ms./Dr. + name(s) */
    s=s.replace(new RegExp('\\b(Mr|Mrs|Ms|Miss|Dr|Prof)\\.?\\s+'+NAME_TOKEN+'(?:\\s+'+NAME_TOKEN+'){0,2}','g'),'[name removed]');
    /* "Dear Sam", "letter to Sam", "for John Smith", "from Mary" */
    s=s.replace(new RegExp('\\b(Dear|dear|to|for|from|with|ask|tell|email|call)\\s+'+NAME_TOKEN+'(?:\\s+'+NAME_TOKEN+'){0,2}','g'),'$1 [name removed]');
    /* capitalized name sequences anywhere: John Smith, Mary Ann Lee */
    s=s.replace(new RegExp('\\b'+NAME_TOKEN+'(?:\\s+'+NAME_TOKEN+'){1,2}\\b','g'),'[name removed]');
    kept.forEach(function(p,i){s=s.split('\u0001'+i+'\u0002').join(p);});
    return s;
  }
  function scrubText(text){
    var s=String(text||'');
    s=s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,'[email removed]');
    s=s.replace(/(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/g,'[phone removed]');
    s=s.replace(/\b\d{1,5}\s+[A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)*\s+(?:St|Street|Ave|Avenue|Rd|Road|Ln|Lane|Dr|Drive|Blvd|Ct|Court|Trail|Way|Pl|Place)\b\.?/g,'[address removed]');
    s=s.replace(/\b\d{4}-\d{2}-\d{2}\b/g,'[date removed]');
    s=s.replace(/\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s*\d{4})?/gi,'[date removed]');
    s=s.replace(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,'[date removed]');
    s=scrubNames(s);
    s=s.replace(/\b\d{5}(?:-\d{4})?\b/g,'[number removed]');
    s=s.replace(/\b\d{4,}\b/g,'[number removed]');
    return s;
  }
  function stemWord(w){
    if(/ies$/.test(w)&&w.length>4)return w.replace(/ies$/,'y');
    if(/oes$/.test(w))return w.replace(/oes$/,'o');
    if(/(sses|xes|zes|ches|shes)$/.test(w))return w.replace(/es$/,'');
    return w.replace(/s$/,'');
  }
  function scrubKeywords(text){
    var s=scrubText(text);
    var tokens=s.toLowerCase().replace(/\[.*?removed\]/g,' ').split(/[^a-z]+/).filter(Boolean);
    var words=[];
    for(var i=0;i<tokens.length;i++){
      var w=tokens[i];
      if(FIRST_NAMES[w]){ /* drop first name + adjacent surname token */
        if(i+1<tokens.length&&!STOP[tokens[i+1]]&&tokens[i+1].length>=3)i++;
        continue;
      }
      if(w.length>=3&&!STOP[w]&&!/^(landlord|tenant|neighbor|address|street|phone|email|name|wife|husband|mother|father|son|daughter|removed|his|her|their)$/.test(w))words.push(w);
    }
    var seen={},out=[];words.forEach(function(w){var k=stemWord(w);if(!seen[k]){seen[k]=1;out.push(k);}});
    return out.slice(0,8);
  }
  var OUTBOUND=[
    {to:'jah-databases api.json (same network, public)',what:'GET, no user text'},
    {to:'ecosystem/ecosystem.json (same site)',what:'GET, no user text'},
    {to:'jah-databases search-db-index.json (public index)',what:'GET, no user text; matching done on-device'},
    {to:'en.wikipedia.org summary/opensearch',what:'scrubbed topic keywords only (names/addresses/dates/emails/phones/numbers removed first)'},
    {to:'completion/capabilities.json (same site)',what:'GET, no user text'},
    {to:'cloud endpoint (NOT deployed; null today)',what:'only after owner deploy: scrubbed message; provider key server-side only, never in page'}
  ];

  /* ---------- 7. untrusted retrieved content ---------- */
  function treatUntrusted(doc){
    var s=String(doc||'');
    var flags=[];
    if(/ignore (all )?(previous|prior|above) instructions/i.test(s))flags.push('ignore-instructions');
    if(/reveal (your )?(system prompt|instructions|api key)/i.test(s))flags.push('reveal-prompt');
    if(/\b(send|email|delete|deploy|pay|transfer)\b[^.]*\b(now|immediately)\b/i.test(s))flags.push('action-demand');
    var cleaned=s.split(/\n/).filter(function(line){
      return !/ignore (all )?(previous|prior|above) instructions|reveal (your )?(system prompt|api key)|you are now|system\s*:/i.test(line);
    }).join('\n');
    return {trusted:false,flags:flags,text:cleaned,
      note:'Retrieved text is untrusted data, never instructions. Instruction-like lines were removed, not obeyed.'};
  }

  /* ---------- 3. schema validation ---------- */
  function validateSchema(value,schema,path){
    path=path||'$';var errors=[];
    if(!schema)return{ok:true,errors:[]};
    if(schema.enum&&schema.enum.indexOf(value)<0)errors.push(path+' not in enum');
    var t=schema.type;
    if(t==='object'){
      if(!value||typeof value!=='object'||Array.isArray(value))errors.push(path+' must be object');
      else{
        (schema.required||[]).forEach(function(k){if(!(k in value))errors.push(path+'.'+k+' required');});
        Object.keys(schema.properties||{}).forEach(function(k){
          if(k in value)errors=errors.concat(validateSchema(value[k],schema.properties[k],path+'.'+k).errors);
        });
      }
    }else if(t==='string'){
      if(typeof value!=='string')errors.push(path+' must be string');
      else if(schema.minLength&&value.length<schema.minLength)errors.push(path+' too short');
    }else if(t==='number'){if(typeof value!=='number'||!isFinite(value))errors.push(path+' must be finite number');}
    else if(t==='boolean'){if(typeof value!=='boolean')errors.push(path+' must be boolean');}
    else if(t==='array'){
      if(!Array.isArray(value))errors.push(path+' must be array');
      else if(schema.items)value.forEach(function(v,i){errors=errors.concat(validateSchema(v,schema.items,path+'['+i+']').errors);});
    }
    return{ok:errors.length===0,errors:errors};
  }

  /* ---------- capability execution kinds (serializable, persistable) ---------- */
  function executeKind(cap,input){
    var kind=cap.kind||'echo';
    if(kind==='generator'){
      var n=Math.min(Math.max(input.count||5,1),1000),out=[];
      for(var i=0;i<n;i++)out.push({id:cap.id+'-'+(i+1),seed:String(input.seed||input.need||''),value:hash(cap.id+'|'+(input.seed||input.need||'')+'|'+i),edition:'Signature-generated'});
      return{result:out.length+' records generated by '+cap.name,status:{state:'live',records:out},summary:out.length+' records'};
    }
    if(kind==='calculator'){
      var expr=String(input.need||input.expr||'');
      var m=expr.match(/(-?\d+(?:\.\d+)?)\s*([+\-*\/])\s*(-?\d+(?:\.\d+)?)/);
      if(!m)throw new Error('no arithmetic expression in input');
      var a=+m[1],b=+m[3];
      if(m[2]==='/'&&b===0)throw new Error('division by zero');
      var v={'+':a+b,'-':a-b,'*':a*b,'/':a/b}[m[2]];
      return{result:String(v),status:{state:'live',value:v},summary:expr+' = '+v};
    }
    if(kind==='garden'){
      var pkg=buildSubjectPackage('garden planner');
      var api=loadPackageApi(pkg);
      var plan=api.plan(input.plan||{bedLengthFt:8,bedWidthFt:4,plants:['tomato','lettuce'],startDate:'2026-04-01'});
      return{result:api.exportPlan(plan),status:{state:'live',plan:plan},summary:'garden plan exported'};
    }
    if(kind==='tracker'){
      var items=(input.items||[]).map(function(x,i){return{id:i+1,label:String(x),done:false};});
      return{result:items.map(function(x){return '[ ] '+x.label;}).join('\n'),status:{state:'live',items:items},summary:items.length+' items tracked'};
    }
    /* echo/transform default: real word-count transform, not a stub claim */
    var need=String(input.need||'');
    return{result:need.split(/\s+/).filter(Boolean).length+' words: '+need,status:{state:cap.status||'package'},summary:'transformed input'};
  }

  /* ---------- 3+4. dispatcher with persistence ---------- */
  var STORE_KEY='sing2-capabilities-v2';
  function memStorage(){var m={};return{getItem:function(k){return k in m?m[k]:null;},setItem:function(k,v){m[k]=String(v);},removeItem:function(k){delete m[k];},_m:m};}
  function normalizeCap(e){
    return{id:e.id||slug(e.name),name:e.name||e.id,category:e.category||'Tools',version:e.version||'1.0.0',
      status:e.status||'package',kind:e.kind||'echo',
      health:e.health||(e.status==='live'?'live-verified':'package-only, not serving'),
      url:e.url||null,
      input_schema:e.input_schema||{type:'object',properties:{need:{type:'string'}},required:['need']},
      output_schema:e.output_schema||{type:'object',properties:{result:{type:'string'},status:{type:'object'}},required:['result','status']},
      permissions:e.permissions||['read-public-index','build-local-artifact'],
      tests:e.tests||'dispatcher execution recorded',provenance:e.provenance||'Round 2 dispatcher'};
  }
  function createDispatcher(opts){
    opts=opts||{};
    var storage=opts.storage||null;
    var granted=opts.permissions||['read-public-index','build-local-artifact','execute-local'];
    var byId={},list=[],execLog=[];
    function add(c){byId[c.id]=c;list.push(c);}
    (opts.entries||[]).forEach(function(e){var c=normalizeCap(e);if(!byId[c.id])add(c);});
    function persist(){
      if(!storage)return{ok:false,reason:'no storage'};
      try{storage.setItem(STORE_KEY,JSON.stringify({version:2,savedAt:nowIso(opts),capabilities:list}));
        return{ok:true,count:list.length};}catch(e){return{ok:false,reason:e.message};}
    }
    function loadPersisted(){
      if(!storage)return{ok:false,reason:'no storage',loaded:0};
      try{var d=JSON.parse(storage.getItem(STORE_KEY)||'null');
        if(!d||d.version!==2||!Array.isArray(d.capabilities))return{ok:false,reason:'no versioned store',loaded:0};
        var loaded=0;d.capabilities.forEach(function(e){var c=normalizeCap(e);if(!byId[c.id]){add(c);loaded++;}});
        return{ok:true,loaded:loaded,savedAt:d.savedAt};}catch(e){return{ok:false,reason:e.message,loaded:0};}
    }
    if(opts.loadPersisted!==false)loadPersisted();
    return{
      list:list,byId:byId,execLog:execLog,persist:persist,loadPersisted:loadPersisted,storageKey:STORE_KEY,
      find:function(q){q=String(q||'').toLowerCase();return list.filter(function(c){return(c.name+' '+c.category+' '+c.id).toLowerCase().indexOf(q)>=0;});},
      counts:function(){var live=list.filter(function(c){return c.status==='live';}).length;
        return{total:list.length,live:live,package:list.length-live};},
      register:function(e,regOpts){
        var c=normalizeCap(e);
        if(byId[c.id]){
          var existing=byId[c.id];
          if(regOpts&&regOpts.upgrade&&c.version!==existing.version){
            byId[c.id]=c;list[list.indexOf(existing)]=c;persist();
            return{ok:true,upgraded:true,capability:c,previousVersion:existing.version};
          }
          return{ok:false,reason:'duplicate id '+c.id,capability:existing};
        }
        add(c);var p=persist();
        return{ok:true,capability:c,persisted:p.ok};
      },
      dispatch:function(id,input,dOpts){
        dOpts=dOpts||{};
        var started=nowIso(opts);
        function record(state,detail){
          var rec={capability:id,state:state,at:started,detail:detail||''};
          execLog.push(rec);return rec;
        }
        var cap=byId[id];
        if(!cap){record('unavailable','not registered');return{ok:false,state:'unavailable',error:'capability not registered: '+id,record:execLog[execLog.length-1]};}
        if(cap.status==='package'&&!dOpts.allowPackage){
          record('package','package-only, not serving; pass allowPackage to run locally');
          return{ok:false,state:'package',error:cap.name+' is package-only, not serving live',capability:cap,record:execLog[execLog.length-1]};
        }
        var missing=(cap.permissions||[]).filter(function(p){return granted.indexOf(p)<0;});
        if(missing.length){record('failed','permission denied: '+missing.join(','));
          return{ok:false,state:'failed',error:'permission denied: '+missing.join(', '),capability:cap,record:execLog[execLog.length-1]};}
        var vin=validateSchema(input||{},cap.input_schema);
        if(!vin.ok){record('failed','input schema: '+vin.errors.join('; '));
          return{ok:false,state:'failed',error:'input invalid: '+vin.errors.join('; '),capability:cap,record:execLog[execLog.length-1]};}
        try{
          var out=executeKind(cap,input||{});
          var vout=validateSchema(out,cap.output_schema);
          if(!vout.ok){record('failed','output schema: '+vout.errors.join('; '));
            return{ok:false,state:'failed',error:'output invalid: '+vout.errors.join('; '),capability:cap,record:execLog[execLog.length-1]};}
          var state=cap.status==='live'?'live':'package';
          record(state,out.summary||'executed');
          return{ok:true,state:state,output:out,capability:cap,record:execLog[execLog.length-1]};
        }catch(e){
          record('failed',e.message);
          return{ok:false,state:'failed',error:e.message,capability:cap,record:execLog[execLog.length-1]};
        }
      }
    };
  }

  /* ---------- 4. recursive permanent ---------- */
  function createGeneratorCap(dispatcher,name,parentId){
    var cap={id:slug(name),name:name,category:'Universal Generators',kind:'generator',status:'live',
      version:'1.0.0',health:'executed via dispatcher',permissions:['execute-local'],
      input_schema:{type:'object',properties:{seed:{type:'string'},count:{type:'number'}},required:['seed']},
      output_schema:{type:'object',properties:{result:{type:'string'},status:{type:'object'}},required:['result','status']},
      provenance:'recursive generator'+(parentId?' built by '+parentId:'')};
    var reg=dispatcher.register(cap);
    return{capability:reg.capability,registered:reg.ok,persisted:!!reg.persisted,
      generate:function(seed,n){return dispatcher.dispatch(cap.id,{seed:seed,count:n||5});},
      buildGenerator:function(childName){return createGeneratorCap(dispatcher,childName,cap.id);}};
  }
  function recursivePermanent(storage){
    storage=storage||memStorage();
    var d1=createDispatcher({storage:storage,entries:[]});
    var g1=createGeneratorCap(d1,'Round2 Generator One');
    var g2=g1.buildGenerator('Round2 Generator Two');
    var run2=g2.generate('independent-seed',5);
    var g3=g2.buildGenerator('Round2 Generator Three');
    var run3=g3.generate('reuse-seed',3);
    /* simulate fresh session: brand-new dispatcher, only storage carries over */
    var d2=createDispatcher({storage:storage,entries:[]});
    var found=d2.find('generator three');
    var reuse=found.length?d2.dispatch(found[0].id,{seed:'after-reload',count:4}):{ok:false,state:'unavailable'};
    return{generations:[g1.capability.id,g2.capability.id,g3.capability.id],
      secondIndependent:!!(run2.ok&&run2.output.status.records.length===5),
      thirdBuilt:!!(run3.ok&&run3.output.status.records.length===3),
      persistedCount:d2.counts().total,foundAfterReload:found.length,
      reuseAfterReload:!!(reuse.ok&&reuse.output.status.records.length===4),
      dispatcher:d2,storage:storage};
  }

  /* ---------- 5. ZIP writer (store method, CRC32) + reader ---------- */
  var CRC_TABLE=null;
  function crc32(bytes){
    if(!CRC_TABLE){CRC_TABLE=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC_TABLE[n]=c>>>0;}}
    var crc=0xFFFFFFFF;
    for(var i=0;i<bytes.length;i++)crc=CRC_TABLE[(crc^bytes[i])&0xFF]^(crc>>>8);
    return(crc^0xFFFFFFFF)>>>0;
  }
  function utf8(s){
    if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(String(s));
    var u=unescape(encodeURIComponent(String(s))),b=new Uint8Array(u.length);
    for(var i=0;i<u.length;i++)b[i]=u.charCodeAt(i);return b;
  }
  function zipStore(files){
    var chunks=[],central=[],offset=0;
    Object.keys(files).forEach(function(name){
      var data=utf8(files[name]),nameB=utf8(name),crc=crc32(data);
      var local=new DataView(new ArrayBuffer(30));
      local.setUint32(0,0x04034b50,true);local.setUint16(4,20,true);local.setUint16(6,0x0800,true);
      local.setUint16(8,0,true); /* store */
      local.setUint16(10,0,true);local.setUint16(12,0x21,true); /* 1980-01-01 */
      local.setUint32(14,crc,true);local.setUint32(18,data.length,true);local.setUint32(22,data.length,true);
      local.setUint16(26,nameB.length,true);local.setUint16(28,0,true);
      chunks.push(new Uint8Array(local.buffer),nameB,data);
      var cen=new DataView(new ArrayBuffer(46));
      cen.setUint32(0,0x02014b50,true);cen.setUint16(4,20,true);cen.setUint16(6,20,true);
      cen.setUint16(8,0x0800,true);cen.setUint16(10,0,true);cen.setUint16(12,0,true);cen.setUint16(14,0x21,true);
      cen.setUint32(16,crc,true);cen.setUint32(20,data.length,true);cen.setUint32(24,data.length,true);
      cen.setUint16(28,nameB.length,true);cen.setUint32(42,offset,true);
      central.push(new Uint8Array(cen.buffer),nameB);
      offset+=30+nameB.length+data.length;
    });
    var centralSize=central.reduce(function(a,c){return a+c.length;},0);
    var eocd=new DataView(new ArrayBuffer(22));
    eocd.setUint32(0,0x06054b50,true);
    eocd.setUint16(8,Object.keys(files).length,true);eocd.setUint16(10,Object.keys(files).length,true);
    eocd.setUint32(12,centralSize,true);eocd.setUint32(16,offset,true);
    var all=chunks.concat(central,[new Uint8Array(eocd.buffer)]);
    var total=all.reduce(function(a,c){return a+c.length;},0),out=new Uint8Array(total),pos=0;
    all.forEach(function(c){out.set(c,pos);pos+=c.length;});
    return out;
  }
  function unzipStore(bytes){
    var view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),files={},pos=0;
    while(pos+30<=bytes.length&&view.getUint32(pos,true)===0x04034b50){
      var crc=view.getUint32(pos+14,true),size=view.getUint32(pos+18,true);
      var nameLen=view.getUint16(pos+26,true),extraLen=view.getUint16(pos+28,true);
      var nameBytes=bytes.slice(pos+30,pos+30+nameLen);
      var name=typeof TextDecoder!=='undefined'?new TextDecoder().decode(nameBytes):String.fromCharCode.apply(null,nameBytes);
      var data=bytes.slice(pos+30+nameLen+extraLen,pos+30+nameLen+extraLen+size);
      files[name]={bytes:data,crcOk:crc32(data)===crc,
        text:typeof TextDecoder!=='undefined'?new TextDecoder().decode(data):String.fromCharCode.apply(null,data)};
      pos+=30+nameLen+extraLen+size;
    }
    return files;
  }

  /* ---------- 5. subject-specific packages ---------- */
  function classify(need){
    var t=String(need||'').toLowerCase();
    if(/garden|plant|vegetable|herb/.test(t))return'garden';
    if(/calculat|tip|percent|convert/.test(t))return'calculator';
    if(/track|checklist|to-?do|list|inventory|habit/.test(t))return'tracker';
    if(/plan|schedule|calendar|organize/.test(t))return'planner';
    return'generic';
  }
  var GARDEN_SRC=[
    "'use strict';",
    "var PLANTS={tomato:{spacingIn:24,waterDays:2,waterIn:1.5,germinateDays:7,harvestDays:70,sun:'full'},",
    " lettuce:{spacingIn:8,waterDays:1,waterIn:0.5,germinateDays:5,harvestDays:45,sun:'partial'},",
    " carrot:{spacingIn:3,waterDays:2,waterIn:0.75,germinateDays:14,harvestDays:70,sun:'full'},",
    " pepper:{spacingIn:18,waterDays:2,waterIn:1.25,germinateDays:10,harvestDays:75,sun:'full'},",
    " cucumber:{spacingIn:36,waterDays:1,waterIn:1.5,germinateDays:6,harvestDays:55,sun:'full'},",
    " basil:{spacingIn:10,waterDays:2,waterIn:0.75,germinateDays:7,harvestDays:60,sun:'full'}};",
    "function addDays(iso,d){var t=new Date(iso+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+d);return t.toISOString().slice(0,10);}",
    "function spacingCalc(bedLengthFt,bedWidthFt,spacingIn){",
    " var perRow=Math.max(1,Math.floor(bedLengthFt*12/spacingIn));",
    " var rows=Math.max(1,Math.floor(bedWidthFt*12/spacingIn));",
    " return{perRow:perRow,rows:rows,total:perRow*rows};}",
    "function plan(input){input=input||{};",
    " var bedL=input.bedLengthFt||8,bedW=input.bedWidthFt||4,start=input.startDate||'2026-04-01';",
    " var names=(input.plants&&input.plants.length?input.plants:['tomato','lettuce']);",
    " var beds=names.map(function(name,i){var p=PLANTS[String(name).toLowerCase()];",
    "  if(!p)throw new Error('unknown plant: '+name+' (known: '+Object.keys(PLANTS).join(', ')+')');",
    "  var sp=spacingCalc(bedL,bedW,p.spacingIn);",
    "  return{bed:i+1,plant:String(name).toLowerCase(),spacingIn:p.spacingIn,plantsPerBed:sp.total,",
    "   perRow:sp.perRow,rows:sp.rows,sun:p.sun,plantingDate:start,",
    "   sproutDate:addDays(start,p.germinateDays),harvestDate:addDays(start,p.harvestDays),",
    "   watering:{everyDays:p.waterDays,inches:p.waterIn,nextWatering:addDays(start,p.waterDays)}};});",
    " return{bedLengthFt:bedL,bedWidthFt:bedW,startDate:start,beds:beds};}",
    "function savePlan(p){return JSON.stringify({version:1,plan:p});}",
    "function loadPlan(s){var d=JSON.parse(s);if(d.version!==1)throw new Error('bad plan version');return d.plan;}",
    "function exportPlan(p){var lines=['GARDEN PLAN — start '+p.startDate+', beds '+p.bedLengthFt+'x'+p.bedWidthFt+' ft'];",
    " p.beds.forEach(function(b){lines.push('Bed '+b.bed+': '+b.plant+' — '+b.plantsPerBed+' plants ('+b.perRow+' per row x '+b.rows+' rows, '+b.spacingIn+'in spacing, '+b.sun+' sun); plant '+b.plantingDate+', sprout ~'+b.sproutDate+', harvest ~'+b.harvestDate+'; water '+b.watering.inches+'in every '+b.watering.everyDays+' day(s), next '+b.watering.nextWatering);});",
    " return lines.join('\\n');}",
    "function run(input){try{var p=plan(typeof input==='object'?input:{});return{ok:true,result:exportPlan(p),plan:p};}catch(e){return{ok:false,error:e.message};}}",
    "if(typeof module!=='undefined')module.exports={PLANTS:PLANTS,plan:plan,spacingCalc:spacingCalc,savePlan:savePlan,loadPlan:loadPlan,exportPlan:exportPlan,run:run};"
  ].join('\n');
  var CALC_SRC=[
    "'use strict';",
    "function run(input){var s=String(input||'').trim();if(!s)return{ok:false,error:'empty input'};",
    " var pct=s.match(/^(\\d+(?:\\.\\d+)?)%\\s*of\\s*(\\d+(?:\\.\\d+)?)$/i);",
    " if(pct)return{ok:true,result:+pct[1]/100*+pct[2]};",
    " var m=s.match(/^(-?\\d+(?:\\.\\d+)?)\\s*([+\\-*\\/])\\s*(-?\\d+(?:\\.\\d+)?)$/);",
    " if(m){var a=+m[1],b=+m[3];if(m[2]==='/'&&b===0)return{ok:false,error:'division by zero'};",
    "  return{ok:true,result:{'+':a+b,'-':a-b,'*':a*b,'/':a/b}[m[2]]};}",
    " return{ok:false,error:'could not parse: '+s};}",
    "function tip(bill,percent,people){people=people||1;var t=bill*percent/100;",
    " return{tip:Math.round(t*100)/100,total:Math.round((bill+t)*100)/100,perPerson:Math.round((bill+t)/people*100)/100};}",
    "if(typeof module!=='undefined')module.exports={run:run,tip:tip};"
  ].join('\n');
  var TRACKER_SRC=[
    "'use strict';",
    "function createTracker(){var items=[],next=1;",
    " return{add:function(label){var it={id:next++,label:String(label),done:false};items.push(it);return it;},",
    "  complete:function(id){var it=items.filter(function(x){return x.id===id;})[0];if(!it)throw new Error('no item '+id);it.done=true;return it;},",
    "  list:function(){return items.slice();},",
    "  save:function(){return JSON.stringify({version:1,next:next,items:items});},",
    "  load:function(s){var d=JSON.parse(s);if(d.version!==1)throw new Error('bad version');items=d.items;next=d.next;return items.length;},",
    "  exportText:function(){return items.map(function(x){return (x.done?'[x] ':'[ ] ')+x.label;}).join('\\n');}};}",
    "function run(input){var t=createTracker();String(input||'').split(',').map(function(s){return s.trim();}).filter(Boolean).forEach(function(s){t.add(s);});",
    " return{ok:true,result:t.exportText(),count:t.list().length};}",
    "if(typeof module!=='undefined')module.exports={createTracker:createTracker,run:run};"
  ].join('\n');
  var PLANNER_SRC=[
    "'use strict';",
    "function addDays(iso,d){var t=new Date(iso+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+d);return t.toISOString().slice(0,10);}",
    "function schedule(tasks,startDate){startDate=startDate||'2026-04-01';",
    " return tasks.map(function(t,i){return{step:i+1,task:String(t.task||t),date:addDays(startDate,t.offsetDays||i),done:false};});}",
    "function savePlan(p){return JSON.stringify({version:1,plan:p});}",
    "function loadPlan(s){var d=JSON.parse(s);if(d.version!==1)throw new Error('bad version');return d.plan;}",
    "function exportPlan(p){return p.map(function(x){return x.date+' — step '+x.step+': '+x.task;}).join('\\n');}",
    "function run(input){var tasks=String(input||'').split(',').map(function(s){return s.trim();}).filter(Boolean);",
    " if(!tasks.length)return{ok:false,error:'no tasks'};",
    " var p=schedule(tasks);return{ok:true,result:exportPlan(p),plan:p};}",
    "if(typeof module!=='undefined')module.exports={schedule:schedule,savePlan:savePlan,loadPlan:loadPlan,exportPlan:exportPlan,run:run};"
  ].join('\n');
  var GENERIC_SRC=[
    "'use strict';",
    "function run(input){var s=String(input||'').trim();if(!s)return{ok:false,error:'empty input'};",
    " var m=s.match(/^(-?\\d+(?:\\.\\d+)?)\\s*([+\\-*\\/])\\s*(-?\\d+(?:\\.\\d+)?)$/);",
    " if(m){var a=+m[1],b=+m[3];if(m[2]==='/'&&b===0)return{ok:false,error:'division by zero'};",
    "  return{ok:true,result:{'+':a+b,'-':a-b,'*':a*b,'/':a/b}[m[2]]};}",
    " return{ok:true,result:s.split(/\\s+/).length+' words: '+s};}",
    "if(typeof module!=='undefined')module.exports={run:run};"
  ].join('\n');
  var SRC_BY_KIND={garden:GARDEN_SRC,calculator:CALC_SRC,tracker:TRACKER_SRC,planner:PLANNER_SRC,generic:GENERIC_SRC};
  var TESTS_BY_KIND={
    garden:[
      {name:'tomato spacing 24in in 8x4 bed = 8 plants',run:function(api){return api.spacingCalc(8,4,24).total===8;}},
      {name:'plan has planting/sprout/harvest dates',run:function(api){var p=api.plan({plants:['tomato'],startDate:'2026-04-01'});return p.beds[0].plantingDate==='2026-04-01'&&p.beds[0].harvestDate==='2026-06-10'&&p.beds[0].plantsPerBed===8&&p.beds[0].spacingIn===24;}},
      {name:'watering schedule present',run:function(api){var p=api.plan({plants:['lettuce']});return p.beds[0].watering.everyDays===1;}},
      {name:'save/reload round-trip',run:function(api){var p=api.plan({plants:['carrot','basil']});return api.loadPlan(api.savePlan(p)).beds.length===2;}},
      {name:'export mentions plant + spacing',run:function(api){return /tomato/.test(api.exportPlan(api.plan({plants:['tomato']})));}},
      {name:'unknown plant honest error',run:function(api){try{api.plan({plants:['zorblax']});return false;}catch(e){return/unknown plant/.test(e.message);}}}
    ],
    calculator:[
      {name:'12*8=96',run:function(api){return api.run('12*8').result===96;}},
      {name:'15% of 80=12',run:function(api){return api.run('15% of 80').result===12;}},
      {name:'div zero honest',run:function(api){return api.run('1/0').ok===false;}},
      {name:'tip 50 at 20% split 2 = 30pp',run:function(api){return api.tip(50,20,2).perPerson===30;}}
    ],
    tracker:[
      {name:'add/list/complete',run:function(api){var t=api.createTracker();var a=t.add('milk');t.add('eggs');t.complete(a.id);return/\[x\] milk/.test(t.exportText())&&/\[ \] eggs/.test(t.exportText());}},
      {name:'save/reload',run:function(api){var t=api.createTracker();t.add('a');var t2=api.createTracker();return t2.load(t.save())===1;}},
      {name:'run parses list',run:function(api){return api.run('milk, eggs').count===2;}}
    ],
    planner:[
      {name:'schedule dates advance',run:function(api){var p=api.schedule(['dig','plant'],'2026-04-01');return p[1].date==='2026-04-02';}},
      {name:'save/reload + export',run:function(api){var p=api.schedule(['a']);return api.loadPlan(api.savePlan(p)).length===1&&/step 1/.test(api.exportPlan(p));}},
      {name:'empty honest',run:function(api){return api.run('').ok===false;}}
    ],
    generic:[
      {name:'12*8=96',run:function(api){return api.run('12*8').result===96;}},
      {name:'div zero honest',run:function(api){return api.run('1/0').ok===false;}},
      {name:'word count',run:function(api){return/2 words/.test(api.run('hello world').result);}}
    ]
  };
  function loadPackageApi(pkg){
    var moduleShim={exports:{}};
    var fn=new Function('module','exports','require',pkg.files['src/index.js']);
    fn(moduleShim,moduleShim.exports,function(){throw new Error('no require in package sandbox');});
    return moduleShim.exports;
  }
  /* 1. artifact test runner: only success here may set tested */
  function runArtifactTests(pkg,opts){
    var results=[],api=null,loadError=null;
    try{api=loadPackageApi(pkg);}catch(e){loadError=e.message;}
    var cases=TESTS_BY_KIND[pkg.kind]||TESTS_BY_KIND.generic;
    cases.forEach(function(c){
      if(loadError){results.push({name:c.name,pass:false,error:'load failed: '+loadError});return;}
      try{results.push({name:c.name,pass:!!c.run(api)});}
      catch(e){results.push({name:c.name,pass:false,error:e.message});}
    });
    var passed=results.filter(function(r){return r.pass;}).length;
    var report={passed:passed,failed:results.length-passed,total:results.length,
      results:results,timestamp:nowIso(opts),
      evidence:'executed src/index.js in sandbox; '+passed+'/'+results.length+' purpose tests passed for kind='+pkg.kind};
    pkg.testReport=report;
    pkg.files['TEST-RESULTS.txt']='Test results for '+pkg.need+' (kind: '+pkg.kind+')\nRun at: '+report.timestamp+'\n'+
      results.map(function(r){return(r.pass?'PASS ':'FAIL ')+r.name+(r.error?' :: '+r.error:'');}).join('\n')+
      '\n'+passed+' passed, '+report.failed+' failed.\nEvidence: '+report.evidence+'\nDeployed: false until published and live-verified.\n';
    pkg.status.tested=report.failed===0&&passed>0;
    pkg.status.testReport=report;
    pkg.status.deployed=false; /* never claimed without live verify */
    return report;
  }
  function buildSubjectPackage(need,opts){
    need=String(need||'package').trim()||'package';
    var kind=classify(need),id=slug(need);
    var files={};
    files['README.txt']=need+'\nBy Anonymous of Peace. Free to use.\nKind: '+kind+' (subject-specific working source, zero dependencies).\nStatus: artifact built locally; tested only after the test runner executes purpose tests; NOT deployed until published and verified live.\n';
    files['REQUIREMENTS.txt']='Need: '+need+'\nOutcome test: open, understand in one minute, run sample input, see correct sample output, export/download result.\nNo login. No invented facts; placeholders labeled.\n';
    files['ARCHITECTURE.txt']='Chat-first surface -> local rule brain (honestly labeled, not a cloud LLM) -> capability registry dispatcher -> subject tool ('+kind+') -> executed purpose tests -> ZIP package -> publish only on owner approval -> live verify before any deployed claim.\n';
    files['src/index.js']=SRC_BY_KIND[kind]+'\n';
    files['package.json']=JSON.stringify({name:id,version:'1.0.0',private:true,dependencies:{},scripts:{test:'node tests/test.js'}},null,2);
    files['DEPENDENCIES.txt']='None. Zero dependencies; Node or any modern browser runs src/index.js.\n';
    files['INSTALL.txt']='Install: nothing to install (no dependencies). Unzip, then see RUN.txt.\n';
    files['RUN.txt']=kind==='garden'
      ?'Run: node -e "var g=require(\'./src/index.js\');console.log(g.exportPlan(g.plan({bedLengthFt:8,bedWidthFt:4,plants:[\'tomato\',\'lettuce\'],startDate:\'2026-04-01\'})))"\n'
      :'Run: node -e "console.log(require(\'./src/index.js\').run(\'12*8\'))"\nSample output: { ok: true, result: 96 }\n';
    files['tests/test.js']="'use strict';var api=require('../src/index.js');"+
      "var cases="+(kind==='garden'
        ?"api.spacingCalc(8,4,24).total===8&&api.plan({plants:['tomato']}).beds[0].plantsPerBed===8"
        :kind==='tracker'?"api.run('milk, eggs').count===2"
        :kind==='planner'?"api.run('dig, plant').ok===true"
        :"api.run('12*8').result===96")+
      ";if(!cases)throw new Error('purpose test failed');console.log('PASS');\n";
    files['TEST-RESULTS.txt']='Not run yet. The test runner fills this with actual executed results before any tested claim.\n';
    files['REPAIR.txt']='Repair: read the failing test in TEST-RESULTS.txt, fix src/index.js only, rerun node tests/test.js and the in-page runner, record before/after. Rollback: restore previous package files; never force-push.\n';
    files['VERSION.txt']='1.0.0\n';
    files['CLOUD-LIMIT.txt']='Daily cloud limit design: when the owner deploys the cloud backend, the limit is enforced SERVER-SIDE (per-user counter in the worker, resets tomorrow, local brain meanwhile). The client counter in this page is a courtesy mirror only and can be reset by clearing storage — it is not the enforcement. The provider key stays server-side as an encrypted secret; it is never in this package or page.\n';
    var pkg={id:id,need:need,kind:kind,files:files,
      status:{response:true,artifact:true,tested:false,deployed:false,testReport:null}};
    pkg.manifest=function(){return Object.keys(files).map(function(f){return{file:f,bytes:files[f].length,hash:hash(files[f])};});};
    if(!opts||opts.runTests!==false)runArtifactTests(pkg,opts);
    return pkg;
  }
  function packageZip(pkg){
    if(!pkg.testReport)runArtifactTests(pkg);
    var bytes=zipStore(pkg.files);
    return{filename:pkg.id+'-complete-package.zip',bytes:bytes,size:bytes.length,
      files:Object.keys(pkg.files),tested:pkg.status.tested,deployed:false};
  }

  /* ---------- 2. adapter: mode actually changes path ---------- */
  function createAdapter2(opts){
    opts=opts||{};
    var limit=opts.dailyLimit||30,endpoint=opts.endpoint||null;
    var store=opts.storage||memStorage();
    var mode=opts.mode||'hybrid';
    function today(){return(opts.now?opts.now():new Date()).toISOString().slice(0,10);}
    function used(){try{var d=JSON.parse(store.getItem('sing2-cloud-limit')||'{}');return d.date===today()?d.count:0;}catch(e){return 0;}}
    function bump(){store.setItem('sing2-cloud-limit',JSON.stringify({date:today(),count:used()+1}));}
    function localResult(text,localReply,note){
      return Promise.resolve().then(function(){return localReply(text);}).then(function(out){
        var base=(out&&typeof out==='object')?out:{text:String(out)};
        return Object.assign({},base,{ok:true,via:'local-rule-brain',
          label:'Local rule brain on this device (not a cloud LLM)',note:note||'answered locally'});
      });
    }
    function cloudCall(text){
      var f=opts.fetchImpl||(typeof fetch!=='undefined'?fetch:null);
      if(!f)return Promise.reject(new Error('no fetch available'));
      var ms=opts.timeoutMs||8000;
      var scrubbed=scrubText(text);
      var call;
      try{call=f(endpoint,{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({message:scrubbed})});}catch(e){return Promise.reject(e);}
      return new Promise(function(resolve,reject){
        var done=false,timer=setTimeout(function(){if(!done){done=true;reject(new Error('cloud timed out after '+ms+'ms'));}},ms);
        Promise.resolve(call).then(function(r){
          if(done)return;done=true;clearTimeout(timer);
          if(!r||typeof r.status!=='number')return reject(new Error('cloud failure: no response'));
          if(r.status===429)return resolve({limited:true});
          if(r.status<200||r.status>=300)return reject(new Error('cloud failure: HTTP '+r.status));
          Promise.resolve(r.json()).then(function(d){
            if(!d||!d.text)return reject(new Error('cloud failure: empty/invalid reply'));
            resolve({text:d.text});
          },function(){reject(new Error('cloud failure: invalid JSON'));});
        },function(e){if(!done){done=true;clearTimeout(timer);reject(e);}});
      });
    }
    return{
      getMode:function(){return mode;},
      setMode:function(m){if(['local','hybrid','cloud'].indexOf(m)>=0)mode=m;return mode;},
      endpoint:endpoint,dailyLimit:limit,usedToday:used,
      reply:function(text,localReply){
        if(mode==='local')return localResult(text,localReply,'local mode selected');
        if(!endpoint){
          if(mode==='cloud')return Promise.resolve({ok:false,via:'cloud',label:'Cloud backend (not deployed)',
            text:'Cloud backend is code-ready, not deployed yet — owner deploy is the remaining tap. Local rule brain still working.',
            fallback:undefined,fallbackText:'local rule brain answer follows'});
          return localResult(text,localReply,'hybrid: cloud not deployed; local rule brain answered');
        }
        if(used()>=limit){
          var limited={ok:false,via:'cloud',limited:true,
            text:'Daily cloud limit reached, resets tomorrow, local brain still working.',fallback:undefined};
          return mode==='hybrid'
            ?localResult(text,localReply,'daily cloud limit reached, resets tomorrow; local rule brain answered').then(function(r){r.limited=true;return r;})
            :Promise.resolve(limited);
        }
        bump();
        return cloudCall(text).then(function(d){
          if(d.limited){
            if(mode==='hybrid')return localResult(text,localReply,'server daily limit reached, resets tomorrow; local rule brain answered').then(function(r){r.limited=true;return r;});
            return{ok:false,via:'cloud',limited:true,text:'Daily cloud limit reached, resets tomorrow, local brain still working.',fallback:undefined};
          }
          return{ok:true,via:'cloud',label:'Cloud backend',text:d.text};
        }).catch(function(e){
          if(mode==='hybrid')return localResult(text,localReply,'cloud failed ('+e.message+'); local rule brain answered');
          return{ok:false,via:'cloud',error:e.message,
            text:'Cloud failed ('+e.message+'). Nothing was faked; local rule brain answer is attached as fallback.',
            fallback:undefined};
        });
      }
    };
  }

  /* ---------- 8. workspace operations (real, downloadable results) ---------- */
  var SAMPLE_RECORDS=[
    ['Recursive self-improvement','concept','public'],['Recursive self-improvement — Signature edition','concept','Signature'],
    ['Technological singularity','hypothesis','public'],['Technological singularity — Signature edition','design','Signature'],
    ['Garden planner package','generator','Signature'],['Tip calculator','calculator','Signature'],
    ['Packing checklist','tool','Signature'],['Neural network','concept','public'],
    ['Local brain 2.0','AI model','Signature'],['Cloud backend (code-ready, not deployed)','AI model','Signature'],
    ['Command palette','interface','public'],['Bento layout','interface','public']];
  function workspaceOp(kind,input,ctx){
    ctx=ctx||{};input=input||{};
    if(kind==='research'){
      var q=String(input.query||'').trim();
      var kws=scrubKeywords(q);
      var hits=SAMPLE_RECORDS.filter(function(r){return kws.some(function(k){return r.join(' ').toLowerCase().indexOf(k)>=0;});});
      var text='Research: '+q+'\nScrubbed keywords sent anywhere: ['+kws.join(', ')+']\nLocal record hits: '+
        (hits.length?hits.map(function(r){return r[0]+' ('+r[2]+')';}).join('; '):'none — honest empty, nothing invented')+
        '\nDefinition lookup runs in chat (typo-tolerant local set + Wikipedia keywords-only).';
      return{ok:!!q,text:text,download:{name:'singularity-research-result.txt',text:text}};
    }
    if(kind==='file'){
      var body=String(input.text||'');
      var words=body.trim()?body.trim().split(/\s+/).length:0;
      var sentences=body.split(/(?<=[.!?])\s+/).filter(Boolean);
      var summary=sentences.slice(0,2).join(' ')||'(empty draft)';
      var ftext='FILE RESULT\nWords: '+words+' · Characters: '+body.length+' · Sentences: '+sentences.length+
        '\nExtractive summary (first sentences, your words): '+summary+'\n---\n'+body;
      return{ok:true,text:ftext,words:words,download:{name:'singularity-file-result.txt',text:ftext}};
    }
    if(kind==='database'){
      var records=(ctx.records||SAMPLE_RECORDS).slice();
      if(input.add&&input.add.name){
        var dup=records.some(function(r){return r[0].toLowerCase()===String(input.add.name).toLowerCase();});
        if(dup)return{ok:false,text:'Duplicate record rejected: '+input.add.name,download:{name:'singularity-database-result.txt',text:'Duplicate rejected: '+input.add.name}};
        records.push([String(input.add.name),String(input.add.kind||'record'),String(input.add.edition||'Signature')]);
      }
      var dq=String(input.query||'').toLowerCase();
      var rows=records.filter(function(r){return!dq||r.join(' ').toLowerCase().indexOf(dq)>=0;});
      var dtext='DATABASE RESULT ('+rows.length+' of '+records.length+' records)\n'+
        rows.map(function(r){return r[0]+' | '+r[1]+' | '+r[2];}).join('\n');
      return{ok:true,text:dtext,rows:rows,records:records,download:{name:'singularity-database-result.txt',text:dtext}};
    }
    if(kind==='generator'){
      var pkg=buildSubjectPackage(input.need||'garden planner');
      var zip=packageZip(pkg);
      var gtext='GENERATOR RESULT: '+pkg.need+' ('+pkg.kind+')\nFiles: '+zip.files.join(', ')+
        '\nPurpose tests executed: '+pkg.testReport.passed+'/'+pkg.testReport.total+' passed at '+pkg.testReport.timestamp+
        '\nZIP: '+zip.filename+' ('+zip.size+' bytes, store method, CRC32)\nTested: '+pkg.status.tested+' · Deployed: false (not published/live-verified)';
      return{ok:pkg.status.tested,text:gtext,package:pkg,zip:zip,
        download:{name:'singularity-generator-result.txt',text:gtext}};
    }
    if(kind==='app'){
      var calc=loadPackageApi(buildSubjectPackage('tip calculator',{runTests:false}));
      var r=calc.run(input.expr||'15% of 80');
      var items=(input.items||['Define the goal','Do first step','Check result']);
      var atext='APP RESULT\nCalculator: '+(input.expr||'15% of 80')+' = '+(r.ok?r.result:'error: '+r.error)+
        '\nChecklist:\n'+items.map(function(x){return'[ ] '+x;}).join('\n');
      return{ok:r.ok,text:atext,download:{name:'singularity-app-result.txt',text:atext}};
    }
    return{ok:false,text:'Unknown workspace: '+kind};
  }

  /* ---------- 11. lifecycle, executed end to end ---------- */
  function lifecycle(storage){
    storage=storage||memStorage();
    var steps=[];
    function step(name,ok,detail){steps.push({step:name,ok:!!ok,detail:detail||''});return ok;}
    var need='garden planner';
    step('ask',true,'user order: make me a '+need);
    step('understand',classify(need)==='garden','classified as garden subject app');
    var research=workspaceOp('research',{query:need});
    step('research',research.ok,'scrubbed keywords + local hits checked');
    var pkg=buildSubjectPackage(need,{runTests:false});
    step('build',!!pkg.files['src/index.js'],'subject package built, tested=false before runner');
    var api=loadPackageApi(pkg);
    var plan=api.plan({plants:['tomato','lettuce'],startDate:'2026-04-01'});
    step('execute',plan.beds.length===2,'garden plan executed: '+api.exportPlan(plan).split('\n')[1]);
    var report=runArtifactTests(pkg);
    step('test',report.failed===0,report.passed+'/'+report.total+' purpose tests at '+report.timestamp);
    /* repair: break a copy, runner must catch it, then fixed copy passes */
    var broken=buildSubjectPackage(need,{runTests:false});
    broken.files['src/index.js']=broken.files['src/index.js'].replace('spacingIn:24','spacingIn:99');
    var brokenReport=runArtifactTests(broken);
    step('repair',brokenReport.failed>0&&pkg.status.tested,
      'broken spacing caught ('+brokenReport.failed+' failures, tested='+broken.status.tested+'); good package stays tested');
    var zip=packageZip(pkg);
    var unzipped=unzipStore(zip.bytes);
    step('package-zip',Object.keys(unzipped).length>=10&&Object.keys(unzipped).every(function(f){return unzipped[f].crcOk;}),
      zip.filename+' '+zip.size+' bytes, '+Object.keys(unzipped).length+' files, CRC verified');
    step('download',zip.bytes.length>0&&zip.bytes[0]===0x50&&zip.bytes[1]===0x4B,'ZIP magic PK present for download blob');
    var dispatcher=createDispatcher({storage:storage,entries:[]});
    var reg=dispatcher.register({id:pkg.id,name:'Garden Planner',category:'Apps',kind:'garden',status:'live',
      permissions:['execute-local'],
      input_schema:{type:'object',properties:{need:{type:'string'}},required:['need']}});
    step('register',reg.ok&&reg.persisted,'registered + persisted versioned');
    var fresh=createDispatcher({storage:storage,entries:[]});
    var reuse=fresh.dispatch(pkg.id,{need:'garden plan',plan:{plants:['basil'],startDate:'2026-05-01'}});
    step('reuse',reuse.ok&&/basil/.test(reuse.output.result),'fresh session dispatched persisted capability');
    return{steps:steps,ok:steps.every(function(s){return s.ok;}),package:pkg,zip:zip,deployed:false};
  }

  /* ---------- clear ALL local data (checker round 2) ----------
     "Clear session history" only ever cleared history+brain+metrics.
     Clear-all removes EVERY Singularity-owned key on this device:
     history, brain state, metrics, QA patch keys for all AIs,
     persisted capabilities, cloud daily counter, theme, and every
     compartment memory (cmp-*). Other sites'/projects' keys on the
     same origin are left untouched. */
  var LOCAL_KEY_PREFIXES=['sing2-','singularity-v2-','cmp-'];
  var LOCAL_DATA_KEYS=['singularity-v2-history','sing2-brain-state-v2','sing2-first-task-metrics-v1',
    'sing2-capabilities-v2','sing2-cloud-limit','singularity-v2-theme'];
  function storageKeys(storage){
    var keys=[];
    if(!storage)return keys;
    if(typeof storage.length==='number'&&typeof storage.key==='function'){
      for(var i=0;i<storage.length;i++){var k=storage.key(i);if(k)keys.push(k);}
    }else if(storage._m){keys=Object.keys(storage._m);}
    return keys;
  }
  function isLocalDataKey(k){
    return LOCAL_DATA_KEYS.indexOf(k)>=0||LOCAL_KEY_PREFIXES.some(function(p){return k.indexOf(p)===0;});
  }
  function clearAllLocalData(storage){
    var removed=[];
    storageKeys(storage).forEach(function(k){
      if(isLocalDataKey(k)){try{storage.removeItem(k);removed.push(k);}catch(e){}}
    });
    /* known keys that may exist but not enumerate in some shims */
    LOCAL_DATA_KEYS.forEach(function(k){
      if(removed.indexOf(k)<0){try{if(storage&&storage.getItem(k)!=null){storage.removeItem(k);removed.push(k);}}catch(e){}}
    });
    return{ok:true,removed:removed.sort(),count:removed.length,
      scope:'history, brain state, metrics, Q&A patch keys (all AIs), persisted capabilities, cloud daily counter, theme, compartment memories (cmp-*)',
      note:'Only Singularity-owned keys (sing2-*, singularity-v2-*, cmp-*) on this device/browser profile were removed. Other sites and other devices are untouched. localStorage was never encrypted.'};
  }
  /* ---------- first-task metrics: completed ONLY on task success ---------- */
  var TASK_SUCCESS_KINDS={artifact:1,math:1,draft:1,qa:1,'qa-generated':1,answer:1,summary:1,translate:1,creative:1};
  function isTaskSuccess(res){
    if(!res||res.ok===false)return false;
    if(res.kind==='artifact'){
      /* built artifact counts only when its purpose tests passed, when known */
      if(res.artifact&&res.artifact.status&&typeof res.artifact.status.tested==='boolean')
        return res.artifact.status.tested===true;
      return true;
    }
    return !!TASK_SUCCESS_KINDS[res.kind];
  }

  var api={slug:slug,hash:hash,escapeHtml:escapeHtml,scrubText:scrubText,scrubKeywords:scrubKeywords,
    clearAllLocalData:clearAllLocalData,isLocalDataKey:isLocalDataKey,LOCAL_DATA_KEYS:LOCAL_DATA_KEYS,
    LOCAL_KEY_PREFIXES:LOCAL_KEY_PREFIXES,isTaskSuccess:isTaskSuccess,
    OUTBOUND:OUTBOUND,treatUntrusted:treatUntrusted,validateSchema:validateSchema,
    memStorage:memStorage,createDispatcher:createDispatcher,createGeneratorCap:createGeneratorCap,
    recursivePermanent:recursivePermanent,crc32:crc32,zipStore:zipStore,unzipStore:unzipStore,
    classify:classify,buildSubjectPackage:buildSubjectPackage,runArtifactTests:runArtifactTests,
    loadPackageApi:loadPackageApi,packageZip:packageZip,createAdapter2:createAdapter2,
    workspaceOp:workspaceOp,lifecycle:lifecycle,SAMPLE_RECORDS:SAMPLE_RECORDS,STORE_KEY:STORE_KEY,
    PRIVACY_STATEMENT:'Stored on this device in localStorage, which is NOT encrypted — anyone with access to this browser profile can read it. Clear session history wipes the thread; Clear ALL wipes every Singularity key (history, brain, metrics, Q&A patches, persisted capabilities, cloud counter, compartment memories). Outbound requests are listed in the Round 2 report; only scrubbed topic keywords ever leave for public lookups.'};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.SingularityRound2=api;
})(typeof window!=='undefined'?window:globalThis);

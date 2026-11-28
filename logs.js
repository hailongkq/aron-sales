"use strict";
/* ===== Log Tác vụ khác: chi phí, việc vặt + chứng từ ===== */
const LCATS=[["travel","Đi lại"],["meal","Ăn uống / Tiếp khách"],["gift","Quà tặng"],["mkt","Marketing"],["shop","Mua sắm"],["other","Khác"]];
const LCAT=Object.fromEntries(LCATS);
const LSTATUS=[["none","Không cần hoàn ứng"],["pending","Chờ hoàn ứng"],["done","Đã hoàn ứng"]];
const OD_HINT="OneDrive\\💼 WORK\\@ARON\\#APPS\\Sales Management";
const LOGUI={year:TODAY.slice(0,4),cat:"all"};
const EV={dir:null};
const dirOK="showDirectoryPicker" in window;
async function evDir(ask){
 if(!EV.dir)EV.dir=await idbGet("evdir");if(!EV.dir)return null;
 try{let p=await EV.dir.queryPermission({mode:"readwrite"});if(p!=="granted"&&ask)p=await EV.dir.requestPermission({mode:"readwrite"});return p==="granted"?EV.dir:null}catch(e){return null}
}
async function linkEvDir(){try{const h=await showDirectoryPicker({id:"aron-evidence",mode:"readwrite",startIn:"documents"});EV.dir=h;await idbSet("evdir",h);toast("Đã liên kết thư mục "+h.name+". Chứng từ mới sẽ lưu vào đây.",4000);PAGES.logs.render();syncToOneDrive()}catch(e){if(e.name!=="AbortError")toast("Không liên kết được thư mục: "+e.message,4000)}}
async function subDir(root,parts){let d=root;for(const p of parts)d=await d.getDirectoryHandle(p,{create:true});return d}
const safeName=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").replace(/[^\w.\-]+/g,"_").slice(-60);
async function shrink(file){
 if(!/^image\//.test(file.type)||file.size<400e3)return file;
 try{const bmp=await createImageBitmap(file),k=Math.min(1,1800/Math.max(bmp.width,bmp.height)),c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.82));return b&&b.size<file.size?new File([b],file.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}):file}catch(e){return file}
}
async function saveEvidence(log,file,idx){
 file=await shrink(file);const y=(log.date||TODAY).slice(0,4),m=(log.date||TODAY).slice(5,7),name=`${log.date||TODAY}_${log.id.slice(-5)}_${idx}_${safeName(file.name)}`;
 const dir=await evDir(true);
 if(dir){const d=await subDir(dir,["Chung tu",y,m]);const fh=await d.getFileHandle(name,{create:true});const w=await fh.createWritable();await w.write(file);await w.close();return{name:file.name,type:file.type,size:file.size,store:"od",path:`Chung tu/${y}/${m}/${name}`}}
 if(Store.sb){const path=`${y}/${m}/${name}`;const{error}=await Store.sb.storage.from("evidence").upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;return{name:file.name,type:file.type,size:file.size,store:"sb",path}}
 throw new Error("Chưa liên kết thư mục OneDrive. Bấm \"Liên kết thư mục OneDrive\" trước.");
}
async function evidenceURL(f){
 if(f.store==="od"){const dir=await evDir(true);if(!dir)throw new Error("Chứng từ nằm trong thư mục OneDrive trên máy tính. Mở app trên máy tính đã liên kết thư mục để xem.");const parts=f.path.split("/"),fn=parts.pop();const d=await subDir(dir,parts);return URL.createObjectURL(await(await d.getFileHandle(fn)).getFile())}
 if(f.store==="sb"&&Store.sb){const{data,error}=await Store.sb.storage.from("evidence").createSignedUrl(f.path,600);if(error)throw error;return data.signedUrl}
 throw new Error("Không mở được chứng từ");
}
async function syncToOneDrive(){
 const dir=await evDir(false);if(!dir||!Store.sb||!canEdit())return;
 const todo=DB.logs.flatMap(l=>(l.files||[]).filter(f=>f.store==="sb").map(f=>({l,f})));if(!todo.length)return;
 let n=0;for(const{f}of todo){try{const{data,error}=await Store.sb.storage.from("evidence").download(f.path);if(error)throw error;const parts=("Chung tu/"+f.path).split("/"),fn=parts.pop(),d=await subDir(dir,parts),fh=await d.getFileHandle(fn,{create:true}),w=await fh.createWritable();await w.write(data);await w.close();await Store.sb.storage.from("evidence").remove([f.path]);f.store="od";f.path="Chung tu/"+f.path;n++}catch(e){console.warn(e)}}
 if(n){commit();toast(`Đã chuyển ${n} chứng từ về thư mục OneDrive`,4000)}
}
function viewEvidence(f){
 openModal(`<h3 style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</h3><div id="evb" class="empty" style="padding:30px">Đang mở…</div><div class="mrow"><a class="btn" id="evdl" hidden target="_blank" rel="noopener">Mở tab mới</a><button class="btn pri" id="evx">Đóng</button></div>`,true);
 $("#evx").onclick=closeModal;
 evidenceURL(f).then(u=>{$("#evb").outerHTML=/^image\//.test(f.type)?`<img src="${u}" alt="${esc(f.name)}" style="max-width:100%;max-height:68vh;display:block;margin:auto;border-radius:10px">`:`<iframe src="${u}" title="${esc(f.name)}" style="width:100%;height:68vh;border:1px solid var(--line2);border-radius:10px"></iframe>`;const a=$("#evdl");a.href=u;a.hidden=false}).catch(e=>{$("#evb").textContent=e.message});
}
const scopeLogs=()=>DB.logs.filter(l=>(UI.acc==="ALL"||l.accountId===UI.acc)&&(!UI.q||[l.desc,l.accountId,LCAT[l.cat]].join(" ").toLowerCase().includes(UI.q.toLowerCase())));
PAGES.logs={
 async render(){
  const all=scopeLogs(),years=[...new Set([TODAY.slice(0,4),...all.map(l=>(l.date||"").slice(0,4)).filter(Boolean)])].sort().reverse();
  if(!years.includes(LOGUI.year))LOGUI.year=years[0];
  const Y=all.filter(l=>(l.date||"").startsWith(LOGUI.year)),L=Y.filter(l=>LOGUI.cat==="all"||l.cat===LOGUI.cat).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const sum=a=>a.reduce((s,l)=>s+(+l.amount||0),0),ym=TODAY.slice(0,7),pend=all.filter(l=>l.status==="pending");
  const byM=MONTHS.map((m,i)=>sum(Y.filter(l=>l.date.slice(5,7)===p2(i+1)))),byC=LCATS.map(([k,l])=>({k,l,v:sum(Y.filter(x=>x.cat===k))})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v),maxC=Math.max(1,...byC.map(x=>x.v));
  const c1=getComputedStyle(document.documentElement).getPropertyValue("--c1").trim()||"#5650b8";
  const linked=dirOK?!!(await idbGet("evdir")):false;
  const groups={};L.forEach(l=>{(groups[l.date.slice(0,7)]=groups[l.date.slice(0,7)]||[]).push(l)});
  $("#page").innerHTML=topHTML("Log Tác vụ khác")+`<div class="kpis num" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:16px">${[["o",IC.receipt,"Tổng chi năm "+LOGUI.year,short(sum(Y)),Y.length+" mục"],["b",IC.cal,"Tháng này",short(sum(all.filter(l=>(l.date||"").startsWith(ym)))),"Tháng "+(+ym.slice(5))],["r",IC.wallet,"Chờ hoàn ứng",short(sum(pend)),pend.length+" mục",pend.length?"a":""],["g",IC.clip,"Chứng từ đã lưu",all.reduce((s,l)=>s+(l.files||[]).length,0),"ảnh / PDF"]].map(([c,i,l,v,s,st])=>`<div class="kpi ${st||""}" style="border:1px solid var(--line2)"><div class="ic ${c}">${i}</div><div class="kt"><span>${l}</span><b>${v}</b><small>${s}</small></div></div>`).join("")}</div>
  <div class="opt" style="margin:0 0 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--surface)">${IC.db}<div style="flex:1;min-width:220px"><b>${linked?"Chứng từ đang lưu vào thư mục OneDrive":"Nơi lưu chứng từ"}</b><span style="margin:0">${linked?"Ảnh và PDF được lưu theo năm/tháng trong thư mục đã chọn, OneDrive tự đồng bộ lên cloud.":dirOK?`Bấm liên kết và chọn thư mục <b style="display:inline">${esc(OD_HINT)}</b>. Khi chưa liên kết (ví dụ trên điện thoại), chứng từ tạm lưu trên cloud và tự chuyển về OneDrive lần sau anh mở app trên máy tính.`:"Trên thiết bị này chứng từ tạm lưu trên cloud; mở app bằng Chrome/Edge trên máy tính đã liên kết OneDrive để chuyển về thư mục."}</span></div>${dirOK&&canEdit()?`<button class="btn sm" id="lgLink">${linked?"Đổi thư mục":"Liên kết thư mục OneDrive"}</button>`:""}</div>
  <div class="charts"><section class="panel"><div class="ph"><h2>Chi phí theo tháng ${LOGUI.year}</h2></div><div class="chart">${sum(Y)?barChart(MONTHS.map((m,i)=>({label:m,vals:[byM[i]],tip:`<b>${m}/${LOGUI.year}</b><br>${short(byM[i])}`})),[{name:"Chi phí",color:c1}],{h:150,W:chartW(.58)}):'<div class="empty">Chưa có chi phí trong năm này.</div>'}</div></section>
  <section class="panel"><div class="ph"><h2>Theo loại</h2></div><div style="padding:12px 16px">${byC.map(x=>`<div style="margin:0 0 10px"><div style="display:flex;justify-content:space-between;font-size:12.5px"><span>${x.l}</span><b class="num">${short(x.v)}</b></div><div class="meter" style="margin:4px 0 0;height:8px;background:var(--sunk)"><i style="width:${x.v/maxC*100}%;background:var(--c1)"></i></div></div>`).join("")||'<div class="rnone">Chưa có dữ liệu.</div>'}</div></section></div>
  <section class="panel"><div class="ph"><h2>Nhật ký</h2><div class="sp"></div>${canEdit()?`<button class="btn org sm" id="lgNew">${IC.plus}Thêm mục</button>`:""}</div>
  <div class="ph2"><div class="chips">${years.map(y=>`<button class="chip yr ${y===LOGUI.year?"on":""}" data-ly="${y}">${y}</button>`).join("")}</div><div class="chips"><button class="chip ${LOGUI.cat==="all"?"on":""}" data-lc="all">Tất cả loại</button>${LCATS.map(([k,l])=>`<button class="chip ${LOGUI.cat===k?"on":""}" data-lc="${k}">${l}</button>`).join("")}</div></div>
  <div class="tl">${Object.keys(groups).length?Object.keys(groups).sort().reverse().map(k=>`<div class="tlm" style="grid-template-columns:70px minmax(0,1fr)"><div class="tlml">${MONTHS[+k.slice(5)-1]}<small>${short(sum(groups[k]))}</small></div><div>${groups[k].map(l=>`<div class="ev" data-log="${l.id}"><span class="ed num">${dm(l.date)}</span><span class="tag ${l.status==="pending"?"soon":l.status==="done"?"ok":"mute"}" style="min-width:0">${esc(LCAT[l.cat]||"Khác")}</span><span class="et">${l.accountId?`<em>${esc(l.accountId)} · </em>`:""}${esc(l.desc||"—")}${(l.files||[]).length?` <em>${IC.clip}${l.files.length}</em>`:""}</span><span class="ea num">${short(l.amount)}</span></div>`).join("")}</div></div>`).join(""):'<div class="empty"><b>Chưa có mục nào</b>Ghi lại chi phí đi lại, tiếp khách, quà tặng… kèm ảnh hóa đơn để đối chiếu sau.</div>'}</div></section>`;
  bindTop();this.bind();
 },
 refresh(){this.render()},
 bind(){
  const ln=$("#lgLink");if(ln)ln.onclick=linkEvDir;
  const nw=$("#lgNew");if(nw)nw.onclick=()=>logDrawer(null);
  $("#page").onclick=e=>{const t=e.target,y=t.closest("[data-ly]"),c=t.closest("[data-lc]"),l=t.closest("[data-log]");if(y){LOGUI.year=y.dataset.ly;return this.render()}if(c){LOGUI.cat=c.dataset.lc;return this.render()}if(l)logDrawer(DB.logs.find(x=>x.id===l.dataset.log))};
  syncToOneDrive();
 }
};
function logDrawer(l0){
 const isNew=!l0,l=JSON.parse(JSON.stringify(l0||{id:uid(),date:TODAY,cat:"travel",amount:0,accountId:UI.acc!=="ALL"?UI.acc:"",desc:"",pay:"Cá nhân",status:"pending",files:[]})),ro=!canEdit(),dis=ro?"disabled":"";
 l.files=l.files||[];const pending=[];
 showDrawer(`<div class="dh">${IC.receipt}<h3>${isNew?"Thêm mục chi phí / tác vụ":esc(l.desc||LCAT[l.cat])}</h3><button class="btn ghost icon" id="dx" aria-label="Đóng">${IC.x}</button></div><div class="db" id="lf">
 <div class="fg"><div class="f"><label>Ngày</label><input type="date" name="date" value="${l.date}" ${dis}></div><div class="f"><label>Loại</label><select name="cat" ${dis}>${opts(LCATS,l.cat)}</select></div>
 <div class="f"><label>Số tiền (VND)</label><input name="amount" inputmode="numeric" value="${l.amount?fmt(l.amount):""}" ${dis}></div><div class="f"><label>Account liên quan</label><select name="accountId" ${dis}><option value="">(không)</option>${accOptions(l.accountId,false)}</select></div>
 <div class="f w"><label>Nội dung</label><input name="desc" value="${esc(l.desc)}" placeholder="vd: Taxi đi họp BGPVN, mời cơm anh An" ${dis}></div>
 <div class="f"><label>Thanh toán bằng</label><select name="pay" ${dis}>${opts(["Cá nhân","Công ty","Thẻ công ty"],l.pay)}</select></div><div class="f"><label>Hoàn ứng</label><select name="status" ${dis}>${opts(LSTATUS,l.status)}</select></div></div>
 <div class="sec" style="margin-top:16px"><h4>Chứng từ (${l.files.length})</h4><div id="lfiles" class="cgrid" style="padding:0;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))"></div>
 ${ro?"":`<label class="btn" style="margin-top:8px;cursor:pointer">${IC.clip}Thêm ảnh / PDF<input type="file" id="lfin" accept="image/*,application/pdf" multiple hidden></label><div class="hint muted" style="font-size:11.5px;margin-top:6px">Trên điện thoại có thể chụp hóa đơn trực tiếp. Ảnh lớn được nén còn khoảng 1800px.</div>`}</div>
 </div><div class="df">${ro?"":`<button class="btn pri" id="lsave">${isNew?"Thêm":"Lưu"}</button><div class="sp"></div>${isNew?"":'<button class="btn dan" id="ldel">Xóa</button>'}`}</div>`);
 const F=$("#lf"),draw=()=>{$("#lfiles").innerHTML=[...l.files.map((f,i)=>({f,i,saved:1})),...pending.map((f,i)=>({f:{name:f.name,type:f.type,size:f.size},i,saved:0}))].map(x=>`<div class="ccard" style="padding:10px"><div style="display:flex;gap:8px;align-items:center">${IC.clip}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px" title="${esc(x.f.name)}">${esc(x.f.name)}</span></div><div style="display:flex;gap:4px;margin-top:6px;align-items:center"><span class="tag ${x.saved?(x.f.store==="od"?"ok":"blue"):"soon"}">${x.saved?(x.f.store==="od"?"OneDrive":"Cloud tạm"):"Chưa lưu"}</span><div class="sp"></div>${x.saved?`<button class="btn ghost sm" data-fv="${x.i}" type="button">Xem</button>`:""}${ro?"":`<button class="btn ghost sm" data-${x.saved?"fr":"pr"}="${x.i}" type="button">${IC.x}</button>`}</div></div>`).join("")||'<div class="rnone" style="padding-left:0">Chưa có chứng từ.</div>'};
 draw();
 F.addEventListener("input",e=>{if(e.target.name==="amount"){const x=num(e.target.value);e.target.value=x?fmt(x):""}});
 const fin=$("#lfin");if(fin)fin.onchange=()=>{pending.push(...fin.files);fin.value="";draw()};
 $("#lfiles").onclick=e=>{const v=e.target.closest("[data-fv]"),r=e.target.closest("[data-fr]"),p=e.target.closest("[data-pr]");if(v)viewEvidence(l.files[+v.dataset.fv]);if(p){pending.splice(+p.dataset.pr,1);draw()}if(r){const f=l.files[+r.dataset.fr];l.files.splice(+r.dataset.fr,1);if(f.store==="sb"&&Store.sb)Store.sb.storage.from("evidence").remove([f.path]).catch(()=>{});draw();toast("Đã gỡ chứng từ khỏi mục này (bấm Lưu để xác nhận)")}};
 $("#dx").onclick=closeDrawer;
 const sv=$("#lsave");if(sv)sv.onclick=async()=>{
  const r={};F.querySelectorAll("[name]").forEach(el=>r[el.name]=el.value);r.amount=num(r.amount);if(!r.desc&&!r.amount)return toast("Nhập nội dung hoặc số tiền");Object.assign(l,r);
  sv.disabled=true;sv.textContent="Đang lưu chứng từ…";
  try{for(let i=0;i<pending.length;i++)l.files.push(await saveEvidence(l,pending[i],l.files.length+1))}catch(e){sv.disabled=false;sv.textContent="Lưu";return toast(e.message||String(e),5000)}
  const ex=DB.logs.findIndex(x=>x.id===l.id);if(ex>=0)DB.logs[ex]=l;else DB.logs.push(l);
  closeDrawer();commit();toast(isNew?"Đã thêm":"Đã lưu");
 };
 const dl=$("#ldel");if(dl)dl.onclick=()=>confirmBox("Xóa mục này?",`${l.desc||LCAT[l.cat]}. ${l.files.length?"File chứng từ trong OneDrive vẫn được giữ lại, chỉ xóa mục ghi chép.":""}`,"Xóa",()=>{DB.logs=DB.logs.filter(x=>x.id!==l.id);closeModal();closeDrawer();commit();toast("Đã xóa")},true);
}

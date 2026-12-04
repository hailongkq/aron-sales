"use strict";
/* ===== Lịch & công việc ===== */
const CAL={view:lsGet("aron_calv")||"month",cur:TODAY,sys:lsGet("aron_calsys")!=="0",showDone:false,openSub:new Set(),openGrp:new Set(),grpIds:{}};
const H0=7,H1=21,HH=44;
const scopeTasks=()=>DB.tasks.filter(t=>UI.acc==="ALL"||t.accountId===UI.acc).filter(t=>qHit(t.title+" "+(t.location||"")+" "+(t.notes||"")+" "+(t.accountId||"")));
const IC_MUP=S('<path d="M12 19V5"/><path d="m6.5 10.5 5.5-5.5 5.5 5.5"/>',14),IC_MDN=S('<path d="M12 5v14"/><path d="m6.5 13.5 5.5 5.5 5.5-5.5"/>',14);
const IC_GRIP=S('<circle cx="9" cy="6" r=".9"/><circle cx="15" cy="6" r=".9"/><circle cx="9" cy="12" r=".9"/><circle cx="15" cy="12" r=".9"/><circle cx="9" cy="18" r=".9"/><circle cx="15" cy="18" r=".9"/>',16);
/* tiến độ theo mục con: có checklist con thì % = số mục xong / tổng số mục; tick đủ hết = hoàn thành */
const subPct=t=>{const L=t.sub||[];return L.length?Math.round(L.filter(s=>s.done).length/L.length*100):null};
const subTx=t=>{const L=t.sub||[];return L.length?`${L.filter(s=>s.done).length}/${L.length}`:""};
const taskPct=t=>t.done?100:subPct(t)??Math.max(0,Math.min(100,Math.round((+t.pct||0)/10)*10));
function subToggle(t,i,on){t.sub[i].done=on;const p=subPct(t);t.pct=p;if(p===100&&!t.done){t.done=true;return"Đã hoàn thành: "+t.title}if(p<100&&t.done){t.done=false;return"Mở lại: "+t.title}return""}
/* việc lưu vào account khác account đang lọc: chuyển sang xem Tất cả Accounts để việc không "mất" khỏi lịch */
/* nút Mở hết / Thu gọn ở từng nhóm: Mở hết = hiện đủ việc của nhóm (bỏ giới hạn 3) + mở mục con; Thu gọn = về 3 việc, đóng mục con */
const IC_XOPEN=S('<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>',13),IC_XCLOSE=S('<path d="m17 11-5-5-5 5"/><path d="m17 18-5-5-5 5"/>',13);
const grpBtn=(g,L)=>L.length>3||L.some(t=>(t.sub||[]).length)?`<button type="button" class="rgx" data-gx="${g}" aria-expanded="${CAL.openGrp.has(g)}">${CAL.openGrp.has(g)?IC_XCLOSE+"Thu gọn":IC_XOPEN+"Mở hết"}</button>`:"";
function keepVisible(t){if(UI.acc!=="ALL"&&(t.accountId||"")!==UI.acc){UI.acc="ALL";lsSet("aron_acc","ALL");return true}return false}
const movedTx=t=>` · ${t.accountId?"gắn account "+t.accountId:"không gắn account"}, đang hiện Tất cả Accounts`;
function mondayOf(s){const d=new Date(toUTC(s)),w=(d.getUTCDay()+6)%7;return addDays(s,-w)}
function sysEvents(){
 if(!CAL.sys)return{};const m={};const add=(date,o)=>{(m[date]=m[date]||[]).push(o)};
 (DB.opps||[]).forEach(o=>{if(o.nextDue&&!["won","lost"].includes(o.stage)&&(UI.acc==="ALL"||o.accountId===UI.acc))add(o.nextDue,{opp:o.id,cls:o.nextDue<TODAY?"bad":"",txt:"Follow-up: "+(o.title||o.prospect)})});
 scopeDocs().forEach(d=>{if(!live(d))return;const e=effectiveEnd(d);if(e)add(e,{doc:d.id,cls:"",txt:"Hết hạn "+(d.code||d.name)});installments(d).forEach(i=>{if(i.amount-i.paid>0&&i.due)add(i.due,{doc:d.id,cls:i.due<TODAY?"bad":"",txt:"Thu đợt "+i.k+" "+(d.code||d.name)+" · "+short(i.amount-i.paid)})})});
 return m;
}
const byTime=(a,b)=>(a.time||"99").localeCompare(b.time||"99")||a.title.localeCompare(b.title);
const IC_FLAG=S('<path d="M6 21V4"/><path d="M6 4.5h11l-2.2 4 2.2 4H6"/>',12);
const PRANK={high:0,normal:1,low:2},prioCls=t=>t.done?"":t.prio==="high"?"p-hi":t.prio==="low"?"p-lo":"";
function chip(t){return`<div class="ch ${t.type==="meet"?"meet":"task"} ${t.done?"done":""} ${prioCls(t)}" data-drag="${t.id}" data-task="${t.id}" title="${esc(t.title)}${t.prio==="high"?" · Ưu tiên cao":t.prio==="low"?" · Ưu tiên thấp":""}${subTx(t)?" · "+subTx(t)+" mục con":""}">${t.time?`<b>${t.time}</b>`:""}<span class="tx">${esc(t.title)}</span>${subTx(t)?`<i class="chs">${subTx(t)}</i>`:""}</div>`}
function monthHTML(){
 const first=CAL.cur.slice(0,8)+"01",start=mondayOf(first),tasks=scopeTasks(),sys=sysEvents(),mon=CAL.cur.slice(5,7);
 const by={};tasks.forEach(t=>{if(t.date)(by[t.date]=by[t.date]||[]).push(t)});
 let h=`<div class="cal">${WD.map(w=>`<div class="dw">${w}</div>`).join("")}`;
 for(let i=0;i<42;i++){const d=addDays(start,i),list=(by[d]||[]).sort((a,b)=>(a.done-b.done)||((PRANK[a.prio]??1)-(PRANK[b.prio]??1))||byTime(a,b)),se=sys[d]||[],all=[...list.map(chip),...se.map(s=>`<div class="ch sys ${s.cls}" ${s.opp?`data-opp="${s.opp}"`:`data-doc="${s.doc}"`} title="${esc(s.txt)}"><span class="tx">${esc(s.txt)}</span></div>`)];
  h+=`<div class="day ${d.slice(5,7)!==mon?"out":""} ${d===TODAY?"today":""}" data-date="${d}"><span class="dn">${+d.slice(8)}</span>${all.slice(0,4).join("")}${all.length>4?`<div class="more">+${all.length-4} mục</div>`:""}</div>`}
 return h+"</div>";
}
function weekHTML(){
 const start=mondayOf(CAL.cur),days=[...Array(7)].map((_,i)=>addDays(start,i)),tasks=scopeTasks(),sys=sysEvents();
 let h=`<div class="week"><div class="wh"></div>${days.map((d,i)=>`<div class="wh ${d===TODAY?"today":""}">${WD[i]} ${dm(d)}</div>`).join("")}`;
 h+=`<div class="hr" style="height:auto;transform:none;padding-top:8px">Cả ngày</div>${days.map(d=>`<div class="allday day" data-date="${d}" style="min-height:34px;cursor:pointer">${tasks.filter(t=>t.date===d&&!t.time).map(chip).join("")}${(sys[d]||[]).map(s=>`<div class="ch sys ${s.cls}" ${s.opp?`data-opp="${s.opp}"`:`data-doc="${s.doc}"`}><span class="tx">${esc(s.txt)}</span></div>`).join("")}</div>`).join("")}`;
 h+=`<div>${[...Array(H1-H0)].map((_,i)=>`<div class="hr">${p2(H0+i)}:00</div>`).join("")}</div>`;
 h+=days.map(d=>`<div class="wc" data-date="${d}" data-week="1">${[...Array(H1-H0)].map(()=>'<div class="slot"></div>').join("")}${tasks.filter(t=>t.date===d&&t.time).map(t=>{const[hh,mm]=t.time.split(":").map(Number),top=Math.max(0,(hh+mm/60-H0)*HH),ht=Math.max(22,(+t.dur||30)/60*HH-2);return`<div class="wev ${t.type==="meet"?"meet":"task"} ${t.done?"done":""}" style="top:${top}px;height:${ht}px" data-drag="${t.id}" data-task="${t.id}"><b>${t.time}</b> ${esc(t.title)}${subTx(t)?` <i class="chs">${subTx(t)}</i>`:""}</div>`}).join("")}</div>`).join("");
 return h+"</div>";
}
function checklistHTML(){
 const T=scopeTasks(),wk=addDays(TODAY,7),G=[["Quá hạn",t=>!t.done&&t.date&&t.date<TODAY,"od"],["Hôm nay",t=>!t.done&&t.date===TODAY,"td"],["7 ngày tới",t=>!t.done&&t.date>TODAY&&t.date<=wk,"wk"],["Sau đó",t=>!t.done&&t.date>wk,"lt"],["Chưa hẹn ngày",t=>!t.done&&!t.date,"nd"]];
 const pc=taskPct,ed=canEdit();
 const subs=t=>{const L=t.sub||[];if(!L.length)return"";const op=CAL.openSub.has(t.id);return` <span class="cksw"><button type="button" class="cks ${op?"on":""}" data-sx="${t.id}" aria-expanded="${op}" title="${op?"Ẩn":"Xem"} các mục con">${IC.chev}<span>${subTx(t)} mục con</span></button></span>`};
 const subList=t=>CAL.openSub.has(t.id)&&(t.sub||[]).length?`<div class="cksl">${t.sub.map((s,i)=>`<label class="cksi ${s.done?"done":""}"><input type="checkbox" data-sub="${t.id}:${i}" ${s.done?"checked":""} ${ed?"":"disabled"} aria-label="${esc(s.t)}"><span>${esc(s.t)}</span></label>`).join("")}</div>`:"";
 const item=t=>`<div class="ck-i ${t.done?"done":""} ${prioCls(t)}"><input type="checkbox" data-done="${t.id}" ${t.done?"checked":""} aria-label="Hoàn thành"><div class="ckb"><div class="t" data-task="${t.id}"><b>${t.prio==="high"&&!t.done?`<span class="pri-flag" title="Ưu tiên cao">${IC_FLAG}</span>`:""}${t.type==="meet"?"Họp: ":""}${esc(t.title)}</b><span>${t.date?(t.date===TODAY?"Hôm nay":dmy(t.date)):"Chưa hẹn"}${t.time?" · "+t.time:""}${t.prio==="high"&&!t.done?' · <em class="pri-tx">Ưu tiên</em>':t.prio==="low"&&!t.done?" · Ưu tiên thấp":""}${UI.acc==="ALL"&&t.accountId?` · <span class="cka" title="Account ${esc(t.accountId)}">${esc(t.accountId)}</span>`:""}${subs(t)}</span></div>${!t.done&&ed&&!(t.sub||[]).length?`<div class="ckp" style="--p:${pc(t)}%"><input type="range" min="0" max="100" step="10" value="${pc(t)}" data-pct="${t.id}" aria-label="Tiến độ ${esc(t.title)}"><output>${pc(t)}%</output></div>`:!t.done&&(pc(t)||(t.sub||[]).length)?`<div class="ckp ro" style="--p:${pc(t)}%" ${(t.sub||[]).length?'title="Tự tính theo mục con"':""}><i></i><output>${pc(t)}%</output></div>`:""}${subList(t)}</div></div>`;
 let h=G.map(([l,f,g])=>{const L=T.filter(f).sort((a,b)=>(PRANK[a.prio]??1)-(PRANK[b.prio]??1)||(a.date||"").localeCompare(b.date||"")||byTime(a,b));CAL.grpIds[g]=L.map(t=>t.id);return L.length?`<div class="rg g-${g}"><span>${l}</span>${grpBtn(g,L)}<span class="rgn">${L.length}</span></div><div class="rgl" ${CAL.openGrp.has(g)?'data-open="1"':""}>${L.map(item).join("")}</div>`:""}).join("");
 const done=T.filter(t=>t.done).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
 CAL.grpIds.dn=done.slice(0,30).map(t=>t.id);if(done.length)h+=`<div class="rg g-dn"><span>Đã xong</span>${CAL.showDone?grpBtn("dn",done.slice(0,30)):""}<button class="btn ghost sm" id="tgDone">${CAL.showDone?"Ẩn":"Hiện "+done.length}</button></div>${CAL.showDone?`<div class="rgl" ${CAL.openGrp.has("dn")?'data-open="1"':""}>${done.slice(0,30).map(item).join("")}</div>`:""}`;
 return h||'<div class="empty" style="padding:24px 10px"><b>Chưa có việc nào</b>Bấm + để thêm việc.</div>';
}
function calTitle(){const[y,m]=CAL.cur.split("-");if(CAL.view==="month")return`Tháng ${+m}, ${y}`;const s=mondayOf(CAL.cur),e=addDays(s,6);return`${dm(s)} – ${dmy(e)}`}
PAGES.cal={
 render(){
  const T=scopeTasks(),od=T.filter(t=>!t.done&&t.date&&t.date<TODAY).length,td=T.filter(t=>!t.done&&t.date===TODAY).length,mt=T.filter(t=>!t.done&&t.type==="meet"&&t.date>=TODAY&&t.date<=addDays(TODAY,7)).length;
  $("#page").innerHTML=topHTML("Lịch & Ghi chú")+`<div class="kpis k4 num" style="margin-bottom:16px">${[["o",IC.check,"Việc hôm nay",td,"chưa hoàn thành"],["r",IC.alert,"Việc quá hạn",od,od?"cần xử lý ngay":"không có",od?"r":""],["n",IC.people,"Lịch họp 7 ngày tới",mt,"cuộc họp"],["g",IC.check,"Đã hoàn thành",T.filter(t=>t.done).length,"tổng số việc đã xong"]].map(([c,i,l,v,s,st])=>`<div class="kpi ${st||""}" style="border:1px solid var(--line2)"><div class="ic ${c}">${i}</div><div class="kt"><span>${l}</span><b>${v}</b><small>${s}</small></div></div>`).join("")}</div>
  <div class="calw"><section class="panel" style="overflow:hidden"><div class="calh"><button class="btn icon" id="cprev" aria-label="Trước">${IC.left}</button><button class="btn sm" id="ctoday">Hôm nay</button><button class="btn icon" id="cnext" aria-label="Sau">${IC.right}</button><h2>${calTitle()}</h2><div class="sp"></div><label class="ck" style="font-size:12.5px"><input type="checkbox" id="csys" ${CAL.sys?"checked":""}>Hiện hạn HĐ & thu tiền</label><div class="seg" id="cseg"><button data-v="month">Tháng</button><button data-v="week">Tuần</button></div><button class="btn sm" id="cexp" title="Xuất lịch ra file .ics để nhập vào Outlook, Google Calendar, Apple Calendar">${IC_DL}<span class="lbl">Xuất lịch</span></button></div>
  <div id="cbody">${CAL.view==="week"?weekHTML():monthHTML()}</div><div class="legend" style="padding:10px 16px"><span><i class="ch task" style="display:inline-block;width:12px;height:10px;padding:0"></i>Công việc</span><span><i class="ch meet" style="display:inline-block;width:12px;height:10px;padding:0"></i>Lịch họp</span><span><i class="ch sys" style="display:inline-block;width:12px;height:10px;padding:0"></i>Hạn hợp đồng / thu tiền</span><span class="hide-m">Kéo thả để dời lịch. Bấm vào ngày trống để thêm nhanh.</span></div></section>
  <aside class="panel calside"><div class="ph"><h2>Checklist công việc</h2><div class="sp"></div>${canEdit()?`<button class="btn org icon" id="qgo" aria-label="Thêm việc" title="Thêm việc">${IC.plus}</button>`:""}</div><div class="cl-list" id="clist">${checklistHTML()}</div><div class="ph nt-h"><h2>Ghi chú</h2><span class="muted">${DB.notes.length||""}</span><div class="sp"></div>${DB.notes.length>3?`<button type="button" class="rgx" data-gx="nt" aria-expanded="${CAL.openGrp.has("nt")}">${CAL.openGrp.has("nt")?IC_XCLOSE+"Thu gọn":IC_XOPEN+"Mở hết"}</button>`:""}${canEdit()?`<button class="btn org icon" id="ntAdd" aria-label="Ghi chú mới">${IC.plus}</button>`:""}</div><div class="nt-list" ${CAL.openGrp.has("nt")?'data-open="1"':""}>${notesHTML()}</div></aside></div>`;
  bindTop();this.bind();
 },
 refresh(){this.render()},
 bind(){
  const mv=n=>{CAL.cur=CAL.view==="month"?addMonths(CAL.cur.slice(0,8)+"01",n):addDays(CAL.cur,7*n);this.render()};
  $("#cprev").onclick=()=>mv(-1);$("#cnext").onclick=()=>mv(1);$("#ctoday").onclick=()=>{CAL.cur=TODAY;this.render()};
  $$("#cseg button").forEach(b=>{b.classList.toggle("on",b.dataset.v===CAL.view);b.onclick=()=>{CAL.view=b.dataset.v;lsSet("aron_calv",CAL.view);this.render()}});
  $("#cexp").onclick=icsModal;
  $("#csys").onchange=e=>{CAL.sys=e.target.checked;lsSet("aron_calsys",CAL.sys?"1":"0");this.render()};
  const qg=$("#qgo");if(qg)qg.onclick=()=>taskDrawer(null,{type:"task",accountId:UI.acc!=="ALL"?UI.acc:"",date:TODAY});
  $$("[data-pct]").forEach(r=>{const box=r.parentNode,out=box.querySelector("output");
   r.oninput=()=>{out.textContent=r.value+"%";box.style.setProperty("--p",r.value+"%")};
   r.onchange=()=>{const k=DB.tasks.find(x=>x.id===r.dataset.pct);if(!k)return;k.pct=+r.value;if(k.pct===100&&!k.done){k.done=true;toast("Đã hoàn thành: "+k.title)}commit()}});
  $("#page").onclick=e=>{const t=e.target;
   if(DRAG.justDropped)return;
   if(t.closest("#ntAdd"))return noteModal(null);
   const nt=t.closest("[data-note]");if(nt)return noteModal(DB.notes.find(x=>x.id===nt.dataset.note));
   if(t.id==="tgDone"){CAL.showDone=!CAL.showDone;return this.render()}
   const gx=t.closest("[data-gx]");if(gx){const g=gx.dataset.gx,op=!CAL.openGrp.has(g);if(g==="nt"){CAL.openNotes=op;if(op)CAL.openGrp.add(g);else CAL.openGrp.delete(g);return this.refresh()}
    const ids=CAL.grpIds[g]||[];if(op)CAL.openGrp.add(g);else CAL.openGrp.delete(g);DB.tasks.filter(x=>ids.includes(x.id)&&(x.sub||[]).length).forEach(x=>{if(op)CAL.openSub.add(x.id);else CAL.openSub.delete(x.id)});return this.refresh()}
   const sx=t.closest("[data-sx]");if(sx){const id=sx.dataset.sx;if(CAL.openSub.has(id))CAL.openSub.delete(id);else CAL.openSub.add(id);return this.refresh()}
   const sb=t.closest("[data-sub]");if(sb){const[id,i]=sb.dataset.sub.split(":"),k=DB.tasks.find(x=>x.id===id);if(!k||!k.sub[+i])return;const m=subToggle(k,+i,sb.checked);commit();if(m)toast(m);return}
   const dn=t.closest("[data-done]");if(dn){const k=DB.tasks.find(x=>x.id===dn.dataset.done);k.done=dn.checked;if((k.sub||[]).length){if(k.done)k.sub.forEach(s=>s.done=true);k.pct=k.done?100:subPct(k)}else if(k.done)k.pct=100;else if(+k.pct===100)k.pct=90;commit();return toast(k.done?"Đã hoàn thành: "+k.title:"Mở lại: "+k.title)}
   const tk=t.closest("[data-task]");if(tk)return taskDrawer(DB.tasks.find(x=>x.id===tk.dataset.task));
   const so=t.closest(".ch.sys[data-opp]");if(so)return oppDrawer(DB.opps.find(x=>x.id===so.dataset.opp));const sd=t.closest(".ch.sys[data-doc]");if(sd)return openDoc(sd.dataset.doc);
   const dy=t.closest("[data-date]");if(dy&&canEdit()){let time="";if(dy.dataset.week){const r=dy.getBoundingClientRect(),hr=H0+(e.clientY-r.top)/HH;time=p2(Math.floor(hr))+":"+(hr%1>=.5?"30":"00")}return quickAdd(dy,dy.dataset.date,time)}
  };
  initDrag();calSide();calSideFit();
 }
};
/* Checklist & Ghi chú: mỗi nhóm hiện tối đa 3 mục, dư thì cuộn trong nhóm; desktop: khung bên phải cao bằng bảng lịch */
function capList(l){const it=[...l.children].filter(x=>x.matches(".ck-i,.nt-i"));l.classList.remove("capped","atend");l.style.maxHeight="";l.onscroll=null;
 if(it.length<=3||l.dataset.open==="1")return;const h=it[2].offsetTop+it[2].offsetHeight;l.style.maxHeight=(h+1)+"px";l.classList.add("capped");
 const end=()=>l.classList.toggle("atend",l.scrollTop+l.clientHeight>=l.scrollHeight-2);l.onscroll=end;end()}
function calSide(){$$("#clist .rgl, .calside .nt-list").forEach(capList)}
function calSideFit(){const as=$(".calw>aside"),sec=$(".calw>section");if(!as||!sec)return;const side=as.offsetTop<sec.offsetTop+20;as.classList.toggle("fit",side);as.style.height=side?sec.offsetHeight+"px":""}
addEventListener("resize",()=>{clearTimeout(window.__crz);window.__crz=setTimeout(()=>{if(UI.page==="cal"){calSide();calSideFit()}},200)});
/* ===== Ghi chú nhanh: tiêu đề + nội dung, hiện ở trang Lịch & Ghi chú ===== */
function notesHTML(){
 const N=[...DB.notes].sort((a,b)=>(b.at||"").localeCompare(a.at||""));
 if(!N.length)return`<div class="muted" style="font-size:12.5px;padding:10px 16px 14px">Chưa có ghi chú.</div>`;
 return N.map(n=>`<div class="nt-i" data-note="${n.id}" role="button" tabindex="0"><b>${esc(n.title)}</b>${n.body?`<p>${esc(n.body)}</p>`:""}<span>${n.at?dmy(n.at.slice(0,10)):""}</span></div>`).join("");
}
function noteModal(n0){
 const isNew=!n0,ro=!canEdit(),dis=ro?"disabled":"";
 openModal(`<div class="nt-m"><input id="ntT" placeholder="Tiêu đề" value="${esc(n0?n0.title:"")}" ${dis} aria-label="Tiêu đề"><textarea id="ntB" placeholder="Ghi chú…" rows="8" ${dis} aria-label="Nội dung">${esc(n0?n0.body:"")}</textarea>
 <div class="mrow">${!isNew&&!ro?`<button class="btn dan" id="ntDel" style="margin-right:auto">Xóa</button>`:""}<button class="btn" id="ntX">${ro?"Đóng":"Hủy"}</button>${ro?"":`<button class="btn pri" id="ntOk">Lưu</button>`}</div></div>`);
 const T=$("#ntT"),B=$("#ntB");$("#ntX").onclick=closeModal;
 if(ro)return;
 const save=()=>{let title=T.value.trim();const body=B.value.replace(/\s+$/,"");if(!title&&!body.trim())return toast("Nhập tiêu đề hoặc nội dung");if(!title)title=body.trim().split("\n")[0].slice(0,80);
  const at=new Date().toISOString();if(isNew)DB.notes.push({id:uid(),title,body,at});else Object.assign(n0,{title,body,at});closeModal();commit();toast(isNew?"Đã lưu ghi chú":"Đã cập nhật ghi chú")};
 $("#ntOk").onclick=save;
 T.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();B.focus()}};
 $("#mbox").onkeydown=e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();save()}else if(e.key==="Escape")closeModal()};
 if(!isNew)$("#ntDel").onclick=()=>confirmBox("Xóa ghi chú?",n0.title,"Xóa",()=>{DB.notes=DB.notes.filter(x=>x.id!==n0.id);closeModal();commit();toast("Đã xóa ghi chú")},true);
 setTimeout(()=>(isNew?T:B).focus(),50);
}
function parseQuick(s){
 let title=s,date=TODAY,time="",type=/^\s*(họp|meeting|gặp)\b/i.test(s)?"meet":"task",acc=UI.acc!=="ALL"?UI.acc:"";
 const rm=re=>{title=title.replace(re," ")};
 let m=s.match(/\b(\d{1,2})[h:](\d{2})?\b/i);if(m&&+m[1]<24){time=p2(+m[1])+":"+(m[2]||"00");rm(m[0])}
 m=s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);if(m){const y=m[3]||TODAY.slice(0,4);date=y+"-"+p2(+m[2])+"-"+p2(+m[1]);if(!m[3]&&date<TODAY)date=(+y+1)+date.slice(4);rm(m[0])}
 else if(/\bngày mai\b|\bmai\b/i.test(s)){date=addDays(TODAY,1);rm(/\bngày mai\b|\bmai\b/i)}
 else if(/\bhôm nay\b/i.test(s)){rm(/\bhôm nay\b/i)}
 else{m=s.match(/\b(?:thứ\s*|t)([2-7])\b|\b(cn|chủ nhật)\b/i);if(m){const want=m[2]?0:(+m[1]-1)%7,cur=new Date(toUTC(TODAY)).getUTCDay();let diff=(want-cur+7)%7;if(diff===0)diff=7;date=addDays(TODAY,diff);rm(m[0])}}
 s.split(/[\s,]+/).forEach(w=>{const a=DB.accounts.find(x=>x.id.toLowerCase()===w.toLowerCase());if(a)acc=a.id});
 if(/\btuần sau\b/i.test(s)){date=addDays(mondayOf(TODAY),7);rm(/\btuần sau\b/i)}
 title=title.replace(/\s+(lúc|vào)\s*$/i,"").replace(/\s{2,}/g," ").trim()||s;
 return{id:uid(),type,title,accountId:acc,docId:"",date,time,dur:type==="meet"?60:30,location:"",done:false,prio:"normal",notes:"",sub:[]};
}
function quickAdd(anchor,date,time){
 showPop(anchor,`<div class="qf"><b style="font-size:13px">Thêm vào ${dmy(date)}${time?" lúc "+time:""}</b><input id="qft" placeholder="Tiêu đề công việc / cuộc họp"><div style="display:flex;gap:6px"><select id="qfy"><option value="task">Công việc</option><option value="meet">Lịch họp</option></select><input id="qfh" type="time" value="${time}"></div><select id="qfa"><option value="">(không gắn account)</option>${accOptions(UI.acc!=="ALL"?UI.acc:"",false)}</select><div style="display:flex;gap:6px;justify-content:flex-end"><button class="btn sm ghost" id="qfm">Chi tiết…</button><button class="btn sm org" id="qfo">Thêm</button></div></div>`);
 const get=()=>({id:uid(),type:$("#qfy").value,title:$("#qft").value.trim(),accountId:$("#qfa").value,docId:"",date,time:$("#qfh").value,dur:$("#qfy").value==="meet"?60:30,location:"",done:false,prio:"normal",notes:"",sub:[]});
 setTimeout(()=>$("#qft").focus(),30);
 const ok=()=>{const t=get();if(!t.title)return toast("Nhập tiêu đề");DB.tasks.push(t);hidePop();const mv=keepVisible(t);commit();toast("Đã thêm "+(t.type==="meet"?"lịch họp":"công việc")+(mv?movedTx(t):""),mv?5000:2500)};
 $("#qfo").onclick=ok;$("#qft").onkeydown=e=>{if(e.key==="Enter")ok()};$("#qfm").onclick=()=>{const t=get();hidePop();taskDrawer(null,t)};
}
/* drag & drop (chuột + cảm ứng) */
const DRAG={el:null,id:null,ghost:null,active:false,target:null,timer:null,x:0,y:0,justDropped:false,offY:0};
document.addEventListener("touchmove",e=>{if(DRAG.active)e.preventDefault()},{passive:false});
function initDrag(){const p=$("#page");if(!canEdit())return;p.onpointerdown=e=>{const el=e.target.closest("[data-drag]");if(!el||e.button>0)return;DRAG.el=el;DRAG.id=el.dataset.drag;DRAG.x=e.clientX;DRAG.y=e.clientY;DRAG.offY=e.clientY-el.getBoundingClientRect().top;DRAG.active=false;clearTimeout(DRAG.timer);if(e.pointerType!=="mouse")DRAG.timer=setTimeout(()=>startDrag(e),280);document.addEventListener("pointermove",dragMove);document.addEventListener("pointerup",dragEnd,{once:true});document.addEventListener("pointercancel",dragCancel,{once:true})}}
function startDrag(e){if(!DRAG.el)return;DRAG.active=true;const g=DRAG.el.cloneNode(true);g.classList.add("ghost");g.classList.remove("wev");g.classList.add("ch");g.style.width=Math.min(200,DRAG.el.offsetWidth)+"px";document.body.appendChild(g);DRAG.ghost=g;DRAG.el.style.opacity=".35";moveGhost(DRAG.x,DRAG.y);if(navigator.vibrate)navigator.vibrate(12)}
function moveGhost(x,y){DRAG.ghost.style.left=(x-20)+"px";DRAG.ghost.style.top=(y-12)+"px";const t=document.elementFromPoint(x,y),c=t&&t.closest("[data-date]");if(DRAG.target!==c){DRAG.target&&DRAG.target.classList.remove("drop");DRAG.target=c;c&&c.classList.add("drop")}}
function dragMove(e){if(!DRAG.el)return;const dx=e.clientX-DRAG.x,dy=e.clientY-DRAG.y;if(!DRAG.active){if(e.pointerType==="mouse"&&Math.hypot(dx,dy)>5)startDrag(e);else if(e.pointerType!=="mouse"&&Math.hypot(dx,dy)>8){clearTimeout(DRAG.timer);cleanupDrag();return}}if(DRAG.active)moveGhost(e.clientX,e.clientY)}
function dragEnd(e){clearTimeout(DRAG.timer);if(DRAG.active&&DRAG.target){const t=DB.tasks.find(x=>x.id===DRAG.id),c=DRAG.target;if(t){const old=t.date+" "+(t.time||"");t.date=c.dataset.date;if(c.dataset.week){const r=c.getBoundingClientRect(),hr=H0+Math.max(0,e.clientY-DRAG.offY+8-r.top)/HH,q=Math.round(hr*4)/4;t.time=p2(Math.min(H1-1,Math.floor(q)))+":"+p2(Math.round((q%1)*60))}else if(c.classList.contains("allday"))t.time="";if(old!==t.date+" "+(t.time||"")){DRAG.justDropped=true;setTimeout(()=>DRAG.justDropped=false,250);cleanupDrag();commit();toast(`Đã dời "${t.title}" sang ${dmy(t.date)}${t.time?" "+t.time:""}`);return}}}if(DRAG.active){DRAG.justDropped=true;setTimeout(()=>DRAG.justDropped=false,250)}cleanupDrag()}
function dragCancel(){clearTimeout(DRAG.timer);cleanupDrag()}
function cleanupDrag(){document.removeEventListener("pointermove",dragMove);if(DRAG.ghost)DRAG.ghost.remove();if(DRAG.el)DRAG.el.style.opacity="";DRAG.target&&DRAG.target.classList.remove("drop");Object.assign(DRAG,{el:null,ghost:null,active:false,target:null})}

/* ===== task / meeting drawer ===== */
function taskDrawer(t0,preset){
 const isNew=!t0,t=JSON.parse(JSON.stringify(t0||Object.assign({id:uid(),type:"task",title:"",accountId:"",docId:"",date:TODAY,time:"",dur:30,location:"",attendees:"",done:false,prio:"normal",notes:"",sub:[]},preset||{}))),ro=!canEdit(),dis=ro?"disabled":"";
 t.sub=t.sub||[];
 const docsOf=a=>DB.docs.filter(d=>d.accountId===a);
 showDrawer(`<div class="dh">${t.type==="meet"?IC.people:IC.check}<h3>${isNew?(t.type==="meet"?"Lịch họp mới":"Công việc mới"):esc(t.title)}</h3><button class="btn ghost icon" id="dx" aria-label="Đóng">${IC.x}</button></div><div class="db" id="tf">
 <div class="seg" id="tty" style="margin-bottom:14px"><button data-t="task" type="button">Công việc</button><button data-t="meet" type="button">Lịch họp</button></div>
 <div class="fg"><div class="f w"><label>Tiêu đề</label><input name="title" value="${esc(t.title)}" ${dis}></div>
  <div class="f"><label>Ngày</label><input type="date" name="date" value="${t.date||""}" ${dis}></div><div class="f"><label>Giờ</label><input type="time" name="time" value="${t.time||""}" ${dis}></div>
  <div class="f" data-meet><label>Thời lượng (phút)</label><input type="number" name="dur" min="15" step="15" value="${t.dur||60}" ${dis}></div><div class="f" data-meet><label>Địa điểm / link họp</label><input name="location" value="${esc(t.location||"")}" ${dis}></div>
  <div class="f w" data-meet><label>Thành phần tham dự</label><input name="attendees" value="${esc(t.attendees||"")}" placeholder="vd: anh An (CFO), chị Bình (IT)" ${dis}></div>
  <div class="f"><label>Account</label><select name="accountId" ${dis}><option value="">(không gắn)</option>${accOptions(t.accountId,false)}</select></div>
  <div class="f"><label>Văn bản liên quan</label><select name="docId" ${dis}><option value="">(không)</option>${docsOf(t.accountId).map(d=>`<option value="${d.id}" ${t.docId===d.id?"selected":""}>${esc(d.code||d.name)}</option>`).join("")}</select></div>
  <div class="f"><label>Ưu tiên</label><select name="prio" ${dis}>${opts([["high","Cao"],["normal","Bình thường"],["low","Thấp"]],t.prio)}</select></div>
  <div class="f"><label class="ck" style="margin-top:22px"><input type="checkbox" name="done" ${t.done?"checked":""} ${dis}>Đã hoàn thành</label></div>
  <div class="f w"><label>Tiến độ <span class="muted" id="psub" style="font-weight:400"></span></label><div class="ckp big" style="--p:${taskPct(t)}%"><input type="range" name="pct" min="0" max="100" step="${(t.sub||[]).length?1:10}" value="${taskPct(t)}" ${dis} aria-label="Tiến độ"><output>${taskPct(t)}%</output></div></div>
 </div>
 <div class="sec" style="margin-top:16px"><h4>Checklist con</h4><div id="subs"></div>${ro?"":`<button class="btn sm" id="sadd" type="button">${IC.plus}Thêm mục</button>`}</div>
 <div class="sec"><h4>Ghi chú</h4><div class="f"><textarea name="notes" rows="3" ${dis}>${esc(t.notes||"")}</textarea></div></div>
 </div><div class="df">${ro?"":`<button class="btn pri" id="tsave">${isNew?"Thêm":"Cập nhật"}</button>${isNew?"":`<button class="btn" id="tmov">Dời sang mai</button>`}<div class="sp"></div>${isNew?"":'<button class="btn dan" id="tdel">Xóa</button>'}`}</div>`);
 const F=$("#tf"),v=n=>F.querySelector(`[name=${n}]`);
 /* tiến độ: có mục con thì tự tính theo mục con (thanh kéo khóa), không có thì kéo tay nấc 10% */
 const PR=v("pct"),DN=v("done"),PB=PR.parentNode,upd=()=>{PB.querySelector("output").textContent=PR.value+"%";PB.style.setProperty("--p",PR.value+"%")};
 const syncP=fromSub=>{const L=readSub(),n=L.length,k=L.filter(s=>s.done).length;if(n){if(fromSub)DN.checked=k===n;PR.step=1;PR.value=DN.checked?100:Math.round(k/n*100);PR.disabled=true;$("#psub").textContent=`· theo mục con ${k}/${n}`}else{PR.step=10;PR.disabled=ro;$("#psub").textContent=""}upd()};
 PR.oninput=()=>{upd();DN.checked=+PR.value===100};
 DN.addEventListener("change",()=>{const L=F.querySelectorAll("#subs [data-sd]");if(L.length){if(DN.checked)L.forEach(x=>x.checked=true);syncP(false)}else{if(DN.checked)PR.value=100;else if(+PR.value===100)PR.value=90;upd()}});
 const setType=k=>{t.type=k;$$("#tty button").forEach(b=>b.classList.toggle("on",b.dataset.t===k));F.querySelectorAll("[data-meet]").forEach(x=>x.hidden=k!=="meet")};setType(t.type);
 if(!ro)$$("#tty button").forEach(b=>b.onclick=()=>setType(b.dataset.t));
 /* thứ tự hiện tại trên màn hình, giữ cả dòng chưa gõ chữ (dùng khi kéo thả) */
 const readRows=()=>[...F.querySelectorAll("#subs .ck-i")].map(r=>({t:r.querySelector("[data-st]").value,done:r.querySelector("[data-sd]").checked}));
 const readSub=()=>[...F.querySelectorAll("#subs .ck-i")].map(r=>({t:r.querySelector("[data-st]").value.trim(),done:r.querySelector("[data-sd]").checked})).filter(x=>x.t);
 const fitSt=el=>{el.style.height="auto";el.style.height=(el.scrollHeight+2)+"px"};
 const drawSub=()=>{setTimeout(()=>{syncP(false);$$("#subs [data-st]").forEach(fitSt)},0);$("#subs").innerHTML=t.sub.map((s,i)=>`<div class="ck-i" style="padding:4px 0">${ro||t.sub.length<2?"":`<button type="button" class="sgrip" data-sg="${i}" aria-label="Kéo hoặc bấm phím mũi tên lên / xuống để đổi thứ tự" title="Kéo để đổi thứ tự">${IC_GRIP}</button>`}<input type="checkbox" data-sd ${s.done?"checked":""} ${dis}><textarea data-st rows="1" enterkeyhint="next" class="stx" aria-label="Mục con ${i+1}" ${dis}>${esc(s.t)}</textarea>${ro||t.sub.length<2?"":`<button type="button" class="smv" data-mv="${i}:-1" ${i?"":"disabled"} aria-label="Dời lên" title="Dời lên">${IC_MUP}</button><button type="button" class="smv" data-mv="${i}:1" ${i<t.sub.length-1?"":"disabled"} aria-label="Dời xuống" title="Dời xuống">${IC_MDN}</button>`}${ro?"":`<button class="btn ghost sm" data-srm="${i}" type="button" aria-label="Xóa mục">${IC.x}</button>`}</div>`).join("")||'<div class="rnone" style="padding-left:0">Chưa có mục nào.</div>'};drawSub();
 const sa=$("#sadd");if(sa)sa.onclick=()=>{t.sub=readSub();t.sub.push({t:"",done:false});drawSub();const ins=F.querySelectorAll("#subs [data-st]");ins[ins.length-1].focus()};
 $("#subs").onclick=e=>{const b=e.target.closest("[data-srm]");if(b){t.sub=readSub();t.sub.splice(+b.dataset.srm,1);drawSub();return}
  const m=e.target.closest("[data-mv]");if(m&&!ro){const[i,dir]=m.dataset.mv.split(":").map(Number),j=i+dir,L=readRows();if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];t.sub=L;drawSub();const box=$("#subs"),nb=box.querySelector(`[data-mv="${j}:${dir}"]`);(nb&&!nb.disabled?nb:box.querySelector(`[data-mv="${j}:${-dir}"]`)||box).focus({preventScroll:true})}};
 $("#subs").addEventListener("change",e=>{if(e.target.matches("[data-sd]"))syncP(true)});
 /* kéo thả đổi thứ tự mục con (chuột + cảm ứng); tay nắm đang chọn thì phím ↑ ↓ cũng đổi được */
 $("#subs").addEventListener("pointerdown",e=>{const h=e.target.closest("[data-sg]");if(!h||ro||e.button>0)return;e.preventDefault();const box=$("#subs"),row=h.closest(".ck-i");
  row.classList.add("sdrag");let y0=e.clientY,y=y0,raf=0;
  const step=()=>{raf=0;for(let g=0;g<50;g++){const dy=y-y0,pv=row.previousElementSibling,nx=row.nextElementSibling,t0=row.offsetTop;
    if(dy<0&&pv&&-dy>pv.offsetHeight/2){box.insertBefore(row,pv);y0-=t0-row.offsetTop}else if(dy>0&&nx&&dy>nx.offsetHeight/2){box.insertBefore(nx,row);y0+=row.offsetTop-t0}else break}
   row.style.transform=`translateY(${y-y0}px)`};
  const mv=ev=>{y=ev.clientY;if(!raf)raf=requestAnimationFrame(step)};
  const up=()=>{document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",up);document.removeEventListener("pointercancel",up);if(raf)cancelAnimationFrame(raf);row.style.transform="";row.classList.remove("sdrag");const L=readRows(),k=[...box.querySelectorAll(".ck-i")].indexOf(row);t.sub=L;drawSub();const g=box.querySelectorAll("[data-sg]")[k];if(g)g.focus({preventScroll:true})};
  document.addEventListener("pointermove",mv);document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up)});
 $("#subs").addEventListener("keydown",e=>{const h=e.target.closest("[data-sg]");if(!h||(e.key!=="ArrowUp"&&e.key!=="ArrowDown"))return;e.preventDefault();const i=+h.dataset.sg,j=i+(e.key==="ArrowUp"?-1:1),L=readRows();if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];t.sub=L;drawSub();const g=$("#subs").querySelectorAll("[data-sg]")[j];if(g)g.focus()});
 $("#subs").addEventListener("input",e=>{if(e.target.matches("[data-st]")){fitSt(e.target);syncP(false)}});
 $("#subs").addEventListener("keydown",e=>{const st=e.target.closest("[data-st]");if(!st||ro||e.isComposing)return;const rows=[...$("#subs").querySelectorAll(".ck-i")],i=rows.indexOf(st.closest(".ck-i"));
  if(e.key==="Enter"){e.preventDefault();if(!st.value.trim())return;const L=readRows();L.splice(i+1,0,{t:"",done:false});t.sub=L;drawSub();const ins=$("#subs").querySelectorAll("[data-st]");if(ins[i+1])ins[i+1].focus()}
  else if(e.key==="Backspace"&&!st.value&&rows.length>1&&!rows[i].querySelector("[data-sd]").checked){e.preventDefault();const L=readRows();L.splice(i,1);t.sub=L;drawSub();const p=$("#subs").querySelectorAll("[data-st]")[Math.max(0,i-1)];if(p){p.focus();const n=p.value.length;p.setSelectionRange(n,n)}}});
 v("accountId").onchange=e=>{v("docId").innerHTML='<option value="">(không)</option>'+docsOf(e.target.value).map(d=>`<option value="${d.id}">${esc(d.code||d.name)}</option>`).join("")};
 const read=()=>({type:t.type,title:v("title").value.trim(),date:v("date").value,time:v("time").value,dur:+v("dur").value||30,location:v("location").value.trim(),attendees:v("attendees").value.trim(),accountId:v("accountId").value,docId:v("docId").value,prio:v("prio").value,...(()=>{const L=readSub(),dn=v("done").checked||(!L.length&&+v("pct").value===100);return{done:dn,pct:dn?100:L.length?subPct({sub:L}):+v("pct").value,sub:L}})(),notes:v("notes").value.trim()});
 $("#dx").onclick=closeDrawer;
 const sv=$("#tsave");if(sv)sv.onclick=()=>{const o=read();if(!o.title)return toast("Nhập tiêu đề");Object.assign(t,o);if(isNew)DB.tasks.push(t);else Object.assign(t0,t);closeDrawer();const mv=keepVisible(t);commit();toast((isNew?"Đã thêm":"Đã lưu")+(mv?movedTx(t):""),mv?5000:2500)};
 const mvb=$("#tmov");if(mvb)mvb.onclick=()=>{Object.assign(t0,read());t0.date=addDays(t0.date||TODAY,1);closeDrawer();const mv=keepVisible(t0);commit();toast("Đã dời sang "+dmy(t0.date)+(mv?movedTx(t0):""),mv?5000:2500)};
 const dl=$("#tdel");if(dl)dl.onclick=()=>confirmBox("Xóa "+(t.type==="meet"?"lịch họp":"công việc")+"?",t.title,"Xóa",()=>{DB.tasks=DB.tasks.filter(x=>x.id!==t.id);closeModal();closeDrawer();commit();toast("Đã xóa")},true);
}
/* ===== Xuất lịch .ics (RFC 5545) cho Outlook / Google / Apple ===== */
const IC_DL=S('<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/>',16);
const ICS_UI={from:"today",task:true,sys:true,fu:true,done:false};
function icsText(s){return String(s==null?"":s).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n")}
function icsFold(line){const enc=new TextEncoder();if(enc.encode(line).length<=75)return line;const out=[];let cur="",n=0;for(const ch of line){const b=enc.encode(ch).length;if(n+b>(out.length?74:75)){out.push(cur);cur="";n=0}cur+=ch;n+=b}out.push(cur);return out.join("\r\n ")}
function icsEvents(o){
 const ev=[],from=o.from==="today"?TODAY:"";
 const dt=d=>d.replace(/-/g,""),allday=(d)=>({s:"DTSTART;VALUE=DATE:"+dt(d),e:"DTEND;VALUE=DATE:"+dt(addDays(d,1))});
 const inAcc=x=>UI.acc==="ALL"||x.accountId===UI.acc;
 if(o.task)DB.tasks.filter(inAcc).forEach(t=>{if(!t.date||(t.done&&!o.done)||(from&&t.date<from))return;const a=accById(t.accountId);let s,e;
  if(t.time){const[h,m]=t.time.split(":").map(Number),x=h*60+m+(+t.dur||30),ed=x>=1440?addDays(t.date,1):t.date;s="DTSTART;TZID=Asia/Ho_Chi_Minh:"+dt(t.date)+"T"+p2(h)+p2(m)+"00";e="DTEND;TZID=Asia/Ho_Chi_Minh:"+dt(ed)+"T"+p2(Math.floor(x/60)%24)+p2(x%60)+"00"}else({s,e}=allday(t.date));
  ev.push({uid:"task-"+t.id,s,e,sum:(t.type==="meet"?"Họp: ":"")+t.title+(a?" · "+a.id:"")+(t.done?" (đã xong)":""),loc:t.location||"",desc:[t.attendees?"Thành phần: "+t.attendees:"",+t.pct&&!t.done?"Tiến độ: "+t.pct+"%":"",t.notes||""].filter(Boolean).join("\n")})});
 if(o.sys)DB.docs.filter(inAcc).forEach(d=>{if(!live(d))return;const a=accById(d.accountId),nm=(d.code||d.name)+(a?" · "+a.id:""),end=effectiveEnd(d);
  if(end&&(!from||end>=from))ev.push({uid:"doc-"+d.id+"-end",...allday(end),sum:"Hết hạn: "+nm,loc:"",desc:d.name||""});
  installments(d).forEach(i=>{const left=i.amount-i.paid;if(left>0&&i.due&&(!from||i.due>=from))ev.push({uid:"ins-"+d.id+"-"+i.k,...allday(i.due),sum:"Thu đợt "+i.k+": "+nm+" · "+short(left),loc:"",desc:"Còn phải thu "+fmt(left)+" đ"})})});
 if(o.fu)(DB.opps||[]).forEach(p=>{if(!p.nextDue||!["lead","contact","proposal","nego"].includes(p.stage)||(UI.acc!=="ALL"&&p.accountId!==UI.acc)||(from&&p.nextDue<from))return;
  ev.push({uid:"opp-"+p.id,...allday(p.nextDue),sum:"Follow-up: "+(p.title||p.prospect||"")+(p.accountId?" · "+p.accountId:""),loc:"",desc:p.nextStep||""})});
 return ev;
}
function icsBuild(ev){
 const now=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
 const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//ARON//CRM//VI","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:ARON [CRM] Tool","X-WR-TIMEZONE:Asia/Ho_Chi_Minh",
  "BEGIN:VTIMEZONE","TZID:Asia/Ho_Chi_Minh","BEGIN:STANDARD","DTSTART:19700101T000000","TZOFFSETFROM:+0700","TZOFFSETTO:+0700","TZNAME:ICT","END:STANDARD","END:VTIMEZONE"];
 ev.forEach(x=>{L.push("BEGIN:VEVENT","UID:"+x.uid+"@aron-sales","DTSTAMP:"+now,x.s,x.e,"SUMMARY:"+icsText(x.sum));if(x.loc)L.push("LOCATION:"+icsText(x.loc));if(x.desc)L.push("DESCRIPTION:"+icsText(x.desc));L.push("TRANSP:"+(x.uid.startsWith("task-")?"OPAQUE":"TRANSPARENT"),"END:VEVENT")});
 L.push("END:VCALENDAR");return L.map(icsFold).join("\r\n")+"\r\n";
}
function icsModal(){
 const o=ICS_UI,acc=UI.acc!=="ALL"?accById(UI.acc):null;
 const cnt=()=>icsEvents(o).length;
 const draw=()=>{openModal(`<h3>${IC_DL} Xuất lịch</h3><p>File .ics nhập được vào Outlook, Google Calendar, Apple Calendar.${acc?` Chỉ account <b>${esc(acc.id)}</b> (đang chọn).`:""}</p>
  <div class="f" style="margin:10px 0"><label>Khoảng thời gian</label><div class="seg" id="icsf"><button data-v="today" class="${o.from==="today"?"on":""}">Từ hôm nay</button><button data-v="all" class="${o.from==="all"?"on":""}">Toàn bộ</button></div></div>
  <div class="icsck">${[["task","Công việc & lịch họp"],["sys","Hạn hợp đồng & đợt thu tiền"],["fu","Follow-up Sales"],["done","Gồm việc đã hoàn thành"]].map(([k,l])=>`<label class="ck"><input type="checkbox" data-ik="${k}" ${o[k]?"checked":""} ${k==="done"&&!o.task?"disabled":""}>${l}</label>`).join("")}</div>
  <p class="muted" style="font-size:12px;margin:10px 0 0">Outlook / Apple: mở file vừa tải. Google Calendar: Cài đặt → Nhập và xuất → Nhập. Nên nhập vào một lịch riêng để lần sau xóa lịch cũ rồi nhập lại.</p>
  <div class="mrow"><button class="btn" id="icsx">Hủy</button><button class="btn org" id="icsok">${IC_DL}Xuất ${cnt()} sự kiện</button></div>`);
  $$("#icsf button").forEach(b=>b.onclick=()=>{o.from=b.dataset.v;draw()});
  $$("[data-ik]").forEach(c=>c.onchange=()=>{o[c.dataset.ik]=c.checked;draw()});
  $("#icsx").onclick=closeModal;
  $("#icsok").onclick=()=>{const ev=icsEvents(o);if(!ev.length)return toast("Không có sự kiện nào để xuất");
   const b=new Blob([icsBuild(ev)],{type:"text/calendar;charset=utf-8"}),l=document.createElement("a");l.href=URL.createObjectURL(b);l.download="aron-lich"+(acc?"-"+acc.id:"")+"-"+TODAY.replace(/-/g,"")+".ics";document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(l.href);l.remove()},800);closeModal();toast("Đã xuất "+ev.length+" sự kiện")}};
 draw();
}

"use strict";
/* ===== Quản lý Sales: phễu cơ hội + log tiếp cận ===== */
const STAGES=[["lead","Lead mới",10],["contact","Đã liên hệ",20],["demo","Khảo sát / Demo",35],["proposal","Báo giá",55],["nego","Đàm phán",75],["won","Thắng",100],["lost","Thua",0],["hold","Tạm hoãn",10]];
const ST=Object.fromEntries(STAGES.map(([k,l,p])=>[k,{l,p}]));
const OPEN=["lead","contact","demo","proposal","nego"];
const CHANNELS=["Gọi điện","Email","Gặp trực tiếp","Demo / Workshop","Zalo / Chat","Gửi báo giá","Khác"];
const SOURCES=["Khách cũ","Giới thiệu","Website / Inbound","Sự kiện","Đối tác / Oracle","Tự tìm","Khác"];
const oppProb=o=>o.prob!==""&&o.prob!=null?+o.prob:ST[o.stage].p;
const oppName=o=>{const a=accById(o.accountId);return a?a.id:(o.prospect||"(chưa có tên)")};
const lastAct=o=>(o.acts||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0];
function blankOpp(p){return Object.assign({id:uid(),accountId:"",prospect:"",contact:"",title:"",platform:"Oracle EBS",kind:"Implementation",value:0,prob:"",stage:"lead",closeDate:"",owner:Store.name||"",source:"",nextStep:"",nextDue:"",notes:"",acts:[],createdAt:TODAY,docId:""},p||{})}
const scopeOpps=()=>DB.opps.filter(o=>(UI.acc==="ALL"||o.accountId===UI.acc)&&(!UI.q||[o.title,o.prospect,o.accountId,o.contact,o.notes].join(" ").toLowerCase().includes(UI.q.toLowerCase())));
function funnelSVG(opps){
 const W=Math.max(300,(innerWidth>1200?(Math.min(innerWidth,1500)-280)*.58:innerWidth-60)-34),stages=[...OPEN,"won"],rows=stages.map(k=>{const L=opps.filter(o=>o.stage===k);return{k,n:L.length,v:L.reduce((s,o)=>s+(+o.value||0),0)}});
 const H=36,G=6,maxN=Math.max(1,...rows.map(r=>r.n)),cx=W/2,minW=W*.22,maxW=W*.92;
 let s=`<svg viewBox="0 0 ${W} ${rows.length*(H+G)}" role="img" aria-label="Phễu cơ hội" style="max-height:none">`;
 rows.forEach((r,i)=>{const w1=maxW-(maxW-minW)*i/rows.length,w2=maxW-(maxW-minW)*(i+1)/rows.length,y=i*(H+G),won=r.k==="won";
  const col=won?"var(--green)":`color-mix(in srgb,var(--c1) ${100-i*13}%,var(--surface))`;
  s+=`<path d="M${cx-w1/2},${y}H${cx+w1/2}L${cx+w2/2},${y+H}H${cx-w2/2}Z" fill="${col}" data-tip="${esc(`<b>${ST[r.k].l}</b><br>${r.n} cơ hội · ${short(r.v)}`)}"/><text x="${cx}" y="${y+H/2+4}" text-anchor="middle" style="font-size:12.5px;font-weight:600;fill:${i>=3&&!won?"var(--ink)":"#fff"}">${ST[r.k].l}: ${r.n} · ${short(r.v)}</text>`});
 return s+"</svg>";
}
function oppCard(o){
 const la=lastAct(o),late=o.nextDue&&o.nextDue<TODAY&&OPEN.includes(o.stage);
 return`<div class="card opp" draggable="${canEdit()}" data-opp="${o.id}" style="max-width:none;min-width:0;margin-bottom:8px"><div class="c1" style="justify-content:space-between"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(oppName(o))}</span><span class="num" style="font-weight:700">${short(o.value)}</span></div><div class="c2" title="${esc(o.title)}">${esc(o.title||"—")}</div>
 <div class="c3"><span class="muted" style="font-size:11.5px">${la?"Lần cuối "+dm(la.date):"Chưa có tương tác"}</span>${o.nextDue?`<span class="tag ${late?"bad":"blue"}">${late?"Trễ ":""}${dm(o.nextDue)}</span>`:`<span class="tag mute">${oppProb(o)}%</span>`}</div></div>`;
}
PAGES.sales={
 render(){
  const O=scopeOpps(),open=O.filter(o=>OPEN.includes(o.stage)),won=O.filter(o=>o.stage==="won"),lost=O.filter(o=>o.stage==="lost");
  const pv=open.reduce((s,o)=>s+(+o.value||0),0),wv=open.reduce((s,o)=>s+(+o.value||0)*oppProb(o)/100,0),ym=TODAY.slice(0,7);
  const late=open.filter(o=>o.nextDue&&o.nextDue<TODAY),closing=open.filter(o=>(o.closeDate||"").startsWith(ym));
  const wr=won.length+lost.length?Math.round(won.length/(won.length+lost.length)*100):0;
  const fu=open.filter(o=>o.nextDue).sort((a,b)=>a.nextDue.localeCompare(b.nextDue)).slice(0,8);
  $("#page").innerHTML=topHTML("Quản lý Sales")+`<section class="hero">${CIRC}<img class="hwm" src="logo-white.png" alt="" aria-hidden="true"><div class="ht"><b>Phễu cơ hội</b><span>${UI.acc==="ALL"?"Toàn bộ Accounts":esc(UI.acc)}</span></div><div class="kpis num">${[["n",IC.funnel,"Cơ hội đang mở",open.length,O.length+" cơ hội tất cả"],["b",IC.sign,"Giá trị pipeline",short(pv),"Tổng giá trị đang mở"],["g",IC.coin,"Giá trị kỳ vọng",short(wv),"Theo xác suất từng giai đoạn"],["o",IC.check,"Tỷ lệ thắng",wr+"%",won.length+" thắng · "+lost.length+" thua"],["a",IC.cal,"Dự kiến chốt tháng này",closing.length,short(closing.reduce((s,o)=>s+(+o.value||0),0))],["r",IC.alert,"Follow-up trễ",late.length,late.length?"cần liên hệ lại":"không có",late.length?"r":""]].map(([c,i,l,v,s,st])=>`<div class="kpi ${st||""}"><div class="ic ${c}">${i}</div><div class="kt"><span>${l}</span><b>${v}</b><small>${s}</small></div></div>`).join("")}</div></section>
  <div class="charts"><section class="panel"><div class="ph"><h2>Phễu theo giai đoạn</h2><div class="sp"></div><span class="muted" style="font-size:12px">Số cơ hội · giá trị</span></div><div class="chart" style="padding-top:12px">${O.length?funnelSVG(O):'<div class="empty"><b>Chưa có cơ hội nào</b>Bấm "Thêm cơ hội" để bắt đầu theo dõi.</div>'}</div></section>
  <section class="panel"><div class="ph"><h2>Follow-up sắp tới</h2></div><div class="rm">${fu.length?fu.map(o=>`<div class="ri" data-opp="${o.id}"><div class="d ${o.nextDue<TODAY?"bad":o.nextDue===TODAY?"soon":"n"}">${o.nextDue.slice(8,10)}<small>T${+o.nextDue.slice(5,7)}</small></div><div class="t"><b>${esc(oppName(o))} · ${esc(o.title)}</b><span>${esc(o.nextStep||"Liên hệ lại")}</span></div></div>`).join(""):'<div class="rnone">Chưa có lịch follow-up. Mở cơ hội và điền "Bước tiếp theo".</div>'}</div></section></div>
  <section class="panel"><div class="ph"><h2>Bảng cơ hội</h2><span class="muted hide-m" style="font-size:12px">Kéo thẻ sang cột khác để đổi giai đoạn</span><div class="sp"></div>${canEdit()?`<button class="btn org sm" id="oppNew">${IC.plus}Thêm cơ hội</button>`:""}</div>
  <div class="kanban">${STAGES.map(([k,l])=>{const L=O.filter(o=>o.stage===k).sort((a,b)=>(a.nextDue||"9").localeCompare(b.nextDue||"9"));return`<div class="kcol" data-stage="${k}"><div class="khd"><b>${l}</b><span class="num">${L.length} · ${short(L.reduce((s,o)=>s+(+o.value||0),0))}</span></div>${L.map(oppCard).join("")||'<div class="kempty">Trống</div>'}</div>`}).join("")}</div></section>`;
  bindTop();this.bind();
 },
 refresh(){this.render()},
 bind(){
  const n=$("#oppNew");if(n)n.onclick=()=>oppDrawer(null,{accountId:UI.acc!=="ALL"?UI.acc:""});
  $("#page").onclick=e=>{const c=e.target.closest("[data-opp]");if(c)oppDrawer(DB.opps.find(o=>o.id===c.dataset.opp))};
  let dragId=null;
  $$(".opp[draggable=true]").forEach(el=>{el.ondragstart=e=>{dragId=el.dataset.opp;e.dataTransfer.effectAllowed="move";el.style.opacity=".4"};el.ondragend=()=>{el.style.opacity="";$$(".kcol").forEach(c=>c.classList.remove("drop"))}});
  $$(".kcol").forEach(col=>{col.ondragover=e=>{if(dragId){e.preventDefault();col.classList.add("drop")}};col.ondragleave=()=>col.classList.remove("drop");col.ondrop=e=>{e.preventDefault();const o=DB.opps.find(x=>x.id===dragId);dragId=null;if(!o||o.stage===col.dataset.stage)return;o.stage=col.dataset.stage;o.acts=o.acts||[];o.acts.push({id:uid(),date:TODAY,channel:"Khác",content:"Chuyển sang giai đoạn: "+ST[o.stage].l,next:"",nextDue:""});commit();toast(`Đã chuyển "${o.title||oppName(o)}" sang ${ST[o.stage].l}`);if(o.stage==="won")setTimeout(()=>confirmBox("Chúc mừng đã thắng!","Tạo luồng hợp đồng cho cơ hội này ngay bây giờ?","Tạo luồng",()=>{closeModal();wonToFlow(o)}),300)}});
 }
};
function wonToFlow(o){
 if(!o.accountId){toast("Cơ hội chưa gắn account. Tạo account trước rồi gắn vào cơ hội.",4500);return oppDrawer(o)}
 flowWizard({accountId:o.accountId});setTimeout(()=>{const W=$("#wf");if(!W)return;const set=(n,v)=>{const el=W.querySelector(`[name=${n}]`);if(el){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}};set("name",o.title);set("platform",o.platform);set("kind",o.kind);set("value",o.value?fmt(o.value):"");set("owner",o.owner)},50);
}
function oppDrawer(o0,preset){
 const isNew=!o0,o=JSON.parse(JSON.stringify(o0||blankOpp(preset))),ro=!canEdit(),dis=ro?"disabled":"";
 o.acts=o.acts||[];
 showDrawer(`<div class="dh">${IC.funnel}<h3>${isNew?"Cơ hội mới":esc(o.title||oppName(o))}</h3><button class="btn ghost icon" id="dx" aria-label="Đóng">${IC.x}</button></div><div class="db" id="of">
 <div class="sec"><h4>Khách hàng</h4><div class="fg"><div class="f"><label>Account</label><select name="accountId" ${dis}><option value="">(khách mới, chưa có account)</option>${accOptions(o.accountId,false)}</select></div><div class="f"><label>Tên khách tiềm năng</label><input name="prospect" value="${esc(o.prospect)}" placeholder="Nếu chưa có account" ${dis}></div>
  <div class="f w"><label>Người liên hệ (tên, chức vụ, SĐT)</label><input name="contact" value="${esc(o.contact)}" ${dis}></div></div></div>
 <div class="sec"><h4>Cơ hội</h4><div class="fg"><div class="f w"><label>Tên cơ hội / nhu cầu</label><input name="title" value="${esc(o.title)}" placeholder="vd: Nâng cấp Oracle EBS R12.2" ${dis}></div>
  <div class="f"><label>Giai đoạn</label><select name="stage" ${dis}>${opts(STAGES.map(s=>[s[0],s[1]]),o.stage)}</select></div><div class="f"><label>Xác suất (%)</label><input name="prob" type="number" min="0" max="100" value="${esc(o.prob)}" placeholder="${ST[o.stage].p} (theo giai đoạn)" ${dis}></div>
  <div class="f"><label>Giá trị ước tính (VND)</label><input name="value" inputmode="numeric" value="${o.value?fmt(o.value):""}" ${dis}></div><div class="f"><label>Dự kiến chốt</label><input type="date" name="closeDate" value="${o.closeDate}" ${dis}></div>
  <div class="f"><label>Nền tảng</label><input name="platform" list="plist3" value="${esc(o.platform)}" ${dis}><datalist id="plist3">${PLATFORMS.map(p=>`<option value="${esc(p)}">`).join("")}</datalist></div><div class="f"><label>Hạng mục</label><select name="kind" ${dis}>${opts(KINDS,o.kind,KIND_VI)}</select></div>
  <div class="f"><label>Nguồn</label><input name="source" list="srcl" value="${esc(o.source)}" ${dis}><datalist id="srcl">${SOURCES.map(p=>`<option value="${esc(p)}">`).join("")}</datalist></div><div class="f"><label>Người phụ trách</label><input name="owner" value="${esc(o.owner)}" ${dis}></div>
  <div class="f"><label>Bước tiếp theo</label><input name="nextStep" value="${esc(o.nextStep)}" ${dis}></div><div class="f"><label>Hạn bước tiếp theo</label><input type="date" name="nextDue" value="${o.nextDue}" ${dis}></div>
  <div class="f w"><label>Ghi chú</label><textarea name="notes" rows="2" ${dis}>${esc(o.notes)}</textarea></div></div></div>
 <div class="sec"><h4>Log tiếp cận (${o.acts.length})</h4>${ro?"":`<div class="opt" style="margin-top:0"><div class="fg3 fg"><div class="f"><label>Ngày</label><input type="date" id="aD" value="${TODAY}"></div><div class="f"><label>Kênh</label><select id="aC">${opts(CHANNELS,"Gọi điện")}</select></div><div class="f"><label>Hạn tiếp theo</label><input type="date" id="aND"></div><div class="f w"><label>Kết quả / nội dung</label><input id="aT" placeholder="vd: Gọi anh An, khách cần báo giá trước 15/12"></div><div class="f w"><label>Bước tiếp theo</label><input id="aN"></div></div><div class="mrow" style="margin-top:8px"><button class="btn sm org" id="aAdd" type="button">${IC.plus}Ghi log</button></div></div>`}
 <div id="alog">${o.acts.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(a=>`<div class="ri" style="cursor:default"><div class="d n">${(a.date||"").slice(8,10)}<small>T${+(a.date||"0000-00").slice(5,7)}</small></div><div class="t"><b style="white-space:normal">${esc(a.content)}</b><span>${esc(a.channel)}${a.next?" · Tiếp: "+esc(a.next):""}${a.nextDue?" ("+dmy(a.nextDue)+")":""}</span></div>${ro?"":`<button class="btn ghost sm" data-adel="${a.id}" type="button">${IC.x}</button>`}</div>`).join("")||'<div class="rnone">Chưa có lần tiếp cận nào.</div>'}</div></div>
 </div><div class="df">${ro?"":`<button class="btn pri" id="osave">${isNew?"Thêm cơ hội":"Lưu"}</button>${!isNew&&o.stage==="won"?`<button class="btn org" id="oflow">${IC.flow}Tạo luồng hợp đồng</button>`:""}${!isNew?`<button class="btn" id="otask">${IC.cal}<span class="lbl">Đặt lịch</span></button>`:""}<div class="sp"></div>${isNew?"":'<button class="btn dan" id="odel">Xóa</button>'}`}</div>`,true);
 const F=$("#of"),v=n=>F.querySelector(`[name=${n}]`);
 const read=()=>{const r={};F.querySelectorAll("[name]").forEach(el=>r[el.name]=el.value);r.value=num(r.value);return r};
 F.addEventListener("input",e=>{if(e.target.name==="value"){const x=num(e.target.value);e.target.value=x?fmt(x):""}});
 v("stage").onchange=e=>{v("prob").placeholder=ST[e.target.value].p+" (theo giai đoạn)"};
 const ad=$("#aAdd");if(ad)ad.onclick=()=>{const t=$("#aT").value.trim();if(!t)return toast("Nhập nội dung tiếp cận");const a={id:uid(),date:$("#aD").value||TODAY,channel:$("#aC").value,content:t,next:$("#aN").value.trim(),nextDue:$("#aND").value};Object.assign(o,read());o.acts.push(a);if(a.next)o.nextStep=a.next;if(a.nextDue)o.nextDue=a.nextDue;if(o.stage==="lead")o.stage="contact";save(true)};
 $("#alog").onclick=e=>{const b=e.target.closest("[data-adel]");if(b){Object.assign(o,read());o.acts=o.acts.filter(a=>a.id!==b.dataset.adel);save(true)}};
 const save=(stay)=>{const r=read();if(!r.title&&!r.prospect&&!r.accountId){toast("Nhập tên cơ hội hoặc khách hàng");return}Object.assign(o,r);if(isNew&&!DB.opps.find(x=>x.id===o.id))DB.opps.push(o);else Object.assign(DB.opps.find(x=>x.id===o.id),o);commit();if(stay){oppDrawer(DB.opps.find(x=>x.id===o.id));toast("Đã ghi log")}else{closeDrawer();toast(isNew?"Đã thêm cơ hội":"Đã lưu")}};
 $("#dx").onclick=closeDrawer;const s=$("#osave");if(s)s.onclick=()=>save(false);
 const fl=$("#oflow");if(fl)fl.onclick=()=>{Object.assign(DB.opps.find(x=>x.id===o.id),read());commit();wonToFlow(DB.opps.find(x=>x.id===o.id))};
 const tk=$("#otask");if(tk)tk.onclick=()=>taskDrawer(null,{type:"meet",accountId:o.accountId,title:"Gặp "+oppName(o)+": "+(o.title||""),date:o.nextDue||addDays(TODAY,1),time:"09:00",dur:60});
 const dl=$("#odel");if(dl)dl.onclick=()=>confirmBox("Xóa cơ hội này?",(o.title||oppName(o))+" và toàn bộ log tiếp cận sẽ bị xóa.","Xóa",()=>{DB.opps=DB.opps.filter(x=>x.id!==o.id);closeModal();closeDrawer();commit();toast("Đã xóa cơ hội")},true);
}

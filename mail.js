/* ===== Email thông báo: loại email tự động, bật/tắt, người nhận, lịch sắp gửi, văn bản nhận nhắc, nhật ký gửi ===== */
const MAILUI={f:"on",log:null,logErr:"",logAt:0};
const MKIND={remind:"Nhắc hạn",test:"Gửi thử",request:"Yêu cầu truy cập"};
const MSTAT={sent:["ok","Đã gửi"],skip:["mute","Không có gì cần gửi"],paused:["soon","Tạm dừng"],error:["bad","Lỗi"]};
const isMon=d=>new Date(toUTC(d)).getUTCDay()===1;
const WDV=["CN","T2","T3","T4","T5","T6","T7"];
function mailCfgSave(patch,msg){DB.settings.mail=Object.assign({},DB.settings.mail||{},patch);commit();if(msg)toast(msg)}
/* 14 ngày tới: mỗi ngày Apps Script sẽ gửi gì, nếu dữ liệu giữ nguyên */
function mailPlan(cfg,days){
 const out=[];if(!cfg.on)return out;
 for(let i=0;i<days;i++){const d=addDays(TODAY,i),m=aronEmail(DB,{today:d,milestones:cfg.miles});if(m.expiring>0||(isMon(d)&&m.overdue>0))out.push({d,m})}
 return out;
}
/* lần nhắc tới của 1 văn bản: mốc gần nhất (còn N ngày) chưa qua */
function nextRemind(d,cfg){
 const end=effectiveEnd(d);if(!end||!cfg.exp)return"";const R=+d.remindDays||+DB.settings.remindDays||45;
 if(d.expiryHandled===end)return"";
 return cfg.miles.filter(n=>n<=R).map(n=>addDays(end,-n)).filter(x=>x>=TODAY).sort()[0]||"";
}
async function mailLoadLog(force){
 if(!Store.sb||!Store.isAdmin)return;
 if(!force&&MAILUI.log&&Date.now()-MAILUI.logAt<60000)return;
 const{data,error}=await Store.sb.from("aron_mail_log").select("*").order("at",{ascending:false}).limit(60);
 MAILUI.log=error?[]:data;MAILUI.logErr=error?(error.message||String(error)):"";MAILUI.logAt=Date.now();
 if(UI.page==="mail")PAGES.mail.render();
}
const tsVN=s=>{const t=new Date(s);return isNaN(t)?"":t.toLocaleString("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})};
function mailLogHTML(){
 if(Store.mode!=="supabase")return`<div class="muted mlp">Nhật ký gửi chỉ có khi dùng database chung (Supabase).</div>`;
 if(!Store.isAdmin)return`<div class="muted mlp">Chỉ quản trị viên xem được nhật ký gửi.</div>`;
 if(!MAILUI.log)return`<div class="muted mlp">Đang tải…</div>`;
 if(MAILUI.logErr)return`<div class="muted mlp">Không tải được nhật ký: ${esc(MAILUI.logErr)}</div>`;
 if(!MAILUI.log.length)return`<div class="muted mlp">Chưa có lần chạy nào. Apps Script chưa được cài hoặc chưa tới giờ chạy.</div>`;
 return`<div class="tblw"><table class="ins mlog"><thead><tr><th>Thời gian</th><th>Loại</th><th>Kết quả</th><th>Gửi tới</th><th>Nội dung</th></tr></thead><tbody>${MAILUI.log.map(r=>{const st=MSTAT[r.status]||["mute",r.status];return`<tr><td style="white-space:nowrap">${tsVN(r.at)}</td><td style="white-space:nowrap">${esc(MKIND[r.kind]||r.kind)}</td><td><span class="tag ${st[0]}">${st[1]}</span></td><td>${esc(r.recipient||"")}</td><td>${esc(r.subject||"")}${r.note?`<div class="muted" style="font-size:11.5px">${esc(r.note)}</div>`:""}</td></tr>`}).join("")}</tbody></table></div>`;
}
PAGES.mail={
 render(){
  if(typeof aronEmail!=="function"||typeof aronMailCfg!=="function"){$("#page").innerHTML=topHTML("Email thông báo",{acc:false,search:false})+'<div class="empty"><b>Chưa tải được mẫu email</b></div>';return}
  const cfg=aronMailCfg(DB),ro=!canMail(),dis=ro?"disabled":"",accOf=id=>accById(id);
  const last=(MAILUI.log||[]).find(r=>r.kind==="remind"),plan=mailPlan(cfg,14);
  /* văn bản có hạn kết thúc → đối tượng nhắc hạn; kèm số kỳ quá hạn */
  const odm={};aronEmail(DB,{today:TODAY,all:true}).odItems.forEach(x=>{odm[x.id]=(odm[x.id]||0)+1});
  const docs=DB.docs.filter(d=>live(d)&&accOf(d.accountId)&&(effectiveEnd(d)||odm[d.id]||d.notify===false)).map(d=>{const end=effectiveEnd(d);return{d,end,nx:d.notify===false?"":nextRemind(d,cfg),od:odm[d.id]||0,left:end?daysBetween(end,TODAY):null}});
  const FL={soon:["Sắp gửi",x=>x.d.notify!==false&&(x.nx&&x.nx<=addDays(TODAY,30)||x.od)],on:["Đang bật",x=>x.d.notify!==false&&(x.left===null||x.left>=0||x.od)],off:["Đã tắt",x=>x.d.notify===false],all:["Tất cả",()=>true]};
  if(!FL[MAILUI.f])MAILUI.f="on";
  const L=docs.filter(FL[MAILUI.f][1]).sort((a,b)=>(a.nx||a.end||"9").localeCompare(b.nx||b.end||"9"));
  const toTxt=cfg.to?esc(cfg.to):'<span style="color:var(--red)">chưa có</span>';
  const TYPES_M=[
   ["exp",IC.bell,"Nhắc văn bản sắp hết hạn",`8h sáng hằng ngày, khi văn bản còn ${cfg.miles.join(", ")} ngày (trong khoảng "Nhắc trước")`,toTxt],
   ["od",IC.alert,"Kỳ thu quá hạn",`8h sáng thứ Hai hằng tuần; ngày khác đi kèm email nhắc hạn nếu có`,toTxt],
   ["req",IC.shield,"Yêu cầu truy cập mới",`Kiểm tra 10 phút/lần, gộp các yêu cầu chưa báo`,cfg.reqTo?esc(cfg.reqTo):"Email quản trị trong Apps Script"],
   ["auth",IC.mail,"Email tài khoản","Khi người dùng tạo mật khẩu lần đầu hoặc quên mật khẩu (Supabase Auth)","Người dùng thao tác"]];
  $("#page").innerHTML=topHTML("Email thông báo",{acc:false,search:false})+`
  ${ro?`<div class="opt" style="margin:0 0 14px"><b>Chỉ xem</b><span>Chỉ quản trị viên được bật/tắt và đổi người nhận email.</span></div>`:""}
  <section class="panel mpanel"><div class="ph"><h2>Gửi email tự động</h2><div class="sp"></div><button class="btn sm" id="mprev">${IC.mail}Xem trước email</button></div>
   <div class="mtop">
    <div class="mmaster ${cfg.on?"":"off"}"><div><b>${cfg.on?"Đang bật":"Đã tạm dừng toàn bộ"}</b><span>${cfg.on?"Apps Script gửi theo các loại đang bật bên dưới.":"Không gửi email nhắc hạn, quá hạn và yêu cầu truy cập cho tới khi bật lại."}</span></div><div class="seg" id="mon"><button data-v="1" class="${cfg.on?"on":""}" ${dis}>Bật</button><button data-v="0" class="${cfg.on?"":"on"}" ${dis}>Tạm dừng</button></div></div>
    <div class="fg">
     <div class="f"><label>Email nhận nhắc hạn & quá hạn</label><input id="mto" value="${esc(cfg.to)}" placeholder="ten@aron.com.vn, ..." ${dis}></div>
     <div class="f"><label>Email nhận yêu cầu truy cập</label><input id="mreq" value="${esc(cfg.reqTo)}" placeholder="Để trống = theo Apps Script" ${dis}></div>
     <div class="f"><label>Mốc nhắc (còn N ngày)</label><input id="mmiles" value="${esc(cfg.miles.join(", "))}" ${dis}></div>
     <div class="f"><label>Lần chạy gần nhất</label><div class="mlast">${Store.mode!=="supabase"?'<span class="muted">Chỉ có khi dùng database chung</span>':last?`${tsVN(last.at)} · <span class="tag ${(MSTAT[last.status]||["mute"])[0]}">${(MSTAT[last.status]||["",last.status])[1]}</span>`:'<span class="muted">Chưa thấy Apps Script chạy</span>'}</div></div>
    </div>
    <div class="muted" style="font-size:12px;margin-top:6px">Nhiều người nhận: cách nhau bằng dấu phẩy. Email chỉ gửi được khi dùng database chung và đã cài Google Apps Script.</div>
   </div>
   <div class="mtypes">${TYPES_M.map(([k,ic,t,when,to])=>{const fixed=k==="auth",onk=fixed||cfg[k];return`<div class="mtype ${onk&&cfg.on?"":"dim"}"><span class="mic">${ic}</span><div class="mt"><b>${t}</b><span>${when}</span><span>Gửi tới: ${to}</span></div>${fixed?'<span class="tag mute">Luôn bật</span>':`<label class="ck mck"><input type="checkbox" data-mk="${k}" ${cfg[k]?"checked":""} ${dis}>${cfg[k]?"Bật":"Tắt"}</label>`}</div>`}).join("")}</div>
  </section>
  <div class="grid2 mgrid">
   <section class="panel"><div class="ph"><h2>Sắp gửi</h2><span class="muted" style="font-size:12px">14 ngày tới, nếu dữ liệu giữ nguyên</span></div><div class="mplan">${!cfg.on?'<div class="muted mlp">Đang tạm dừng, không có email nào được gửi.</div>':plan.length?plan.map(({d,m})=>`<div class="mpl"><div class="mpd"><b>${d.slice(8,10)}/${d.slice(5,7)}</b><span>${d===TODAY?"Hôm nay":WDV[new Date(toUTC(d)).getUTCDay()]}</span></div><div class="mpt"><b>${[m.expiring?m.expiring+" văn bản sắp hết hạn":"",m.overdue?m.overdue+" kỳ thu quá hạn":""].filter(Boolean).join(" · ")}</b>${m.items.map(x=>`<span><a href="#" data-mdoc="${x.id}">${esc(x.acc)} · ${esc(x.code)}</a> còn ${x.n} ngày</span>`).join("")}</div></div>`).join(""):'<div class="muted mlp">Không có email nào trong 14 ngày tới.</div>'}</div></section>
   <section class="panel"><div class="ph"><h2>Nhật ký gửi</h2><div class="sp"></div>${Store.sb&&Store.isAdmin?`<button class="btn sm ghost" id="mlogr">Tải lại</button>`:""}</div>${mailLogHTML()}</section>
  </div>
  <section class="panel"><div class="ph"><h2>Văn bản nhận nhắc hạn</h2><div class="chips" id="mflt">${Object.entries(FL).map(([k,[l,f]])=>`<button class="chip ${MAILUI.f===k?"on":""}" data-f="${k}">${l} <b>${docs.filter(f).length}</b></button>`).join("")}</div></div>
   <div class="mdocs">${L.length?L.map(x=>{const a=accOf(x.d.accountId),off=x.d.notify===false,hd=x.end&&x.d.expiryHandled===x.end;return`<div class="mdoc ${off?"dim":""}"><div class="mdt"><a href="#" data-mdoc="${x.d.id}"><b>${esc(a.id)} · ${esc(x.d.code||x.d.name||"(chưa có mã)")}</b></a><span>${esc(x.d.name||"")}</span></div>
    <div class="mdm"><span>${x.end?`Hết hạn ${dmy(x.end)}${x.left!==null?(x.left>=0?` · còn ${x.left} ngày`:` · đã qua`):""}`:"Không có ngày hết hạn"}</span><span>${off?"Đã tắt email":hd?'<span class="tag ok">Đã xử lý gia hạn</span>':x.nx?`Lần nhắc tới: <b>${dmy(x.nx)}</b>`:x.end?"Không còn mốc nhắc":""}${x.od&&!off&&cfg.od?` <span class="tag bad">${x.od} kỳ quá hạn</span>`:""}</span></div>
    <label class="ck mck"><input type="checkbox" data-mdocsw="${x.d.id}" ${off?"":"checked"} ${ro||!canEdit()?"disabled":""}>${off?"Tắt":"Bật"}</label></div>`}).join(""):'<div class="muted mlp">Không có văn bản nào.</div>'}</div>
  </section>`;
  bindTop();this.bind(cfg);
  if(Store.sb&&Store.isAdmin&&!MAILUI.log)mailLoadLog();
 },
 bind(cfg){
  const on=(id,f)=>{const el=$("#"+id);if(el)el.onclick=f};
  on("mprev",emailPreview);on("mlogr",()=>{MAILUI.log=null;PAGES.mail.render();mailLoadLog(true)});
  $$("#mon button").forEach(b=>b.onclick=()=>{const v=b.dataset.v==="1";if(v===cfg.on)return;mailCfgSave({on:v},v?"Đã bật gửi email":"Đã tạm dừng toàn bộ email")});
  $$("[data-mk]").forEach(c=>c.onchange=()=>mailCfgSave({[c.dataset.mk]:c.checked},(c.checked?"Đã bật: ":"Đã tắt: ")+c.closest(".mtype").querySelector("b").textContent));
  const em=s=>s.split(/[,;\s]+/).filter(Boolean),okE=s=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
  const to=$("#mto");if(to)to.onchange=()=>{const L=em(to.value),bad=L.filter(x=>!okE(x));if(bad.length){to.classList.add("bad");return toast("Email chưa đúng: "+bad.join(", "),4000)}to.classList.remove("bad");DB.settings.notifyTo=L.join(", ");mailCfgSave({},"Đã lưu người nhận")};
  const rq=$("#mreq");if(rq)rq.onchange=()=>{const L=em(rq.value),bad=L.filter(x=>!okE(x));if(bad.length){rq.classList.add("bad");return toast("Email chưa đúng: "+bad.join(", "),4000)}rq.classList.remove("bad");mailCfgSave({reqTo:L.join(", ")},"Đã lưu người nhận yêu cầu truy cập")};
  const mi=$("#mmiles");if(mi)mi.onchange=()=>{const L=[...new Set(mi.value.split(/[^0-9]+/).filter(x=>x!=="").map(Number).filter(n=>n>=0&&n<=365))].sort((a,b)=>b-a);if(!L.length)return toast("Nhập ít nhất 1 mốc, ví dụ 30, 7, 1");mailCfgSave({miles:L.join(", ")},"Đã lưu mốc nhắc")};
  $$("#mflt [data-f]").forEach(b=>b.onclick=()=>{MAILUI.f=b.dataset.f;PAGES.mail.render()});
  $$("[data-mdocsw]").forEach(c=>c.onchange=()=>{const d=DB.docs.find(x=>x.id===c.dataset.mdocsw);if(!d)return;d.notify=c.checked;commit();toast((c.checked?"Bật email: ":"Tắt email: ")+(d.code||d.name))});
  $("#page").onclick=e=>{const a=e.target.closest("[data-mdoc]");if(a){e.preventDefault();openDoc(a.dataset.mdoc)}};
 }
};

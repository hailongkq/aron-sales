/* ===== Email thông báo: quy tắc gửi (giờ, ngày, loại, mốc, giới hạn), kết nối Brevo, lịch sắp gửi, nhật ký, văn bản nhận nhắc ===== */
const MAILUI={f:"on",log:null,logErr:"",logAt:0,key:null};
const MKIND={remind:"Nhắc hạn",test:"Gửi thử",request:"Yêu cầu truy cập"};
const MSTAT={sent:["ok","Đã gửi"],skip:["mute","Không gửi"],paused:["soon","Tạm dừng"],error:["bad","Lỗi"]};
const WDV=["CN","T2","T3","T4","T5","T6","T7"],WD_ORDER=[1,2,3,4,5,6,0];
const wdOf=d=>new Date(toUTC(d)).getUTCDay();
const tsVN=s=>{const t=new Date(s);return isNaN(t)?"":t.toLocaleString("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})};
function mailCfgSave(patch,msg){DB.settings.mail=Object.assign({},DB.settings.mail||{},patch);commit();if(msg)toast(msg)}
/* 14 ngày tới: mỗi ngày email tổng hợp sẽ gồm gì, nếu dữ liệu giữ nguyên (dùng đúng aronEmail như Edge Function) */
function mailPlan(cfg,days){const out=[];if(!cfg.on)return out;for(let i=0;i<days;i++){const d=addDays(TODAY,i),m=aronEmail(DB,{today:d});if(m.send)out.push({d,m})}return out}
/* lần nhắc hết hạn tới của 1 văn bản */
function nextRemind(d,cfg){const end=effectiveEnd(d);if(!end||!cfg.exp||d.expiryHandled===end)return"";const R=+d.remindDays||+DB.settings.remindDays||45;
 return cfg.miles.filter(n=>n<=R).map(n=>addDays(end,-n)).filter(x=>x>=TODAY&&cfg.days.includes(wdOf(x))).sort()[0]||""}
async function mailLoad(force){
 if(!Store.sb||!Store.isAdmin)return;
 if(!force&&MAILUI.log&&Date.now()-MAILUI.logAt<60000)return;
 const[l,k]=await Promise.all([Store.sb.from("aron_mail_log").select("*").order("at",{ascending:false}).limit(60),Store.sb.rpc("aron_mail_key_status")]);
 MAILUI.log=l.error?[]:l.data;MAILUI.logErr=l.error?(l.error.message||String(l.error)):"";MAILUI.logAt=Date.now();
 MAILUI.key=k.error?{err:k.error.message}:(k.data&&k.data[0])||{has_key:false};
 if(UI.page==="mail")PAGES.mail.render();
}
function mailLogHTML(){
 if(Store.mode!=="supabase")return`<div class="muted mlp">Nhật ký gửi chỉ có khi dùng database chung (Supabase).</div>`;
 if(!Store.isAdmin)return`<div class="muted mlp">Chỉ quản trị viên xem được nhật ký gửi.</div>`;
 if(!MAILUI.log)return`<div class="muted mlp">Đang tải…</div>`;
 if(MAILUI.logErr)return`<div class="muted mlp">Không tải được nhật ký: ${esc(MAILUI.logErr)}</div>`;
 if(!MAILUI.log.length)return`<div class="muted mlp">Chưa có lần chạy nào.</div>`;
 return`<div class="tblw"><table class="ins mlog"><thead><tr><th>Thời gian</th><th>Loại</th><th>Kết quả</th><th>Gửi tới</th><th>Nội dung</th></tr></thead><tbody>${MAILUI.log.map(r=>{const st=MSTAT[r.status]||["mute",r.status];return`<tr><td style="white-space:nowrap">${tsVN(r.at)}</td><td style="white-space:nowrap">${esc(MKIND[r.kind]||r.kind)}</td><td><span class="tag ${st[0]}">${st[1]}</span></td><td>${esc(r.recipient||"")}</td><td>${esc(r.subject||"")}${r.note?`<div class="muted" style="font-size:11.5px">${esc(r.note)}</div>`:""}</td></tr>`}).join("")}</tbody></table></div>`;
}
const dayChips=(k,sel,dis)=>`<div class="mdays" data-dk="${k}">${WD_ORDER.map(d=>`<button type="button" class="chip ${sel.includes(d)?"on":""}" data-d="${d}" ${dis}>${WDV[d]}</button>`).join("")}</div>`;
PAGES.mail={
 render(){
  const T=topHTML("Email thông báo",{acc:false,search:false});
  if(typeof aronEmail!=="function"||typeof aronMailCfg!=="function"){$("#page").innerHTML=T+'<div class="empty"><b>Chưa tải được mẫu email</b></div>';return}
  const cfg=aronMailCfg(DB),ro=!canMail(),dis=ro?"disabled":"",sb=Store.mode==="supabase";
  const last=(MAILUI.log||[]).find(r=>r.kind==="remind"),plan=mailPlan(cfg,14),hh=p2(cfg.hour)+":00";
  const odm={};aronEmail(DB,{today:TODAY,all:true}).odItems.forEach(x=>{odm[x.id]=(odm[x.id]||0)+1});
  const docs=DB.docs.filter(d=>live(d)&&accById(d.accountId)&&(effectiveEnd(d)||odm[d.id]||d.notify===false)).map(d=>{const end=effectiveEnd(d);return{d,end,nx:d.notify===false?"":nextRemind(d,cfg),od:odm[d.id]||0,left:end?daysBetween(end,TODAY):null}});
  const FL={soon:["Sắp gửi",x=>x.d.notify!==false&&(x.nx&&x.nx<=addDays(TODAY,30)||x.od)],on:["Đang bật",x=>x.d.notify!==false&&(x.left===null||x.left>=0||x.od)],off:["Đã tắt",x=>x.d.notify===false],all:["Tất cả",()=>true]};
  if(!FL[MAILUI.f])MAILUI.f="on";
  const L=docs.filter(FL[MAILUI.f][1]).sort((a,b)=>(a.nx||a.end||"9").localeCompare(b.nx||b.end||"9"));
  const TY=[
   ["exp",IC.bell,"Văn bản sắp hết hạn","Nhắc khi văn bản còn đúng số ngày này (trong khoảng \"Nhắc trước\" của văn bản).",`<label class="mprm"><span>Nhắc khi còn (ngày)</span><input data-mn="miles" value="${esc(cfg.miles.join(", "))}" ${dis}></label>`],
   ["due",IC.coin,"Đợt thu sắp đến hạn","Đợt chưa thu, hạn thu còn đúng số ngày này.",`<label class="mprm"><span>Nhắc khi còn (ngày)</span><input data-mn="dueMiles" value="${esc(cfg.dueMiles.join(", "))}" ${dis}></label>`],
   ["od",IC.alert,"Đợt thu quá hạn","Gửi riêng vào các thứ chọn; ngày khác đi kèm nếu hôm đó có email.",`<div class="mprm"><span>Gửi riêng vào</span>${dayChips("odDays",cfg.odDays,dis)}</div>`],
   ["task",IC.check,"Việc & lịch họp trong ngày","Công việc, lịch họp chưa xong của hôm đó (Lịch & Ghi chú).",""],
   ["fu",IC.funnel,"Follow-up Sales tới hạn","Cơ hội đang mở có hạn bước tiếp theo tới hoặc đã qua.",""],
   ["req",IC.shield,"Yêu cầu truy cập mới","Gửi ngay khi có người gửi yêu cầu ở màn đăng nhập.",`<label class="mprm"><span>Gửi tới</span><input data-mt="reqTo" value="${esc(cfg.reqTo)}" placeholder="Để trống = các quản trị viên" ${dis}></label>`]];
  const keyTx=!sb?"Chỉ có khi dùng database chung":!Store.isAdmin?"Chỉ quản trị viên":!MAILUI.key?"Đang kiểm tra…":MAILUI.key.err?esc(MAILUI.key.err):MAILUI.key.has_key?`<span class="tag ok">Đã có khóa</span> lưu lúc ${tsVN(MAILUI.key.set_at)}`:'<span class="tag bad">Chưa có khóa</span>';
  $("#page").innerHTML=T+`
  ${ro?`<div class="opt" style="margin:0 0 14px"><b>Chỉ xem</b><span>Chỉ quản trị viên được thay đổi quy tắc gửi email.</span></div>`:""}
  <section class="panel mpanel"><div class="ph"><h2>Gửi email tự động</h2><div class="sp"></div><button class="btn sm ghost" id="mprev">${IC.mail}Xem trước</button>${sb&&Store.isAdmin?`<button class="btn sm" id="mtest">Gửi thử ngay</button>`:""}</div>
   <div class="mtop">
    <div class="mmaster ${cfg.on?"":"off"}"><div><b>${cfg.on?`Đang bật · ${hh} các ngày ${cfg.days.length===7?"trong tuần":WD_ORDER.filter(d=>cfg.days.includes(d)).map(d=>WDV[d]).join(", ")||"(chưa chọn ngày)"}`:"Đã tạm dừng toàn bộ"}</b><span>${cfg.on?`Mỗi ngày tối đa 1 email tổng hợp, chỉ gửi khi có mục cần nhắc. Giới hạn ${cfg.max} email/ngày (tính cả email yêu cầu truy cập).`:"Không gửi email nào cho tới khi bật lại."}</span></div><div class="seg" id="mon"><button data-v="1" class="${cfg.on?"on":""}" ${dis}>Bật</button><button data-v="0" class="${cfg.on?"":"on"}" ${dis}>Tạm dừng</button></div></div>
    <div class="fg mfg">
     <div class="f"><label>Email nhận</label><input id="mto" value="${esc(cfg.to)}" placeholder="ten@aron.com.vn, ..." ${dis}></div>
     <div class="f"><label>Giờ gửi (giờ VN)</label><select id="mhour" ${dis}>${Array.from({length:24},(_,h)=>`<option value="${h}" ${h===cfg.hour?"selected":""}>${p2(h)}:00</option>`).join("")}</select></div>
     <div class="f"><label>Tối đa email/ngày</label><input id="mmax" type="number" min="1" max="20" value="${cfg.max}" ${dis}></div>
     <div class="f"><label>Lần chạy gần nhất</label><div class="mlast">${!sb?'<span class="muted">Chỉ có khi dùng database chung</span>':last?`${tsVN(last.at)} · <span class="tag ${(MSTAT[last.status]||["mute"])[0]}">${(MSTAT[last.status]||["",last.status])[1]}</span>`:'<span class="muted">Chưa chạy</span>'}</div></div>
    </div>
    <div class="f" style="margin-top:10px"><label>Ngày gửi</label>${dayChips("days",cfg.days,dis)}</div>
   </div>
   <div class="ph" style="border-top:0"><h2 style="font-size:14px">Loại email & quy tắc</h2></div>
   <div class="mtypes">${TY.map(([k,ic,t,d,prm])=>`<div class="mtype ${cfg[k]&&cfg.on?"":"dim"}"><span class="mic">${ic}</span><div class="mt"><b>${t}</b><span>${d}</span>${prm&&cfg[k]?`<div class="mprms">${prm}</div>`:""}</div><label class="ck mck"><input type="checkbox" data-mk="${k}" ${cfg[k]?"checked":""} ${dis}>${cfg[k]?"Bật":"Tắt"}</label></div>`).join("")}
    <div class="mtype"><span class="mic">${IC.mail}</span><div class="mt"><b>Email tài khoản</b><span>Xác nhận, đặt lại mật khẩu khi người dùng thao tác (Supabase Auth gửi).</span></div><span class="tag mute">Luôn bật</span></div>
   </div>
  </section>
  ${sb?`<section class="panel mpanel"><div class="ph"><h2>Kết nối gửi (Brevo)</h2></div><div class="mtop">
   <div class="fg mfg">
    <div class="f"><label>Email người gửi (đã xác minh trên Brevo)</label><input id="mfrom" value="${esc(cfg.from)}" placeholder="ten@aron.com.vn" ${dis}></div>
    <div class="f"><label>Khóa API Brevo</label><div style="display:flex;gap:6px"><input id="mkey" type="password" autocomplete="off" placeholder="xkeysib-..." style="flex:1;min-width:0" ${dis}><button class="btn sm" id="mkeys" type="button" ${dis}>Lưu khóa</button></div></div>
    <div class="f"><label>Trạng thái khóa</label><div class="mlast">${keyTx}</div></div>
   </div>
   <div class="muted" style="font-size:12px;margin-top:8px">Brevo miễn phí 300 email/ngày. Tạo tài khoản → Senders: thêm và xác minh email người gửi → SMTP & API: tạo API key → dán vào đây. Khóa được mã hóa, không ai xem lại được.</div>
  </div></section>`:""}
  <div class="grid2 mgrid">
   <section class="panel"><div class="ph"><h2>Sắp gửi</h2><span class="muted" style="font-size:12px">14 ngày tới, lúc ${hh}, nếu dữ liệu giữ nguyên</span></div><div class="mplan">${!cfg.on?'<div class="muted mlp">Đang tạm dừng, không có email nào được gửi.</div>':plan.length?plan.map(({d,m})=>`<div class="mpl"><div class="mpd"><b>${d.slice(8,10)}/${d.slice(5,7)}</b><span>${d===TODAY?"Hôm nay":WDV[wdOf(d)]}</span></div><div class="mpt"><b>${esc(m.subject.replace(/^(\[ARON (Sales|CRM)\] |\[ARON\] CRM · |ARON \[CRM\]( Tool)? · )/,"").replace(/ · \d\d\/\d\d\/\d{4}$/,""))}</b>${m.items.map(x=>`<span><a href="#" data-mdoc="${x.id}">${esc(x.acc)} · ${esc(x.code)}</a> còn ${x.n} ngày</span>`).join("")}${m.dueItems.map(x=>`<span><a href="#" data-mdoc="${x.id}">${esc(x.acc)} · ${esc(x.code)}</a> đợt ${x.k} ${x.n?"còn "+x.n+" ngày":"hôm nay"}</span>`).join("")}</div></div>`).join(""):'<div class="muted mlp">Không có email nào trong 14 ngày tới.</div>'}</div></section>
   <section class="panel"><div class="ph"><h2>Nhật ký gửi</h2><div class="sp"></div>${Store.sb&&Store.isAdmin?`<button class="btn sm ghost" id="mlogr">Tải lại</button>`:""}</div>${mailLogHTML()}</section>
  </div>
  <section class="panel"><div class="ph"><h2>Văn bản nhận nhắc hạn</h2><div class="chips" id="mflt">${Object.entries(FL).map(([k,[l,f]])=>`<button class="chip ${MAILUI.f===k?"on":""}" data-f="${k}">${l} <b>${docs.filter(f).length}</b></button>`).join("")}</div></div>
   <div class="mdocs">${L.length?L.map(x=>{const a=accById(x.d.accountId),off=x.d.notify===false,hd=x.end&&x.d.expiryHandled===x.end;return`<div class="mdoc ${off?"dim":""}"><div class="mdt"><a href="#" data-mdoc="${x.d.id}"><b>${esc(a.id)} · ${esc(x.d.code||x.d.name||"(chưa có mã)")}</b></a><span>${esc(x.d.name||"")}</span></div>
    <div class="mdm"><span>${x.end?`Hết hạn ${dmy(x.end)}${x.left!==null?(x.left>=0?` · còn ${x.left} ngày`:` · đã qua`):""}`:"Không có ngày hết hạn"}</span><span>${off?"Đã tắt email":hd?'<span class="tag ok">Đã xử lý gia hạn</span>':x.nx?`Lần nhắc tới: <b>${dmy(x.nx)}</b>`:x.end?"Không còn mốc nhắc":""}${x.od&&!off&&cfg.od?` <span class="tag bad">${x.od} đợt quá hạn</span>`:""}</span></div>
    <label class="ck mck"><input type="checkbox" data-mdocsw="${x.d.id}" ${off?"":"checked"} ${ro||!canEdit()?"disabled":""}>${off?"Tắt":"Bật"}</label></div>`}).join(""):'<div class="muted mlp">Không có văn bản nào.</div>'}</div>
  </section>`;
  bindTop();this.bind(cfg);
  if(Store.sb&&Store.isAdmin&&!MAILUI.log)mailLoad();
 },
 bind(cfg){
  const on=(id,f)=>{const el=$("#"+id);if(el)el.onclick=f};
  const em=s=>s.split(/[,;\s]+/).filter(Boolean),okE=s=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
  const emailField=(el,save)=>{if(!el)return;el.onchange=()=>{const L=em(el.value),bad=L.filter(x=>!okE(x));if(bad.length){el.classList.add("bad");return toast("Email chưa đúng: "+bad.join(", "),4000)}el.classList.remove("bad");save(L)}};
  on("mprev",emailPreview);on("mlogr",()=>{MAILUI.log=null;MAILUI.key=null;PAGES.mail.render();mailLoad(true)});
  $$("#mon button").forEach(b=>b.onclick=()=>{const v=b.dataset.v==="1";if(v===cfg.on)return;mailCfgSave({on:v},v?"Đã bật gửi email":"Đã tạm dừng toàn bộ email")});
  $$("[data-mk]").forEach(c=>c.onchange=()=>mailCfgSave({[c.dataset.mk]:c.checked},(c.checked?"Đã bật: ":"Đã tắt: ")+c.closest(".mtype").querySelector("b").textContent));
  emailField($("#mto"),L=>{DB.settings.notifyTo=L.join(", ");mailCfgSave({},"Đã lưu email nhận")});
  $$("[data-mt]").forEach(el=>emailField(el,L=>mailCfgSave({[el.dataset.mt]:L.join(", ")},"Đã lưu người nhận")));
  emailField($("#mfrom"),L=>{if(L.length>1)return toast("Chỉ 1 email người gửi");mailCfgSave({from:L[0]||""},"Đã lưu email người gửi")});
  const hr=$("#mhour");if(hr)hr.onchange=()=>mailCfgSave({hour:+hr.value},"Giờ gửi: "+p2(+hr.value)+":00");
  const mx=$("#mmax");if(mx)mx.onchange=()=>{const v=Math.min(20,Math.max(1,Math.round(+mx.value)||3));mailCfgSave({max:v},"Tối đa "+v+" email/ngày")};
  $$("[data-mn]").forEach(el=>el.onchange=()=>{const k=el.dataset.mn,hi=k==="dueMiles"?90:365,L=[...new Set(el.value.split(/[^0-9]+/).filter(x=>x!=="").map(Number).filter(n=>n>=0&&n<=hi))].sort((a,b)=>b-a);if(!L.length)return toast("Nhập ít nhất 1 mốc, ví dụ 7, 3, 0");mailCfgSave({[k]:L.join(", ")},"Đã lưu mốc nhắc")});
  $$(".mdays button").forEach(b=>b.onclick=()=>{const k=b.closest(".mdays").dataset.dk,cur=new Set(cfg[k]),d=+b.dataset.d;cur.has(d)?cur.delete(d):cur.add(d);mailCfgSave({[k]:[...cur].sort()},"")});
  on("mkeys",async()=>{const v=$("#mkey").value.trim();if(!v)return toast("Dán khóa API Brevo vào ô trước");const bt=$("#mkeys");bt.disabled=true;const{error}=await Store.sb.rpc("aron_mail_key_set",{p_key:v});bt.disabled=false;if(error)return toast("Lỗi: "+error.message,5000);$("#mkey").value="";toast("Đã lưu khóa gửi email");MAILUI.key=null;mailLoad(true)});
  on("mtest",async()=>{const bt=$("#mtest");bt.disabled=true;bt.textContent="Đang gửi…";let err=null,data=null;try{const r=await Store.sb.functions.invoke("aron-mail",{body:{mode:"test"}});data=r.data;if(r.error){err=r.error.message;try{const j=await r.error.context.json();if(j&&j.error)err=j.error}catch(e){}}}catch(e){err=e.message||String(e)}bt.disabled=false;bt.textContent="Gửi thử ngay";if(err)toast("Chưa gửi được: "+err,6000);else toast("Đã gửi thử tới "+((data&&data.to)||[]).join(", "),4500);mailLoad(true)});
  $$("#mflt [data-f]").forEach(b=>b.onclick=()=>{MAILUI.f=b.dataset.f;PAGES.mail.render()});
  $$("[data-mdocsw]").forEach(c=>c.onchange=()=>{const d=DB.docs.find(x=>x.id===c.dataset.mdocsw);if(!d)return;d.notify=c.checked;commit();toast((c.checked?"Bật email: ":"Tắt email: ")+(d.code||d.name))});
  $("#page").onclick=e=>{const a=e.target.closest("[data-mdoc]");if(a){e.preventDefault();openDoc(a.dataset.mdoc)}};
 }
};

"use strict";
/* ===== Thông tin account ===== */
let INFO_KEY=false;
function accMatch(a){if(INFO_KEY&&!a.key)return false;return qHit([a.id,a.name,a.industry,a.address,a.rep,...(a.contacts||[]).flatMap(c=>[c.name,c.email,c.phone])].join(" "))}
function infoList(){
 const L=accSorted().filter(accMatch);
 return`<div class="ph" style="padding:10px 12px"><div class="chips"><button class="chip ${!INFO_KEY?"on":""}" data-kf="0">Tất cả (${DB.accounts.length})</button><button class="chip ${INFO_KEY?"on":""}" data-kf="1">${IC.star} Key account (${DB.accounts.filter(a=>a.key).length})</button></div></div>
 <div class="alist">${L.length?L.map(a=>{const r=roll(DB.docs.filter(d=>d.accountId===a.id));return`<div class="ali ${a.key?"key":""} ${UI.acc===a.id?"on":""}" data-pick="${esc(a.id)}"><div class="avatar ${a.key?"key":""}">${esc(a.id.slice(0,2))}</div><div class="t"><b>${esc(a.id)}${a.key?` <span style="color:var(--org)">${IC.star}</span>`:""}${a.src==="new"?' <span class="tag blue" style="font-size:10.5px;padding:0 6px">Sales mới</span>':""}</b><span>${esc(a.name)}</span></div><span class="num muted" style="font-size:12px">${short(r.value)}</span></div>`}).join(""):'<div class="rnone">Không có account phù hợp.</div>'}</div>`;
}
function infoAll(){
 const L=accSorted().filter(accMatch);
 return`<section class="panel"><div class="ph"><h2>Danh bạ account</h2><div class="sp"></div><span class="muted" style="font-size:12.5px">Chọn một account để xem bức tranh tổng thể</span></div><div class="tblw"><table class="ins num" style="font-size:13px"><thead><tr><th style="padding:10px 16px">Account</th><th class="hide-m">Ngành nghề</th><th class="hide-m">Key contact</th><th class="r">Doanh số</th><th class="r">Phải thu</th><th class="r" style="padding-right:16px">Văn bản</th></tr></thead><tbody>${L.map(a=>{const ds=DB.docs.filter(d=>d.accountId===a.id),r=roll(ds),c=keyContact(a);return`<tr data-pick="${esc(a.id)}" style="cursor:pointer"><td style="padding:10px 16px"><b>${a.key?`<span style="color:var(--org)">${IC.star}</span> `:""}${esc(a.id)}</b><div class="muted ainm" style="font-size:12px;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.name)}</div></td><td class="hide-m">${esc(a.industry||"—")}</td><td class="hide-m">${c?esc(c.name)+`<div class="muted" style="font-size:12px">${esc(c.phone||c.email||"")}</div>`:"—"}</td><td class="r">${short(r.value)}</td><td class="r" ${r.overdue?'style="color:var(--red)"':""}>${short(r.remain)}</td><td class="r" style="padding-right:16px">${ds.length}</td></tr>`}).join("")}</tbody></table></div></section>`;
}
function infoDetail(a){
 const ds=DB.docs.filter(d=>d.accountId===a.id),r=roll(ds),n=t=>ds.filter(d=>d.type===t&&!d.draft).length,first=ds.filter(d=>!d.draft).map(docYear).filter(Boolean).sort()[0];
 const tasks=DB.tasks.filter(t=>t.accountId===a.id&&!t.done).sort((x,y)=>(x.date||"9").localeCompare(y.date||"9")).slice(0,6);
 const cs=(a.contacts||[]).slice().sort((x,y)=>y.key-x.key);
 const exp=reminders(ds);
 return`<section class="panel"><div class="ahead ${a.key?"key":""}"><div class="big">${esc(a.id.slice(0,2))}</div><div style="flex:1;min-width:220px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="tag ${a.key?"key":"mute"}">${a.key?IC.star+" Key account":"Account thường"}</span>${a.src==="new"?'<span class="tag blue">Sales mới</span>':""}<span class="muted" style="font-size:12.5px">${esc(a.id)}${first?" · Khách hàng từ "+first:""}</span></div><h2 style="margin-top:6px">${esc(a.name)}</h2>${a.industry?`<div class="muted" style="font-size:13px;margin-top:2px">${esc(a.industry)}</div>`:""}</div>
  ${canEdit()?`<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-keytog>${a.key?IC.star:IC.staro}${a.key?"Bỏ key":"Đặt key account"}</button><button class="btn sm" data-editacc>${IC.edit}Sửa</button><button class="btn sm" data-meet>${IC.people}Đặt lịch họp</button><button class="btn sm org" data-newflow>${IC.plus}Luồng mới</button></div>`:""}</div>
 <div class="kpis num kacc">
  ${[["b",IC.sign,"Doanh số",short(r.value),`${n("Contract")} HĐ · ${n("Appendix")} PL · ${n("CR (FOC)")} CR`],["g",IC.coin,"Doanh thu",short(r.paid),pct(r.paid,r.value)+"% doanh số"],["o",IC.wallet,"Phải thu",short(r.remain),r.overdue?`Quá hạn ${short(r.overdue)}`:"Không quá hạn",r.overdue?"r":""],["a",IC.bell,"Sắp hết hạn",exp.exp.length+" văn bản",exp.exp.length?"Gần nhất "+exp.exp[0].days+" ngày":"Không có",exp.exp.length?"a":""],["n",IC.sign,"Bản nháp",r.draftN+" văn bản",short(r.draftV)+" dự kiến"]].map(([c,i,l,v,s,st])=>`<div class="kpi ${st||""}" style="border:1px solid var(--line2)"><div class="ic ${c}">${i}</div><div class="kt"><span>${l}</span><b>${v}</b><small>${s}</small></div></div>`).join("")}</div>
 <div class="facts"><div class="fact"><span>Địa chỉ</span><div>${esc(a.address||"—")}</div></div><div class="fact"><span>Mã số thuế</span><div>${esc(a.taxCode||"—")}</div></div><div class="fact"><span>Người đại diện</span><div>${esc(a.rep||"—")}</div></div><div class="fact"><span>Ghi chú</span><div>${esc(a.notes||"—")}</div></div></div>
 <div class="sect">${IC.people} Người liên hệ <span class="muted" style="font-weight:500">(${cs.length})</span></div>
 <div class="cgrid">${cs.length?cs.map(c=>`<div class="ccard ${c.key?"key":""}"><div class="contact"><div class="avatar ${c.key?"key":""}">${esc(initials(c.name))}</div><div class="cl" style="min-width:0"><b>${esc(c.name)} ${c.key?'<span class="tag key" style="margin-left:4px">Key contact</span>':""}</b><span class="muted">${esc(c.title||"")}</span>${c.phone?`<div><a href="tel:${esc(c.phone.replace(/\s/g,""))}">${IC.phone} ${esc(c.phone)}</a></div>`:""}${c.email?`<div class="cmail"><a href="mailto:${esc(c.email)}">${IC.mail} ${esc(c.email).replace("@","<wbr>@")}</a></div>`:""}</div></div></div>`).join(""):`<div class="rnone">Chưa có người liên hệ.${canEdit()?" Bấm Sửa để thêm.":""}</div>`}</div>
 <div class="grid2" style="padding:0 16px 16px;grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
  <div><div class="sect" style="padding-left:0">${IC.flow} Hợp đồng</div>${ds.filter(d=>d.type==="Contract").map(c=>{const kids=ds.filter(k=>k.parentId===c.id),rr=roll([c,...kids]),e=expiryOf(c);return`<div class="ri" data-doc="${c.id}"><i class="mk ${markCls(c)}" style="margin-top:5px"></i><div class="t"><b>${esc(c.code||c.name)}</b><span>${esc(c.name)} · ${kids.length} PL/CR${e.end?" · hết hạn "+dmy(e.end):""}</span></div><span class="num" style="font-weight:700;white-space:nowrap">${short(c.draft?docValue(c):rr.value)}</span></div>`}).join("")||'<div class="rnone">Chưa có hợp đồng.</div>'}<button class="btn sm ghost" data-goflow style="margin-top:4px">Xem luồng chi tiết</button></div>
  <div><div class="sect" style="padding-left:0">${IC.cal} Việc & lịch họp sắp tới</div>${tasks.map(t=>`<div class="ri" data-task="${t.id}"><div class="d ${t.date&&t.date<TODAY?"bad":"n"}">${t.date?t.date.slice(8,10):"—"}<small>${t.date?"T"+(+t.date.slice(5,7)):"chưa hẹn"}</small></div><div class="t"><b>${t.type==="meet"?"Họp: ":""}${esc(t.title)}</b><span>${t.time||"Cả ngày"}${t.location?" · "+esc(t.location):""}</span></div></div>`).join("")||'<div class="rnone">Chưa có việc nào.</div>'}</div></div></section>`;
}
PAGES.info={
 render(){
  const a=accById(UI.acc);
  $("#page").innerHTML=topHTML("Danh bạ")+`<div class="ai"><aside class="panel">${infoList()}</aside><div>${a?infoDetail(a):infoAll()}</div></div>`;
  bindTop();this.bind();
 },
 refresh(){this.render();const q=$("#q");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}},
 bind(){
  $("#page").onclick=e=>{const t=e.target;
   const kf=t.closest("[data-kf]");if(kf){INFO_KEY=kf.dataset.kf==="1";return this.render()}
   const pk=t.closest("[data-pick]");if(pk&&!t.closest("a"))return setAcc(pk.dataset.pick);
   if(t.closest("[data-editacc]"))return accDrawer(UI.acc);
   if(t.closest("[data-keytog]")){const a=accById(UI.acc);a.key=!a.key;commit();return toast(a.key?"Đã đặt "+a.id+" là key account":"Đã bỏ key account")}
   if(t.closest("[data-meet]"))return taskDrawer(null,{type:"meet",accountId:UI.acc,date:addDays(TODAY,1),time:"09:00",dur:60});
   if(t.closest("[data-newflow]"))return flowWizard({accountId:UI.acc});
   if(t.closest("[data-goflow]"))return go("flows");
   const d=t.closest("[data-doc]");if(d)return openDoc(d.dataset.doc);
   const tk=t.closest("[data-task]");if(tk)return taskDrawer(DB.tasks.find(x=>x.id===tk.dataset.task));
  };
 }
};

/* ===== account drawer ===== */
function accDrawer(id){
 const a0=id?accById(id):null,isNew=!a0,a=JSON.parse(JSON.stringify(a0||blankAcc())),ro=!canEdit(),dis=ro?"disabled":"";
 if(!a.contacts.length)a.contacts.push({name:"",title:"",phone:"",email:"",key:true});
 showDrawer(`<div class="dh">${IC.bld}<h3>${isNew?"ID Khách hàng mới":esc(a.id)}</h3><button class="btn ghost icon" id="dx" aria-label="Đóng">${IC.x}</button></div><div class="db" id="af">
 <div class="srcrow"><span>Phân loại</span><div class="seg srcseg" role="radiogroup" aria-label="Phân loại khách hàng"><label class="${a.src!=="new"?"on":""}"><input type="radio" name="src" value="existing" ${a.src!=="new"?"checked":""} ${dis}>Account sẵn có</label><label class="${a.src==="new"?"on":""}"><input type="radio" name="src" value="new" ${a.src==="new"?"checked":""} ${dis}>Sales mới</label></div><span class="hint">Account sẵn có: khách đang có hợp đồng. Sales mới: khách tiềm năng đang chào bán.</span></div>
 <label class="togg ${a.key?"on":""}" id="akT" style="border-style:solid;${a.key?"border-color:var(--org);background:var(--orgs)":""}"><input type="checkbox" name="key" ${a.key?"checked":""} ${dis}><span><b style="color:var(--orgt)">${IC.star} Key account</b> <span class="muted" style="font-size:12.5px">Ưu tiên hiển thị đầu danh sách, đánh dấu màu cam.</span></span></label>
 <div class="sec"><h4>Thông tin công ty</h4><div class="fg">
  <div class="f"><label>Account ID</label><input name="id" value="${esc(a.id)}" ${dis} placeholder="vd: ARON"><div class="hint" id="idh">Viết tắt, gõ có dấu được. Đổi được sau khi tạo.</div></div>
  <div class="f"><label>Ngành nghề / lĩnh vực</label>${pickHTML("industry",INDUSTRIES,a.industry,dis,{ph:"(chọn ngành)",other:"+ Ngành khác…",extra:DB.accounts.map(x=>x.industry)})}</div>
  <div class="f w"><label>Tên công ty</label><input name="name" value="${esc(a.name)}" ${dis}></div>
  <div class="f w"><label>Địa chỉ</label><input name="address" value="${esc(a.address)}" ${dis}></div>
  <div class="f"><label>Mã số thuế</label><input name="taxCode" value="${esc(a.taxCode)}" ${dis}></div>
  <div class="f"><label>Người đại diện</label><input name="rep" value="${esc(a.rep)}" placeholder="Họ tên, chức vụ" ${dis}></div>
 </div></div>
 <div class="sec"><h4>Người liên hệ</h4><div id="crows"></div>${ro?"":`<button class="btn sm" id="cadd" type="button">${IC.plus}Thêm người liên hệ</button>`}</div>
 <div class="sec"><h4>Ghi chú</h4><div class="f"><textarea name="notes" rows="3" ${dis}>${esc(a.notes)}</textarea></div></div>
 </div><div class="df">${ro?"":`<button class="btn pri" id="asave">${isNew?"Tạo account":"Cập nhật"}</button><div class="sp"></div>${isNew?"":'<button class="btn dan" id="adel">Xóa account</button>'}`}</div>`);
 const F=$("#af");
 const readC=()=>[...F.querySelectorAll("#crows .crow")].map(r=>({name:r.querySelector("[data-c=name]").value.trim(),title:r.querySelector("[data-c=title]").value.trim(),phone:r.querySelector("[data-c=phone]").value.trim(),email:r.querySelector("[data-c=email]").value.trim(),key:r.querySelector("[data-c=key]").checked}));
 const drawC=()=>{$("#crows").innerHTML=a.contacts.length?a.contacts.map((c,i)=>`<div class="crow"><div class="chd"><b>Người liên hệ ${i+1}</b><label class="kcb" title="Người liên hệ chính của account"><input type="radio" name="kc" data-c="key" ${c.key?"checked":""} ${dis}><span>Key contact</span></label>${ro?"":`<button class="btn ghost sm icon" data-crm="${i}" type="button" aria-label="Xóa người liên hệ ${i+1}" title="Xóa người liên hệ">${IC.x}</button>`}</div>
  <div class="cfgrid"><label class="cf c-name"><span>Họ tên</span><input data-c="name" value="${esc(c.name)}" autocomplete="off" ${dis}></label><label class="cf c-title"><span>Chức vụ</span><input data-c="title" value="${esc(c.title)}" ${dis}></label><label class="cf c-phone"><span>Điện thoại</span><input data-c="phone" inputmode="tel" value="${esc(c.phone)}" ${dis}></label><label class="cf c-mail"><span>Email</span><input data-c="email" type="email" placeholder="ten@congty.com" value="${esc(c.email)}" autocomplete="off" ${dis}></label></div></div>`).join(""):'<div class="muted" style="font-size:12.5px;margin:0 0 8px">Chưa có người liên hệ.</div>'};
 drawC();
 const idIn=F.querySelector("[name=id]"),idH=$("#idh"),idHint=idH.innerHTML;
 if(idIn&&!ro){idIn.oninput=()=>{const n=accIdNorm(idIn.value),cl=n&&accClash(n,isNew?undefined:a0.id);idH.classList.toggle("err",!!cl);idH.innerHTML=cl?`Trùng với account <b>${esc(cl.id)}</b>`:idIn.value.trim()&&n!==idIn.value.trim()?`Sẽ lưu là <b>${esc(n||"(trống)")}</b>`:idHint};idIn.onblur=()=>{idIn.value=accIdNorm(idIn.value);idIn.oninput()}}
 F.addEventListener("change",e=>{if(e.target.name==="src")F.querySelectorAll(".srcseg label").forEach(l=>l.classList.toggle("on",l.querySelector("input").checked));if(e.target.name==="key"){const on=e.target.checked,t=$("#akT");t.classList.toggle("on",on);t.style.borderColor=on?"var(--org)":"";t.style.background=on?"var(--orgs)":""}});
 const ca=$("#cadd");if(ca)ca.onclick=()=>{a.contacts=readC();a.contacts.push({name:"",title:"",phone:"",email:"",key:!a.contacts.some(c=>c.key)});drawC();F.querySelector("#crows .crow:last-child input").focus()};
 $("#crows").onclick=e=>{const b=e.target.closest("[data-crm]");if(b){a.contacts=readC();a.contacts.splice(+b.dataset.crm,1);drawC()}};
 $("#dx").onclick=closeDrawer;
 const sv=$("#asave");if(sv)sv.onclick=()=>{
  const v=n=>F.querySelector(`[name=${n}]`),nid=accIdNorm(v("id").value),nm=v("name").value.trim();
  if(!nm)return toast("Nhập tên công ty");
  const contacts=readC().filter(c=>c.name||c.phone||c.email);if(contacts.length&&!contacts.some(c=>c.key))contacts[0].key=true;
  const bad=contacts.find(c=>c.email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email));if(bad)return toast("Email chưa đúng: "+bad.email);
  const o={name:nm,src:(F.querySelector("[name=src]:checked")||{}).value==="new"?"new":"existing",key:v("key").checked,industry:v("industry").value.trim(),address:v("address").value.trim(),taxCode:v("taxCode").value.trim(),rep:v("rep").value.trim(),notes:v("notes").value.trim(),contacts};
  const clash=x=>x.id===nid?"Account ID này đã có":"Trùng với account "+x.id+" (chỉ khác dấu)";
  if(isNew){if(!nid)return toast("Nhập Account ID");const cl=accClash(nid);if(cl)return toast(clash(cl),4000);DB.accounts.push(blankAcc(Object.assign({id:nid},o)));UI.acc=nid;lsSet("aron_acc",nid)}
  else{
   if(!nid)return toast("Nhập Account ID");
   let moved="";
   if(nid!==a0.id){const cl=accClash(nid,a0.id);if(cl)return toast(clash(cl),4000);
    /* đổi ID: cập nhật mọi chỗ tham chiếu (văn bản, việc, cơ hội, log chi phí) */
    const old=a0.id,cnt={docs:0,tasks:0,opps:0,logs:0};
    Object.keys(cnt).forEach(k=>(DB[k]||[]).forEach(x=>{if(x.accountId===old){x.accountId=nid;cnt[k]++}}));
    a0.id=nid;if(UI.acc===old){UI.acc=nid;lsSet("aron_acc",nid)}
    const n=cnt.docs+cnt.tasks+cnt.opps+cnt.logs;moved=`Đã đổi ID ${old} → ${nid}`+(n?` (cập nhật ${[cnt.docs&&cnt.docs+" văn bản",cnt.tasks&&cnt.tasks+" việc",cnt.opps&&cnt.opps+" cơ hội",cnt.logs&&cnt.logs+" log"].filter(Boolean).join(", ")})`:"")}
   Object.assign(a0,o);
   if(moved){closeDrawer();commit();return toast(moved,4500)}
  }
  closeDrawer();commit();toast(isNew?"Đã tạo account "+nid:"Đã cập nhật account");
 };
 const dl=$("#adel");if(dl)dl.onclick=()=>{const n=DB.docs.filter(d=>d.accountId===a0.id).length;dangerBox("Xóa account "+a0.id+"?",`Toàn bộ ${n} văn bản và các việc gắn với account này cũng bị xóa.`,"Xóa account",()=>{DB.accounts=DB.accounts.filter(x=>x.id!==a0.id);DB.docs=DB.docs.filter(d=>d.accountId!==a0.id);DB.tasks=DB.tasks.filter(t=>t.accountId!==a0.id);UI.acc="ALL";lsSet("aron_acc","ALL");closeModal();closeDrawer();commit();toast("Đã xóa account")})};
}

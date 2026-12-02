"use strict";
/* ===== Quản lý account: luồng hợp đồng ===== */
function groupsOf(accId,docs){
 docs=docs.filter(d=>d.accountId===accId);
 const byDate=(a,b)=>(a.draft-b.draft)||(a.signDate||a.effectiveDate||"9999").localeCompare(b.signDate||b.effectiveDate||"9999")||(a.code||"").localeCompare(b.code||"");
 const contracts=docs.filter(d=>d.type==="Contract").sort(byDate),ids=new Set(contracts.map(c=>c.id));
 return{groups:contracts.map(c=>({c,kids:docs.filter(d=>d.parentId===c.id&&d.type!=="Contract").sort(byDate)})),orphans:docs.filter(d=>d.type!=="Contract"&&!ids.has(d.parentId)).sort(byDate),docs};
}
const matchQ=d=>qHit(d.code+" "+d.name+" "+d.platform+" "+d.owner+" "+(d.notes||""));
function matchF(d){const e=expiryOf(d);switch(UI.filter){case"active":return live(d)&&(e.s==="ok"||e.s==="soon"||e.s==="handled"||(!d.endDate&&d.status!=="Completed"));case"soon":return e.s==="soon";case"debt":return live(d)&&moneyOf(d).remain>0;case"draft":return d.draft;default:return true}}
const docOK=d=>matchQ(d)&&matchF(d)&&docInYear(d,UI.year);
const matchT=d=>!UI.tf||(UI.tf==="draft"?d.draft:UI.tf==="FOC"?d.type==="CR (FOC)":d.type===UI.tf&&!d.draft);
function expTag(e){if(e.s==="soon")return`<span class="tag soon">Hết hạn sau ${e.days} ngày</span>`;if(e.s==="handled")return'<span class="tag ok">Đã xử lý gia hạn</span>';if(e.s==="ended")return'<span class="tag mute">Đã kết thúc</span>';if(e.s==="cancel")return'<span class="tag mute">Đã hủy</span>';return""}
function line2(d){const b=[];if(d.draft)b.push("<span>Nháp, chưa ký</span>");else if(d.signDate)b.push("<span>Ký "+dmy(d.signDate)+"</span>");if(d.effectiveDate)b.push('<span class="hide-m">Hiệu lực '+dmy(d.effectiveDate)+"</span>");const e=effectiveEnd(d)||(d.draft?d.endDate:"");if(e)b.push("<span>Hết hạn "+dmy(e)+(renewMonths(d.renewal)?" ↻":"")+"</span>");b.push('<span class="hide-m">'+esc(STATUS_VI[d.status]||d.status)+"</span>");return b.join("")}
function moneyCell(v,p,extra){const pc=v?Math.min(100,pct(p,v)):(p>0?100:0);return`<div class="money num"><b>${short(v)}</b><small>${extra}<span class="bar"><i style="width:${v?pc:0}%"></i></span></small></div>`}
/* phụ lục điều chỉnh: hiện phần chênh lệch đưa vào HĐ gốc */
const amendCell=d=>{const v=docValue(d);return`<div class="money num"><b>${v>0?"+":""}${short(v)}</b><small>${d.amend&&d.amend.on?"vào giá trị HĐ gốc":"chưa áp dụng"}</small></div>`};
function docRow(d,kidsN,r,open){
 const m=moneyOf(d),e=expiryOf(d),v=r?r.value:m.value,p=r?r.paid:m.paid,tags=[];
 if(d.draft)tags.push('<span class="tag draft">Nháp</span>');
 if(isAmend(d))tags.push(`<span class="tag blue" title="${d.amend&&d.amend.on?"Đang áp dụng vào hợp đồng gốc":"Chưa áp dụng: phụ lục chưa ký"}">Điều chỉnh HĐ</span>`);
 else if(d.type==="Contract"&&!d.draft){const am=amendsOf(d);if(am.length)tags.push(`<span class="tag blue" title="Giá trị và lịch thu đang theo ${esc(am[am.length-1].code||am[am.length-1].name||"phụ lục")}">Đã điều chỉnh</span>`)}
 if((r?r.overdue:m.overdue)>0)tags.push('<span class="tag bad">Quá hạn thu</span>');
 if(r&&r.soon&&e.s!=="soon")tags.push(`<span class="tag soon">Có văn bản hết hạn sau ${r.soon.days} ngày</span>`);else{const t=expTag(e);if(t)tags.push(t)}
 
 const extra=d.draft?"giá trị dự kiến":kidsN?`Gồm ${kidsN} PL/CR · thu ${pct(p,v)}%`:`${m.doneN}/${m.n} đợt đã thu`;
 return`<div class="row ${UI.sel===d.id?"sel":""} ${d.draft?"isdraft":""} ${d.status==="Cancelled"?"iscancel":""} ${UI.tf?(matchT(d)?"hl":"dim"):""}" data-doc="${d.id}" ${kidsN?`data-k="c:${d.id}"`:""} tabindex="0">
 <button class="chev ${kidsN?"":"none"}" tabindex="-1" aria-label="Mở / thu gọn">${IC.chev}</button><i class="mk ${markCls(d)}" title="${esc(TYPE_LABEL[d.type])}"></i>
 <div class="ttl"><div class="l1">${d.type==="Contract"?stDot(d):""}<span class="code">${esc(d.code||"(chưa có mã)")}</span>${fileBtn(d)}<span class="nm">${esc(d.name)}</span></div><div class="l2">${line2(d)}</div></div>
 <div class="tags">${tags.join("")}</div>${isAmend(d)?amendCell(d):moneyCell(v,p,extra)}
 ${canEdit()&&d.type==="Contract"?`<div class="rowact hide-m"><button class="btn ghost sm" data-act="addchild" data-id="${d.id}" title="Thêm phụ lục / CR vào luồng này">${IC.plus}PL</button></div>`:""}</div>`;
}
function yearBands(kids){
 const by={};kids.forEach(k=>{const y=k.draft?"Nháp":(docYear(k)||"Chưa có ngày");(by[y]=by[y]||[]).push(k)});
 const keys=Object.keys(by).sort((a,b)=>a==="Nháp"?1:b==="Nháp"?-1:a.localeCompare(b));
 return keys.map(y=>{const r=roll(by[y]);return`<div class="yband"><div class="yhd"><span class="ypill ${y==="Nháp"?"dr":""}">${y}</span><span class="yl"></span><span class="ys num">${by[y].length} văn bản · ${short(y==="Nháp"?r.draftV:r.value)}</span></div>${by[y].map(k=>`<div class="br">${docRow(k,0,null,false)}</div>`).join("")}</div>`}).join("");
}
function overviewHTML(a){
 const docs=DB.docs.filter(d=>d.accountId===a.id),c=keyContact(a),first=docs.filter(d=>!d.draft).map(docYear).filter(Boolean).sort()[0];
 const n=t=>docs.filter(d=>d.type===t&&!d.draft).length;
 return`<section class="panel ov"><div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="tag ${a.key?"key":"mute"}">${a.key?IC.star+" Key account":"Account"}</span>${a.src==="new"?'<span class="tag blue">Sales mới</span>':""}<span class="muted" style="font-size:12.5px">${esc(a.id)}${first?" · Khách hàng từ "+first:""}</span></div><h3 style="margin-top:6px">${esc(a.name)}</h3>
  ${a.industry?`<div class="li">${IC.ind}<span>${esc(a.industry)}</span></div>`:""}${a.address?`<div class="li">${IC.pin}<span>${esc(a.address)}</span></div>`:""}
  <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-goinfo>Xem chi tiết account</button>${canEdit()?`<button class="btn sm ghost" data-editacc>${IC.edit}Sửa</button>`:""}</div></div>
 <div><div class="lbl">KEY CONTACT</div>${c?`<div class="contact"><div class="avatar key">${esc(initials(c.name))}</div><div class="cl"><b>${esc(c.name)}</b><span class="muted">${esc(c.title||"")}</span>${c.phone?`<div><a href="tel:${esc(c.phone.replace(/\s/g,""))}">${IC.phone} ${esc(c.phone)}</a></div>`:""}${c.email?`<div><a href="mailto:${esc(c.email)}">${IC.mail} ${esc(c.email)}</a></div>`:""}</div></div><div class="muted" style="font-size:12px;margin-top:8px">${(a.contacts||[]).length} người liên hệ</div>`:'<div class="muted" style="font-size:13px">Chưa có người liên hệ.</div>'}</div>
 <div><div class="lbl">VĂN BẢN</div><div class="minis num"><div class="mini"><span>Hợp đồng</span><b>${n("Contract")}</b></div><div class="mini"><span>Phụ lục</span><b>${n("Appendix")}</b></div><div class="mini"><span>CR miễn phí</span><b>${n("CR (FOC)")}</b></div><div class="mini"><span>Bản nháp</span><b>${docs.filter(d=>d.draft).length}</b></div></div></div></section>`;
}
function fitMap(){const m=$(".mm"),z=m&&m.querySelector(".mmz");if(!z)return;if(innerWidth<=700){z.style.zoom="";return}
 z.style.zoom=1;const need=z.offsetWidth,avail=m.clientWidth-32;let k=UI.mmz==="fit"||UI.mmz==null?Math.min(1,avail/Math.max(1,need)):UI.mmz;k=Math.round(Math.max(.5,Math.min(1.5,k))*100)/100;z.style.zoom=k;const v=$("#mmzv");if(v)v.textContent=Math.round(k*100)+"%"}
function mmZoom(d){const z=$(".mmz");const cur=z?+z.style.zoom||1:1;UI.mmz=d==="fit"?"fit":Math.max(.5,Math.min(1.5,cur+(d==="+"?.1:-.1)));fitMap()}
function fitCharts(){const b=$("#ch1");if(!b||!window.CH1)return;if(innerWidth<=1200||isMob())return;const cs=getComputedStyle(b),px=k=>parseFloat(cs[k])||0;b.innerHTML="";const w=b.clientWidth-px("paddingLeft")-px("paddingRight"),h=b.clientHeight-px("paddingTop")-px("paddingBottom");b.innerHTML=barChart(CH1[0],CH1[1],{h:Math.max(230,Math.min(560,Math.floor(h))),W:w})}
function chartW(f){if(isMob())return Math.min(innerWidth,1100)-24-34;const m=innerWidth<=1200?(innerWidth<=860?innerWidth-24:innerWidth-280):Math.min(innerWidth,1500)-280;return(innerWidth<=1200?m:m*f)-34}
function chartsHTML(docs){
 const L=docs.filter(live),byY={};
 L.forEach(d=>{const y=docYear(d);if(y){(byY[y]=byY[y]||{s:0,p:0}).s+=docValue(d)}installments(d).forEach(i=>{if(!i.paid)return;const yy=paidOn(i,d).slice(0,4);if(yy)(byY[yy]=byY[yy]||{s:0,p:0}).p+=i.paid})});
 const years=Object.keys(byY).sort().slice(-7);
 const c1=getComputedStyle(document.documentElement).getPropertyValue("--c1").trim()||"#5650b8",c2=getComputedStyle(document.documentElement).getPropertyValue("--c2").trim()||"#d9680a",red=getComputedStyle(document.documentElement).getPropertyValue("--red").trim();
 const g1=years.map(y=>({label:y,vals:[byY[y].s,byY[y].p],tip:`<b>${y}</b><br>Doanh số ký: ${short(byY[y].s)}<br>Đã thu: ${short(byY[y].p)}`})),s1=[{name:"Doanh số",color:c1},{name:"Doanh thu",color:c2}];
 window.CH1=years.length?[g1,s1]:null;
 const ch1=years.length?barChart(g1,s1,{h:262,W:chartW(.58)}):'<div class="empty">Chưa có văn bản đã ký để vẽ biểu đồ.</div>';
 // cash plan
 const months=[...Array(6)].map((_,i)=>addMonths(TODAY.slice(0,8)+"01",i).slice(0,7));let od=0;const cash={};months.forEach(m=>cash[m]=0);
 L.forEach(d=>installments(d).forEach(i=>{const left=i.amount-i.paid;if(left<=0||!i.due)return;if(i.due<TODAY)od+=left;else{const m=i.due.slice(0,7);if(m in cash)cash[m]+=left}}));
 const g2=[{label:"Quá hạn",vals:[od],tip:`<b>Quá hạn</b><br>${short(od)} chưa thu`,red:true},...months.map(m=>({label:MONTHS[+m.slice(5)-1]+"/"+m.slice(2,4),vals:[cash[m]],tip:`<b>Tháng ${+m.slice(5)}/${m.slice(0,4)}</b><br>Dự kiến thu: ${short(cash[m])}`}))];
 let ch2=g2.some(g=>g.vals[0]>0)?barChart(g2,[{name:"Dự kiến thu",color:c1}],{h:150,W:chartW(.4)}):'<div class="empty" style="padding:34px 10px">Không có khoản phải thu nào trong 6 tháng tới.</div>';
 if(od>0)ch2=ch2.replace(`fill="${c1}"`,`fill="${red}"`);
 const r=roll(docs),inT=Math.max(0,r.remain-r.overdue);
 return`<div class="charts"><section class="panel"><div class="ph"><h2>Doanh số & doanh thu theo năm</h2></div><div class="cleg" style="padding-top:10px"><span><i style="background:var(--c1)"></i>Doanh số (giá trị ký)</span><span><i style="background:var(--c2)"></i>Doanh thu (đã thu)</span></div><div class="chart" id="ch1">${ch1}</div></section>
 <section class="panel"><div class="ph"><h2>Tình trạng thu tiền</h2></div><div style="padding:10px 16px 0"><div class="meter" role="img" aria-label="Tỷ lệ thu tiền">${r.value?`<i style="width:${pct(r.paid,r.value)}%;background:var(--green)" data-tip="Đã thu ${short(r.paid)}"></i><i style="width:${pct(inT,r.value)}%;background:var(--c1)" data-tip="Còn trong hạn ${short(inT)}"></i><i style="width:${pct(r.overdue,r.value)}%;background:var(--red)" data-tip="Quá hạn ${short(r.overdue)}"></i>`:""}</div>
 <div class="mleg num"><span><i style="background:var(--green)"></i>Đã thu</span><b>${short(r.paid)} · ${pct(r.paid,r.value)}%</b><span><i style="background:var(--c1)"></i>Chưa đến hạn / chưa có hạn</span><b>${short(inT)}</b><span><i style="background:var(--red)"></i>Quá hạn</span><b>${short(r.overdue)}</b></div></div>
 <div class="ph" style="border-top:1px solid var(--line2);margin-top:12px"><h2 style="font-size:13.5px">Dòng tiền dự kiến 6 tháng tới</h2></div><div class="chart">${ch2}</div></section></div>`;
}
function remindHTML(docs){
 const r=reminders(docs),R=DB.settings.remindDays,all=UI.acc==="ALL";
 const it=(x,cls,label,sub)=>`<div class="ri" data-doc="${x.d.id}"><div class="d ${cls}">${Math.abs(x.days)}<small>${x.days<0?"ngày trễ":"ngày"}</small></div><div class="t"><b>${all?esc(x.d.accountId)+" · ":""}${esc(x.d.code||x.d.name)}</b><span>${label} ${dmy(x.date)}${sub?" · "+sub:""}</span></div>${canEdit()?`<button class="btn ghost sm qa" data-plan="${x.d.id}" title="Tạo việc theo dõi trên lịch">${IC.cal}</button>`:""}</div>`;
 const tasks=DB.tasks.filter(t=>!t.done&&t.date&&t.date<=addDays(TODAY,7)&&(all||t.accountId===UI.acc)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5);
 let h=`<div class="rg"><span>Hết hạn trong ${R} ngày</span><span>${r.exp.length}</span></div>`+(r.exp.length?r.exp.map(x=>it(x,"soon","Hết hạn",esc(x.d.name))).join(""):'<div class="rnone">Không có văn bản sắp hết hạn.</div>');
 h+=`<div class="rg"><span>Đợt thu quá hạn</span><span>${r.od.length}</span></div>`+(r.od.length?r.od.map(x=>it(x,"bad","Đợt "+x.k+", hạn",short(x.left)+" chưa thu")).join(""):'<div class="rnone">Không có khoản quá hạn.</div>');
 h+=`<div class="rg"><span>Đợt thu đến hạn trong ${R} ngày</span><span>${r.due.length}</span></div>`+(r.due.length?r.due.map(x=>it(x,"blue","Đợt "+x.k+", hạn",short(x.left))).join(""):'<div class="rnone">Không có đợt thu sắp đến.</div>');
 if(r.sign.length)h+=`<div class="rg"><span>Chưa cập nhật "Đã ký"?</span><span>${r.sign.length}</span></div>`+r.sign.map(x=>it(x,"soon",x.why+":",esc(x.d.draft?"Đang là bản nháp":"Vẫn \"Đang trao đổi\""))).join("");
 h+=`<div class="rg"><span>Việc trong 7 ngày tới</span><button class="btn ghost sm" data-gocal>Mở lịch</button></div>`+(tasks.length?tasks.map(t=>`<div class="ri" data-task="${t.id}"><div class="d ${t.date<TODAY?"bad":"n"}">${t.date===TODAY?"Nay":dm(t.date).slice(0,2)}<small>${t.date===TODAY?(t.time||"hôm nay"):"T"+(+t.date.slice(5,7))}</small></div><div class="t"><b>${t.type==="meet"?"Họp: ":""}${esc(t.title)}</b><span>${all&&t.accountId?esc(t.accountId)+" · ":""}${t.time||"Cả ngày"}</span></div></div>`).join(""):'<div class="rnone">Không có việc nào.</div>');
 return{h,n:r.exp.length+r.od.length+r.due.length+r.sign.length};
}
function flowsBody(docs){
 if(!DB.accounts.length)return`<div class="empty"><b>Chưa có account nào</b>${canEdit()?"Bấm Tạo mới → ID Khách hàng, hoặc vào Dữ liệu để nhập file.":""}</div>`;
 if(UI.view==="time")return timelineHTML(docs);
 if(UI.acc==="ALL"&&UI.view==="tree"){
  const rows=accSorted().map(a=>{const ad=docs.filter(d=>d.accountId===a.id),vis=ad.filter(docOK);const hit=qHit(a.id+" "+a.name+" "+a.industry);if((UI.filter!=="all"||UI.year!=="all")&&!vis.length)return"";if(!hit&&!vis.length)return"";
   const r=roll(ad),tags=[];if(r.overdue>0)tags.push('<span class="tag bad">Quá hạn thu '+short(r.overdue)+"</span>");if(r.soon)tags.push(`<span class="tag soon">Hết hạn sau ${r.soon.days} ngày</span>`);if(r.draftN)tags.push(`<span class="tag draft">${r.draftN} nháp</span>`);
   return`<div class="br"><div class="row accrow ${a.key?"key":""}" data-pick="${esc(a.id)}" tabindex="0"><span class="chev">${IC.chev}</span><div class="ttl"><div class="l1">${a.key?`<span style="color:var(--org)">${IC.star}</span>`:""}<span class="code">${esc(a.id)}</span><span class="nm">${esc(a.name)}</span></div><div class="l2"><span>${ad.filter(d=>d.type==="Contract"&&!d.draft).length} hợp đồng</span><span>${ad.filter(d=>d.type!=="Contract"&&!d.draft).length} PL/CR</span>${a.industry?`<span class="hide-m">${esc(a.industry)}</span>`:""}</div></div><div class="tags">${tags.join("")}</div>${moneyCell(r.value,r.paid,"Đã thu "+pct(r.paid,r.value)+"%")}</div></div>`}).join("");
  return`<div class="tree">${rows||'<div class="empty"><b>Không có kết quả</b>Thử bỏ bộ lọc hoặc đổi từ khóa.</div>'}</div>`;
 }
 const accs=UI.acc==="ALL"?accSorted():[accById(UI.acc)];
 const parts=accs.map(a=>{const g=groupsOf(a.id,docs);const groups=g.groups.map(x=>({c:x.c,kids:x.kids.filter(docOK),show:docOK(x.c)||x.kids.some(docOK)})).filter(x=>x.show),orph=g.orphans.filter(docOK);return{a,groups,orph,all:g.docs}});
 if(UI.view==="map")return`<div class="mmbar"><span>Thu phóng</span><button type="button" data-z="-" aria-label="Thu nhỏ">−</button><b id="mmzv">100%</b><button type="button" data-z="+" aria-label="Phóng to">+</button><button type="button" data-z="fit">Vừa khung</button></div><div class="mm"><div class="mmz">${parts.map(mmAcc).join("")||'<div class="empty">Không có dữ liệu.</div>'}</div></div>`;
 let {groups,orph}=parts[0];const force=!!UI.q||UI.year!=="all"||(!!UI.tf&&UI.tf!=="Contract");
 if(UI.tf){groups=groups.filter(g=>matchT(g.c)||g.kids.some(matchT));orph=orph.filter(matchT)}
 if(!groups.length&&!orph.length)return`<div class="empty"><b>${parts[0].all.length?"Không có văn bản phù hợp":"Account này chưa có văn bản"}</b>${parts[0].all.length?"Thử bỏ bộ lọc năm hoặc trạng thái.":canEdit()?"Bấm Tạo mới → Luồng hợp đồng.":""}</div>`;
 return`<div class="tree">${groups.map(({c,kids})=>{const k="c:"+c.id,o=force||UI.open.has(k),r=roll([c,...kids]);r.value+=c.draft?0:0;return`<div class="br ctr ${o?"open":""}">${docRow(c,kids.length,c.draft?null:r,o)}<div class="kids"><div class="kin"><div class="inner">${kids.length?yearBands(kids):'<div class="rnone">Chưa có phụ lục / CR.</div>'}</div></div></div></div>`}).join("")}
 ${orph.length?`<div class="orph">Phụ lục / CR chưa gắn hợp đồng gốc. Mở từng mục để chọn hợp đồng gốc.</div>${orph.map(o=>`<div class="br">${docRow(o,0,null,false)}</div>`).join("")}`:""}</div>`;
}
function mmCard(d,kidsN,r){
 const m=moneyOf(d),e=expiryOf(d),v=r?r.value:m.value,p=r?r.paid:m.paid;
 const tag=d.draft?'<span class="tag draft">Nháp</span>':r&&r.soon?`<span class="tag soon">${r.soon.days} ngày</span>`:e.s==="soon"?`<span class="tag soon">${e.days} ngày</span>`:(r?r.overdue:m.overdue)>0?'<span class="tag bad">Quá hạn</span>':e.s==="ended"?'<span class="tag mute">Kết thúc</span>':"";
 return`<div class="card ${d.draft?"draft":""} ${d.status==="Cancelled"?"iscancel":""}" data-doc="${d.id}" ${kidsN?`data-k="c:${d.id}"`:""}><div class="c1">${d.type==="Contract"?stDot(d):""}<i class="mk ${markCls(d)}"></i><span class="c1c">${esc(d.code||"(chưa có mã)")}</span>${fileBtn(d)}${kidsN?`<button class="cnt" title="Thu gọn / mở">${UI.q||UI.open.has("c:"+d.id)?"−":"+"}${kidsN}</button>`:""}</div><div class="c2" title="${esc(d.name)}">${esc(d.name)}</div><div class="c3 num"><span>${isAmend(d)?(docValue(d)>0?"+":"")+short(docValue(d))+" · điều chỉnh":short(v)+(d.draft?"":" · "+(v?pct(p,v):100)+"%")}</span>${tag}</div></div>`;
}
function mmAcc({a,groups,orph,all}){
 const r=roll(all),f=!!UI.q;
 const lis=groups.map(({c,kids})=>{const o=f||UI.open.has("c:"+c.id);return`<li class="${kids.length&&!o?"closed":""}">${mmCard(c,kids.length,kids.length&&!c.draft?roll([c,...kids]):null)}${kids.length?`<ul>${kids.map(k=>`<li>${mmCard(k,0,null)}</li>`).join("")}</ul>`:""}</li>`});
 orph.forEach(o=>lis.push(`<li>${mmCard(o,0,null)}</li>`));
 if(!lis.length&&UI.acc==="ALL")return"";
 return`<ul class="root" style="margin-bottom:22px"><li><div class="card accn ${a.key?"key":""}" data-pick="${esc(a.id)}"><div class="c1">${a.key?IC.star:""}${esc(a.id)}</div><div class="c2" title="${esc(a.name)}">${esc(a.name)}</div><div class="c3 num"><span>${short(r.value)}</span><small>${all.length} văn bản</small></div></div>${lis.length?`<ul>${lis.join("")}</ul>`:""}</li></ul>`;
}
function eventsOf(docs){
 const ev=[];
 docs.forEach(d=>{if(d.draft||d.status==="Cancelled"||!matchQ(d))return;const a=d.accountId;
  if(d.signDate)ev.push({date:d.signDate,k:"sign",d,a,label:"Ký "+(isAmend(d)?"phụ lục điều chỉnh":TYPE_LABEL[d.type].toLowerCase()),amt:docValue(d)});
  const e=effectiveEnd(d);if(e)ev.push({date:e,k:"end",d,a,label:"Hết hạn"+(renewMonths(d.renewal)?" (tự gia hạn)":""),amt:null});
  installments(d).forEach(i=>{if(i.paid>0){const pd=paidOn(i,d);if(pd)ev.push({date:pd,k:"paid",d,a,label:"Đã thu đợt "+i.k+(i.paidDate?"":" (chưa có ngày thu)"),amt:i.paid})}const left=i.amount-i.paid;if(left>0&&i.due)ev.push({date:i.due,k:i.due<TODAY?"od":"due",d,a,label:(i.due<TODAY?"Quá hạn đợt ":"Đến hạn thu đợt ")+i.k,amt:left})});
 });
 return ev.filter(x=>(UI.year==="all"||x.date.startsWith(UI.year))&&(UI.month==="all"||x.date.slice(5,7)===UI.month)).sort((a,b)=>a.date.localeCompare(b.date));
}
const EV_T={sign:"Ký văn bản",end:"Hết hạn",paid:"Đã thu",due:"Đến hạn thu",od:"Quá hạn thu"};
const EV_IC={sign:ST_IC.sign,end:S('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m10 13 4 4M14 13l-4 4"/>',14),paid:S('<circle cx="12" cy="12" r="8.6"/><path d="M14.8 9.3c-.5-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2.1 2.9.9 2.9 2.1-1.3 2-2.9 2c-1.3 0-2.4-.6-2.9-1.5M12 6.5v1.4M12 16.6V18"/>',14),due:S('<circle cx="12" cy="12" r="8.6"/><path d="M12 7.5V12l3 2"/>',14),od:S('<path d="M10.3 4.3 2.9 17.2A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.8L13.7 4.3a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 16.8v.1"/>',14)};
/* nút Mở hết / Thu gọn: các hợp đồng có văn bản nhánh trong phạm vi đang xem */
const branchKeys=()=>{const ds=scopeDocs(),par=new Set(ds.map(d=>d.parentId).filter(Boolean));return ds.filter(d=>d.type==="Contract"&&par.has(d.id)).map(d=>"c:"+d.id)};
const branchesOpen=()=>{const ks=branchKeys();return ks.length>0&&ks.every(k=>UI.open.has(k))};
const xAllHTML=()=>branchesOpen()?`${S('<path d="m17 11-5-5-5 5"/><path d="m17 18-5-5-5 5"/>',14)}Thu gọn`:`${S('<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>',14)}Mở hết`;
function timelineHTML(docs){
 const ev=eventsOf(docs),all=UI.acc==="ALL";if(!ev.length)return'<div class="empty"><b>Không có mốc nào trong khoảng đã chọn</b>Chọn năm / tháng khác.</div>';
 const by={};ev.forEach(x=>{const y=x.date.slice(0,4),m=x.date.slice(5,7);((by[y]=by[y]||{})[m]=by[y][m]||[]).push(x)});
 const ys=Object.keys(by).sort().reverse(),drafts=docs.filter(d=>d.draft&&matchQ(d));
 return`<div class="tl">${drafts.length&&UI.year==="all"?`<div class="tly"><div class="tlyh" style="background:none;color:var(--ink);border:1.5px dashed var(--line)"><b style="font-size:15px">Nháp chưa ký</b><span style="color:var(--mute)">${drafts.length} văn bản · dự kiến ${short(drafts.reduce((s,d)=>s+docValue(d),0))}</span></div>${drafts.map(d=>`<div class="ev" data-doc="${d.id}"><span class="ed"></span><i class="mk ${markCls(d)}"></i><span class="et">${all?`<em>${esc(d.accountId)} · </em>`:""}<b>${esc(d.code)}</b> ${esc(d.name)}</span><span class="ea num">${short(docValue(d))}</span></div>`).join("")}</div>`:""}
 ${ys.map(y=>{const flat=Object.values(by[y]).flat(),sum=k=>flat.filter(x=>x.k===k).reduce((s,x)=>s+(x.amt||0),0);
  return`<div class="tly"><div class="tlyh"><b>${y}</b><span>Ký trong năm <b>${short(sum("sign"))}</b></span><span>Đã thu trong năm <b>${short(sum("paid"))}</b></span>${sum("due")+sum("od")?`<span>Chưa thu (hạn trong năm) <b>${short(sum("due")+sum("od"))}</b></span>`:""}${flat.filter(x=>x.k==="end").length?`<span><b>${flat.filter(x=>x.k==="end").length}</b> văn bản hết hạn</span>`:""}</div>
  ${Object.keys(by[y]).sort().map(m=>`<div class="tlm"><div class="tlml">${MONTHS[+m-1]}<small>${by[y][m].length} sự kiện</small></div><div>${by[y][m].map(x=>`<div class="ev" data-doc="${x.d.id}"><span class="ed num">${dm(x.date)}</span><i class="ek ${x.k}" title="${EV_T[x.k]}">${EV_IC[x.k]}</i><span class="et">${all?`<em>${esc(x.a)} · </em>`:""}<b>${esc(x.d.code||x.d.name)}</b> <em>${esc(x.label)}</em></span><span class="ea num" ${x.k==="od"?'style="color:var(--red)"':x.k==="paid"?'style="color:var(--green)"':""}>${x.amt!=null?short(x.amt):""}</span></div>`).join("")}</div></div>`).join("")}</div>`}).join("")}</div>`;
}
PAGES.flows={
 render(){
  const docs=scopeDocs(),a=accById(UI.acc);
  const years=[...new Set(docs.flatMap(d=>{const s=docYear(d);if(!s)return[];const e=(effectiveEnd(d)||d.endDate||"").slice(0,4)||s;const out=[];for(let y=+s;y<=Math.min(+e,+s+15);y++)out.push(String(y));return out}))].sort().reverse();
  if(UI.year!=="all"&&!years.includes(UI.year))UI.year="all";
  const rm=remindHTML(docs);
  $("#page").innerHTML=topHTML("Quản lý Accounts")+heroHTML(docs,a?a.name:"Toàn bộ Accounts",a?esc(a.industry||""):"Chọn một account trong danh sách để xem luồng chi tiết")+(a?overviewHTML(a):"")+chartsHTML(docs)+
  `<div class="grid2"><section class="panel"><div class="ph"><div class="phT"><h2>Luồng hợp đồng</h2>${UI.view==="map"||(UI.view==="tree"&&a)?stLegend():""}</div><div class="sp"></div><span class="vlbl">Hiển thị theo</span><div class="seg" id="vseg"><button data-v="tree">Danh sách</button><button data-v="map">Sơ đồ</button><button data-v="time">Timeline</button></div></div>
  <div class="ph2"><div class="chips" id="ychips"><button class="chip yr" data-y="all">Tất cả năm</button>${years.map(y=>`<button class="chip yr" data-y="${y}">${y}</button>`).join("")}</div>${UI.view==="time"?`<div class="chips" id="mchips"><button class="chip" data-m="all">Cả năm</button>${MONTHS.map((m,i)=>`<button class="chip" data-m="${p2(i+1)}">${m}</button>`).join("")}</div>`:""}</div>
  <div class="ph2" style="background:none"><div class="chips" id="fchips">${[["all","Tất cả"],["active","Đang hiệu lực"],["soon","Sắp hết hạn"],["debt","Còn phải thu"],["draft","Bản nháp"]].map(([k,l])=>`<button class="chip" data-f="${k}">${l}</button>`).join("")}</div><div class="sp"></div><div class="lchips" id="tchips" role="group" aria-label="Lọc theo loại văn bản">${[["Contract","Hợp đồng","mk Contract"],["Appendix","Phụ lục","mk Appendix"],["FOC","CR miễn phí","mk FOC"],["draft","Nháp","mk Contract draft"]].map(([k,l,m])=>{const n=docs.filter(d=>k==="draft"?d.draft:k==="FOC"?d.type==="CR (FOC)":d.type===k&&!d.draft).length;return`<button class="lchip ${UI.tf===k?"on":""}" data-tf="${k}" title="Chỉ làm nổi ${l}"><i class="${m}"></i>${l}<b>${n}</b></button>`}).join("")}</div>${UI.view==="tree"&&a&&branchKeys().length?`<span class="tsep"></span><button class="btn tool sm" id="xAll">${xAllHTML()}</button>`:""}</div>
  <div id="fbody">${flowsBody(docs)}</div></section>
  <aside class="panel"><div class="ph"><h2>Nhắc việc</h2><div class="sp"></div><span class="muted" style="font-size:12px">${rm.n} việc</span></div><div class="rm" id="rmd">${rm.h}</div></aside></div>`;
  bindTop();this.bind();fitCharts();fitMap();
 },
 refresh(){const f=$("#fbody");if(f){f.innerHTML=flowsBody(scopeDocs());fitMap()}else this.render()},
 bind(){
  $$("#vseg button").forEach(b=>{b.classList.toggle("on",b.dataset.v===UI.view);b.onclick=()=>{UI.view=b.dataset.v;lsSet("aron_view",UI.view);UI.month="all";this.render()}});
  $$("#ychips .chip").forEach(b=>{b.classList.toggle("on",b.dataset.y===UI.year);b.onclick=()=>{UI.year=b.dataset.y;this.render()}});
  $$("#mchips .chip").forEach(b=>{b.classList.toggle("on",b.dataset.m===UI.month);b.onclick=()=>{UI.month=b.dataset.m;this.render()}});
  $$("#fchips .chip").forEach(b=>{b.classList.toggle("on",b.dataset.f===UI.filter);b.onclick=()=>{UI.filter=b.dataset.f;this.render()}});
  const xa=$("#xAll");if(xa)xa.onclick=()=>{const op=!branchesOpen();scopeDocs().forEach(d=>{if(d.type!=="Contract")return;if(op)UI.open.add("c:"+d.id);else UI.open.delete("c:"+d.id)});saveOpen();this.refresh();const x=$("#xAll");if(x)x.innerHTML=xAllHTML()};
  $$("#tchips [data-tf]").forEach(b=>b.onclick=()=>{UI.tf=UI.tf===b.dataset.tf?null:b.dataset.tf;if(UI.tf&&UI.tf!=="Contract")scopeDocs().forEach(d=>d.type==="Contract"&&UI.open.add("c:"+d.id));this.render();setTimeout(()=>{const h=$(".row.hl");if(h)h.scrollIntoView({behavior:"smooth",block:"center"})},60)});
  $("#page").onclick=e=>{
   const t=e.target;
   const vf=t.closest("[data-vf]");if(vf){e.stopPropagation();return openDocFiles(vf.dataset.vf,vf)}
   const zb=t.closest("[data-z]");if(zb)return mmZoom(zb.dataset.z);
   if(t.closest("[data-goinfo]"))return go("info");
   if(t.closest("[data-editacc]"))return accDrawer(UI.acc);
   if(t.closest("[data-gocal]"))return go("cal");
   const pl=t.closest("[data-plan]");if(pl){e.stopPropagation();const d=DB.docs.find(x=>x.id===pl.dataset.plan);return taskDrawer(null,{type:"task",accountId:d.accountId,docId:d.id,title:"Xử lý "+(d.code||d.name),date:TODAY,prio:"high"})}
   const tk=t.closest("[data-task]");if(tk)return taskDrawer(DB.tasks.find(x=>x.id===tk.dataset.task));
   const act=t.closest("[data-act=addchild]");if(act){const p=DB.docs.find(d=>d.id===act.dataset.id);return docDrawer(null,{accountId:p.accountId,parentId:p.id,type:"Appendix",platform:p.platform,kind:p.kind,owner:p.owner})}
   const pk=t.closest("[data-pick]");if(pk)return setAcc(pk.dataset.pick);
   const el=t.closest("[data-k],[data-doc]");if(!el||!el.closest("#fbody,#rmd"))return;
   const k=el.dataset.k;
   if(el.classList.contains("card")){if(k&&t.closest(".cnt"))return this.toggle(k,el);return openDoc(el.dataset.doc)}
   if(k&&(t.closest(".chev")||!t.closest(".code,.nm")))return this.toggle(k,el);
   if(el.dataset.doc)openDoc(el.dataset.doc);
  };
  $("#page").onkeydown=e=>{const r=e.target.closest&&e.target.closest(".row");if(r&&(e.key==="Enter"||e.key===" ")&&e.target===r){e.preventDefault();if(r.dataset.pick)setAcc(r.dataset.pick);else if(r.dataset.k)this.toggle(r.dataset.k,r);else openDoc(r.dataset.doc)}};
 },
 toggle(k,el){if(UI.open.has(k))UI.open.delete(k);else UI.open.add(k);saveOpen();if(UI.view==="map")return this.refresh();const br=el.closest(".br");if(br)br.classList.toggle("open",UI.open.has(k));const xa=$("#xAll");if(xa)xa.innerHTML=xAllHTML()}
};

/* ===== Tạo luồng văn bản mới ===== */
function flowWizard(preset){
 preset=preset||{};if(!canEdit())return;
 const accs=accSorted(),newAcc=!accs.length;
 showDrawer(`<div class="dh">${IC.flow}<h3>Hợp đồng mới</h3><button class="btn ghost icon" id="dx" aria-label="Đóng">${IC.x}</button></div><div class="db" id="wf">
 <div class="sec"><h4>1. Account</h4><div class="fg"><div class="f w"><label>Account</label><select name="acc">${accOptions(preset.accountId||(accs[0]||{}).id,false)}<option value="__new" ${newAcc?"selected":""}>+ Account mới…</option></select></div>
  <div class="f" data-newacc ${newAcc?"":"hidden"}><label>Account ID mới</label><input name="nid" placeholder="vd: ARON"></div><div class="f" data-newacc ${newAcc?"":"hidden"}><label>Tên công ty</label><input name="nname"></div></div></div>
 <div class="sec"><h4>2. Hợp đồng gốc</h4>
  <label class="togg" id="wdraftT"><input type="checkbox" name="draft"><span><b>Bản nháp</b> <span class="muted" style="font-size:12.5px">Chưa ký. Ký xong mở văn bản, bỏ chọn "Bản nháp" và điền ngày ký.</span></span></label>
  <div class="fg"><div class="f"><label>Mã hợp đồng</label><input name="code"></div><div class="f"><label>Trạng thái</label><select name="status">${stOpts({value:1},"Signed")}</select></div>
  <div class="f w"><label>Tên hợp đồng</label><input name="name"></div>
  <div class="f"><label>Nền tảng</label>${platSel("platform","Oracle EBS")}</div><div class="f"><label>Hạng mục</label><select name="kind">${opts(KINDS,"Implementation",KIND_VI)}</select></div>
  <div class="f"><label>Ngày ký</label><input type="date" name="signDate"></div><div class="f"><label>Ngày hiệu lực</label><input type="date" name="effectiveDate"></div>
  <div class="f"><label>Ngày hết hạn</label><input type="date" name="endDate"></div><div class="f"><label>Tự gia hạn</label><select name="renewal">${opts(RENEWALS,"No",RENEW_LBL)}</select></div>
  <div class="f"><label>Người phụ trách (PM)</label>${pmHTML("")}</div>
  <div class="f"><label>Giá trị (VND)</label><input name="value" inputmode="numeric"></div></div>
  <div class="wfl"><label class="wfll">File hợp đồng <span class="muted">(không bắt buộc)</span></label><div id="wfiles"></div></div></div>
 <div class="sec"><h4>3. Lịch thu tiền</h4><div class="hint" style="margin:-4px 0 10px">Mỗi đợt: nhập % hoặc số tiền, chọn điều kiện thu. Cần thì bấm "Chia giai đoạn".</div><div id="wsch"></div></div>
 <div class="sec"><h4>4. Phụ lục / CR miễn phí đi kèm</h4><div id="wkids"></div><button class="btn sm" id="wadd" type="button">${IC.plus}Thêm phụ lục / CR</button></div>
 <div class="sec"><h4>5. Nhắc việc</h4><div class="fg"><div class="f"><label>Nhắc trước khi hết hạn (ngày)</label><input name="remindDays" type="number" placeholder="${DB.settings.remindDays}"></div><div class="f"><label class="ck" style="margin-top:22px"><input type="checkbox" name="notify" checked>Gửi email nhắc hạn</label></div>
  <div class="f w"><label class="ck"><input type="checkbox" name="mktask" checked>Tạo sẵn việc "Chuẩn bị gia hạn" trên lịch trước ngày hết hạn</label></div></div></div>
 </div><div class="df"><button class="btn org" id="wgo">${IC.check}Tạo hợp đồng</button><button class="btn" id="wcancel">Hủy</button></div>`,true);
 const W=$("#wf"),v=n=>W.querySelector(`[name=${n}]`),kids=[];
 const ED=schedEditor($("#wsch"),{value:0,rows:[],paid:true,anchors:()=>({sign:v("draft").checked?"":v("signDate").value,eff:v("effectiveDate").value})}),FB=filesBox($("#wfiles"),{files:[]});
 const drawKids=()=>{$("#wkids").innerHTML=kids.length?`<div class="tblw"><table class="ins"><thead><tr><th>Loại</th><th>Mã</th><th>Tên</th><th>Ngày ký</th><th>Giá trị</th><th>Nháp</th><th></th></tr></thead><tbody>${kids.map((k,i)=>`<tr data-i="${i}"><td><select data-k="type">${opts(TYPES.slice(1),k.type)}</select></td><td><input data-k="code" value="${esc(k.code)}"></td><td><input data-k="name" value="${esc(k.name)}" style="min-width:140px"></td><td><input type="date" data-k="signDate" value="${k.signDate}"></td><td><input data-k="value" inputmode="numeric" value="${k.value?fmt(k.value):""}" style="min-width:90px"></td><td><input type="checkbox" data-k="draft" ${k.draft?"checked":""}></td><td><button class="btn ghost sm" data-rm="${i}" type="button">${IC.x}</button></td></tr>`).join("")}</tbody></table></div>`:'<div class="rnone" style="padding-left:0">Chưa có. Có thể thêm sau trong luồng.</div>'};
 const sync=()=>W.querySelectorAll("#wkids tr[data-i]").forEach(tr=>{const k=kids[+tr.dataset.i];tr.querySelectorAll("[data-k]").forEach(el=>k[el.dataset.k]=el.type==="checkbox"?el.checked:el.dataset.k==="value"?num(el.value):el.value)});
 drawKids();
 W.addEventListener("input",e=>{if(e.target.name==="value"||e.target.dataset.k==="value"){const r=num(e.target.value);e.target.value=r?fmt(r):""}if(e.target.name==="value")ED.setValue(num(e.target.value))});
 W.addEventListener("change",e=>{const n=e.target.name;if(["draft","signDate","effectiveDate"].includes(n))setTimeout(()=>ED.refresh());if(n==="acc")W.querySelectorAll("[data-newacc]").forEach(x=>x.hidden=e.target.value!=="__new");if(n==="draft"){$("#wdraftT").classList.toggle("on",e.target.checked);v("signDate").disabled=e.target.checked;if(e.target.checked){v("signDate").value="";v("status").value="Discussing"}}});
 $("#wadd").onclick=()=>{sync();kids.push({type:"Appendix",code:(v("code").value?v("code").value+"-PL"+p2(kids.length+1):""),name:"",signDate:"",value:0,draft:false});drawKids()};
 $("#wkids").onclick=e=>{const b=e.target.closest("[data-rm]");if(b){sync();kids.splice(+b.dataset.rm,1);drawKids()}};
 $("#dx").onclick=$("#wcancel").onclick=closeDrawer;
 $("#wgo").onclick=()=>{
  sync();let accId=v("acc").value;
  if(accId==="__new"){const id=accIdNorm(v("nid").value),nm=v("nname").value.trim();if(!id||!nm)return toast("Nhập Account ID và tên công ty");const cl=accClash(id);if(cl)return toast(cl.id===id?"Account ID này đã có":"Trùng với account "+cl.id+" (chỉ khác dấu)",4000);DB.accounts.push(blankAcc({id,name:nm}));accId=id}
  if(!v("code").value.trim()&&!v("name").value.trim())return toast("Nhập mã hoặc tên hợp đồng");
  const bad=W.querySelector(".dti.bad");if(bad){bad.focus();return toast("Có ô ngày chưa đúng. Nhập dạng dd/mm/yyyy, ví dụ 01082026")}
  const se=ED.check();if(se)return toast(se,5500);
  const fin=()=>{
  const draft=v("draft").checked;
  const c=blankDoc({accountId:accId,type:"Contract",draft,code:v("code").value.trim(),name:v("name").value.trim(),status:v("status").value,platform:v("platform").value,kind:v("kind").value,signDate:draft?"":v("signDate").value,effectiveDate:v("effectiveDate").value,endDate:v("endDate").value,renewal:v("renewal").value,owner:v("owner").value.trim(),value:num(v("value").value),sch:2,installments:ED.rows(),files:FB.files(),remindDays:v("remindDays").value,notify:v("notify").checked});
  keepConds(c.installments);autoStatus(c);DB.docs.push(c);
  kids.filter(k=>k.code||k.name).forEach(k=>DB.docs.push(blankDoc({accountId:accId,parentId:c.id,type:k.type,draft:k.draft,code:k.code,name:k.name,signDate:k.draft?"":k.signDate,effectiveDate:k.draft?"":k.signDate,value:k.type==="CR (FOC)"?0:k.value,platform:c.platform,kind:c.kind,owner:c.owner,status:k.draft?"Discussing":"Signed",notify:c.notify})));
  if(v("mktask").checked&&c.endDate&&!draft){const R=+c.remindDays||+DB.settings.remindDays||45;DB.tasks.push({id:uid(),type:"task",title:"Chuẩn bị gia hạn "+(c.code||c.name),accountId:accId,docId:c.id,date:addDays(c.endDate,-R)<TODAY?TODAY:addDays(c.endDate,-R),time:"",dur:30,done:false,prio:"high",notes:""})}
  UI.open.add("c:"+c.id);saveOpen();UI.acc=accId;lsSet("aron_acc",accId);UI.page="flows";lsSet("aron_page","flows");
  closeDrawer();commit();toast("Đã tạo hợp đồng "+(c.code||c.name));};
  dupDocAsk(accId,v("code").value,fin);
 };
}

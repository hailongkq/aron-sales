/* ===== Báo cáo PDF / Word, xuất Excel, xóa & nạp dữ liệu mẫu ===== */
const LIB={xlsx:"https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
 pdf:["https://cdn.jsdelivr.net/npm/pdfmake@0.2.20/build/pdfmake.min.js","https://cdn.jsdelivr.net/npm/pdfmake@0.2.20/build/vfs_fonts.js"],
 docx:"https://cdn.jsdelivr.net/npm/docx@9.5.1/dist/index.iife.js"};
const _libs={};
function needLib(k){if(!_libs[k])_libs[k]=[].concat(LIB[k]).reduce((p,u)=>p.then(()=>loadScript(u)),Promise.resolve()).catch(e=>{delete _libs[k];throw e});return _libs[k]}
function saveBlob(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
const IC_REP=S('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 17v-3M12 17v-6M15 17v-2"/>');
const IC_XLS=S('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>');
const IC_DEL=S('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>');
const IC_DEMO=S('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>');
const canWipe=()=>canEdit()&&(Store.mode!=="supabase"||Store.isAdmin);
const RC={navy:"#221E5F",org:"#F4811F",ink:"#1D1B3A",mute:"#6B6A85",line:"#DCDDE8",soft:"#F4F4FA",zebra:"#F9F9FC",band:"#ECEBF7",green:"#1E8E5A",red:"#C8352B",amber:"#B26A00",s1:"#4A44A8",s2:"#F4811F"};
const ST_COLOR={Completed:RC.green,GoLive:RC.green,Cancelled:"#8A8AA0",Processing:RC.navy,Signed:RC.navy,Testing:RC.amber,Confirming:RC.amber,Pending:RC.amber,Discussing:RC.mute};
const TSHORT={Contract:"Hợp đồng",Appendix:"Phụ lục","CR (FOC)":"CR FOC"};

/* ---------- Excel ---------- */
async function exportExcel(){
 toast("Đang tạo file Excel…",1500);
 try{await needLib("xlsx")}catch(e){return toast("Không tải được thư viện Excel, kiểm tra mạng rồi thử lại",4000)}
 const X=window.XLSX,wb=X.utils.book_new();
 const D=s=>{if(!s)return null;const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
 const dcode=id=>{const d=DB.docs.find(x=>x.id===id);return d?d.code||d.name:""};
 const aname=id=>{const a=accById(id);return a?a.id:""};
 const add=(name,head,rows,money=[])=>{
  const ws=X.utils.aoa_to_sheet([head,...rows],{dateNF:"dd/mm/yyyy"}),n=rows.length;
  for(let r=1;r<=n;r++)money.forEach(c=>{const cell=ws[X.utils.encode_cell({r,c})];if(cell&&cell.t==="n")cell.z="#,##0"});
  ws["!cols"]=head.map((h,i)=>({wch:Math.min(46,Math.max(9,h.length+2,...rows.slice(0,300).map(x=>x[i]instanceof Date?11:String(x[i]??"").length+2)))}));
  if(n)ws["!autofilter"]={ref:X.utils.encode_range({s:{r:0,c:0},e:{r:n,c:head.length-1}})};
  X.utils.book_append_sheet(wb,ws,name)};
 const r=roll(DB.docs),open=DB.opps.filter(o=>!["won","hold"].includes(o.stage));
 add("Tổng quan",["Chỉ tiêu","Giá trị"],[["Ngày xuất",D(TODAY)],["Người xuất",Store.name||Store.user?.email||""],["Số account",DB.accounts.length],["Số văn bản",DB.docs.length],["Tổng giá trị văn bản hiệu lực (đ)",r.value],["Đã thu (đ)",r.paid],["Còn phải thu (đ)",r.remain],["Quá hạn thu (đ)",r.overdue],["Cơ hội đang mở",open.length],["Giá trị pipeline mở (đ)",open.reduce((s,o)=>s+(+o.value||0),0)],["Công việc chưa xong",DB.tasks.filter(t=>!t.done).length],["Tổng chi phí đã ghi (đ)",DB.logs.reduce((s,l)=>s+(+l.amount||0),0)]],[1]);
 add("Accounts",["Mã","Tên công ty","Key account","Ngành","Mã số thuế","Địa chỉ","Website","Số liên hệ","Số văn bản","Giá trị HĐ (đ)","Đã thu (đ)","Còn phải thu (đ)","Quá hạn (đ)","Ghi chú"],
  accSorted().map(a=>{const ds=DB.docs.filter(d=>d.accountId===a.id),m=roll(ds);return[a.id,a.name,a.key?"Có":"",a.industry,a.taxCode,a.address,a.website,(a.contacts||[]).length,ds.length,m.value,m.paid,m.remain,m.overdue,a.notes]}),[9,10,11,12]);
 add("Liên hệ",["Account","Họ tên","Chức vụ","Điện thoại","Email","Liên hệ chính"],accSorted().flatMap(a=>(a.contacts||[]).map(c=>[a.id,c.name,c.title,c.phone,c.email,c.key?"Có":""])));
 add("Văn bản",["Account","Mã văn bản","Tên","Loại","Nháp","Thuộc HĐ","Nền tảng","Loại hình","Trạng thái","Ngày ký","Hiệu lực","Deadline","Kết thúc","Hết hạn thực tế","Gia hạn","Lịch thu","Giá trị (đ)","Đã thu (đ)","Còn lại (đ)","Quá hạn (đ)","PM","Ghi chú"],
  DB.docs.map(d=>{const m=moneyOf(d);return[aname(d.accountId),d.code,d.name,TYPE_LABEL[d.type]||d.type,d.draft?"Nháp":"",dcode(d.parentId),d.platform,KIND_VI[d.kind]||d.kind,STATUS_VI[d.status]||d.status,D(d.signDate),D(d.effectiveDate),D(d.deadline),D(d.endDate),D(effectiveEnd(d)),d.renewal==="No"?"":d.renewal,(()=>{const ins=installments(d).filter(i=>i.amount>0),ph=new Set(ins.map(i=>i.pi!=null?"i"+i.pi:"n"+(i.phase||"")));return ins.length?(ph.size>1?ph.size+" giai đoạn · ":"")+ins.length+" kỳ":""})(),m.value,m.paid,m.remain,m.overdue,d.owner,d.notes]}),[16,17,18,19]);
 add("Kỳ thanh toán",["Account","Mã văn bản","Kỳ","Giai đoạn","Tỷ lệ HĐ (%)","Số tiền (đ)","Hạn thu","Đã thu (đ)","Ngày thu","Còn lại (đ)","Tình trạng","Chứng từ đã có"],
  DB.docs.filter(d=>!d.draft&&docValue(d)>0).flatMap(d=>{const ins=installments(d),multi=new Set(ins.map(i=>i.pi)).size>1;return ins.map(i=>{const left=i.amount-i.paid;return[aname(d.accountId),d.code||d.name,i.k,i.phase||(multi&&i.pi!=null?"Giai đoạn "+(i.pi+1):""),i.pct,i.amount,i.due?D(i.due):i.dm==="cond"?`Khi ${i.cond||"hoàn thành"} + ${+i.days||0} ngày`:"",i.paid,D(i.paidDate),Math.max(0,left),left<=0?"Đã thu đủ":i.due&&i.due<TODAY?"Quá hạn":i.paid>0?"Thu một phần":i.dm==="cond"&&!i.done?"Chờ hoàn thành":i.due?"Chưa đến hạn":"Chưa có hạn",[...new Set((i.docs||[]).map(f=>CTN[f.t||"k"]))].join(", ")]})}),[5,7,9]);
 add("Cơ hội",["Khách hàng","Liên hệ","Cơ hội","Nền tảng","Loại hình","Giai đoạn","Giá trị (đ)","Xác suất (%)","Giá trị trọng số (đ)","Dự kiến chốt","Nguồn","Bước tiếp theo","Hạn bước tiếp","Phụ trách","Ngày tạo","Ghi chú"],
  DB.opps.map(o=>{const p=oppProb(o);return[aname(o.accountId)||o.prospect,o.contact,o.title,o.platform,KIND_VI[o.kind]||o.kind,ST[o.stage]?.l||o.stage,+o.value||0,p,Math.round((+o.value||0)*p/100),D(o.closeDate),o.source,o.nextStep,D(o.nextDue),o.owner,D(o.createdAt),o.notes]}),[6,8]);
 add("Log tiếp cận",["Khách hàng","Cơ hội","Ngày","Kênh","Nội dung","Bước tiếp theo","Hạn"],DB.opps.flatMap(o=>(o.acts||[]).map(a=>[aname(o.accountId)||o.prospect,o.title,D(a.date),a.channel,a.content,a.next,D(a.nextDue)])));
 add("Công việc",["Loại","Tiêu đề","Account","Văn bản","Ngày","Giờ","Thời lượng (phút)","Địa điểm","Người tham dự","Ưu tiên","Trạng thái","Checklist","Ghi chú"],
  DB.tasks.map(t=>[t.type==="meet"?"Cuộc họp":"Công việc",t.title,aname(t.accountId),dcode(t.docId),D(t.date),t.time,t.type==="meet"?+t.dur||"":"",t.location,t.attendees,{high:"Cao",low:"Thấp"}[t.prio]||"Bình thường",t.done?"Đã xong":t.date&&t.date<TODAY?"Quá hạn":"Chưa xong",(t.sub||[]).length?`${t.sub.filter(s=>s.done).length}/${t.sub.length}`:"",t.notes]));
 const LC=Object.fromEntries(LCATS),LS=Object.fromEntries(LSTATUS);
 add("Chi phí",["Ngày","Loại","Số tiền (đ)","Account","Mô tả","Thanh toán","Hoàn ứng","Số chứng từ"],DB.logs.map(l=>[D(l.date),LC[l.cat]||l.cat,+l.amount||0,aname(l.accountId),l.desc,l.pay,LS[l.status]||l.status,(l.files||[]).length]),[2]);
 X.writeFile(wb,`ARON-DuLieu-${TODAY}.xlsx`,{compression:true});toast("Đã xuất file Excel");
}

/* ---------- Xóa toàn bộ / nạp dữ liệu mẫu ---------- */
function wipeModal(){
 if(!canWipe())return toast("Chỉ quản trị viên mới xóa được toàn bộ dữ liệu",3500);
 openModal(`<h3>Xóa toàn bộ dữ liệu?</h3><p>Sẽ xóa <b>${DB.accounts.length}</b> account, <b>${DB.docs.length}</b> văn bản, <b>${DB.opps.length}</b> cơ hội, <b>${DB.tasks.length}</b> công việc và <b>${DB.logs.length}</b> chi phí. Cài đặt nhắc việc được giữ lại.${Store.mode==="supabase"?" Mọi người dùng chung database sẽ thấy dữ liệu trống.":""}</p>
 <label class="rck1"><input type="checkbox" id="wbk" checked> Tải file sao lưu (JSON + Excel) về máy trước khi xóa</label>
 <div class="f" style="margin-top:12px"><label for="wtx">Gõ <b>XOA</b> để xác nhận</label><input id="wtx" autocomplete="off" placeholder="XOA"></div>
 <div class="mrow"><button class="btn" id="mno">Hủy</button><button class="btn dan" id="mok" disabled>${IC_DEL}Xóa toàn bộ</button></div>`);
 const ok=$("#mok");$("#mno").onclick=closeModal;
 $("#wtx").oninput=e=>ok.disabled=e.target.value.trim().toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g,"")!=="XOA";
 ok.onclick=async()=>{ok.disabled=true;if($("#wbk").checked){exportJSON();try{await exportExcel()}catch(e){}}
  DB=normalize({settings:DB.settings});UI.acc="ALL";lsSet("aron_acc","ALL");closeModal();commit();toast("Đã xóa toàn bộ dữ liệu",3000)};
}
function loadDemo(){
 if(!canWipe())return toast("Chỉ quản trị viên mới nạp được dữ liệu mẫu",3500);
 confirmBox("Nạp dữ liệu mẫu?",`Dữ liệu hiện tại (${DB.accounts.length} account, ${DB.docs.length} văn bản) sẽ được thay bằng bộ dữ liệu mẫu để thử chức năng. App tải file sao lưu JSON về máy trước khi thay.`,"Nạp dữ liệu mẫu",async()=>{
  try{if(!window.DEMO_DATA)await loadScript("demo.js?v=9")}catch(e){return toast("Không tải được dữ liệu mẫu")}
  if(DB.accounts.length||DB.docs.length)exportJSON();
  DB=normalize(Object.assign(JSON.parse(JSON.stringify(window.DEMO_DATA)),{settings:Object.assign({},DB.settings,{notifyTo:DB.settings.notifyTo||window.DEMO_DATA.settings.notifyTo})}));
  UI.acc="ALL";lsSet("aron_acc","ALL");closeModal();commit();toast(`Đã nạp ${DB.accounts.length} account, ${DB.docs.length} văn bản, ${DB.opps.length} cơ hội`,3500)});
}

/* ---------- Báo cáo: thông số ---------- */
const RP={type:"both",preset:"year",from:"",to:"",acc:"ALL",fmt:"pdf",drafts:true,pipe:true};
function rpDates(){const out=[];DB.docs.forEach(d=>{[d.signDate,d.effectiveDate,d.deadline,d.endDate].forEach(x=>x&&out.push(x));installments(d).forEach(i=>{i.due&&out.push(i.due);i.paidDate&&out.push(i.paidDate)})});DB.opps.forEach(o=>o.closeDate&&out.push(o.closeDate));return out.sort()}
function rpPreset(k){
 const y=+TODAY.slice(0,4),m=+TODAY.slice(5,7),m1=TODAY.slice(0,8)+"01";
 if(k==="month")return[m1,addDays(addMonths(m1,1),-1)];
 if(k==="quarter"){const s=`${y}-${p2(Math.floor((m-1)/3)*3+1)}-01`;return[s,addDays(addMonths(s,3),-1)]}
 if(k==="last")return[`${y-1}-01-01`,`${y-1}-12-31`];
 if(k==="12m")return[addDays(addMonths(TODAY,-12),1),TODAY];
 if(k==="all"){const ds=rpDates();return[ds[0]||TODAY,ds[ds.length-1]>TODAY?ds[ds.length-1]:TODAY]}
 return[`${y}-01-01`,`${y}-12-31`];
}
function reportModal(){
 if(!RP.from)[RP.from,RP.to]=rpPreset(RP.preset);
 RP.acc=UI.acc!=="ALL"&&accById(UI.acc)?UI.acc:"ALL";
 const T=[["flow","Luồng văn bản","Trạng thái từng loại HĐ, Phụ lục, CR; mốc ký, hết hạn, deadline trong kỳ"],["sales","Doanh số & doanh thu","Ký mới, đã thu, kế hoạch thu, công nợ quá hạn, pipeline"],["both","Cả hai","Báo cáo tổng hợp đầy đủ"]];
 const P=[["month","Tháng này"],["quarter","Quý này"],["year","Năm nay"],["12m","12 tháng gần nhất"],["last","Năm trước"],["all","Toàn bộ"]];
 openModal(`<h3>${IC_REP} Xuất báo cáo</h3><p>Chọn loại báo cáo, khoảng thời gian, phạm vi và định dạng file.</p>
 <div class="rlbl">Loại báo cáo</div><div class="rtype" id="rtype">${T.map(([k,l,d])=>`<button class="ropt" data-t="${k}"><b>${l}</b><span>${d}</span></button>`).join("")}</div>
 <div class="rlbl">Khoảng thời gian</div><div class="chips" id="rpre">${P.map(([k,l])=>`<button class="chip" data-p="${k}">${l}</button>`).join("")}</div>
 <div class="fg" style="margin-top:10px"><div class="f"><label for="rfrom">Từ ngày</label><input type="date" id="rfrom" value="${RP.from}"></div><div class="f"><label for="rto">Đến ngày</label><input type="date" id="rto" value="${RP.to}"></div></div>
 <div class="fg" style="margin-top:10px"><div class="f"><label for="racc">Phạm vi</label><select id="racc">${accOptions(RP.acc,true)}</select></div><div class="f"><label>Định dạng</label><div class="seg rseg" id="rfmt"><button data-f="pdf">PDF</button><button data-f="docx">Word (.docx)</button></div></div></div>
 <div class="rck"><label><input type="checkbox" id="rdr" ${RP.drafts?"checked":""}> Kèm văn bản nháp</label><label><input type="checkbox" id="rpi" ${RP.pipe?"checked":""}> Kèm pipeline cơ hội bán hàng</label></div>
 <div class="mrow rfoot"><button class="btn ghost sm" id="rxls">${IC_XLS}Xuất toàn bộ dữ liệu ra Excel</button><div class="sp"></div><button class="btn" id="mno">Hủy</button><button class="btn" id="rprev">Xem trước</button><button class="btn org" id="rgo">${IC_REP}Xuất file</button></div>`,true);
 const sync=()=>{$$("#rtype .ropt").forEach(b=>b.classList.toggle("on",b.dataset.t===RP.type));$$("#rpre .chip").forEach(b=>b.classList.toggle("on",b.dataset.p===RP.preset));$$("#rfmt button").forEach(b=>b.classList.toggle("on",b.dataset.f===RP.fmt));$("#rfrom").value=RP.from;$("#rto").value=RP.to;$("#rpi").closest("label").style.display=RP.type==="flow"?"none":"";$("#rdr").closest("label").style.display=RP.type==="sales"?"none":""};
 $$("#rtype .ropt").forEach(b=>b.onclick=()=>{RP.type=b.dataset.t;sync()});
 $$("#rpre .chip").forEach(b=>b.onclick=()=>{RP.preset=b.dataset.p;[RP.from,RP.to]=rpPreset(RP.preset);sync()});
 $$("#rfmt button").forEach(b=>b.onclick=()=>{RP.fmt=b.dataset.f;sync()});
 ["rfrom","rto"].forEach(id=>$("#"+id).onchange=e=>{RP[id==="rfrom"?"from":"to"]=e.target.value;RP.preset="custom";sync()});
 $("#racc").onchange=e=>RP.acc=e.target.value;$("#rdr").onchange=e=>RP.drafts=e.target.checked;$("#rpi").onchange=e=>RP.pipe=e.target.checked;
 $("#mno").onclick=closeModal;$("#rxls").onclick=exportExcel;
 const run=async(btn,preview)=>{
  if(!RP.from||!RP.to||RP.from>RP.to)return toast("Khoảng thời gian chưa hợp lệ");
  const old=btn.innerHTML;btn.disabled=true;btn.textContent="Đang tạo…";
  try{const M=await rpModel(Object.assign({},RP));
   if(preview||RP.fmt==="pdf"){await needLib("pdf");const pdf=pdfMake.createPdf(rpPdf(M));
    if(preview){pdf.getBlob(b=>{const u=URL.createObjectURL(b);openModal(`<h3>Xem trước báo cáo</h3><p style="margin:2px 0 8px">${esc(M.title)} · ${esc(M.period)}</p><iframe title="Xem trước báo cáo" src="${u}#view=FitH" style="width:100%;height:70vh;border:1px solid var(--line2);border-radius:12px;background:#f2f3f8"></iframe><div class="mrow"><button class="btn" id="rback">Quay lại</button><button class="btn org" id="rdl">Tải PDF</button></div>`,true);$("#rback").onclick=reportModal;$("#rdl").onclick=()=>saveBlob(b,M.file+".pdf")});return}
    pdf.download(M.file+".pdf")}
   else{await needLib("docx");saveBlob(await window.docx.Packer.toBlob(await rpDocx(M)),M.file+".docx")}
   toast("Đã xuất báo cáo");closeModal();
  }catch(e){console.error(e);toast("Chưa xuất được báo cáo: "+(e.message||e),4500)}
  finally{if(document.body.contains(btn)){btn.disabled=false;btn.innerHTML=old}}
 };
 $("#rgo").onclick=e=>run(e.currentTarget,false);$("#rprev").onclick=e=>run(e.currentTarget,true);
 sync();
}

/* ---------- Báo cáo: số liệu ---------- */
const imgCache={};
function imgData(src){if(!imgCache[src])imgCache[src]=new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext("2d").drawImage(im,0,0);res({url:c.toDataURL("image/png"),w:im.naturalWidth,h:im.naturalHeight})};im.onerror=()=>{delete imgCache[src];rej(new Error("không tải được "+src))};im.src=src});return imgCache[src]}
function svgPng(svg,W,H,scale=3){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=W*scale;c.height=H*scale;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/png"))};im.onerror=()=>rej(new Error("không vẽ được biểu đồ"));im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)})}
function rpChartSVG(groups,series,W=1000,H=320){
 const P={l:70,r:12,t:14,b:34},iw=W-P.l-P.r,ih=H-P.t-P.b,max=Math.max(1,...groups.flatMap(g=>g.vals)),step=niceStep(max),top=Math.ceil(max/step)*step;
 const gw=iw/Math.max(1,groups.length),bw=Math.max(8,Math.min(34,(gw-14)/series.length-3));
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, Helvetica, sans-serif">`;
 for(let v=0;v<=top+1e-6;v+=step){const y=P.t+ih-ih*v/top;s+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}" stroke="${v?"#E6E7F0":"#B9BACB"}" stroke-width="1"/><text x="${P.l-8}" y="${y+4}" text-anchor="end" font-size="12" fill="#6B6A85">${esc(short(v))}</text>`}
 groups.forEach((g,i)=>{const cx=P.l+gw*i+gw/2,tw=series.length*(bw+3)-3;g.vals.forEach((v,j)=>{const bh=ih*v/top,x=cx-tw/2+j*(bw+3),y=P.t+ih-bh;if(v>0)s+=`<path d="${roundTop(x,y,bw,bh)}" fill="${series[j].color}"/>`});s+=`<text x="${cx}" y="${H-12}" text-anchor="middle" font-size="12" fill="#3D3C55">${esc(g.label)}</text>`});
 return s+"</svg>";
}
async function rpModel(o){
 const asOf=o.to<TODAY?o.to:TODAY,R=+DB.settings.remindDays||45,inR=s=>!!s&&s>=o.from&&s<=o.to;
 const accs=accSorted().filter(a=>o.acc==="ALL"||a.id===o.acc),ids=new Set(accs.map(a=>a.id)),one=o.acc!=="ALL"?accs[0]:null;
 const all=DB.docs.filter(d=>ids.has(d.accountId)),byId=Object.fromEntries(DB.docs.map(d=>[d.id,d]));
 const isLive=d=>!d.draft&&d.status!=="Cancelled",signD=d=>d.signDate||d.effectiveDate||"";
 const paidAt=i=>!i.paidDate||i.paidDate<=asOf?i.paid:0;
 const mon=d=>{const ins=installments(d);let paid=0,od=0;ins.forEach(i=>{const p=paidAt(i);paid+=p;if(i.due&&i.due<asOf&&i.amount-p>0)od+=i.amount-p});const v=docValue(d);return{v,paid,remain:Math.max(0,v-paid),od}};
 const cell=(x,e)=>Object.assign({x},e||{});
 const typeTx=d=>(TSHORT[d.type]||d.type)+(d.draft?" · nháp":"");
 const stTx=d=>d.draft?cell("Nháp",{c:RC.mute}):cell(STATUS_VI[d.status]||d.status,{c:ST_COLOR[d.status]||RC.ink});
 const TT={flow:"Báo cáo luồng văn bản",sales:"Báo cáo doanh số & doanh thu",both:"Báo cáo luồng văn bản & doanh số"};
 const period=(o.preset==="all"?"Toàn bộ · ":"")+`${dmy(o.from)} – ${dmy(o.to)}`;
 const logo=await imgData("logo.png");
 const M={title:TT[o.type],period,logo,by:Store.name||Store.user?.email||"Khổng Long",blocks:[],
  file:`ARON-BaoCao-${{flow:"LuongVanBan",sales:"DoanhSo",both:"TongHop"}[o.type]}-${one?one.id+"-":""}${o.from.replace(/-/g,"")}-${o.to.replace(/-/g,"")}`,
  meta:[["Kỳ báo cáo",period],["Phạm vi",one?`${one.id} · ${one.name}`:`Toàn bộ ${accs.length} accounts`],["Số liệu tính đến",dmy(asOf)],["Người lập",Store.name||Store.user?.email||"Khổng Long"]]};
 let sec=0;const B=b=>M.blocks.push(b),H=t=>B({t:"h",n:p2(++sec),text:t});
 const kv=n=>cell(fmt(n),{a:"r"}),kvR=n=>cell(n?fmt(n):"–",{a:"r",c:n?RC.red:RC.mute});
 /* ===== luồng văn bản ===== */
 if(o.type!=="sales"){
  const span=d=>{const s=signD(d);let e=effectiveEnd(d)||d.endDate||"";if(!e){const ds=[d.deadline,...installments(d).flatMap(i=>[i.due,i.paidDate])].filter(Boolean).sort();e=["Completed","Cancelled"].includes(d.status)?(ds.pop()||s):"9999-12-31"}return[s,e]};
  const touch=d=>{if(d.draft)return o.drafts;const[s,e]=span(d);return(s&&s<=o.to&&e>=o.from)||[d.signDate,d.effectiveDate,d.deadline,d.endDate,...installments(d).flatMap(i=>[i.due,i.paidDate])].some(inR)};
  const F=all.filter(touch),ND=F.filter(d=>!d.draft),dr=F.filter(d=>d.draft);
  const cnt=t=>ND.filter(d=>d.type===t).length;
  const active=ND.filter(d=>{if(d.status==="Cancelled")return false;const s=signD(d),e=effectiveEnd(d)||d.endDate;return s&&s<=asOf&&(e?e>=asOf:d.status!=="Completed")});
  const soon=ND.filter(d=>{if(!isLive(d))return false;const e=effectiveEnd(d);return e&&e>=asOf&&daysBetween(e,asOf)<=R});
  const late=ND.filter(d=>isLive(d)&&d.deadline&&d.deadline<asOf&&!["Completed","GoLive"].includes(d.status));
  const signed=ND.filter(d=>inR(d.signDate));
  H("Tổng quan luồng văn bản");
  B({t:"kpis",items:[{l:"VĂN BẢN TRONG KỲ",v:String(F.length),s:`${cnt("Contract")} HĐ · ${cnt("Appendix")} PL · ${cnt("CR (FOC)")} CR · ${dr.length} nháp`},{l:"KÝ MỚI TRONG KỲ",v:String(signed.length),s:"Giá trị "+short(signed.reduce((a,d)=>a+docValue(d),0))},{l:"ĐANG HIỆU LỰC",v:String(active.length),s:"Tại ngày "+dmy(asOf)},
   {l:`SẮP HẾT HẠN (≤ ${R} NGÀY)`,v:String(soon.length),s:soon.length?"Cần chuẩn bị gia hạn":"Không có",tone:soon.length?RC.amber:null},{l:"TRỄ DEADLINE",v:String(late.length),s:late.length?"Chưa hoàn tất đúng hạn":"Không có",tone:late.length?RC.red:null},{l:"BẢN NHÁP",v:String(dr.length),s:"Giá trị "+short(dr.reduce((a,d)=>a+docValue(d),0))}]});
  const stc=STATUSES.filter(s=>ND.some(d=>d.status===s));
  const row=(l,ds)=>[cell(l,{b:1}),...stc.map(s=>{const n=ds.filter(d=>d.status===s).length;return cell(n||"–",{a:"c",c:n?RC.ink:RC.mute})}),cell(ds.length,{a:"c",b:1}),kv(ds.reduce((a,d)=>a+docValue(d),0))];
  B({t:"sub",text:"Trạng thái theo loại văn bản"});
  B({t:"table",cols:[{h:"Loại văn bản",w:20},...stc.map(s=>({h:STATUS_VI[s],w:Math.max(7,62/Math.max(1,stc.length)),a:"c"})),{h:"Tổng",w:7,a:"c"},{h:"Giá trị (đ)",w:15,a:"r"}].map((c,i,a)=>i===0?Object.assign(c,{w:100-a.slice(1).reduce((s,x)=>s+x.w,0)}):c),
   rows:[...TYPES.map(([t,l])=>row(l,ND.filter(d=>d.type===t))),...(dr.length?[row("Bản nháp (chưa ký)",[]).map((c,i)=>i===0?c:i<=stc.length?cell("–",{a:"c",c:RC.mute}):i===stc.length+1?cell(dr.length,{a:"c",b:1}):kv(dr.reduce((a,d)=>a+docValue(d),0)))]:[])],
   foot:[cell("Tổng cộng"),...stc.map(s=>cell(ND.filter(d=>d.status===s).length||"–",{a:"c"})),cell(F.length,{a:"c"}),kv(F.reduce((a,d)=>a+docValue(d),0))]});
  H("Chi tiết luồng văn bản theo account");
  if(!F.length)B({t:"p",text:"Không có văn bản nào phát sinh hoặc còn hiệu lực trong kỳ."});
  else{const rows=[];const doc=(d,ind)=>{const m=mon(d),[s,e]=span(d);rows.push([cell(d.code||d.name,{b:d.type==="Contract",sub:d.code?d.name:"",i:ind?1:0}),cell(typeTx(d)),cell(dmy(d.signDate),{a:"c"}),cell((()=>{const st=d.effectiveDate||d.signDate,en=e&&e<"9999"?e:"";return st&&en?`${dmy(st)} – ${dmy(en)}`:st?"Từ "+dmy(st):en?"Đến "+dmy(en):"—"})(),{a:"c"}),stTx(d),cell(d.type==="CR (FOC)"?"FOC":fmt(m.v),{a:"r"}),cell(m.paid?fmt(m.paid):"–",{a:"r",c:m.paid?RC.ink:RC.mute}),cell(m.remain?fmt(m.remain):"–",{a:"r",c:m.od?RC.red:m.remain?RC.ink:RC.mute})])};
   accs.forEach(a=>{const ds=F.filter(d=>d.accountId===a.id);if(!ds.length)return;rows.push({g:`${a.id} · ${a.name}`,r:`${a.key?"Key account · ":""}${ds.length} văn bản`});
    const ord=(x,y)=>(signD(x)||"9999").localeCompare(signD(y)||"9999");const set=new Set(ds.map(d=>d.id));
    ds.filter(d=>d.type==="Contract").sort(ord).forEach(c=>{doc(c,0);ds.filter(d=>d.parentId===c.id&&d.type!=="Contract").sort(ord).forEach(ch=>doc(ch,1))});
    ds.filter(d=>d.type!=="Contract"&&!(d.parentId&&set.has(d.parentId)&&byId[d.parentId]?.type==="Contract")).sort(ord).forEach(d=>{doc(d,0);const p=byId[d.parentId];if(p)rows[rows.length-1][0].sub=(rows[rows.length-1][0].sub?rows[rows.length-1][0].sub+" · ":"")+"Thuộc "+(p.code||p.name)})});
   B({t:"table",small:1,cols:[{h:"Văn bản",w:27},{h:"Loại",w:9,fit:1},{h:"Ngày ký",w:9,a:"c"},{h:"Hiệu lực – Kết thúc",w:15,a:"c",wrap:1},{h:"Trạng thái",w:10,fit:1},{h:"Giá trị (đ)",w:10,a:"r"},{h:"Đã thu (đ)",w:10,a:"r"},{h:"Còn lại (đ)",w:10,a:"r"}],rows,
    foot:(()=>{const t=F.filter(isLive).reduce((s,d)=>{const m=mon(d);s.v+=m.v;s.p+=m.paid;s.r+=m.remain;return s},{v:0,p:0,r:0});return[cell(`Tổng (không gồm nháp, văn bản hủy)`,{span:5}),kv(t.v),kv(t.p),kv(t.r)]})()})}
  const ev=[];F.filter(d=>!d.draft).forEach(d=>{const a=d.accountId,c=d.code||d.name;
   if(inR(d.signDate))ev.push([d.signDate,a,c,({Contract:"Ký hợp đồng",Appendix:"Ký phụ lục","CR (FOC)":"Ký CR miễn phí"}[d.type]||"Ký"),docValue(d)?fmt(docValue(d)):"",cell(STATUS_VI[d.status]||"",{c:ST_COLOR[d.status]})]);
   const e=effectiveEnd(d)||d.endDate;if(inR(e))ev.push([e,a,c,renewMonths(d.renewal)?"Đến kỳ gia hạn":"Hết hạn","",cell(d.status==="Cancelled"?"Đã hủy":e<asOf?"Đã qua":"Sắp tới",{c:e<asOf?RC.mute:RC.amber})]);
   if(inR(d.deadline))ev.push([d.deadline,a,c,"Deadline triển khai","",d.status==="Completed"?cell("Đã hoàn tất",{c:RC.green}):d.status==="GoLive"?cell("Đã go-live",{c:RC.green}):d.deadline<asOf?cell("Trễ hạn",{c:RC.red}):cell("Đang làm",{c:RC.navy})]);
   installments(d).forEach(i=>{if(!inR(i.due)||!i.amount)return;const p=paidAt(i),left=i.amount-p;ev.push([i.due,a,c,`Đến hạn thu kỳ ${i.k}`,fmt(i.amount),left<=0?cell("Đã thu đủ",{c:RC.green}):i.due<asOf?cell(`Quá hạn, còn ${short(left)}`,{c:RC.red}):cell(p?`Đã thu ${short(p)}`:"Chưa đến hạn",{c:RC.navy})])})});
  ev.sort((x,y)=>x[0].localeCompare(y[0]));
  H("Mốc thời gian trong kỳ");
  if(!ev.length)B({t:"p",text:"Không có mốc ký, hết hạn, deadline hay kỳ thanh toán nào trong kỳ."});
  else{B({t:"table",small:1,cols:[{h:"Ngày",w:10,a:"c"},{h:"Account",w:10,fit:1},{h:"Văn bản",w:26},{h:"Mốc",w:20},{h:"Giá trị (đ)",w:13,a:"r"},{h:"Tình trạng",w:21}],rows:ev.slice(0,160).map(x=>[cell(dmy(x[0]),{a:"c"}),cell(x[1],{b:1}),x[2],x[3],cell(x[4],{a:"r"}),x[5]])});if(ev.length>160)B({t:"note",text:`Hiển thị 160/${ev.length} mốc đầu tiên. Thu hẹp khoảng thời gian để xem đủ.`})}
  const al=[];soon.forEach(d=>al.push([d.accountId,d.code||d.name,cell("Sắp hết hạn",{c:RC.amber,b:1}),dmy(effectiveEnd(d)),`Còn ${daysBetween(effectiveEnd(d),asOf)} ngày`]));
  late.forEach(d=>al.push([d.accountId,d.code||d.name,cell("Trễ deadline",{c:RC.red,b:1}),dmy(d.deadline),`Trễ ${daysBetween(asOf,d.deadline)} ngày · ${STATUS_VI[d.status]||d.status}`]));
  if(al.length){H("Cảnh báo cần xử lý");B({t:"table",cols:[{h:"Account",w:12,fit:1},{h:"Văn bản",w:30},{h:"Cảnh báo",w:16,fit:1},{h:"Ngày",w:12,a:"c"},{h:"Chi tiết",w:30}],rows:al.map(x=>[cell(x[0],{b:1}),x[1],x[2],cell(x[3],{a:"c"}),x[4]])})}
 }
 /* ===== doanh số & doanh thu ===== */
 if(o.type!=="flow"){
  const L=all.filter(isLive),ND=all.filter(d=>!d.draft);
  const signed=L.filter(d=>inR(signD(d)));
  let coll=0,plan=0,planLeft=0;ND.forEach(d=>installments(d).forEach(i=>{if(i.paid&&inR(i.paidDate))coll+=i.paid;if(isLive(d)&&inR(i.due)){plan+=i.amount;planLeft+=Math.max(0,i.amount-paidAt(i))}}));
  const tot=L.filter(d=>signD(d)&&signD(d)<=asOf).reduce((s,d)=>{const m=mon(d);s.v+=m.v;s.p+=m.paid;s.r+=m.remain;s.od+=m.od;return s},{v:0,p:0,r:0,od:0});
  const sv=signed.reduce((a,d)=>a+docValue(d),0);
  H("Tổng quan doanh số & doanh thu");
  B({t:"kpis",items:[{l:"DOANH SỐ KÝ TRONG KỲ",v:short(sv),s:`${signed.length} văn bản · ${fmt(sv)} đ`},{l:"DOANH THU ĐÃ THU TRONG KỲ",v:short(coll),s:fmt(coll)+" đ",tone:RC.green},{l:"KẾ HOẠCH THU TRONG KỲ",v:short(plan),s:plan?`Đã thu ${Math.round((plan-planLeft)/plan*100)}% · còn ${short(planLeft)}`:"Không có kỳ đến hạn"},
   {l:"CÒN PHẢI THU",v:short(tot.r),s:`Tại ${dmy(asOf)} · đã thu ${tot.v?Math.round(tot.p/tot.v*100):0}% giá trị`},{l:"QUÁ HẠN THU",v:short(tot.od),s:tot.od?"Cần nhắc thanh toán":"Không có",tone:tot.od?RC.red:null},{l:"TỔNG GIÁ TRỊ HỢP ĐỒNG",v:short(tot.v),s:"Văn bản hiệu lực, lũy kế"}]});
  const months=(+o.to.slice(0,4)-+o.from.slice(0,4))*12+(+o.to.slice(5,7)-+o.from.slice(5,7))+1,gran=months<=13?"m":months<=40?"q":"y";
  const bk=s=>gran==="m"?s.slice(0,7):gran==="q"?s.slice(0,4)+"-Q"+(Math.floor((+s.slice(5,7)-1)/3)+1):s.slice(0,4);
  const lab=k=>gran==="m"?`T${+k.slice(5,7)}/${k.slice(0,4)}`:gran==="q"?`${k.slice(5)}/${k.slice(0,4)}`:k;
  const keys=[];for(let d=o.from.slice(0,8)+"01";d<=o.to;d=addMonths(d,1)){const k=bk(d);if(!keys.includes(k))keys.push(k)}
  const agg=Object.fromEntries(keys.map(k=>[k,{n:0,s:0,c:0,p:0,l:0}]));
  signed.forEach(d=>{const a=agg[bk(signD(d))];if(a){a.n++;a.s+=docValue(d)}});
  ND.forEach(d=>installments(d).forEach(i=>{if(i.paid&&inR(i.paidDate)){const a=agg[bk(i.paidDate)];if(a)a.c+=i.paid}if(isLive(d)&&inR(i.due)){const a=agg[bk(i.due)];if(a){a.p+=i.amount;a.l+=Math.max(0,i.amount-paidAt(i))}}}));
  H(`Doanh số & doanh thu theo ${gran==="m"?"tháng":gran==="q"?"quý":"năm"}`);
  if(keys.some(k=>agg[k].s||agg[k].c)){const ser=[{name:"Doanh số ký",color:RC.s1},{name:"Doanh thu đã thu",color:RC.s2}];const W=1000,Hh=300;B({t:"chart",png:await svgPng(rpChartSVG(keys.map(k=>({label:lab(k).replace(/^T(\d+)\/\d{2}(\d{2})$/,"T$1/$2"),vals:[agg[k].s,agg[k].c]})),ser,W,Hh),W,Hh),ratio:Hh/W,legend:ser.map(s=>[s.name,s.color])})}
  B({t:"table",cols:[{h:"Kỳ",w:14},{h:"Số VB ký",w:10,a:"c"},{h:"Doanh số ký (đ)",w:19,a:"r"},{h:"Doanh thu đã thu (đ)",w:19,a:"r"},{h:"Kế hoạch thu (đ)",w:19,a:"r"},{h:"Kế hoạch còn lại (đ)",w:19,a:"r"}],
   rows:keys.map(k=>{const a=agg[k];return[cell(lab(k),{b:1}),cell(a.n||"–",{a:"c",c:a.n?RC.ink:RC.mute}),kv(a.s),kv(a.c),kv(a.p),kvR(a.l)]}),
   foot:[cell("Tổng"),cell(signed.length,{a:"c"}),kv(sv),kv(coll),kv(plan),kv(planLeft)]});
  H("Doanh số & công nợ theo account");
  B({t:"table",cols:[{h:"Account",w:19},{h:"Ký trong kỳ (đ)",w:13,a:"r"},{h:"Thu trong kỳ (đ)",w:13,a:"r"},{h:"Giá trị HĐ lũy kế (đ)",w:14,a:"r"},{h:"Đã thu lũy kế (đ)",w:13,a:"r"},{h:"Còn phải thu (đ)",w:12,a:"r"},{h:"Quá hạn (đ)",w:10,a:"r"},{h:"% thu",w:6,a:"r"}],
   rows:accs.map(a=>{const ds=L.filter(d=>d.accountId===a.id);const s=ds.filter(d=>inR(signD(d))).reduce((x,d)=>x+docValue(d),0);let c=0;ND.filter(d=>d.accountId===a.id).forEach(d=>installments(d).forEach(i=>{if(i.paid&&inR(i.paidDate))c+=i.paid}));const t=ds.filter(d=>signD(d)&&signD(d)<=asOf).reduce((x,d)=>{const m=mon(d);x.v+=m.v;x.p+=m.paid;x.r+=m.remain;x.od+=m.od;return x},{v:0,p:0,r:0,od:0});return{a,s,c,t}}).filter(x=>x.s||x.c||x.t.v).map(({a,s,c,t})=>[cell(a.id,{b:1,sub:a.name+(a.key?" · Key account":"")}),kv(s),kv(c),kv(t.v),kv(t.p),kv(t.r),kvR(t.od),cell(t.v?Math.round(t.p/t.v*100)+"%":"–",{a:"r"})]),
   foot:[cell("Tổng"),kv(sv),kv(coll),kv(tot.v),kv(tot.p),kv(tot.r),kv(tot.od),cell(tot.v?Math.round(tot.p/tot.v*100)+"%":"–",{a:"r"})]});
  const kinds=KINDS.map(k=>{const ds=signed.filter(d=>d.kind===k);let c=0;ND.filter(d=>d.kind===k).forEach(d=>installments(d).forEach(i=>{if(i.paid&&inR(i.paidDate))c+=i.paid}));return[k,ds.length,ds.reduce((a,d)=>a+docValue(d),0),c]}).filter(x=>x[1]||x[3]);
  if(kinds.length){B({t:"sub",text:"Theo loại hình dịch vụ"});B({t:"table",cols:[{h:"Loại hình",w:34},{h:"Số VB ký",w:14,a:"c"},{h:"Doanh số ký (đ)",w:26,a:"r"},{h:"Doanh thu đã thu (đ)",w:26,a:"r"}],rows:kinds.map(([k,n,s,c])=>[cell(KIND_VI[k]||k,{b:1}),cell(n||"–",{a:"c"}),kv(s),kv(c)])})}
  const od=[],nx=[],lim=addDays(asOf,90);
  L.forEach(d=>installments(d).forEach(i=>{const left=i.amount-paidAt(i);if(left<=0||!i.due)return;if(i.due<asOf)od.push([d,i,left]);else if(i.due<=lim)nx.push([d,i,left])}));
  H("Công nợ quá hạn");
  if(!od.length)B({t:"p",text:`Không có khoản quá hạn tại ngày ${dmy(asOf)}.`});
  else B({t:"table",cols:[{h:"Account",w:12,fit:1},{h:"Văn bản",w:32},{h:"Kỳ",w:6,a:"c"},{h:"Hạn thu",w:12,a:"c"},{h:"Số ngày quá hạn",w:16,a:"c"},{h:"Còn phải thu (đ)",w:22,a:"r"}],
   rows:od.sort((x,y)=>x[1].due.localeCompare(y[1].due)).map(([d,i,left])=>[cell(d.accountId,{b:1}),cell(d.code||d.name,{sub:d.code?d.name:""}),cell(i.k,{a:"c"}),cell(dmy(i.due),{a:"c"}),cell(daysBetween(asOf,i.due)+" ngày",{a:"c",c:RC.red}),cell(fmt(left),{a:"r",b:1,c:RC.red})]),foot:[cell("Tổng quá hạn",{span:5}),kv(od.reduce((a,x)=>a+x[2],0))]});
  if(nx.length){B({t:"sub",text:`Kế hoạch thu 90 ngày tiếp theo (đến ${dmy(lim)})`});B({t:"table",cols:[{h:"Account",w:12,fit:1},{h:"Văn bản",w:40},{h:"Kỳ",w:8,a:"c"},{h:"Hạn thu",w:16,a:"c"},{h:"Số tiền (đ)",w:24,a:"r"}],rows:nx.sort((x,y)=>x[1].due.localeCompare(y[1].due)).map(([d,i,left])=>[cell(d.accountId,{b:1}),cell(d.code||d.name,{sub:d.code?d.name:""}),cell(i.k,{a:"c"}),cell(dmy(i.due),{a:"c"}),kv(left)]),foot:[cell("Tổng",{span:4}),kv(nx.reduce((a,x)=>a+x[2],0))]})}
  const ops=DB.opps.filter(x=>o.acc==="ALL"||x.accountId===o.acc);
  if(o.pipe&&ops.length){
   const open=ops.filter(x=>!["won","hold"].includes(x.stage)),hold=ops.filter(x=>x.stage==="hold"),won=ops.filter(x=>x.stage==="won"&&inR(x.closeDate));
   const ov=open.reduce((a,x)=>a+(+x.value||0),0),ow=open.reduce((a,x)=>a+(+x.value||0)*oppProb(x)/100,0),wv=won.reduce((a,x)=>a+(+x.value||0),0);
   H("Pipeline cơ hội bán hàng");
   B({t:"kpis",items:[{l:"CƠ HỘI ĐANG MỞ",v:String(open.length),s:"Giá trị "+short(ov)},{l:"PIPELINE CÓ TRỌNG SỐ",v:short(ow),s:"Giá trị × xác suất"},{l:"CHỐT · TRIỂN KHAI TRONG KỲ",v:String(won.length),s:won.length?short(wv):"Chưa có cơ hội chốt",tone:won.length?RC.green:null}]});
   B({t:"table",cols:[{h:"Giai đoạn",w:28},{h:"Số cơ hội",w:14,a:"c"},{h:"Giá trị (đ)",w:22,a:"r"},{h:"Xác suất TB",w:14,a:"c"},{h:"Giá trị trọng số (đ)",w:22,a:"r"}],
    rows:STAGES.filter(s=>!["won","hold"].includes(s[0])).map(([k,l])=>{const xs=open.filter(x=>x.stage===k),v=xs.reduce((a,x)=>a+(+x.value||0),0),w=xs.reduce((a,x)=>a+(+x.value||0)*oppProb(x)/100,0);return[cell(l,{b:1}),cell(xs.length||"–",{a:"c"}),kv(v),cell(xs.length?Math.round(xs.reduce((a,x)=>a+oppProb(x),0)/xs.length)+"%":"–",{a:"c"}),kv(w)]}).concat([[cell("Hoãn lại (không tính vào pipeline)",{b:1,c:RC.mute}),cell(hold.length||"–",{a:"c"}),kv(hold.reduce((a,x)=>a+(+x.value||0),0)),cell("–",{a:"c"}),kv(0)],[cell("Chốt · triển khai trong kỳ",{b:1,c:RC.green}),cell(won.length||"–",{a:"c"}),kv(wv),cell("100%",{a:"c"}),kv(wv)]]),
    foot:[cell("Tổng pipeline mở"),cell(open.length,{a:"c"}),kv(ov),cell("",{}),kv(Math.round(ow))]});
   if(open.length){B({t:"sub",text:"Cơ hội đang mở"});B({t:"table",small:1,cols:[{h:"Khách hàng",w:20},{h:"Cơ hội",w:24},{h:"Giai đoạn",w:12,fit:1,wrap:1},{h:"Giá trị (đ)",w:13,a:"r"},{h:"XS",w:5,a:"c"},{h:"Dự kiến chốt",w:10,a:"c"},{h:"Bước tiếp theo",w:16}],
    rows:open.sort((x,y)=>(+y.value||0)-(+x.value||0)).map(x=>{const a=accById(x.accountId);return[cell(a?a.id:x.prospect,{b:1,sub:a?"":"Khách mới"}),cell(x.title,{sub:x.contact}),cell(ST[x.stage]?.l||x.stage),kv(+x.value||0),cell(oppProb(x)+"%",{a:"c"}),cell(dmy(x.closeDate),{a:"c"}),cell(x.nextStep||"—",{sub:x.nextDue?"Hạn "+dmy(x.nextDue):"",c:x.nextDue&&x.nextDue<TODAY?RC.red:RC.ink})]})})}
  }
 }
 B({t:"note",text:`Ghi chú: Doanh số là giá trị văn bản đã ký (theo ngày ký) trong kỳ, không gồm CR miễn phí, bản nháp và văn bản hủy. Doanh thu là số tiền đã thu có ngày thu nằm trong kỳ. Công nợ và quá hạn tính tại ngày ${dmy(asOf)}. Đơn vị tiền tệ: đồng (VND).`});
 return M;
}

/* ---------- độ rộng cột theo nội dung ---------- */
function rpTw(t,fs,b){let w=0;for(const ch of String(t??"")){const c=ch.normalize("NFD")[0];w+=/[0-9]/.test(c)?.556:/[.,:;|' ]/.test(c)?.278:/[/()]/.test(c)?.36:/[A-Z]/.test(c)?.69:/[mwMW%]/.test(c)?.86:/[a-z]/.test(c)?.53:.6}return w*fs*(b?1.07:1)*1.04}
function rpCols(b,total,fs,pad,k=1){
 const tx=v=>v&&typeof v==="object"&&"x"in v?v.x:v,words=t=>String(t??"").split(/\s+/);
 const need=b.cols.map((c,i)=>{const lw=Math.max(...words(c.h).map(w=>rpTw(w,fs,1)));let m=Math.min(rpTw(c.h,fs,1),Math.max(lw,58));const one=v=>{const t=tx(v);m=Math.max(m,c.wrap?Math.max(...words(t).map(w=>rpTw(w,fs,v&&v.b))):rpTw(t,fs,v&&v.b))};
  b.rows.forEach(r=>{if(!r.g)one(r[i])});if(b.foot){let j=0;b.foot.forEach(v=>{const sp=v.span||1;if(sp===1&&j===i)one(Object.assign({b:1},v));j+=sp})}return m*k+pad+1});
 const auto=b.cols.map(c=>c.a==="r"||c.a==="c"||c.fit),flexMin=b.cols.map((c,i)=>auto[i]?0:Math.max(64,Math.min(need[i],110)));
 let aSum=need.reduce((s,x,i)=>s+(auto[i]?x:0),0);const fMin=flexMin.reduce((s,x)=>s+x,0);
 const sc=aSum+fMin>total?(total-fMin)/aSum:1;const W=b.cols.map((c,i)=>auto[i]?need[i]*sc:0);
 const rest=total-W.reduce((s,x)=>s+x,0),fw=b.cols.reduce((s,c,i)=>s+(auto[i]?0:c.w),0);
 b.cols.forEach((c,i)=>{if(!auto[i])W[i]=fw?rest*c.w/fw:0});
 if(!fw){const extra=rest/b.cols.length;W.forEach((x,i)=>W[i]=x+extra)}
 return W;
}

/* ---------- Báo cáo: PDF (pdfmake) ---------- */
function rpPdf(M){
 const W=515,c=[],txt=x=>x==null?"":String(x);
 const pc=(v,o={})=>{if(v&&typeof v==="object"&&"x"in v){const st=[{text:txt(v.x),bold:!!v.b,color:v.c||RC.ink,alignment:v.a==="r"?"right":v.a==="c"?"center":"left"}];if(v.sub)st.push({text:v.sub,fontSize:6.8,color:RC.mute,margin:[0,1,0,0],alignment:v.a==="r"?"right":"left"});return Object.assign({stack:st,margin:[v.i?10:0,0,0,0]},v.span?{colSpan:v.span}:{},o)}return Object.assign({text:txt(v)},o)};
 c.push({columns:[{image:M.logo.url,width:120,margin:[0,4,0,0]},{width:"*",stack:[{text:"BÁO CÁO NỘI BỘ",color:RC.org,bold:true,fontSize:8,characterSpacing:1.6,alignment:"right"},{text:M.title.toUpperCase(),color:RC.navy,bold:true,fontSize:16,alignment:"right",margin:[0,3,0,0]},{text:"[Sales x Account] Management",color:RC.mute,fontSize:8.5,alignment:"right",margin:[0,3,0,0]}]}]});
 c.push({canvas:[{type:"rect",x:0,y:0,w:W,h:2.6,color:RC.navy},{type:"rect",x:0,y:0,w:90,h:2.6,color:RC.org}],margin:[0,12,0,10]});
 c.push({table:{widths:["*","*","*","*"],body:[M.meta.map(([k,v])=>({stack:[{text:k.toUpperCase(),fontSize:6.8,bold:true,color:RC.mute,characterSpacing:.6},{text:v,fontSize:9,bold:true,color:RC.navy,margin:[0,2,0,0]}],fillColor:RC.soft}))]},layout:{hLineWidth:()=>0,vLineWidth:(i,n)=>i===0||i===n.table.widths.length?0:4,vLineColor:()=>"#fff",paddingLeft:()=>8,paddingRight:()=>8,paddingTop:()=>6,paddingBottom:()=>6},margin:[0,0,0,4]});
 const main=c;let hold=null;
 M.blocks.forEach((b,bi)=>{const c=[];
  if(b.t==="h"){c.push({text:[{text:b.n+"   ",color:RC.org},{text:b.text.toUpperCase(),color:RC.navy}],bold:true,fontSize:10.5,characterSpacing:.3,margin:[0,16,0,0],headlineLevel:1});c.push({canvas:[{type:"line",x1:0,y1:0,x2:W,y2:0,lineWidth:.6,lineColor:RC.line},{type:"line",x1:0,y1:0,x2:26,y2:0,lineWidth:2,lineColor:RC.org}],margin:[0,4,0,8]})}
  else if(b.t==="sub")c.push({text:b.text,bold:true,fontSize:9,color:RC.navy,margin:[0,10,0,5],headlineLevel:2});
  else if(b.t==="p")c.push({text:b.text,color:RC.mute,margin:[0,2,0,6]});
  else if(b.t==="note")c.push({text:b.text,italics:true,fontSize:7.5,color:RC.mute,margin:[0,12,0,0]});
  else if(b.t==="kpis"){const rows=[];for(let i=0;i<b.items.length;i+=3){const r=b.items.slice(i,i+3).map(k=>({stack:[{text:k.l,fontSize:6.8,bold:true,color:RC.mute,characterSpacing:.5},{text:k.v,fontSize:15,bold:true,color:k.tone||RC.navy,margin:[0,3,0,1]},{text:k.s||"",fontSize:7.2,color:RC.mute}],fillColor:RC.soft}));while(r.length<3)r.push({text:""});rows.push(r)}
   c.push({table:{widths:["*","*","*"],body:rows,dontBreakRows:true},layout:{hLineWidth:(i,n)=>i===0||i===n.table.body.length?0:5,vLineWidth:(i,n)=>i===0||i===3?0:5,hLineColor:()=>"#fff",vLineColor:()=>"#fff",paddingLeft:()=>9,paddingRight:()=>9,paddingTop:()=>7,paddingBottom:()=>7},margin:[0,0,0,4]})}
  else if(b.t==="chart"){c.push({image:b.png,width:W,margin:[0,0,0,4]});c.push({columns:b.legend.map(([n,col])=>({width:"auto",columns:[{width:12,canvas:[{type:"rect",x:0,y:1.5,w:8,h:8,r:1.5,color:col}]},{width:"auto",text:n,fontSize:7.8,color:RC.mute}]})),columnGap:16,margin:[0,0,0,8]})}
  else if(b.t==="table"){const fs=b.small?7.6:8,tot=b.cols.reduce((s,x)=>s+x.w,0),pad=10*b.cols.length,widths=b.cols.map(x=>x.a==="r"||x.a==="c"||x.fit?"auto":"*"),n=b.cols.length;
   const body=[b.cols.map(x=>({text:x.h,bold:true,color:"#fff",fillColor:RC.navy,fontSize:fs-.4,alignment:x.a==="r"?"right":x.a==="c"?"center":"left"}))];
   const zebra=[];b.rows.forEach(r=>{if(r.g){const row=[{columns:[{text:r.g,bold:true,color:RC.navy},{text:r.r||"",alignment:"right",color:RC.mute,width:"auto"}],colSpan:n,fillColor:RC.band}];for(let i=1;i<n;i++)row.push({});body.push(row);zebra.push(0);return}
    body.push(r.map((v,i)=>{const o=typeof v==="object"&&v&&"x"in v?v:{x:v,a:b.cols[i].a};if(!o.a&&b.cols[i].a)o.a=b.cols[i].a;return pc(o)}));zebra.push(1)});
   if(b.foot){const f=[];b.foot.forEach((v,i)=>{const o=Object.assign({a:b.cols[f.length]?.a},v);f.push(pc(o,{bold:true,fillColor:RC.soft}));if(o.span)for(let k=1;k<o.span;k++)f.push({})});f.forEach(x=>{if(x.stack)x.stack.forEach(s=>{s.bold=true;s.color=s.color===RC.ink?RC.navy:s.color})});body.push(f.slice(0,n))}
   let z=0;const fills=[null,...zebra.map(v=>v?(z++%2?RC.zebra:null):(z=0,null))];
   c.push({table:{headerRows:1,dontBreakRows:true,keepWithHeaderRows:1,widths,body},fontSize:fs,layout:{hLineWidth:(i,nd)=>i===0||i===1?0:i===nd.table.body.length?.8:.4,vLineWidth:()=>0,hLineColor:(i,nd)=>i===nd.table.body.length?RC.navy:RC.line,paddingLeft:()=>4,paddingRight:()=>4,paddingTop:()=>3.6,paddingBottom:()=>3.6,fillColor:r=>fills[r]||null},margin:[0,0,0,6]})}
  if(b.t==="h"&&["chart","kpis"].includes(M.blocks[bi+1]?.t)){hold=c;return}
  if(hold){main.push({stack:[...hold,...c],unbreakable:true});hold=null}else main.push(...c);
 });
 return{pageSize:"A4",pageMargins:[40,62,40,50],info:{title:M.title,author:M.by,creator:"ARON [Sales x Account] Management"},content:c,
  defaultStyle:{font:"Roboto",fontSize:9,color:RC.ink,lineHeight:1.15},
  pageBreakBefore:(n,next)=>(n.headlineLevel===1&&n.startPosition.verticalRatio>.82)||(n.headlineLevel===2&&n.startPosition.verticalRatio>.88),
  header:p=>p===1?{text:""}:{margin:[40,22,40,0],stack:[{columns:[{image:M.logo.url,width:50},{width:"*",text:[{text:M.title,bold:true,color:RC.navy},{text:"   ·   "+M.period,color:RC.mute}],fontSize:7.8,alignment:"right",margin:[0,4,0,0]}]},{canvas:[{type:"line",x1:0,y1:6,x2:W,y2:6,lineWidth:.6,lineColor:RC.line}]}]},
  footer:(p,n)=>({margin:[40,14,40,0],stack:[{canvas:[{type:"line",x1:0,y1:0,x2:W,y2:0,lineWidth:.6,lineColor:RC.line}]},{columns:[{text:`ARON  ·  Tài liệu nội bộ  ·  Lập ngày ${dmy(TODAY)} bởi ${M.by}`,fontSize:7.2,color:RC.mute},{width:"auto",text:[{text:"Trang ",color:RC.mute},{text:`${p} / ${n}`,bold:true,color:RC.navy}],fontSize:7.6}],margin:[0,6,0,0]}]})};
}

/* ---------- Báo cáo: Word (.docx) ---------- */
async function rpDocx(M){
 const X=window.docx,{Document,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,ShadingType,AlignmentType,BorderStyle,ImageRun,Header,Footer,PageNumber,TabStopType,VerticalAlign}=X;
 const CW=9866,hex=s=>s.replace("#",""),u8=url=>Uint8Array.from(atob(url.split(",")[1]),ch=>ch.charCodeAt(0));
 const NB={style:BorderStyle.NONE,size:0,color:"FFFFFF"},LB={style:BorderStyle.SINGLE,size:4,color:hex(RC.line)};
 const run=(t,o={})=>new TextRun(Object.assign({text:String(t??""),font:"Arial",size:18,color:hex(RC.ink)},o));
 const para=(runs,o={})=>new Paragraph(Object.assign({children:[].concat(runs),spacing:{after:0}},o));
 const al=a=>a==="r"?AlignmentType.RIGHT:a==="c"?AlignmentType.CENTER:AlignmentType.LEFT;
 const logoImg=(w)=>new ImageRun({type:"png",data:u8(M.logo.url),transformation:{width:w,height:Math.round(w*M.logo.h/M.logo.w)}});
 const out=[];
 out.push(new Table({width:{size:CW,type:WidthType.DXA},columnWidths:[3200,CW-3200],borders:{top:NB,bottom:NB,left:NB,right:NB,insideHorizontal:NB,insideVertical:NB},rows:[new TableRow({children:[
  new TableCell({width:{size:3200,type:WidthType.DXA},verticalAlign:VerticalAlign.CENTER,children:[para(logoImg(150))]}),
  new TableCell({width:{size:CW-3200,type:WidthType.DXA},verticalAlign:VerticalAlign.CENTER,children:[para(run("BÁO CÁO NỘI BỘ",{bold:true,size:16,color:hex(RC.org),characterSpacing:30}),{alignment:AlignmentType.RIGHT}),para(run(M.title.toUpperCase(),{bold:true,size:32,color:hex(RC.navy)}),{alignment:AlignmentType.RIGHT,spacing:{before:60}}),para(run("[Sales x Account] Management",{size:17,color:hex(RC.mute)}),{alignment:AlignmentType.RIGHT,spacing:{before:60}})]})]})]}));
 out.push(para(run(""),{border:{bottom:{style:BorderStyle.SINGLE,size:18,color:hex(RC.navy),space:1}},spacing:{after:160}}));
 const cw4=Math.floor(CW/4);
 out.push(new Table({width:{size:CW,type:WidthType.DXA},columnWidths:[cw4,cw4,cw4,CW-3*cw4],borders:{top:NB,bottom:NB,left:NB,right:NB,insideHorizontal:NB,insideVertical:{style:BorderStyle.SINGLE,size:24,color:"FFFFFF"}},rows:[new TableRow({children:M.meta.map(([k,v],i)=>new TableCell({width:{size:i<3?cw4:CW-3*cw4,type:WidthType.DXA},shading:{type:ShadingType.CLEAR,color:"auto",fill:hex(RC.soft)},margins:{top:90,bottom:90,left:120,right:120},children:[para(run(k.toUpperCase(),{bold:true,size:13,color:hex(RC.mute)})),para(run(v,{bold:true,size:18,color:hex(RC.navy)}),{spacing:{before:40}})]}))})]}));
 const cellP=(v,a,extra={})=>{const o=v&&typeof v==="object"&&"x"in v?v:{x:v};const ps=[para(run(o.x,Object.assign({bold:!!o.b||!!extra.bold,color:hex(o.c||extra.color||RC.ink),size:extra.size||17})),{alignment:al(o.a||a),indent:o.i?{left:200}:undefined})];if(o.sub)ps.push(para(run(o.sub,{size:13,color:hex(RC.mute)}),{alignment:al(o.a==="r"?"r":"l"),indent:o.i?{left:200}:undefined}));return{ps,span:o.span||1}};
 for(const b of M.blocks){
  if(b.t==="h")out.push(para([run(b.n+"   ",{bold:true,size:22,color:hex(RC.org)}),run(b.text.toUpperCase(),{bold:true,size:22,color:hex(RC.navy)})],{spacing:{before:360,after:140},keepNext:true,border:{bottom:{style:BorderStyle.SINGLE,size:6,color:hex(RC.line),space:4}}}));
  else if(b.t==="sub")out.push(para(run(b.text,{bold:true,size:18,color:hex(RC.navy)}),{spacing:{before:200,after:100},keepNext:true}));
  else if(b.t==="p")out.push(para(run(b.text,{color:hex(RC.mute)}),{spacing:{before:40,after:100}}));
  else if(b.t==="note")out.push(para(run(b.text,{italics:true,size:15,color:hex(RC.mute)}),{spacing:{before:240}}));
  else if(b.t==="kpis"){const w3=Math.floor(CW/3),rows=[];for(let i=0;i<b.items.length;i+=3){const its=b.items.slice(i,i+3);while(its.length<3)its.push(null);rows.push(new TableRow({cantSplit:true,children:its.map((k,j)=>new TableCell({width:{size:j<2?w3:CW-2*w3,type:WidthType.DXA},shading:k?{type:ShadingType.CLEAR,color:"auto",fill:hex(RC.soft)}:undefined,margins:{top:100,bottom:100,left:140,right:140},children:k?[para(run(k.l,{bold:true,size:13,color:hex(RC.mute)})),para(run(k.v,{bold:true,size:30,color:hex(k.tone||RC.navy)}),{spacing:{before:40,after:20}}),para(run(k.s||"",{size:14,color:hex(RC.mute)}))]:[para(run(""))]}))}))}
   const WB={style:BorderStyle.SINGLE,size:36,color:"FFFFFF"};out.push(new Table({width:{size:CW,type:WidthType.DXA},columnWidths:[w3,w3,CW-2*w3],borders:{top:NB,bottom:NB,left:NB,right:NB,insideHorizontal:WB,insideVertical:WB},rows}))}
  else if(b.t==="chart"){const w=650;out.push(para(new ImageRun({type:"png",data:u8(b.png),transformation:{width:w,height:Math.round(w*b.ratio)}}),{spacing:{before:60,after:40}}));out.push(para(b.legend.flatMap(([n,col])=>[run("■ ",{color:hex(col),size:18}),run(n+"      ",{size:15,color:hex(RC.mute)})]),{spacing:{after:120}}))}
  else if(b.t==="table"){const n=b.cols.length,sz=b.small?15:16,ws=rpCols(b,CW/20,sz/2,9,1.06).map(x=>Math.round(x*20));
   const mk=(cells,o={})=>{let k=0;const ch=[];cells.forEach(cc=>{if(k>=n)return;const span=Math.min(cc.span,n-k),w=ws.slice(k,k+span).reduce((a,x)=>a+x,0);ch.push(new TableCell({width:{size:w,type:WidthType.DXA},columnSpan:span>1?span:undefined,shading:o.fill?{type:ShadingType.CLEAR,color:"auto",fill:hex(o.fill)}:undefined,margins:{top:50,bottom:50,left:90,right:90},verticalAlign:VerticalAlign.CENTER,children:cc.ps}));k+=span});return new TableRow({children:ch,cantSplit:true,tableHeader:!!o.head})};
   const rows=[mk(b.cols.map(x=>({ps:[para(run(x.h,{bold:true,size:sz,color:"FFFFFF"}),{alignment:al(x.a)})],span:1})),{fill:RC.navy,head:true})];let z=0;
   b.rows.forEach(r=>{if(r.g){z=0;rows.push(mk([{ps:[para([run(r.g,{bold:true,size:sz+1,color:hex(RC.navy)}),run("   "+(r.r||""),{size:sz-1,color:hex(RC.mute)})])],span:n}],{fill:RC.band}));return}
    rows.push(mk(r.map((v,i)=>{const o=v&&typeof v==="object"&&"x"in v?v:{x:v};return cellP(Object.assign({a:b.cols[i]?.a},o),b.cols[i]?.a,{size:sz})}),{fill:z++%2?RC.zebra:null}))});
   if(b.foot){let k=0;rows.push(mk(b.foot.map(v=>{const o=Object.assign({a:b.cols[k]?.a},v);k+=o.span||1;const r=cellP(o,o.a,{bold:true,size:sz,color:RC.navy});r.ps=[para(run(o.x,{bold:true,size:sz,color:hex(o.c&&o.c!==RC.ink?o.c:RC.navy)}),{alignment:al(o.a)})];return r}),{fill:RC.soft}))}
   out.push(new Table({width:{size:CW,type:WidthType.DXA},columnWidths:ws,borders:{top:NB,left:NB,right:NB,insideVertical:NB,bottom:{style:BorderStyle.SINGLE,size:8,color:hex(RC.navy)},insideHorizontal:LB},rows}));out.push(para(run(""),{spacing:{after:80}}))}
 }
 const hdr=new Header({children:[para([logoImg(64),new TextRun({text:"\t",font:"Arial"}),run(M.title,{bold:true,size:15,color:hex(RC.navy)}),run("   ·   "+M.period,{size:15,color:hex(RC.mute)})],{tabStops:[{type:TabStopType.RIGHT,position:CW}],border:{bottom:{style:BorderStyle.SINGLE,size:4,color:hex(RC.line),space:4}}})]});
 const ftr=()=>new Footer({children:[para([run(`ARON  ·  Tài liệu nội bộ  ·  Lập ngày ${dmy(TODAY)} bởi ${M.by}`,{size:14,color:hex(RC.mute)}),new TextRun({text:"\t",font:"Arial"}),run("Trang ",{size:15,color:hex(RC.mute)}),new TextRun({children:[PageNumber.CURRENT],bold:true,size:15,font:"Arial",color:hex(RC.navy)}),run(" / ",{size:15,bold:true,color:hex(RC.navy)}),new TextRun({children:[PageNumber.TOTAL_PAGES],bold:true,size:15,font:"Arial",color:hex(RC.navy)})],{tabStops:[{type:TabStopType.RIGHT,position:CW}],border:{top:{style:BorderStyle.SINGLE,size:4,color:hex(RC.line),space:4}}})]});
 return new Document({creator:M.by,title:M.title,description:M.period,styles:{default:{document:{run:{font:"Arial",size:18}}}},
  sections:[{properties:{titlePage:true,page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1000,left:1020,right:1020,header:560,footer:480}}},headers:{default:hdr,first:new Header({children:[para(run(""))]})},footers:{default:ftr(),first:ftr()},children:out}]});
}

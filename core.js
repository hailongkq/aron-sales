"use strict";
/* ===== utils ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const p2=n=>String(n).padStart(2,"0");
const isoOf=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
let TODAY=isoOf(new Date());
const toUTC=s=>{const[y,m,d]=s.split("-").map(Number);return Date.UTC(y,m-1,d)};
const daysBetween=(a,b)=>Math.round((toUTC(a)-toUTC(b))/864e5);
const addMonths=(s,n)=>{const[y,m,d]=s.split("-").map(Number);const t=new Date(Date.UTC(y,m-1+n,1));const last=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();return t.getUTCFullYear()+"-"+p2(t.getUTCMonth()+1)+"-"+p2(Math.min(d,last))};
const addDays=(s,n)=>{const t=new Date(toUTC(s)+n*864e5);return t.getUTCFullYear()+"-"+p2(t.getUTCMonth()+1)+"-"+p2(t.getUTCDate())};
const dmy=s=>s?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"—";
const dm=s=>s?s.slice(8,10)+"/"+s.slice(5,7):"";
const fmt=n=>new Intl.NumberFormat("vi-VN").format(Math.round(n||0));
const short=n=>{n=Math.round(n||0);const a=Math.abs(n);if(a>=1e9)return(n/1e9).toFixed(2).replace(/\.?0+$/,"").replace(".",",")+" tỷ";if(a>=1e6)return(n/1e6).toFixed(1).replace(/\.0$/,"").replace(".",",")+" tr";if(a===0)return"0";return fmt(n)};
const pct=(a,b)=>b?Math.round(a/b*100):0;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const toast=(m,ms=2600)=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),ms)};
const initials=s=>String(s||"?").trim().split(/\s+/).slice(-2).map(w=>w[0]).join("").toUpperCase();
const num=v=>+String(v??"").replace(/[^\d]/g,"")||0;
const MONTHS=["T1","T2","T3","T4","T5","T6","T7","T8","T9","T10","T11","T12"];
const WD=["T2","T3","T4","T5","T6","T7","CN"];
const S=(p,w=16)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={
 flow:S('<circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="12" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M6 7.2V19h9.8M6 12h9.8"/>',18),
 info:S('<rect x="3.5" y="4" width="17" height="16" rx="3"/><circle cx="9.5" cy="10.5" r="2.3"/><path d="M5.8 16.5c.8-1.8 2.2-2.7 3.7-2.7s2.9.9 3.7 2.7M14.5 9.5h3.5M14.5 13h3.5"/>',18),
 cal:S('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13.5h2M14 13.5h2M8 16.8h2"/>',18),
 db:S('<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',16),
 sun:S('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',16),
 search:S('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',15),
 plus:S('<path d="M12 5v14M5 12h14"/>',15),
 x:S('<path d="m6 6 12 12M18 6 6 18"/>',16),
 chev:S('<path d="m9 6 6 6-6 6"/>',14),
 down:S('<path d="m6 9 6 6 6-6"/>',14),
 left:S('<path d="m15 6-6 6 6 6"/>',16),right:S('<path d="m9 6 6 6-6 6"/>',16),
 bld:S('<path d="M4 20.5V6.5l8-3.5 8 3.5v14M4 20.5h16M9 20.5v-4h6v4M8 9.5h1M11.5 9.5h1M15 9.5h1M8 13h1M11.5 13h1M15 13h1"/>',17),
 sign:S('<path d="M14 3.5H7a2.5 2.5 0 0 0-2.5 2.5v12A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5V9z"/><path d="M14 3.5V9h5.5M8.5 16.5c1.3-1.5 2.2-2.3 3-2s.1 1.9 1 2 1.5-1 2.5-1"/>',17),
 coin:S('<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.3c-.5-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2.1 0 3 5.8 1.4 5.8 4.2 0 1.3-1.3 2.1-3 2.1-1.3 0-2.5-.6-3-1.6M12 6v1.9M12 16.3V18"/>',17),
 wallet:S('<path d="M19.5 7.5V6a2 2 0 0 0-2-2H6a2.5 2.5 0 0 0 0 5h13.5v9.5a2 2 0 0 1-2 2H6A2.5 2.5 0 0 1 3.5 18V6.5"/><circle cx="16" cy="14" r="1.2"/>',17),
 alert:S('<path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4.2M12 17v.3"/>',17),
 bell:S('<path d="M18 16.5H6l1.4-2V10a4.6 4.6 0 0 1 9.2 0v4.5zM10 19.5a2 2 0 0 0 4 0"/>',17),
 pin:S('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',15),
 ind:S('<path d="M3.5 20.5h17M5 20.5V11l5 3V11l5 3V7.5h4.5v13"/>',15),
 phone:S('<path d="M5 3.5h3.2l1.6 4.2-2 1.3a10 10 0 0 0 5.2 5.2l1.3-2 4.2 1.6V17a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 2.5 6.2 2.5 2.5 0 0 1 5 3.5z"/>',14),
 mail:S('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',14),
 web:S('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5z"/>',15),
 tax:S('<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',15),
 star:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
 staro:S('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',15),
 edit:S('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3zM14.5 7.5l3 3"/>',14),
 clock:S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',14),
 people:S('<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5M16 6a3 3 0 0 1 0 5.6M17.5 14.7c1.5.6 2.5 2 3 4.3"/>',14),
funnel:S('<path d="M3.5 5h17l-6.5 8v6l-4 2v-8z"/>',18),
 receipt:S('<path d="M6 3.5h12v17l-2.2-1.4-2 1.4-1.8-1.4-1.8 1.4-2-1.4L6 20.5z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',18),
 shield:S('<path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5.1 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',16),
 clip:S('<path d="m20 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4l7.7-7.7"/>',15),
 check:S('<path d="m5 12.5 4.5 4.5L19 7.5"/>',14)
};
const CIRC=`<svg class="circ" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-width="1.2"><path d="M-10 80h140l30 30h120l20-20h160" stroke="rgba(255,255,255,.09)"/><path d="M-10 160h70l40 40h210l30-30h270" stroke="rgba(255,255,255,.07)"/><path d="M40 620V430l40-40V260l30-30" stroke="rgba(255,255,255,.08)"/><path d="M610 300H470l-30 30H300l-25 25v260" stroke="rgba(244,129,31,.28)"/><path d="M520 -10v90l-40 40v110" stroke="rgba(255,255,255,.08)"/><path d="M180 610V520l30-30h130l40-40h230" stroke="rgba(255,255,255,.06)"/></g><g fill="rgba(255,255,255,.22)"><circle cx="130" cy="80" r="3"/><circle cx="310" cy="110" r="3"/><circle cx="100" cy="200" r="3"/><circle cx="110" cy="230" r="3"/><circle cx="480" cy="120" r="3"/><circle cx="340" cy="490" r="3"/></g><g fill="rgba(244,129,31,.6)"><circle cx="440" cy="330" r="3.5"/><circle cx="275" cy="355" r="3.5"/></g></svg>`;

/* ===== domain ===== */
const TYPES=[["Contract","Hợp đồng"],["Appendix","Phụ lục"],["CR (FOC)","CR miễn phí (FOC)"]];
const TYPE_LABEL=Object.fromEntries(TYPES);
const PLATFORMS=["Oracle EBS","Oracle Cloud Infra. (OCI)","Oracle Fusion Cloud","Oracle Database"];
const PLAT_FIX={"OCI":"Oracle Cloud Infra. (OCI)","Oracle Cloud Infrastructure":"Oracle Cloud Infra. (OCI)","Oracle Cloud Infrastructure (OCI)":"Oracle Cloud Infra. (OCI)","Oracle Fusion":"Oracle Fusion Cloud"};
const platSel=(name,val,dis)=>{const v=PLAT_FIX[val]||val||"";return`<select name="${name}" ${dis||""}>${PLATFORMS.includes(v)||!v?"":`<option value="${esc(v)}" selected>${esc(v)}</option>`}${opts(PLATFORMS,v||PLATFORMS[0])}</select>`};
const KINDS=["Implementation","Maintenance","Subscription","Outsourcing","Oracle License"];
const KIND_VI={Implementation:"Triển khai",Maintenance:"Bảo trì",Subscription:"Thuê bao",Outsourcing:"Outsourcing","Oracle License":"Oracle License"};
const STATUSES=["Discussing","Signed","Processing","Testing","GoLive","Completed","Pending","Cancelled"];
const STATUS_VI={Discussing:"Đang trao đổi",Drafted:"Đã soạn",Signed:"Đã ký",Processing:"Đang triển khai",Testing:"SIT/UAT",GoLive:"Go-live",Confirming:"SIT/UAT",Completed:"Hoàn tất",Pending:"Tạm dừng",Cancelled:"Hủy"};
const RENEWALS=["No","3 months","6 months","12 months","24 months","36 months"],RENEW_LBL={No:"Không","3 months":"3 tháng","6 months":"6 tháng","12 months":"12 tháng","24 months":"24 tháng","36 months":"36 tháng"};
const INDUSTRIES=["Năng lượng","Sản xuất","Hóa chất & phân bón","Giấy & bao bì","Y tế & dược","Thương mại & phân phối","Logistics","Xây dựng & BĐS","Tài chính","Công nghệ","Dịch vụ","Khác"];
const markCls=d=>(d.type==="CR (FOC)"?"FOC":d.type)+(d.draft?" draft":"");
const isDraft=d=>!!d.draft;
const live=d=>!d.draft&&d.status!=="Cancelled";

function parseTerms(t){t=String(t||"").replace(/[\s%]/g,"");if(!t)return[100];if(!/^\d+(\.\d+)?(-\d+(\.\d+)?)*$/.test(t))return null;return t.split("-").map(Number)}
function docValue(d){return d.type==="CR (FOC)"?0:(+d.value||0)}
/* Phụ lục điều chỉnh HĐ gốc (mode "amend"): không có lịch thu riêng. Khi đã ký thì thay giá trị / lịch thu / ngày hết hạn của HĐ gốc.
   HĐ gốc: value = giá trị ký ban đầu (giữ nguyên), amendV = tổng chênh lệch các phụ lục điều chỉnh đang áp dụng, installments = lịch hiện hành.
   Phụ lục: value = chênh lệch (doanh số tính theo ngày ký phụ lục); amend = {value: giá trị HĐ sau điều chỉnh, endDate, rows: lịch sau điều chỉnh,
   on: đang áp dụng, at: lúc áp dụng (xếp thứ tự), base: {value, endDate, rows} = HĐ ngay trước khi áp dụng} */
const isAmend=d=>!!d&&d.type==="Appendix"&&d.mode==="amend";
const planValue=d=>isAmend(d)?0:docValue(d)+(d.type==="Contract"?(+d.amendV||0):0);
const amendLive=d=>isAmend(d)&&!d.draft&&d.status!=="Discussing"&&d.status!=="Cancelled";
const amendsOf=c=>DB.docs.filter(x=>x.parentId===c.id&&isAmend(x)&&x.amend&&x.amend.on).sort((a,b)=>String(a.amend.at||"").localeCompare(String(b.amend.at||"")));
const cloneRows=r=>JSON.parse(JSON.stringify(r||[]));
const bareRows=r=>cloneRows(r).map(x=>{delete x.docs;delete x.paid;delete x.paidDate;return x});
/* Lịch thu: d.sch=2 → d.installments=[{id,pi,phase,pct,ppct,amount,dm,due,cond,days,done,paid,paidDate,docs}]
   pi = thứ tự giai đoạn; pct = % hợp đồng; ppct = % trong giai đoạn; dm="cond": hạn = ngày hoàn thành (done) + days; docs = chứng từ thu tiền.
   Bản cũ dùng d.terms "25-50-25". */
/* điều kiện thu của đợt: date = ngày cố định; sign/eff = sau ngày ký / hiệu lực + N ngày; bb/golive/cond = khi có ngày hoàn thành (done) + N ngày */
const DM_LIST=[["date","Ngày cố định"],["sign","Sau khi ký hợp đồng"],["eff","Sau ngày hiệu lực"],["bb","Khi có biên bản xác nhận"],["golive","Khi go-live / nghiệm thu"]];
const DM_KEYS=["date","sign","eff","bb","golive","cond"];
const DM_ANCHOR={bb:"Ngày có biên bản",golive:"Ngày go-live",cond:"Ngày hoàn thành"};
function insDue(i,A){const n=+i.days||0;switch(i.dm){case"sign":return A&&A.sign?addDays(A.sign,n):"";case"eff":return A&&A.eff?addDays(A.eff,n):"";case"bb":case"golive":case"cond":return i.done?addDays(i.done,n):"";default:return i.due||""}}
function condTx(i){const n=+i.days||0,pl=n?` + ${n} ngày`:"";return i.dm==="sign"?(n?"Sau ký HĐ"+pl:"Thu ngay khi ký HĐ"):i.dm==="eff"?"Sau ngày hiệu lực"+pl:i.dm==="bb"?"Khi có BB xác nhận"+pl:i.dm==="golive"?"Khi go-live"+pl:i.dm==="cond"?`Khi ${i.cond||"…"} xong${pl}`:""}
function installments(d){
 if(isAmend(d))return[];
 const v=planValue(d),src=d.installments||[];
 if(d.sch===2){if(!src.length)return[{k:1,phase:"",pct:100,amount:v,due:"",paid:0,paidDate:""}];return src.map((x,i)=>({k:i+1,id:x.id||"",pi:x.pi!=null?+x.pi:null,phase:x.phase||"",pct:+x.pct||0,ppct:x.ppct,amount:+x.amount||0,dm:DM_KEYS.includes(x.dm)?x.dm:"date",due:x.dm&&x.dm!=="date"?insDue(x,{sign:d.draft?"":d.signDate,eff:d.effectiveDate}):(x.due||""),cond:x.cond||"",days:x.days,done:x.done||"",paid:+x.paid||0,paidDate:x.paidDate||"",docs:x.docs||[]}))}
 const pcts=parseTerms(d.terms)||[100];let acc=0;
 const exact=Math.abs(pcts.reduce((a,b)=>a+b,0)-100)<1e-9;
 return pcts.map((p,i)=>{const x=src[i]||{};let amount=Math.round(v*p/100);if(i===pcts.length-1&&exact)amount=v-acc;acc+=amount;return{k:i+1,phase:"",pct:p,amount,due:x.due||"",paid:+x.paid||0,paidDate:x.paidDate||""}});
}
function toSch2(d){if(d.sch===2)return;const ins=installments(d);d.installments=docValue(d)?ins.map(i=>({phase:"",pct:Math.round(i.pct*100)/100,amount:i.amount,due:i.due,paid:i.paid,paidDate:i.paidDate})):[];d.sch=2;delete d.terms}
function moneyOf(d){
 const ins=installments(d),value=planValue(d);let paid=0,overdue=0,doneN=0;
 ins.forEach(i=>{paid+=i.paid;const left=i.amount-i.paid;if(left<=0)doneN++;else if(i.due&&i.due<TODAY)overdue+=left});
 return{value,paid,remain:Math.max(0,value-paid),overdue,doneN,n:ins.length};
}
const renewMonths=r=>{const m=String(r||"").match(/^(\d+)/);return m?+m[1]:0};
function effectiveEnd(d){if(!d.endDate||d.draft)return"";let e=d.endDate;const m=renewMonths(d.renewal);if(m&&d.status!=="Cancelled"){let g=0;while(e<TODAY&&g++<400)e=addMonths(e,m)}return e}
function expiryOf(d){
 if(d.draft)return{s:"draft"};
 const R=+d.remindDays||+DB.settings.remindDays||45,end=effectiveEnd(d);
 if(!end)return{s:"none"};const days=daysBetween(end,TODAY);
 if(d.status==="Cancelled")return{s:"cancel",end,days};
 if(days<0)return{s:"ended",end,days};
 if(days<=R)return{s:d.expiryHandled===end?"handled":"soon",end,days};
 return{s:"ok",end,days};
}
/* Hoàn tất: tự động khi đã thu đủ tất cả các đợt (văn bản có giá trị). Thu chưa đủ thì trả về trạng thái trước đó. */
const paidUp=d=>!d.draft&&planValue(d)>0&&moneyOf(d).remain<=0;
function autoStatus(d){if(d.draft||d.status==="Cancelled"||planValue(d)<=0)return;const full=paidUp(d);
 if(full&&d.status!=="Completed"){d.prevStatus=d.status;d.status="Completed"}else if(!full&&d.status==="Completed"){d.status=d.prevStatus&&!["Completed","Discussing"].includes(d.prevStatus)?d.prevStatus:"GoLive"}}
/* gộp số đã thu / chứng từ hiện có của HĐ vào lịch mới (theo id đợt) */
function keepPaid(rows,cur){const m=new Map((cur||[]).map(i=>[i.id,i]));return rows.map(r=>{const c=m.get(r.id),x=Object.assign({},r);delete x.docs;x.paid=0;x.paidDate="";if(c){x.paid=+c.paid||0;x.paidDate=c.paidDate||"";if(c.docs&&c.docs.length)x.docs=cloneRows(c.docs);if(!x.done&&c.done)x.done=c.done}return x})}
function amendApply(pl,c){
 const base={value:planValue(c),endDate:c.endDate||"",rows:bareRows(c.installments)};
 c.installments=keepPaid(cloneRows(pl.amend.rows),c.installments);c.sch=2;delete c.terms;
 if(pl.amend.endDate)c.endDate=pl.amend.endDate;
 pl.value=Math.round((+pl.amend.value||0)-base.value);c.amendV=Math.round((+c.amendV||0)+pl.value);if(!c.amendV)delete c.amendV;
 Object.assign(pl.amend,{on:true,at:new Date().toISOString(),base});autoStatus(c)}
/* bỏ áp dụng được khi: là phụ lục điều chỉnh mới nhất của HĐ, và đợt nó thêm / sửa chưa thu vượt số cũ */
function amendBlock(pl,c){const L=amendsOf(c),z=L[L.length-1];if(z&&z.id!==pl.id)return`${z.code||z.name||"Phụ lục sau"} đã điều chỉnh tiếp lịch thu sau phụ lục này. Bỏ áp dụng phụ lục đó trước (chuyển về Đang trao đổi hoặc Hủy).`;
 const b=new Map((((pl.amend||{}).base||{}).rows||[]).map(i=>[i.id,i]));
 for(const i of installments(c)){const o=b.get(i.id);if(!o&&(i.paid>0||i.docs.length))return`Đợt ${i.k} do phụ lục này thêm đã có thu tiền hoặc chứng từ, không trả HĐ về như trước được.`;if(o&&i.paid>(+o.amount||0))return`Đợt ${i.k} đã thu ${fmt(i.paid)} đ, nhiều hơn số tiền trước điều chỉnh, không trả HĐ về như trước được.`}
 return""}
function amendRevert(pl,c){const B=pl.amend.base||{value:planValue(c),endDate:c.endDate||"",rows:c.installments};c.installments=keepPaid(cloneRows(B.rows),c.installments);if(pl.amend.endDate)c.endDate=B.endDate||"";c.amendV=Math.round((+c.amendV||0)-(+pl.value||0));if(!c.amendV)delete c.amendV;pl.amend.on=false;delete pl.amend.at;delete pl.amend.base;autoStatus(c)}
/* các bản của HĐ: Bản gốc → sau từng phụ lục điều chỉnh đang áp dụng */
function amendVersions(c){const L=amendsOf(c);if(!L.length)return[];const B=L[0].amend.base||{},V=[{lbl:"Bản gốc",sub:c.signDate?"Ký "+dmy(c.signDate):"",value:+B.value||0,end:B.endDate||"",rows:B.rows||[]}];
 L.forEach(p=>V.push({lbl:p.code||p.name||"Phụ lục",sub:p.signDate?"Ký "+dmy(p.signDate):"",value:+p.amend.value||0,end:p.amend.endDate||V[V.length-1].end,rows:p.amend.rows||[]}));return V}
const rowDue=r=>r.dm&&r.dm!=="date"?(r.due?dmy(r.due)+" ("+condTx(r)+")":condTx(r)):(r.due?dmy(r.due):"chưa có hạn");
function rowChg(o,r){const c=[];if(Math.round(+o.amount||0)!==Math.round(+r.amount||0))c.push(`${short(o.amount)} → ${short(r.amount)}`);if((o.dm||"date")!==(r.dm||"date")||(o.due||"")!==(r.due||"")||(+o.days||0)!==(+r.days||0)||(o.cond||"")!==(r.cond||""))c.push(`hạn ${rowDue(o)} → ${rowDue(r)}`);return c}
/* nguồn từng đợt của lịch hiện hành: thêm / sửa theo phụ lục nào (phụ lục sau ghi đè) */
function amendTags(c){const m=new Map(),V=amendVersions(c);for(let k=1;k<V.length;k++){const B=new Map(V[k-1].rows.map(r=>[r.id,r])),by=V[k].lbl;V[k].rows.forEach(r=>{const o=B.get(r.id);if(!o){m.set(r.id,{t:"add",by,ch:[],tx:`Thêm theo ${by}`});return}const ch=rowChg(o,r);if(ch.length)m.set(r.id,{t:"chg",by,ch,tx:`Sửa theo ${by}: ${ch.join(" · ")}`})})}return m}
/* khác nhau giữa 2 lịch thu (form phụ lục điều chỉnh) */
function schedDiff(before,after){const B=new Map((before||[]).map((r,k)=>[r.id,{r,k:k+1}])),out=[];
 (after||[]).forEach((r,k)=>{const o=B.get(r.id);if(!o){out.push({t:"add",tx:`Đợt ${k+1}: ${short(r.amount)} · ${rowDue(r)}`});return}B.delete(r.id);const ch=rowChg(o.r,r);if(ch.length)out.push({t:"chg",tx:`Đợt ${k+1}${o.k!==k+1?` (trước là đợt ${o.k})`:""}: ${ch.join(" · ")}`})});
 B.forEach(o=>out.push({t:"del",tx:`Đợt ${o.k} cũ: ${short(o.r.amount)} · ${rowDue(o.r)}`}));return out}
const stOpts=(d,val)=>STATUSES.map(k=>`<option value="${k}" ${val===k?"selected":""} ${k==="Completed"&&planValue(d)>0&&val!=="Completed"?"disabled":""}>${esc(STATUS_VI[k])}${k==="Completed"&&planValue(d)>0?" (tự động khi thu đủ)":""}</option>`).join("");
/* chấm trạng thái ở đề mục hợp đồng */
/* Trạng thái hợp đồng: icon nhỏ (không dùng chấm tròn)
   Đã ký = bút + dấu check (xanh lá) · Go-live = chữ LIVE đỏ nhấp nháy · Chưa ký = đồng hồ cát (xám)
   Hoàn tất = vòng tròn check (xanh lá) · Đã dừng (hủy / tạm dừng) = dấu X trong vòng tròn (cam). Không trùng dáng nút Sửa / Đóng / icon Nháp. */
/* đợt đã thu nhưng chưa ghi ngày thu: vẫn tính là đã thu, xếp vào ngày hạn thu / hiệu lực / ký (ngày thu cập nhật sau) */
const paidOn=(i,d)=>i.paidDate||i.due||d.effectiveDate||d.signDate||"";
function lifeOf(d){
 if(d.status==="Cancelled")return{c:"stop",t:"Đã dừng · đã hủy"};
 if(d.status==="Pending")return{c:"stop",t:"Đã dừng · tạm dừng"};
 if(d.draft||d.status==="Discussing")return{c:"wait",t:"Chưa ký · đang trao đổi"};
 if(d.status==="Completed")return{c:"done",t:"Hoàn tất · đã thu đủ"};
 const e=effectiveEnd(d),ended=!!(e&&e<TODAY);
 if(d.status==="GoLive"&&!ended)return{c:"live",t:"Đã go-live, hợp đồng còn hiệu lực"};
 return{c:"sign",t:ended?"Đã ký, hết hạn nhưng chưa hoàn tất (còn công nợ / chưa đóng)":"Đã ký, còn hiệu lực / đang thực hiện"};
}
const ST_IC={
 sign:S('<path d="M4 16.6 13.8 6.8l3.4 3.4L7.4 20H4z"/><path d="m12.2 8.4 3.4 3.4"/><path d="m14.2 18.3 2 2 4.1-4.1"/>',14),
 wait:S('<path d="M7 3.5h10M7 20.5h10"/><path d="M8.2 3.5c0 4.2 3.8 5.3 3.8 8.5s-3.8 4.3-3.8 8.5M15.8 3.5c0 4.2-3.8 5.3-3.8 8.5s3.8 4.3 3.8 8.5"/>',14),
 done:S('<circle cx="12" cy="12" r="8.6"/><path d="m8.2 12.3 2.6 2.6 5-5.2"/>',14),
 stop:S('<circle cx="12" cy="12" r="8.6"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>',14)};
const stIc=c=>c==="live"?'<b>LIVE</b>':ST_IC[c];
const stDot=d=>{const l=lifeOf(d);return`<i class="sti s-${l.c}" title="${l.t}" aria-label="${l.t}" role="img">${stIc(l.c)}</i>`};
const SLEG=[["wait","Chưa ký","Đang trao đổi / bản nháp, chưa ký"],["sign","Đã ký","Đã ký, còn hiệu lực hoặc chưa hoàn tất"],["live","Go-live","Đã go-live, hợp đồng chưa hết hạn"],["done","Hoàn tất","Đã thu đủ các đợt"],["stop","Đã dừng","Hợp đồng đã hủy hoặc tạm dừng"]];
const stLegend=()=>`<div class="sleg" aria-label="Chú thích trạng thái hợp đồng">${SLEG.map(([c,l,t])=>`<span title="${t}"><i class="sti s-${c}" aria-hidden="true">${stIc(c)}</i>${l}</span>`).join("")}</div>`;
/* nhắc: văn bản vẫn "Đang trao đổi" / nháp nhưng dấu hiệu đã ký (có ngày ký, đã tới ngày hiệu lực, đã thu tiền, tới hạn thu) */
function signHint(d){
 if(d.status==="Cancelled"||!(d.draft||d.status==="Discussing"))return null;
 const ins=installments(d),paid=ins.some(i=>i.paid>0),due=ins.map(i=>i.due).filter(x=>x&&x<=TODAY).sort()[0];
 if(!d.draft&&d.signDate)return{date:d.signDate,why:"Đã có ngày ký"};
 if(paid)return{date:(ins.find(i=>i.paid>0).paidDate)||TODAY,why:"Đã thu tiền"};
 if(d.effectiveDate&&d.effectiveDate<=TODAY)return{date:d.effectiveDate,why:"Đã tới ngày hiệu lực"};
 if(due)return{date:due,why:"Đã tới hạn thu đợt đầu"};
 if(!d.draft)return{date:d.effectiveDate||TODAY,why:"Văn bản chính thức nhưng vẫn \"Đang trao đổi\""};
 return null;
}
const docYear=d=>(d.signDate||d.effectiveDate||"").slice(0,4);
function docInYear(d,y){if(y==="all")return true;const s=d.signDate||d.effectiveDate;if(!s)return false;const e=effectiveEnd(d)||d.endDate||s;if(s.slice(0,4)<=y&&e.slice(0,4)>=y)return true;return installments(d).some(i=>(i.due||"").startsWith(y)||(i.paidDate||"").startsWith(y))}

/* ===== data ===== */
let DB=null;
function blankDoc(o){const r=Object.assign({id:uid(),accountId:"",parentId:null,type:"Contract",draft:false,code:"",name:"",platform:"Oracle EBS",kind:"Implementation",status:"Signed",signDate:"",effectiveDate:"",deadline:"",endDate:"",renewal:"No",value:0,installments:[],expiryHandled:"",owner:"",notify:true,remindDays:"",notes:""},o||{});if(r.sch!==2)toSch2(r);return r}
function blankAcc(o){return Object.assign({id:"",name:"",src:"existing",key:false,industry:"",address:"",taxCode:"",rep:"",contacts:[],notes:""},o||{})}
function demoDB(){
 const t=TODAY,y=+t.slice(0,4),A="DEMO-A",B="DEMO-B";
 const D=o=>blankDoc(Object.assign({accountId:A,status:"Completed"},o));
 const c1=D({code:"HD-2021/01",name:"Hợp đồng triển khai Oracle EBS",signDate:(y-5)+"-03-10",effectiveDate:(y-5)+"-03-15",endDate:(y-4)+"-06-30",value:6.2e9,terms:"30-30-20-20",owner:"Long",installments:[{paid:1.86e9,paidDate:(y-5)+"-04-01",due:(y-5)+"-03-30"},{paid:1.86e9,paidDate:(y-5)+"-10-02",due:(y-5)+"-09-30"},{paid:1.24e9,paidDate:(y-4)+"-03-05",due:(y-4)+"-03-01"},{paid:1.24e9,paidDate:(y-4)+"-07-12",due:(y-4)+"-07-10"}]});
 const k1=[["PL01","Bổ sung phân hệ Inventory",y-5,4.2e8],["PL02","Gia hạn tiến độ go-live",y-4,0],["PL03","Bổ sung báo cáo quản trị",y-4,1.85e8],["PL04","Mở rộng cho chi nhánh Đà Nẵng",y-3,9.6e8],["PL05","Điều chỉnh đơn giá man-day",y-2,0]].map(([c,n,yy,v],i)=>D({parentId:c1.id,type:"Appendix",code:"HD-2021/01-"+c,name:n,signDate:yy+"-0"+(i+2)+"-12",effectiveDate:yy+"-0"+(i+2)+"-15",value:v,terms:v?"50-50":"",installments:v?[{paid:v/2,paidDate:yy+"-0"+(i+3)+"-01"},{paid:v/2,paidDate:yy+"-0"+(i+5)+"-01"}]:[]}));
 const c2=D({code:"AMS-"+(y-1),name:"Hợp đồng bảo trì AMS",kind:"Maintenance",status:"Signed",signDate:addDays(addMonths(t,-12),20),effectiveDate:addDays(addMonths(t,-12),30),endDate:addDays(t,29),value:7.8e8,terms:"25-25-25-25",owner:"Long",installments:[{paid:1.95e8,due:addMonths(t,-11),paidDate:addMonths(t,-11)},{paid:1.95e8,due:addMonths(t,-8),paidDate:addDays(addMonths(t,-8),6)},{paid:0,due:addDays(t,-12)},{paid:0,due:addDays(t,25)}]});
 const p6=D({parentId:c2.id,type:"Appendix",code:"AMS-PL01",name:"Bổ sung tích hợp hóa đơn điện tử",kind:"Maintenance",status:"Testing",signDate:addDays(t,-60),effectiveDate:addDays(t,-58),deadline:addDays(t,-5),value:9.6e7,terms:"50-50",installments:[{paid:4.8e7,paidDate:addDays(t,-50)},{due:addDays(t,20)}]});
 const foc=D({parentId:c2.id,type:"CR (FOC)",code:"CR-08",name:"Sửa mẫu in phiếu xuất kho",kind:"Maintenance",signDate:addDays(t,-30)});
 const dr=D({parentId:c2.id,type:"Appendix",draft:true,status:"Discussing",code:"AMS-PL02 (nháp)",name:"Gia hạn AMS năm tiếp theo",kind:"Maintenance",value:8.2e8,terms:"25-25-25-25"});
 const c3=D({accountId:B,code:"LIC-"+y,name:"Gia hạn Oracle Database Subscription",platform:"Oracle Database",kind:"Subscription",status:"Signed",signDate:addMonths(t,-10),effectiveDate:addDays(addMonths(t,-10),5),endDate:addDays(t,40),renewal:"12 months",value:3.5e8,terms:"100",installments:[{paid:3.5e8,paidDate:addMonths(t,-9)}]});
 return{version:3,settings:{remindDays:45,notifyTo:"nhan@congty.vn"},
  accounts:[blankAcc({id:A,name:"CÔNG TY MẪU A (dữ liệu giả để thử)",key:true,industry:"Năng lượng",address:"Tầng 5, 123 Nguyễn Văn Linh, Q.7, TP.HCM",taxCode:"0300000000",rep:"Nguyễn Văn Mẫu, Tổng Giám đốc",contacts:[{name:"Nguyễn Văn An",title:"Giám đốc Tài chính",phone:"0901 234 567",email:"an.nguyen@congtymaua.vn",key:true},{name:"Trần Thị Bình",title:"Trưởng phòng IT",phone:"0912 345 678",email:"binh.tran@congtymaua.vn",key:false}]}),
   blankAcc({id:B,name:"CÔNG TY MẪU B (dữ liệu giả để thử)",industry:"Sản xuất",address:"KCN Sóng Thần, Bình Dương",contacts:[{name:"Lê Minh Châu",title:"IT Manager",phone:"0987 654 321",email:"chau.le@congtymaub.vn",key:true}]})],
  docs:[c1,...k1,c2,p6,foc,dr,c3],
  tasks:[{id:uid(),type:"meet",title:"Họp gia hạn AMS",accountId:A,docId:c2.id,date:addDays(t,3),time:"09:30",dur:60,location:"Văn phòng khách hàng",done:false,prio:"high",notes:""},
   {id:uid(),type:"task",title:"Gửi báo giá gia hạn AMS",accountId:A,docId:c2.id,date:addDays(t,1),time:"",dur:30,done:false,prio:"high",notes:""},
   {id:uid(),type:"task",title:"Nhắc thanh toán đợt 3 AMS",accountId:A,docId:c2.id,date:t,time:"",dur:30,done:false,prio:"normal",notes:""},
   {id:uid(),type:"meet",title:"Demo Fusion Cloud",accountId:B,date:addDays(t,8),time:"14:00",dur:90,location:"Online (Teams)",done:false,prio:"normal",notes:""},
   {id:uid(),type:"task",title:"Cập nhật danh sách liên hệ",accountId:B,date:addDays(t,-2),time:"",dur:30,done:true,prio:"low",notes:""}],
  opps:[{id:uid(),accountId:A,prospect:"",contact:"Nguyễn Văn An - CFO",title:"Gia hạn AMS năm tiếp theo",platform:"Oracle EBS",kind:"Maintenance",value:8.2e8,prob:"",stage:"proposal",closeDate:addDays(t,20),owner:"Long",source:"Khách cũ",nextStep:"Gửi báo giá chính thức",nextDue:addDays(t,2),notes:"",acts:[{id:uid(),date:addDays(t,-10),channel:"Gặp trực tiếp",content:"Khách muốn gia hạn, cần báo giá trước 15/12",next:"Gửi báo giá",nextDue:addDays(t,2)}],createdAt:addDays(t,-20)},
   {id:uid(),accountId:B,prospect:"",contact:"Lê Minh Châu",title:"Chuyển đổi lên Oracle Fusion Cloud",platform:"Oracle Fusion Cloud",kind:"Implementation",value:4.5e9,prob:"",stage:"contact",closeDate:addMonths(t,4),owner:"Long",source:"Đối tác / Oracle",nextStep:"Demo phân hệ Tài chính",nextDue:addDays(t,8),notes:"",acts:[],createdAt:addDays(t,-30)},
   {id:uid(),accountId:"",prospect:"CÔNG TY MẪU C",contact:"Phạm Đức",title:"Tư vấn triển khai ERP",platform:"Oracle EBS",kind:"Implementation",value:2.1e9,prob:"",stage:"contact",closeDate:addMonths(t,6),owner:"Long",source:"Giới thiệu",nextStep:"Hẹn khảo sát",nextDue:addDays(t,-1),notes:"",acts:[],createdAt:addDays(t,-5)},
   {id:uid(),accountId:A,prospect:"",contact:"",title:"Bổ sung báo cáo BI",platform:"OCI",kind:"Implementation",value:3.2e8,prob:"",stage:"won",closeDate:addDays(t,-15),owner:"Long",source:"Khách cũ",nextStep:"",nextDue:"",notes:"",acts:[],createdAt:addDays(t,-60)},
   {id:uid(),accountId:"",prospect:"CÔNG TY MẪU D",contact:"",title:"License Oracle Database",platform:"Oracle Database",kind:"Oracle License",value:6e8,prob:"",stage:"hold",closeDate:addDays(t,-40),owner:"Long",source:"Website / Inbound",nextStep:"",nextDue:"",notes:"",acts:[],createdAt:addDays(t,-90)}],
  logs:[{id:uid(),date:addDays(t,-3),cat:"meal",amount:1850000,accountId:A,desc:"Mời cơm anh An và team IT",pay:"Cá nhân",status:"pending",files:[]},{id:uid(),date:addDays(t,-8),cat:"travel",amount:420000,accountId:B,desc:"Taxi đi Bình Dương họp demo",pay:"Cá nhân",status:"done",files:[]},{id:uid(),date:addMonths(t,-1),cat:"gift",amount:2500000,accountId:A,desc:"Quà Tết cho phòng Tài chính",pay:"Công ty",status:"none",files:[]}]};
}
function normalize(db){
 db=db&&typeof db==="object"?db:{};db.version=3;db.settings=Object.assign({remindDays:45,notifyTo:""},db.settings||{});
 db.accounts=(Array.isArray(db.accounts)?db.accounts:[]).map(a=>{const docs=a.docs;const n=blankAcc(a);delete n.docs;if(Array.isArray(docs))n._v1=docs;return n});
 db.docs=(Array.isArray(db.docs)?db.docs:[]).map(d=>blankDoc(d));
 db.accounts.forEach(a=>{if(a._v1){a._v1.forEach(d=>db.docs.push(blankDoc({id:d.id||uid(),accountId:a.id,type:d.type==="Appendix"?"Appendix":"Contract",code:d.code||"",name:d.name||"",platform:d.platform||"",kind:d.kind||"Implementation",status:d.status||"Signed",endDate:d.due||"",value:+d.value||0,installments:[{paid:+d.paid||0,paidDate:d.payDate||""}],notes:d.notes||""})));delete a._v1}});
 {const ids=new Set(db.docs.map(d=>d.id));db.docs.forEach(d=>{if(d.type!=="Appendix"||d.mode!=="amend"){delete d.mode;delete d.amend;return}const A=d.amend&&typeof d.amend==="object"?d.amend:{};d.amend={value:+A.value||0,endDate:A.endDate||"",rows:Array.isArray(A.rows)?A.rows:[],on:false};if(A.on&&A.base&&ids.has(d.parentId)){d.amend.on=true;d.amend.at=A.at||"";d.amend.base=A.base}d.installments=[];d.sch=2;delete d.terms});
  db.docs.forEach(d=>{if(d.type!=="Contract"){delete d.amendV;return}const v=db.docs.reduce((t,x)=>t+(x.parentId===d.id&&x.mode==="amend"&&x.amend.on?(+x.value||0):0),0);if(v)d.amendV=Math.round(v);else delete d.amendV})}
 db.docs.forEach(d=>{if(d.type==="CR")d.type="Appendix";if(d.status==="Drafted"){d.status="Discussing";d.draft=true}if(!TYPE_LABEL[d.type])d.type="Contract";if(d.status==="Confirming")d.status="Testing";if(!STATUSES.includes(d.status))d.status="Signed";if(PLAT_FIX[d.platform])d.platform=PLAT_FIX[d.platform];toSch2(d);(d.installments||[]).forEach(i=>{if(i&&!i.id)i.id=uid()});autoStatus(d)});
 db.accounts.forEach(a=>{if(a.src!=="new")a.src="existing"});
 db.tasks=Array.isArray(db.tasks)?db.tasks:[];db.opps=Array.isArray(db.opps)?db.opps:[];db.logs=Array.isArray(db.logs)?db.logs:[];db.notes=Array.isArray(db.notes)?db.notes:[];if(!db.settings.mail||typeof db.settings.mail!=="object")db.settings.mail={};
 if(!Array.isArray(db.settings.pms)){const s=new Set();db.docs.forEach(d=>{const o=(d.owner||"").trim();if(o)s.add(o)});db.settings.pms=[...s].map(name=>({name,title:""}))}
 db.settings.pms=db.settings.pms.filter(p=>p&&String(p.name||"").trim()).map(p=>({name:String(p.name).trim(),title:String(p.title||"").trim()}));
 db.opps.forEach(o=>{if(PLAT_FIX[o.platform])o.platform=PLAT_FIX[o.platform];if(o.stage==="demo")o.stage="contact";else if(o.stage==="lost"){o.stage="hold";if(!/\[Thua\]/.test(o.notes||""))o.notes=("[Thua] "+(o.notes||"")).trim()}else if(!["lead","contact","proposal","nego","won","hold"].includes(o.stage))o.stage="lead"});
 return db;
}

/* ===== storage: local / file (OneDrive folder) / supabase ===== */
const LKEY="aron_sales_v2",CFG=window.ARON_CONFIG||{},SUPA=!!(CFG.supabaseUrl&&CFG.supabaseKey);
const Store={mode:SUPA?"supabase":"local",status:"",msg:"Chỉ lưu trong trình duyệt",fileHandle:null,remoteAt:null,sb:null,user:null,role:"edit",timer:null,sid:null,own:null,sOwner:null,viewAll:false,rows:[],mem:[],about:null};
function setSync(s,msg){Store.status=s;if(msg!=null)Store.msg=msg;$$(".syncdot").forEach(el=>{el.className="dot syncdot "+(s||"")});$$(".synctx").forEach(el=>{el.textContent=Store.msg;el.title=Store.msg})}
const saveLocal=()=>lsSet(LKEY,JSON.stringify(DB));
function commit(){saveLocal();render();schedulePush()}
function schedulePush(){if(Store.viewAll)return;clearTimeout(Store.timer);if(Store.mode==="supabase"||Store.fileHandle){setSync("busy","Đang lưu…");Store.timer=setTimeout(pushNow,700)}}
async function pushNow(){try{if(Store.mode==="supabase")await supaPush();else if(Store.fileHandle)await filePush();setSync("ok","Đã lưu "+new Date().toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"}));return true}catch(e){console.error(e);if(/ARON_CONFIRM_REQUIRED/.test(e.message||"")){toast("Xóa account cần xác nhận qua email đăng nhập. Đã tải lại dữ liệu trên server.",5000);try{await supaPull();render()}catch(_){}return false}setSync("err","Lỗi lưu: "+(e.message||e));toast("Chưa lưu được: "+(e.message||e),4000);return false}}
const fsOK="showOpenFilePicker" in window;
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open("aron",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbSet(k,v){try{const d=await idb();await new Promise((res,rej)=>{const tx=d.transaction("kv","readwrite");tx.objectStore("kv").put(v,k);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}catch(e){}}
async function idbGet(k){try{const d=await idb();return await new Promise((res,rej)=>{const r=d.transaction("kv").objectStore("kv").get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}catch(e){return null}}
async function filePush(){const w=await Store.fileHandle.createWritable();await w.write(JSON.stringify(DB,null,1));await w.close()}
async function fileLink(create){try{const T=[{description:"ARON data",accept:{"application/json":[".json"]}}];const h=create?await showSaveFilePicker({suggestedName:"aron-data.json",types:T}):(await showOpenFilePicker({types:T}))[0];Store.fileHandle=h;await idbSet("fh",h);if(create)await filePush();else{const txt=await(await h.getFile()).text();if(txt.trim()){DB=normalize(JSON.parse(txt));saveLocal()}}setSync("ok","Đang lưu vào file "+h.name);closeModal();render();toast("Đã liên kết file "+h.name)}catch(e){if(e.name!=="AbortError")toast("Không mở được file: "+e.message,4000)}}
async function fileReconnect(){const h=await idbGet("fh");if(!h)return false;try{if(await h.requestPermission({mode:"readwrite"})!=="granted")return false;Store.fileHandle=h;const txt=await(await h.getFile()).text();if(txt.trim()){DB=normalize(JSON.parse(txt));saveLocal()}setSync("ok","Đang lưu vào file "+h.name);render();toast("Đã mở lại file "+h.name);return true}catch(e){toast("Không mở lại được file, hãy liên kết lại",4000);return false}}
function exportJSON(){const b=new Blob([JSON.stringify(DB,null,1)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="aron-data-"+TODAY+".json";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function importJSON(){const i=document.createElement("input");i.type="file";i.accept=".json,application/json";i.onchange=async()=>{try{const nd=normalize(JSON.parse(await i.files[0].text()));const has=DB.accounts.length||DB.docs.length,run=()=>{DB=nd;UI.acc="ALL";closeModal();commit();toast("Đã nhập dữ liệu")},m=`Dữ liệu hiện tại (${DB.accounts.length} account, ${DB.docs.length} văn bản) sẽ được thay bằng dữ liệu trong file (${nd.accounts.length} account, ${nd.docs.length} văn bản).`;if(has)wipeFlow("Nhập dữ liệu từ file?",m,"Thay dữ liệu",run);else confirmBox("Nhập dữ liệu từ file?",m,"Thay dữ liệu",run)}catch(e){toast("File không đúng định dạng JSON của app",4000)}};i.click()}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("không tải được "+src));document.head.appendChild(s)})}
async function supaInit(){
 await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js");
 Store.sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,detectSessionInUrl:true}});
 const{data:{session}}=await Store.sb.auth.getSession();if(!session){renderLogin();return false}
 Store.user=session.user;
 const{data:m}=await Store.sb.from("aron_members").select("role,is_admin,name,locked_at").eq("email",(session.user.email||"").toLowerCase()).maybeSingle();
 if(m&&m.locked_at){renderLogin("Tài khoản "+session.user.email+" đang bị khóa do nhập sai mã xác nhận quá 3 lần. Liên hệ quản trị viên để mở lại.");return false}
 if(!m){renderLogin("Email "+session.user.email+" chưa được cấp quyền. Nhờ chủ tài khoản thêm email này vào danh sách thành viên.");return false}
 Store.role=m.role==="view"?"view":"edit";Store.isAdmin=!!m.is_admin;Store.name=m.name||"";
 Store.own=(session.user.email||"").toLowerCase()===MASTER?"main":"u:"+session.user.id;Store.sid=Store.own;Store.sOwner=session.user.id;
 Store.sb.rpc("aron_about").then(({data})=>{if(data)Store.about=data}).catch(()=>{});
 await supaPull();return true;
}
async function supaPull(){setSync("busy","Đang tải…");const{data,error}=await Store.sb.from("aron_store").select("data,updated_at").eq("id",Store.sid).maybeSingle();if(error)throw error;if(data){DB=normalize(data.data);Store.remoteAt=data.updated_at}else{DB=normalize({});Store.remoteAt=null;if(Store.role==="edit"&&Store.sid===Store.own)await supaPush()}saveLocal();setSync("ok","Đã đồng bộ")}
async function supaPush(){if(Store.role!=="edit")throw new Error("tài khoản chỉ có quyền xem");if(Store.viewAll)throw new Error("đang xem tất cả thành viên, chỉ xem");const now=new Date().toISOString();
 if(!Store.remoteAt){if(Store.sid!==Store.own)throw new Error("kho này chưa có dữ liệu");const row={id:Store.sid,data:DB,updated_at:now};if(Store.sid!=="main"){row.owner=Store.user.id;row.owner_email=(Store.user.email||"").toLowerCase()}const{error}=await Store.sb.from("aron_store").insert(row);if(error)throw error;Store.remoteAt=now;return}
 const{data,error}=await Store.sb.from("aron_store").update({data:DB,updated_at:now}).eq("id",Store.sid).eq("updated_at",Store.remoteAt).select("updated_at");if(error)throw error;if(!data||!data.length){toast("Có người vừa cập nhật dữ liệu. Đã tải bản mới nhất, anh kiểm tra lại thay đổi vừa rồi.",5000);await supaPull();render();return}Store.remoteAt=data[0].updated_at}
/* ===== kho dữ liệu riêng từng thành viên (từ 1.0.56) =====
   'main' = kho của master; thành viên khác: 'u:<uid>'. Thành viên chỉ thấy kho của mình (chặn ở server).
   Admin: chọn xem / sửa kho của từng người, hoặc "Tất cả thành viên" (gộp, chỉ xem). */
const IC_WHO=S('<circle cx="9.5" cy="8" r="3.3"/><path d="M3.5 19.5c.7-3.4 3-5.3 6-5.3s5.3 1.9 6 5.3"/><path d="m16.5 9 2.5 2.5 2.5-2.5"/>',16);
const memShort=e=>{e=(e||"").toLowerCase();const m=(Store.mem||[]).find(x=>x.email===e);return(((m&&m.name)||e.split("@")[0]||"").split(" - ")[0]).trim()};
const storeName=id=>{if(id==="ALL")return"Tất cả thành viên";if(id===Store.own)return"Của tôi";const r=(Store.rows||[]).find(x=>x.id===id);return r?memShort(r.owner_email):String(id||"")};
const filePre=()=>Store.sid&&Store.sid!=="main"?`u/${Store.sOwner||Store.user.id}/`:"";
async function loadStores(){const[a,b]=await Promise.all([Store.sb.from("aron_store").select("id,owner,owner_email,updated_at").not("owner","is",null),Store.sb.from("aron_members").select("email,name,is_admin,locked_at").order("created_at")]);if(a.error)throw a.error;Store.rows=a.data||[];Store.mem=b.data||[]}
async function loadAllStores(){const{data,error}=await Store.sb.from("aron_store").select("id,owner,owner_email,data").not("owner","is",null);if(error)throw error;
 const rows=(data||[]).sort((x,y)=>x.id===Store.own?-1:y.id===Store.own?1:String(x.owner_email).localeCompare(String(y.owner_email))),multi=rows.length>1,out=normalize({}),used=new Set();
 const mine=rows.find(r=>r.id===Store.own);if(mine)out.settings=normalize(mine.data).settings;
 rows.forEach(r=>{const d=normalize(r.data),me=r.id===Store.own,lb=memShort(r.owner_email),tg=s=>multi&&!me?`[${lb}] ${s||""}`:(s||""),map={};
  d.accounts.forEach(a=>{let id=a.id,n=2;while(used.has(fold(id)))id=a.id+"-"+(n++);used.add(fold(id));map[a.id]=id;a.id=id;if(multi&&!me)a.name=(a.name||"")+" · "+lb;out.accounts.push(a)});
  const fx=x=>{if(x.accountId&&map[x.accountId])x.accountId=map[x.accountId];return x};
  d.docs.forEach(x=>out.docs.push(fx(x)));
  d.tasks.forEach(x=>{fx(x);x.title=tg(x.title);out.tasks.push(x)});
  d.opps.forEach(x=>{fx(x);x.title=tg(x.title);out.opps.push(x)});
  d.logs.forEach(x=>{fx(x);x.desc=tg(x.desc);out.logs.push(x)});
  d.notes.forEach(x=>{x.title=tg(x.title);out.notes.push(x)})});
 DB=out;Store.remoteAt=null}
async function viewStore(t){hidePop();if(Store.status==="busy"&&!Store.viewAll){clearTimeout(Store.timer);if(!(await pushNow()))return}
 closeDrawer();closeModal();setSync("busy","Đang tải…");
 try{if(t==="ALL"){Store.viewAll=true;Store.sid=null;await loadAllStores();setSync("ok","Đang xem tất cả, chỉ xem")}
  else{Store.viewAll=false;Store.sid=t;const r=(Store.rows||[]).find(x=>x.id===t);Store.sOwner=r?r.owner:Store.user.id;await supaPull()}}
 catch(e){toast("Không tải được: "+(e.message||e),5000);Store.viewAll=false;Store.sid=Store.own;Store.sOwner=Store.user.id;await supaPull()}
 UI.acc="ALL";UI.q="";$("#app").innerHTML="";render();toast(Store.viewAll?"Đang xem tất cả thành viên (chỉ xem)":Store.sid===Store.own?"Đang xem dữ liệu của bạn":"Đang xem dữ liệu của "+storeName(Store.sid),3000)}
const storeItems=cur=>{const me=(Store.user.email||"").toLowerCase(),others=(Store.rows||[]).filter(r=>r.id!==Store.own),noRow=(Store.mem||[]).filter(m=>m.email!==me&&!(Store.rows||[]).some(r=>r.owner_email===m.email));
 const it=(id,t,s,dis)=>`<button type="button" class="mi ${cur===id?"on":""}" role="menuitem" ${dis?"disabled":`data-vs="${esc(id)}"`}><span><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:""}</span>${cur===id?S('<path d="m5 12.5 4.5 4.5L19 7.5"/>',15):""}</button>`;
 return it(Store.own,"Của tôi",me)+others.map(r=>it(r.id,memShort(r.owner_email),`${r.owner_email} · cập nhật ${dmy(String(r.updated_at||"").slice(0,10))}`)).join("")+noRow.map(m=>it("",memShort(m.email),m.email+" · chưa có dữ liệu",true)).join("")+it("ALL","Tất cả thành viên","Gộp mọi người, chỉ xem")};
async function storeMenu(anchor){try{await loadStores()}catch(e){return toast("Không tải được danh sách: "+(e.message||e),4000)}
 showPop(anchor,`<div role="menu" class="vsm"><div class="vsh">Xem dữ liệu của</div>${storeItems(Store.viewAll?"ALL":Store.sid)}</div>`);
 $$("#pop [data-vs]").forEach(b=>b.onclick=()=>viewStore(b.dataset.vs))}
function vbarSet(){const v=$("#vbar");if(!v)return;const other=Store.mode==="supabase"&&(Store.viewAll||(!!Store.sid&&Store.sid!==Store.own));v.hidden=!other;if(!other){v.innerHTML="";return}
 v.innerHTML=`<span>${Store.viewAll?"Đang xem <b>tất cả thành viên</b> (gộp, chỉ xem).":`Đang xem dữ liệu của <b>${esc(storeName(Store.sid))}</b>. Sửa ở đây là sửa vào kho của người này.`}</span><button type="button" class="btn sm" id="vback">Về dữ liệu của tôi</button>`;
 $("#vback").onclick=()=>viewStore(Store.own)}
function renderLogin(msg){
 $("#app").innerHTML=`<div class="login"><img src="logo.png" alt="ARON" style="width:120px;display:block;margin-bottom:12px"><h2 style="margin:0 0 4px">∆R🅞N [CRM] Tool</h2><p class="muted" style="margin:0 0 14px">Đăng nhập bằng email được cấp quyền.</p>${msg?`<p class="err">${esc(msg)}</p>`:""}
 <div class="f"><label for="lem">Email</label><input id="lem" type="email" autocomplete="email" placeholder="ten@aron.com.vn"></div>
 <div class="f" style="margin-top:10px"><label for="lpw">Mật khẩu</label><input id="lpw" type="password" autocomplete="current-password" placeholder="Tối thiểu 8 ký tự"></div>
 <div class="mrow" style="justify-content:space-between"><button class="btn ghost sm" id="lnew">Lần đầu? Tạo mật khẩu</button><button class="btn org" id="lgo">Đăng nhập</button></div>
 <p class="muted" style="font-size:12px;margin-top:14px">Chỉ email nằm trong danh sách thành viên mới xem được dữ liệu.${Store.user?' <a href="#" id="lout">Đăng xuất</a>':""}</p></div>`;
 const em=()=>$("#lem").value.trim().toLowerCase(),pw=()=>$("#lpw").value;
 $("#lpw").onkeydown=e=>{if(e.key==="Enter")$("#lgo").click()};
 $("#lgo").onclick=async()=>{if(!em()||!pw())return toast("Nhập email và mật khẩu");const{error}=await Store.sb.auth.signInWithPassword({email:em(),password:pw()});if(error)return toast(/invalid/i.test(error.message)?"Sai email hoặc mật khẩu. Lần đầu dùng thì bấm Tạo mật khẩu.":"Lỗi: "+error.message,4500);location.reload()};
 $("#lnew").onclick=async()=>{if(!em())return toast("Nhập email trước");if(pw().length<8)return toast("Mật khẩu tối thiểu 8 ký tự");const{data,error}=await Store.sb.auth.signUp({email:em(),password:pw(),options:{emailRedirectTo:location.origin+location.pathname}});if(error)return toast("Lỗi: "+error.message,4500);if(data.session)location.reload();else toast("Đã tạo tài khoản. Kiểm tra email để xác nhận rồi đăng nhập.",5000)};
 const lo=$("#lout");if(lo)lo.onclick=async e=>{e.preventDefault();await Store.sb.auth.signOut();location.reload()};
}

/* ===== UI state & helpers ===== */
const UI={page:lsGet("aron_page")||"flows",acc:lsGet("aron_acc")||"ALL",view:lsGet("aron_view")||"tree",year:"all",month:"all",filter:"all",q:"",open:new Set(JSON.parse(lsGet("aron_open")||"[]")),sel:null};
const saveOpen=()=>lsSet("aron_open",JSON.stringify([...UI.open]));
const canEdit=()=>Store.role!=="view"&&!Store.viewAll;
const canMail=()=>Store.mode==="supabase"?!!Store.isAdmin&&Store.sid==="main"&&!Store.viewAll:canEdit();
const accById=id=>DB.accounts.find(a=>a.id===id);
/* So khớp không phân biệt dấu / hoa thường (tìm kiếm, kiểm tra trùng ID) */
const fold=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase();
const qHit=t=>!UI.q||fold(t).includes(fold(UI.q));
/* Account ID: giữ tiếng Việt có dấu, chuẩn hóa mã chữ (NFC) để "Đ" gõ từ bộ gõ nào cũng là một, viết hoa, bỏ khoảng trắng và ký tự lạ (giữ chữ, số, _ . -) */
const accIdNorm=s=>String(s||"").normalize("NFC").toUpperCase().normalize("NFC").replace(/[^\p{L}\p{M}\p{N}_.-]/gu,"");
/* account khác có ID trùng khi bỏ dấu (DPM ~ ĐPM) */
const accClash=(id,except)=>DB.accounts.find(a=>a.id!==except&&fold(a.id)===fold(id));
const accSorted=()=>DB.accounts.slice().sort((a,b)=>(b.key-a.key)||a.id.localeCompare(b.id));
const scopeDocs=()=>DB.docs.filter(d=>accById(d.accountId)&&(UI.acc==="ALL"||d.accountId===UI.acc));
function setAcc(id){UI.acc=id&&(id==="ALL"||accById(id))?id:"ALL";lsSet("aron_acc",UI.acc);UI.year="all";render()}
function go(p){UI.page=p;lsSet("aron_page",p);render();window.scrollTo({top:0})}
function roll(docs){
 const r={value:0,paid:0,remain:0,overdue:0,soon:null,late:0,n:0,draftV:0,draftN:0};
 docs.forEach(d=>{if(d.draft){r.draftN++;r.draftV+=docValue(d);return}if(d.status==="Cancelled")return;r.n++;const m=moneyOf(d);r.value+=m.value;r.paid+=m.paid;r.remain+=m.remain;r.overdue+=m.overdue;const e=expiryOf(d);if(e.s==="soon"&&(!r.soon||e.days<r.soon.days))r.soon=e;});
 return r;
}
function reminders(docs){
 const out={exp:[],od:[],due:[],late:[],sign:[]};
 docs.forEach(d=>{
  const sh=signHint(d);if(sh)out.sign.push({d,days:daysBetween(sh.date,TODAY),date:sh.date,why:sh.why});
  if(!live(d))return;const R=+d.remindDays||+DB.settings.remindDays||45;
  const e=expiryOf(d);if(e.s==="soon")out.exp.push({d,days:e.days,date:e.end});
  installments(d).forEach(i=>{const left=i.amount-i.paid;if(left<=0||!i.due)return;const days=daysBetween(i.due,TODAY);if(days<0)out.od.push({d,days,date:i.due,k:i.k,left});else if(days<=R)out.due.push({d,days,date:i.due,k:i.k,left})});
 });
 for(const k in out)out[k].sort((a,b)=>a.days-b.days);
 return out;
}
/* ô xổ chọn có sẵn danh sách + "Khác…" để tự nhập; giá trị nằm ở input[name] (ẩn khi chọn từ danh sách) */
/* Ô chọn PM (Người phụ trách): danh sách DB.settings.pms {name,title}, chọn / thêm / xóa ngay trong ô. Giá trị lưu vào input ẩn name="owner" (tên PM). */
const IC_DOWN=S('<path d="m6 9 6 6 6-6"/>',16),pmList=()=>DB.settings.pms||[];
const pmLabel=v=>{const p=pmList().find(x=>x.name===v);return v?`<b>${esc(v)}</b>${p&&p.title?`<span>${esc(p.title)}</span>`:""}`:"<em>(chọn PM)</em>"};
function pmHTML(val,dis){val=(val||"").trim();return`<div class="pmp"><input type="hidden" name="owner" value="${esc(val)}"><button type="button" class="pmp-b" aria-haspopup="listbox" aria-expanded="false" ${dis?"disabled":""}><span class="pmp-v">${pmLabel(val)}</span>${IC_DOWN}</button><div class="pmp-pop" hidden></div></div>`}
function pmPop(box){const v=box.querySelector("input[name=owner]").value,L=pmList(),ed=canEdit();
 box.querySelector(".pmp-pop").innerHTML=`<div class="pmp-list" role="listbox">${L.length?L.map((p,i)=>ed&&box.dataset.edit===String(i)?`<div class="pmp-ed"><input data-en value="${esc(p.name)}" placeholder="Họ tên PM" aria-label="Họ tên PM" autocomplete="off"><input data-et value="${esc(p.title)}" placeholder="Chức danh" aria-label="Chức danh" autocomplete="off"><button type="button" class="pmp-a ok" data-pes="${i}" title="Lưu" aria-label="Lưu">${IC.check}</button><button type="button" class="pmp-a" data-pec title="Hủy" aria-label="Hủy sửa">${IC.x}</button></div>`:`<div class="pmp-it ${p.name===v?"on":""}" role="option" aria-selected="${p.name===v}" data-pi="${i}" tabindex="0"><div class="t"><b>${esc(p.name)}</b>${p.title?`<span>${esc(p.title)}</span>`:""}</div>${ed?`<button type="button" class="pmp-a" data-pe="${i}" title="Sửa thông tin" aria-label="Sửa ${esc(p.name)}">${IC.edit}</button><button type="button" class="pmp-x" data-px="${i}" title="Xóa khỏi danh sách" aria-label="Xóa ${esc(p.name)} khỏi danh sách">${IC.x}</button>`:""}</div>`).join(""):'<div class="pmp-empty">Chưa có PM trong danh sách.</div>'}${v?'<div class="pmp-it pmp-clr" data-pclr tabindex="0">Bỏ chọn</div>':""}</div>${ed?`<div class="pmp-add"><input data-pn placeholder="Họ tên PM" autocomplete="off" aria-label="Họ tên PM"><input data-pt placeholder="Chức danh" autocomplete="off" aria-label="Chức danh"><button type="button" class="btn sm" data-padd>${IC.plus}Thêm</button></div>`:""}`}
const pmClose=x=>$$(".pmp-pop:not([hidden])").forEach(p=>{if(p!==x){p.hidden=true;p.parentNode.querySelector(".pmp-b").setAttribute("aria-expanded","false")}});
function pmSet(box,v){const ip=box.querySelector("input[name=owner]");ip.value=v;box.querySelector(".pmp-v").innerHTML=pmLabel(v);ip.dispatchEvent(new Event("change",{bubbles:true}))}
function pmAdd(box){const pn=box.querySelector("[data-pn]"),pt=box.querySelector("[data-pt]"),name=pn.value.trim().replace(/\s+/g," "),title=pt.value.trim();
 if(!name){pn.focus();return toast("Nhập họ tên PM")}
 if(pmList().some(p=>fold(p.name)===fold(name))){pn.select();return toast("PM này đã có trong danh sách")}
 DB.settings.pms=[...pmList(),{name,title}];commit();pmSet(box,name);box.querySelector(".pmp-pop").hidden=true;box.querySelector(".pmp-b").setAttribute("aria-expanded","false");toast("Đã thêm "+name)}
function pmEdit(box,i){const en=box.querySelector("[data-en]"),et=box.querySelector("[data-et]"),name=en.value.trim().replace(/\s+/g," "),title=et.value.trim(),L=pmList().slice(),old=L[i].name;
 if(!name){en.focus();return toast("Nhập họ tên PM")}
 if(L.some((p,j)=>j!==i&&fold(p.name)===fold(name))){en.select();return toast("PM này đã có trong danh sách")}
 L[i]={name,title};DB.settings.pms=L;let n=0;
 if(name!==old)DB.docs.forEach(d=>{if((d.owner||"").trim()===old){d.owner=name;n++}});
 const ip=box.querySelector("input[name=owner]");if(ip.value===old)ip.value=name;
 delete box.dataset.edit;commit();box.querySelector(".pmp-v").innerHTML=pmLabel(ip.value);pmPop(box);
 toast("Đã cập nhật "+name+(n?` (đổi tên ở ${n} văn bản)`:""),3500)}
document.addEventListener("click",e=>{const t=e.target,box=t.closest&&t.closest(".pmp");
 if(!box){pmClose();return}
 const pop=box.querySelector(".pmp-pop"),btn=box.querySelector(".pmp-b");
 if(t.closest(".pmp-b")){const open=pop.hidden;pmClose(pop);if(open){delete box.dataset.edit;pmPop(box);pop.hidden=false;btn.setAttribute("aria-expanded","true");setTimeout(()=>pop.scrollIntoView({block:"nearest",behavior:"smooth"}),30)}else{pop.hidden=true;btn.setAttribute("aria-expanded","false")}return}
 const pe=t.closest("[data-pe]");if(pe){box.dataset.edit=pe.dataset.pe;pmPop(box);const en=box.querySelector("[data-en]");if(en){en.focus();en.select()}return}
 if(t.closest("[data-pec]")){delete box.dataset.edit;pmPop(box);return}
 const ps=t.closest("[data-pes]");if(ps)return pmEdit(box,+ps.dataset.pes);
 const x=t.closest("[data-px]");if(x){delete box.dataset.edit;const L=pmList().slice(),p=L.splice(+x.dataset.px,1)[0];DB.settings.pms=L;commit();pmPop(box);toast("Đã xóa "+p.name+" khỏi danh sách");return}
 if(t.closest("[data-padd]"))return pmAdd(box);
 if(t.closest("[data-pclr]")){pmSet(box,"");pop.hidden=true;btn.setAttribute("aria-expanded","false");return}
 const it=t.closest("[data-pi]");if(it){pmSet(box,pmList()[+it.dataset.pi].name);pop.hidden=true;btn.setAttribute("aria-expanded","false")}});
document.addEventListener("keydown",e=>{const box=e.target.closest&&e.target.closest(".pmp");if(!box)return;
 if(e.key==="Enter"&&e.target.matches("[data-pn],[data-pt]")){e.preventDefault();pmAdd(box)}
 else if(e.key==="Enter"&&e.target.matches("[data-en],[data-et]")){e.preventDefault();pmEdit(box,+box.dataset.edit)}
 else if(e.key==="Enter"&&e.target.matches("[data-pi],[data-pclr]")){e.preventDefault();e.target.click()}},true);
function pickHTML(name,list,val,dis,{ph="(chọn)",other="+ Khác…",extra=[]}={}){val=(val||"").trim();const L=[...new Set([...list,...extra.map(x=>(x||"").trim()).filter(Boolean)])];const custom=val&&!L.includes(val);
 return`<select data-pk="${name}" ${dis||""}><option value="">${esc(ph)}</option>${L.map(x=>`<option value="${esc(x)}" ${x===val?"selected":""}>${esc(x)}</option>`).join("")}<option value="__other" ${custom?"selected":""}>${esc(other)}</option></select><input name="${name}" value="${esc(val)}" placeholder="Nhập tự do" class="pick-in" ${custom?"":"hidden"} ${dis||""}>`}
document.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("select[data-pk]");if(!s)return;const ip=s.parentNode.querySelector(`input[name="${s.dataset.pk}"]`);if(!ip)return;const oth=s.value==="__other";ip.hidden=!oth;ip.value=oth?"":s.value;if(oth)ip.focus()});
const opts=(arr,val,lab)=>arr.map(x=>{const v=Array.isArray(x)?x[0]:x,l=Array.isArray(x)?x[1]:(lab&&lab[x]||x);return`<option value="${esc(v)}" ${String(val)===String(v)?"selected":""}>${esc(l)}</option>`}).join("");
const accOptions=(sel,all)=>(all?`<option value="ALL">Tất cả Accounts (${DB.accounts.length})</option>`:"")+accSorted().map(a=>`<option value="${esc(a.id)}" ${sel===a.id?"selected":""}>${a.key?"★ ":""}${esc(a.id)} · ${esc(a.name)}</option>`).join("");
function keyContact(a){return(a.contacts||[]).find(c=>c.key)||(a.contacts||[])[0]||null}

/* ===== shell ===== */
const PAGES={};
const isDark=()=>{const r=document.documentElement;return r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches};
const KSUN='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/></svg>',
 KMOON='<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/></svg>',
 IC_CTR=S('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>',16);
const themeBtn=()=>{const d=isDark();return`${IC_CTR}<span>Hiển thị: <b>${d?"Tối":"Sáng"}</b></span><span class="tsw2 ${d?"dk":""}" aria-hidden="true"><s class="g1">${KSUN}</s><s class="g2">${KMOON}</s><i><u class="ks">${KSUN}</u><u class="km">${KMOON}</u></i></span>`};
const NAV=[["flows","Quản lý Accounts",IC.flow],["sales","Quản lý Sales",IC.funnel],["info","Danh bạ",IC.info],["cal","Lịch & Ghi chú",IC.cal],["logs","Log tác vụ",IC.receipt]];
function shellHTML(){
 return`<div class="shell"><nav class="side" aria-label="Menu chính">${CIRC}
  <div class="logo"><img src="logo-white.png" alt="ARON"><div class="bname">[CRM] Tool</div></div>
  <div class="nav">${NAV.map(([k,l,i])=>`<button data-go="${k}">${i}<span>${l}</span>${k==="cal"?'<span class="cnt" id="navcnt" hidden></span>':""}</button>`).join("")}</div>
  <div class="foot"><div class="nav">${Store.isAdmin&&Store.sb?`<button id="nView" aria-haspopup="menu" title="Chọn kho dữ liệu đang xem">${IC_WHO}<span>Xem dữ liệu: <b>${esc(storeName(Store.viewAll?"ALL":Store.sid))}</b></span></button>`:""}${Store.isAdmin?`<button data-go="admin">${IC.shield}<span>Quản trị truy cập</span><span class="cnt" id="admcnt" hidden></span></button>`:""}${canMail()?`<button data-go="mail">${IC.mail}<span>Email thông báo</span></button>`:""}<button id="nData">${IC.db}<span>Dữ liệu & Cài đặt</span></button><button id="nLay" role="switch" aria-checked="${effLay()==="mobile"}" aria-label="Giao diện Mobile" title="${layTitle()}">${layTrig()}</button><button id="nTheme" role="switch" aria-checked="${isDark()}" aria-label="Hiển thị tối">${themeBtn()}</button></div><div class="sync"><span class="dot syncdot"></span><span class="synctx"></span><button type="button" class="bver" data-about title="Phiên bản & tác giả">v${APP.ver}</button></div></div>
 </nav>
 <div class="main"><img class="wm" src="logo.png" alt="" aria-hidden="true"><div class="vbar" id="vbar" hidden></div><div class="page" id="page"></div></div></div>
 <nav class="tabbar" aria-label="Menu">${NAV.map(([k,l,i])=>`<button data-go="${k}">${i}<span>${{flows:"Accounts",sales:"Sales",info:"Danh bạ",cal:"Lịch",logs:"Log"}[k]}</span></button>`).join("")}<button id="tData">${IC.db}<span>Dữ liệu</span></button></nav>`;
}
function topHTML(title,{acc=true,search=true}={}){
 return`<div class="top"><h1>${title}</h1>${acc?`<label class="accsel" title="Chọn account"><select id="accSel" aria-label="Chọn account">${accOptions(UI.acc,true)}</select>${IC.down}</label>`:""}${search?`<label class="search">${IC.search}<input id="q" type="search" placeholder="Tìm văn bản, khách hàng, liên hệ…" value="${esc(UI.q)}" autocomplete="off"></label>`:""}<div class="sp"></div>${laySwitch()}<button class="btn" id="btnRep" title="Xuất báo cáo PDF / Word, xuất Excel">${typeof IC_REP!=="undefined"?IC_REP:""}<span class="lbl">Xuất báo cáo</span></button>${canEdit()?`<button class="btn org" id="btnNew">${IC.plus}<span class="lbl">Tạo mới</span></button>`:""}</div>`;
}
function bindTop(){
 const s=$("#accSel");if(s)s.onchange=()=>setAcc(s.value);
 const q=$("#q");if(q){q.oninput=()=>{UI.q=q.value.trim();PAGES[UI.page].refresh?PAGES[UI.page].refresh():render()}}
 const n=$("#btnNew");if(n)n.onclick=e=>newMenu(n);
 const ls=$("#btnLay");if(ls)ls.onclick=()=>flipLayout("desktop");
 const rp=$("#btnRep");if(rp)rp.onclick=()=>typeof reportModal==="function"?reportModal():toast("Chưa tải được mô-đun báo cáo");
}
const P_HD='<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 9.5h3"/><path d="M8.3 17.3c1-1.7 1.9-2.5 2.6-2.5.9 0 .6 2.1 1.4 2.1.6 0 1-.9 1.7-.9.5 0 .8.5 1.6.5"/>',P_PL='<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11.2v6.2M8.9 14.3h6.2"/>',P_CR='<rect x="3.5" y="8" width="17" height="4.5" rx="1.2"/><path d="M5.2 12.5v6.3a1.7 1.7 0 0 0 1.7 1.7h10.2a1.7 1.7 0 0 0 1.7-1.7v-6.3M12 8v12.5"/><path d="M12 8c-1-2.6-2.4-4.3-4-4.3a2.15 2.15 0 1 0 0 4.3zM12 8c1-2.6 2.4-4.3 4-4.3a2.15 2.15 0 1 1 0 4.3z"/>';
const IC_NOTE='<path d="M5.5 4h13A1.5 1.5 0 0 1 20 5.5V14l-6 6H5.5A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4z"/><path d="M14 20v-4.5a1.5 1.5 0 0 1 1.5-1.5H20"/><path d="M8 9h8M8 12.5h4.5"/>';
const IC_CALCHK='<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m9 14.6 2.2 2.2 4.1-4.3"/>';
function newMenu(anchor){
 const a=UI.acc!=="ALL"?UI.acc:"";
 showPop(anchor,`<div class="nmenu" role="menu">${[["acc",IC.bld,"ID Khách hàng"],["flow",S(P_HD,18),"Luồng hợp đồng"],["kid",S(P_PL,18),"Văn bản nhánh"],["task",S(IC_CALCHK,18),"Lịch làm việc"],["note",S(IC_NOTE,18),"Ghi chú nhanh"],["log",IC.receipt,"Log tác vụ"]].map(([k,ic,l])=>`<button class="mi" role="menuitem" data-n="${k}">${ic}<b>${l}</b></button>`).join("")}</div>`,"pop-new");
 $("#pop").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;hidePop();const k=b.dataset.n;
  if(k==="flow")flowWizard({accountId:a});
  else if(k==="kid"){const cs=DB.docs.filter(d=>d.type==="Contract"&&(!a||d.accountId===a));if(!cs.length)return toast(a?"Account này chưa có hợp đồng gốc. Tạo mới → Luồng hợp đồng trước.":"Chưa có hợp đồng gốc nào. Tạo mới → Luồng hợp đồng trước.",4000);const p=UI.sel&&cs.find(x=>x.id===UI.sel)||cs.filter(x=>!x.draft).sort((x,y)=>(y.signDate||"").localeCompare(x.signDate||""))[0]||cs[0];docDrawer(null,{accountId:p.accountId,parentId:p.id,type:"Appendix",platform:p.platform,kind:p.kind,owner:p.owner,status:"Signed",sch:2})}
  else if(k==="acc")accDrawer(null);
  else if(k==="note")noteModal(null);
  else if(k==="log"){if(typeof logDrawer==="function")logDrawer(null);else toast("Chưa tải được mô-đun Log")}
  else taskDrawer(null,{type:"task",accountId:a,date:TODAY})};
}
function showPop(anchor,html,cls){const p=$("#pop");p.className="pop"+(cls?" "+cls:"");p.onkeydown=null;p.innerHTML=html;p.hidden=false;const r=anchor.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;let x=Math.min(r.left,innerWidth-w-8),y=r.bottom+6;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);p.style.left=Math.max(8,x)+"px";p.style.top=y+"px";setTimeout(()=>document.addEventListener("pointerdown",popAway),0)}
function popAway(e){if(!e.target.closest("#pop")&&!e.target.closest('[aria-haspopup][aria-expanded="true"]')){hidePop()}}
function hidePop(){const pp=$("#pop"),tg=$('[aria-haspopup][aria-expanded="true"]');if(tg&&pp.contains(document.activeElement))tg.focus();pp.hidden=true;document.removeEventListener("pointerdown",popAway);$$('[aria-haspopup][aria-expanded="true"]').forEach(x=>x.setAttribute("aria-expanded","false"))}
function render(){
 TODAY=isoOf(new Date());
 if(UI.acc!=="ALL"&&!accById(UI.acc))UI.acc="ALL";
 if(!$(".shell")){$("#app").innerHTML=shellHTML();
  $$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
  const th=()=>{const r=document.documentElement,d=!isDark();r.dataset.theme=d?"dark":"light";lsSet("aron_theme",r.dataset.theme);const b=$("#nTheme");b.setAttribute("aria-checked",d);b.querySelector(".tsw2").classList.toggle("dk",d);b.querySelector("b").textContent=d?"Tối":"Sáng";if(PAGES[UI.page].refresh)PAGES[UI.page].render()};
  $("#nTheme").onclick=th;$("#nData").onclick=dataModal;const nv=$("#nView");if(nv)nv.onclick=()=>storeMenu(nv);$("#nLay").onclick=()=>flipLayout(effLay()==="mobile"?"desktop":"mobile");$("#tData").onclick=dataModal;
 }
 if(!PAGES[UI.page])UI.page="flows";
 $$("[data-go]").forEach(b=>b.classList.toggle("on",b.dataset.go===UI.page));
 const open=DB.tasks.filter(t=>!t.done&&t.date&&t.date<=TODAY).length,nc=$("#navcnt");if(nc){nc.hidden=!open;nc.textContent=open}
 PAGES[UI.page].render();setSync(Store.status,Store.msg);vbarSet();
}
/* số phiên bản (cuối menu trái): bấm để xem tác giả */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-about]"))aboutModal()});
/* chặn bấm đúp nút lưu / tạo: trong 1,2 giây chỉ nhận 1 lần */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#wgo,#dsave,#asave,#tsave,#osave,#lsave,#ntOk,#mok,#dupnew,#dupopen");if(!b)return;const t=Date.now();if(b._t&&t-b._t<1200){e.stopImmediatePropagation();e.preventDefault();return}b._t=t},true);
document.addEventListener("keydown",e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){const q=$("#q");if(q){e.preventDefault();q.focus();q.select()}}
 if(e.key==="Escape"){if($(".pmp-pop:not([hidden])")){pmClose();return}if(!$("#pop").hidden)hidePop();else if($("#modal").classList.contains("on"))closeModal();else closeDrawer()}
});

/* ===== hero KPIs & charts helpers ===== */
function heroHTML(docs,title,sub){
 const r=roll(docs),rem=reminders(docs),all=UI.acc==="ALL",a=accById(UI.acc);
 const nC=docs.filter(d=>d.type==="Contract"&&!d.draft).length,nK=docs.filter(d=>d.type!=="Contract"&&!d.draft).length;
 const k=[
  all?["n",IC.bld,"Tổng số Accounts",DB.accounts.length,DB.accounts.filter(x=>x.key).length+" key account"]:["n",IC.bld,"Văn bản",nC+nK,nC+" hợp đồng · "+nK+" PL/CR"],
  ["b",IC.sign,"Doanh số",short(r.value),r.draftN?`Giá trị ký · + ${r.draftN} nháp ${short(r.draftV)}`:"Giá trị ký, không gồm nháp"],
  ["g",IC.coin,"Doanh thu",short(r.paid),"Đã thu · "+pct(r.paid,r.value)+"% doanh số"],
  ["o",IC.wallet,"Còn phải thu",short(r.remain),r.remain?pct(r.remain,r.value)+"% doanh số":"Đã thu đủ"],
  ["r",IC.alert,"Quá hạn thu",short(r.overdue),rem.od.length+" đợt thu trễ",r.overdue>0?"r":""],
  ["a",IC.bell,"Sắp hết hạn",rem.exp.length+" văn bản",rem.exp.length?"Gần nhất còn "+rem.exp[0].days+" ngày":"Trong "+DB.settings.remindDays+" ngày tới",rem.exp.length?"a":""]
 ];
 return`<section class="hero">${CIRC}<img class="hwm" src="logo-white.png" alt="" aria-hidden="true"><div class="ht"><b>${title}</b>${a&&a.key?`<span class="star">${IC.star} Key account</span>`:""}<span>${sub||""}</span></div>
 <div class="kpis num">${k.map(([c,i,l,v,s,st])=>`<div class="kpi ${st||""}"><div class="ic ${c}">${i}</div><div class="kt"><span>${l}</span><b>${v}</b><small>${s}</small></div></div>`).join("")}</div></section>`;
}
let TIP=null;
function tipOn(e,html){if(!TIP){TIP=document.createElement("div");TIP.className="tip";document.body.appendChild(TIP)}TIP.innerHTML=html;TIP.classList.add("on");const x=Math.min(e.clientX+14,innerWidth-TIP.offsetWidth-8),y=e.clientY-TIP.offsetHeight-12;TIP.style.left=x+"px";TIP.style.top=(y<8?e.clientY+16:y)+"px"}
function tipOff(){if(TIP)TIP.classList.remove("on")}
document.addEventListener("pointermove",e=>{const t=e.target.closest&&e.target.closest("[data-tip]");if(t)tipOn(e,t.dataset.tip);else tipOff()});
function barChart(groups,series,{h=200,W=640}={}){
 W=Math.max(300,Math.round(W));
 const P={l:44,r:8,t:14,b:26},iw=W-P.l-P.r,ih=h-P.t-P.b;
 const max=Math.max(1,...groups.flatMap(g=>g.vals));const step=niceStep(max);const top=Math.ceil(max/step)*step;
 const gw=iw/Math.max(1,groups.length),bw=Math.max(6,Math.min(26,(gw-12)/series.length-2));
 let s=`<svg viewBox="0 0 ${W} ${h}" role="img">`;
 for(let v=0;v<=top+1e-6;v+=step){const y=P.t+ih-ih*v/top;s+=`<line class="gl" x1="${P.l}" x2="${W-P.r}" y1="${y}" y2="${y}"/><text class="ax" x="${P.l-6}" y="${y+4}" text-anchor="end">${short(v)}</text>`}
 groups.forEach((g,i)=>{const cx=P.l+gw*i+gw/2,tw=series.length*(bw+2)-2;
  g.vals.forEach((v,j)=>{const bh=ih*v/top,x=cx-tw/2+j*(bw+2),y=P.t+ih-bh;if(v>0)s+=`<path d="${roundTop(x,y,bw,bh)}" fill="${series[j].color}"/>`});
  s+=`<rect x="${P.l+gw*i}" y="${P.t}" width="${gw}" height="${ih}" fill="transparent" data-tip="${esc(g.tip)}"/><text class="ax" x="${cx}" y="${h-8}" text-anchor="middle">${esc(g.label)}</text>`});
 return s+`</svg>`;
}
function niceStep(max){const raw=max/4,mag=Math.pow(10,Math.floor(Math.log10(raw))),n=raw/mag;return(n<=1?1:n<=2?2:n<=5?5:10)*mag}
function roundTop(x,y,w,h){const r=Math.min(4,w/2,h);return`M${x},${y+h}V${y+r}Q${x},${y} ${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h}Z`}

/* ===== drawer & modal basics ===== */
function showDrawer(html,wide){const dr=$("#drawer");dr.className="drawer on"+(wide?" wide":"");dr.innerHTML=html;dr.setAttribute("aria-hidden","false");$("#scrim").classList.add("on");dr.querySelector(".db")?.scrollTo(0,0)}
function closeDrawer(){const dr=$("#drawer");if(!dr.classList.contains("on"))return;dr.classList.remove("on");dr.setAttribute("aria-hidden","true");$("#scrim").classList.remove("on");if(UI.sel){UI.sel=null;PAGES[UI.page].refresh?PAGES[UI.page].refresh():render()}}
function openModal(h,wide){$("#mbox").className="mbox"+(wide?" wide":"");$("#mbox").onkeydown=null;$("#mbox").innerHTML=h;$("#modal").classList.add("on")}
function closeModal(){$("#modal").classList.remove("on")}
function confirmBox(title,msg,ok,fn,danger){openModal(`<h3>${esc(title)}</h3><p>${esc(msg)}</p><div class="mrow"><button class="btn" id="mno">Hủy</button><button class="btn ${danger?"dan":"pri"}" id="mok">${esc(ok)}</button></div>`);$("#mno").onclick=closeModal;$("#mok").onclick=fn}
/* Xác nhận xóa / ghi đè dữ liệu (chế độ Supabase). Luật nằm trên server (migration aron_confirm_rules):
   mỗi lần 1 mã (supabase.auth.reauthenticate), mã dùng được 24 giờ, dùng xong hết hiệu lực;
   sai quá 3 lần: thành viên bị khóa tài khoản (admin mở lại), quản trị viên chờ 24 giờ.
   Xóa / thay toàn bộ (admin): có thành viên khác đang dùng thì cần 1 người đồng ý (wipeFlow, wipeCheck). Chế độ local: xác nhận thường. */
const mailErr=e=>{const m=e.message||"";return/not.authorized/i.test(m)?"Email mặc định của Supabase chưa gửi được tới địa chỉ này (chỉ gửi cho thành viên tổ chức Supabase).":/rate limit/i.test(m)?"Hệ thống email đã chạm giới hạn gửi trong giờ. Thử lại sau.":/security purposes|after \d+ seconds/i.test(m)||e.status===429?"Vừa gửi mã. Chờ một chút rồi thử lại.":"Không gửi được email: "+m};
const dtm=s=>{if(!s)return"";const d=new Date(s),z=x=>String(x).padStart(2,"0");return`${z(d.getHours())}:${z(d.getMinutes())} ${z(d.getDate())}/${z(d.getMonth()+1)}`};
const SBON=()=>Store.mode==="supabase"&&Store.sb&&Store.user;
const codeHTML=()=>`<div class="dcf"><div class="dcf-h">${IC.mail}<span>Xác nhận qua email đăng nhập <b>${esc(Store.user?.email||"")}</b></span></div><div class="dcf-r"><input id="dcode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Mã xác nhận" aria-label="Mã xác nhận" disabled><button class="btn sm" id="dsend" type="button" hidden>Gửi mã</button></div><div class="dcf-m muted" id="dmsg">Đang kiểm tra…</div></div>`;
async function codeBind(ok,verify,done){
 const ci=$("#dcode"),send=$("#dsend"),em=esc(Store.user?.email||""),msg=t=>{const m=$("#dmsg");if(m)m.innerHTML=t};let st={},adm=false;
 const warn=f=>f?` Đã nhập sai ${f} lần${f>=3?`, sai thêm 1 lần nữa ${adm?"phải chờ 24 giờ mới thử lại":"tài khoản sẽ bị khóa"}`:""}.`:"";
 const active=(sent,exp,f)=>{ci.disabled=false;send.hidden=true;msg(`Mã đã gửi tới <b>${em}</b> lúc ${dtm(sent)}, dùng được đến ${dtm(exp)}.${warn(f)}`);ci.focus()};
 const cool=u=>{ci.disabled=true;send.hidden=true;ok.disabled=true;msg(`<span class="err">Nhập sai quá 3 lần. Thử lại sau ${dtm(u)}.</span>`)};
 const none=t=>{ci.disabled=true;ok.disabled=true;send.hidden=false;send.disabled=false;msg(t||"Bấm Gửi mã để nhận 1 mã qua email. Mã dùng được 24 giờ.")};
 try{const{data,error}=await Store.sb.rpc("aron_confirm_state");if(error)throw error;st=data||{}}catch(e){msg(`<span class="err">${esc("Lỗi: "+(e.message||e))}</span>`);return}
 adm=!!st.admin;
 if(st.cool_until)cool(st.cool_until);else if(st.active)active(st.sent_at,st.expires_at,st.fails);else none(st.fails?"Bấm Gửi mã để nhận 1 mã qua email."+warn(st.fails):"");
 send.onclick=async()=>{send.disabled=true;msg("Đang gửi mã…");let r;try{r=await Store.sb.auth.reauthenticate()}catch(e){r={error:e}}
  if(r.error){send.disabled=false;msg(`<span class="err">${esc(mailErr(r.error))}</span>`);return}
  const t=Date.now();active(t,t+864e5,st.fails)};
 ci.oninput=()=>{ci.value=ci.value.replace(/\D/g,"");ok.disabled=ci.value.length<6};
 ci.onkeydown=e=>{if(e.key==="Enter"&&!ok.disabled)ok.click()};
 ok.onclick=async()=>{ok.disabled=true;msg("Đang kiểm tra mã…");let res;try{const{data,error}=await verify(ci.value);if(error)throw error;res=data||{}}catch(e){ok.disabled=false;msg(`<span class="err">${esc("Lỗi: "+(e.message||e))}</span>`);return}
  const s=res.status;
  if(s==="ok"){msg("Đã xác nhận.");return done()}
  if(s==="wrong"){st.fails=res.fails;ok.disabled=false;ci.select();msg(`<span class="err">Mã không đúng.${warn(res.fails)}</span>`);return}
  if(s==="cooldown")return cool(res.until);
  if(s==="locked"){ci.disabled=true;msg('<span class="err">Nhập sai quá 3 lần. Tài khoản đã bị khóa, liên hệ quản trị viên để mở lại.</span>');setTimeout(async()=>{try{await Store.sb.auth.signOut()}catch(e){}location.reload()},3500);return}
  if(s==="nocode"||s==="expired"){ci.value="";return none("Mã đã dùng hoặc đã hết hạn. Bấm Gửi mã để nhận mã mới.")}
  if(s==="need_approval")return msg('<span class="err">Đang có thành viên khác sử dụng app, cần 1 người đồng ý. Đóng hộp này và mở lại.</span>');
  if(s==="gone")return msg('<span class="err">Yêu cầu đã hết hạn hoặc đã được xử lý.</span>');
  msg('<span class="err">Tài khoản không có quyền thực hiện thao tác này.</span>')};
}
function dangerBox(title,msgHTML,okLabel,run,o){o=o||{};const sb=SBON();
 openModal(`<h3>${esc(title)}</h3><p>${msgHTML}</p>${o.extra||""}${sb?codeHTML():o.typed?`<div class="f" style="margin-top:12px"><label for="dcode">Gõ <b>XOA</b> để xác nhận</label><input id="dcode" autocomplete="off" placeholder="XOA"></div>`:""}
 <div class="mrow"><button class="btn" id="mno">Hủy</button><button class="btn dan" id="mok" ${sb||o.typed?"disabled":""}>${o.icon||""}${esc(okLabel)}</button></div>`);
 const ok=$("#mok"),ci=$("#dcode");$("#mno").onclick=closeModal;
 const go=async()=>{ok.disabled=true;try{await run()}catch(e){console.error(e);toast("Lỗi: "+(e.message||e),4000);ok.disabled=false}};
 if(!sb){if(o.typed)ci.oninput=()=>ok.disabled=ci.value.trim().toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g,"")!=="XOA";ok.onclick=go;return}
 codeBind(ok,c=>Store.sb.rpc("aron_confirm_code",{p_code:c,p_action:o.act||"del"}),go);
}
/* Xóa / thay toàn bộ dữ liệu (chỉ admin). Có thành viên khác đang dùng (phiên trong 30 ngày): gửi yêu cầu, 1 người đồng ý bằng mã email của họ, admin xóa trong 24 giờ. Không có ai: admin tự xác nhận bằng mã. */
async function wipeFlow(title,msgHTML,okLabel,run,o){o=o||{};
 if(!SBON())return dangerBox(title,msgHTML,okLabel,run,o);
 const runS=async()=>{await run();clearTimeout(Store.timer);if(await pushNow())try{await Store.sb.rpc("aron_wipe_close")}catch(e){}};
 let w;try{const{data,error}=await Store.sb.rpc("aron_wipe_state");if(error)throw error;w=data||{}}catch(e){return toast("Lỗi: "+(e.message||e),4000)}
 if(!w.need)return dangerBox(title,msgHTML,okLabel,runS,Object.assign({},o,{act:"wipe"}));
 const r=w.req,ap=r&&r.status==="approved",pend=r&&r.status==="pending",rej=r&&r.status==="rejected",who=x=>esc(x.ap_name||x.ap_email||"");
 const names=(w.members||[]).map(m=>esc(m.name||m.email)).join(", ");
 openModal(`<h3>${esc(title)}</h3><p>${msgHTML}</p>${ap?o.extra||"":""}
 <div class="dcf"><div class="dcf-h">${IC.mail}<span>${ap?`<b>${who(r)}</b> đã đồng ý lúc ${dtm(r.ap_at)}. Thực hiện được đến ${dtm(+new Date(r.ap_at)+864e5)}.`:pend?`Đã gửi yêu cầu lúc ${dtm(r.at)}. Đang chờ 1 thành viên đồng ý qua email.`:rej?`<b>${who(r)}</b> không đồng ý (${dtm(r.ap_at)}).`:"Đang có thành viên khác sử dụng app, cần ít nhất 1 người đồng ý qua email."}</span></div>
 <div class="dcf-m muted">Thành viên đang sử dụng: ${names}.${pend?" Yêu cầu hiện ra khi họ mở app.":""}</div></div>
 <div class="mrow"><button class="btn" id="mno">Đóng</button>${pend||ap?'<button class="btn" id="wcan">Hủy yêu cầu</button>':""}${ap?`<button class="btn dan" id="mok">${o.icon||""}${esc(okLabel)}</button>`:pend?"":`<button class="btn pri" id="wreq">Gửi yêu cầu đồng ý</button>`}</div>`);
 $("#mno").onclick=closeModal;const on=(id,f)=>{const b=$("#"+id);if(b)b.onclick=f};
 on("wreq",async()=>{const{error}=await Store.sb.rpc("aron_wipe_request");if(error)return toast("Lỗi: "+error.message,4000);toast("Đã gửi yêu cầu. Báo thành viên mở app để đồng ý.",4500);wipeFlow(title,msgHTML,okLabel,run,o)});
 on("wcan",async()=>{try{await Store.sb.rpc("aron_wipe_close")}catch(e){}closeModal();toast("Đã hủy yêu cầu")});
 on("mok",async()=>{const b=$("#mok");b.disabled=true;try{await runS()}catch(e){console.error(e);toast("Lỗi: "+(e.message||e),4000);b.disabled=false}});
}
/* thành viên: có yêu cầu xóa toàn bộ đang chờ đồng ý thì hiện hộp đồng ý / không đồng ý */
let WCK=0;
async function wipeCheck(){
 if(!SBON()||Date.now()-WCK<120000||$("#modal.on")||$(".drawer.on"))return;WCK=Date.now();
 let L=[];try{const{data,error}=await Store.sb.rpc("aron_wipe_pending");if(error)throw error;L=data||[]}catch(e){return}
 if(!L.length||$("#modal.on"))return;const r=L[0];
 openModal(`<h3>Yêu cầu xóa toàn bộ dữ liệu</h3><p><b>${esc(r.by_name||r.by_email)}</b> (quản trị viên) muốn xóa hoặc thay toàn bộ dữ liệu, gửi lúc ${dtm(r.at)}. Cần 1 thành viên đồng ý.</p>${codeHTML()}
 <div class="mrow"><button class="btn" id="mno">Để sau</button><button class="btn" id="wrej">Không đồng ý</button><button class="btn dan" id="mok" disabled>Đồng ý</button></div>`);
 $("#mno").onclick=closeModal;
 $("#wrej").onclick=async()=>{try{await Store.sb.rpc("aron_wipe_reject",{p_id:r.id})}catch(e){}closeModal();toast("Đã từ chối yêu cầu")};
 codeBind($("#mok"),c=>Store.sb.rpc("aron_wipe_approve",{p_id:r.id,p_code:c}),()=>{closeModal();toast("Đã đồng ý. Quản trị viên có 24 giờ để thực hiện.",4500)});
}

/* ===== nhập ngày dd/mm/yyyy: gõ liên tục 01082026 → 01/08/2026, vẫn có nút chọn lịch ===== */
const NVAL=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");
const isoToDmy=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"";
function dmyToIso(t){t=String(t||"").trim();if(!t)return"";if(/^\d{4}-\d{2}-\d{2}$/.test(t))return t;let d,m,y;const p=t.split(/[\/.\-\s]+/).filter(Boolean);
 if(p.length===3)[d,m,y]=p;else{const g=t.replace(/\D/g,"");if(g.length!==8&&g.length!==6)return null;d=g.slice(0,2);m=g.slice(2,4);y=g.slice(4)}
 if(String(y).length===2)y="20"+y;if(String(y).length!==4)return null;d=+d;m=+m;y=+y;
 const dt=new Date(Date.UTC(y,m-1,d));if(!d||!m||y<1900||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return null;
 return y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0")}
const maskDmy=t=>{const g=t.replace(/\D/g,"").slice(0,8);return g.length>4?g.slice(0,2)+"/"+g.slice(2,4)+"/"+g.slice(4):g.length>2?g.slice(0,2)+"/"+g.slice(2):g};
function enhanceDate(el){
 if(el._dt)return;el._dt=1;const iso=NVAL.get.call(el);
 el.type="text";el.classList.add("dti");el.setAttribute("inputmode","numeric");el.setAttribute("autocomplete","off");el.setAttribute("maxlength","10");if(!el.placeholder)el.placeholder="dd/mm/yyyy";
 NVAL.set.call(el,isoToDmy(iso));
 Object.defineProperty(el,"value",{configurable:true,get(){return dmyToIso(NVAL.get.call(el))||""},set(v){NVAL.set.call(el,isoToDmy(v)||"");el.classList.remove("bad")}});
 el.addEventListener("input",e=>{const t=NVAL.get.call(el);el.classList.remove("bad");if(e.inputType&&e.inputType.indexOf("delete")===0)return;
  if(/^[\d\/]*$/.test(t)&&[...t].every((c,i)=>c!=="/"||i===2||i===5)){const m=maskDmy(t);if(m!==t)NVAL.set.call(el,m)}});
 el.addEventListener("blur",()=>{const t=NVAL.get.call(el);if(!t)return el.classList.remove("bad");const r=dmyToIso(t);if(r){NVAL.set.call(el,isoToDmy(r));el.classList.remove("bad")}else el.classList.add("bad")});
 const w=document.createElement("span");w.className="dtw";el.parentNode.insertBefore(w,el);w.appendChild(el);
 const nat=document.createElement("input");nat._dt=1;nat.type="date";nat.className="dtn";nat.tabIndex=-1;nat.setAttribute("aria-hidden","true");
 const b=document.createElement("button");b.type="button";b.className="dtb";b.tabIndex=-1;b.title="Chọn trên lịch";b.setAttribute("aria-label","Chọn ngày trên lịch");b.innerHTML=S('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',15);
 w.append(nat,b);
 b.onclick=()=>{if(el.disabled||el.readOnly)return;nat.value=el.value;try{nat.showPicker()}catch(e){nat.focus();nat.click()}};
 nat.onchange=()=>{if(!nat.value)return;el.value=nat.value;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))};
}
const enhanceDates=root=>(root||document).querySelectorAll('input[type=date]:not(.dtn)').forEach(enhanceDate);
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches&&n.matches('input[type=date]:not(.dtn)'))enhanceDate(n);else if(n.querySelector&&n.querySelector('input[type=date]'))enhanceDates(n)}}).observe(document.documentElement,{childList:true,subtree:true});

/* ===== File đính kèm: văn bản ký, tài liệu liên quan, chứng từ thu tiền (Supabase Storage, bucket evidence) ===== */
const CLIP='<path d="m20.5 11.2-8.3 8.3a5.2 5.2 0 0 1-7.4-7.4l8.3-8.3a3.5 3.5 0 0 1 4.9 4.9l-8.3 8.3a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/>';
const IC_FILE='<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>';
const FCAT={sign:"Bản đã ký",rel:"Tài liệu liên quan"};
const fExt=f=>((String(f.name||"").match(/\.(\w{1,5})$/)||[])[1]||(/^image\//.test(f.type||"")?"img":"file")).toUpperCase();
const fSize=n=>!n?"":n>=1048576?(n/1048576).toFixed(1).replace(".",",")+" MB":Math.max(1,Math.round(n/1024))+" KB";
function pickFiles(multi){return new Promise(res=>{const i=document.createElement("input");i.type="file";i.multiple=!!multi;i.accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.heic,.webp,image/*,application/pdf";i.onchange=()=>res([...i.files]);i.oncancel=()=>res([]);i.click()})}
async function upDocFile(file){
 if(!Store.sb)throw new Error("Cần đăng nhập dữ liệu dùng chung để đính kèm file.");
 if(typeof shrink==="function")file=await shrink(file);
 if(file.size>25*1048576)throw new Error(`"${file.name}" lớn hơn 25 MB, chưa tải lên được.`);
 const path=`${filePre()}hd/${TODAY.slice(0,4)}/${TODAY.slice(5,7)}/${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}_${safeName(file.name)}`;
 const{error}=await Store.sb.storage.from("evidence").upload(path,file,{contentType:file.type||"application/octet-stream",upsert:false});
 if(error)throw new Error("Không tải lên được "+file.name+": "+error.message);
 return{name:file.name,type:file.type||"",size:file.size,store:"sb",path,at:TODAY};
}
function rmDocFiles(paths){paths=(paths||[]).filter(Boolean);if(paths.length&&Store.sb)Store.sb.storage.from("evidence").remove(paths).catch(()=>{})}
const docPaths=d=>[...(d.files||[]),...(d.installments||[]).flatMap(i=>i.docs||[])].filter(f=>f&&f.store==="sb").map(f=>f.path);
function viewFile(f,onRemove){
 const img=/^image\//.test(f.type||""),pdf=/pdf/i.test(f.type||"")||/\.pdf$/i.test(f.name||""),touch=matchMedia("(pointer:coarse)").matches||/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 openModal(`<h3 class="fvh" title="${esc(f.name)}">${esc(f.name)}</h3><div id="evb" class="empty" style="padding:30px">Đang mở…</div><div class="mrow">${onRemove?'<button class="btn dan" id="evrm">Gỡ file</button><div class="sp"></div>':""}<a class="btn" id="evdl" hidden target="_blank" rel="noopener">Mở tab mới</a><button class="btn pri" id="evx">Đóng</button></div>`,true);
 $("#evx").onclick=closeModal;
 if(onRemove)$("#evrm").onclick=()=>{closeModal();onRemove();toast("Đã gỡ file. Bấm Lưu để ghi nhận.",3500)};
 evidenceURL(f).then(u=>{const a=$("#evdl"),b=$("#evb");if(!a||!b)return;a.href=u;a.hidden=false;
  if(img)b.outerHTML=`<img src="${u}" alt="${esc(f.name)}" class="fvimg">`;
  else if(pdf&&!touch)b.outerHTML=`<iframe src="${u}" title="${esc(f.name)}" class="fvpdf"></iframe>`;
  else{b.innerHTML=`<span class="fic big">${esc(fExt(f))}</span><div style="margin-top:10px">${pdf?"Bấm Mở file để xem toàn bộ văn bản.":"File này không xem trước được trong app."}</div>`;a.textContent="Mở file";a.classList.add("pri");$("#evx").classList.remove("pri")}
 }).catch(e=>{const b=$("#evb");if(b)b.textContent=e.message});
}
/* nút mở xem nhanh ở dòng luồng văn bản: 1 file mở luôn, nhiều file hiện danh sách */
const fileBtn=d=>{const n=(d.files||[]).length;return n?`<button type="button" class="fbtn" data-vf="${d.id}" aria-haspopup="${n>1?"menu":"dialog"}" aria-expanded="false" title="${n>1?`Xem ${n} file đính kèm`:"Mở xem: "+esc(d.files[0].name)}" aria-label="Mở xem file đính kèm">${S(CLIP,14)}${n>1?`<b>${n}</b>`:""}</button>`:""};
function openDocFiles(id,anchor){
 const d=DB.docs.find(x=>x.id===id);if(!d||!(d.files||[]).length)return;
 const fs=[...d.files].sort((a,b)=>(a.cat==="sign"?0:1)-(b.cat==="sign"?0:1));
 if(fs.length===1)return viewFile(fs[0]);
 anchor.setAttribute("aria-expanded","true");
 showPop(anchor,`<div role="menu">${fs.map((f,i)=>`<button class="mi" role="menuitem" data-fi="${i}"><span class="fic">${esc(fExt(f))}</span><span style="min-width:0"><b class="fnm1">${esc(f.name)}</b><small>${esc(FCAT[f.cat]||"Tài liệu")}${f.size?" · "+fSize(f.size):""}</small></span></button>`).join("")}</div>`);
 $$("#pop [data-fi]").forEach(b=>b.onclick=()=>{hidePop();viewFile(fs[+b.dataset.fi])});
}
/* hộp file của văn bản (trong drawer / wizard) */
function filesBox(box,o){
 const fs=(o.files||[]).map(f=>Object.assign({},f)),removed=[],ro=!!o.ro;
 const draw=()=>{box.innerHTML=`<div class="fbox">${fs.length?`<div class="flist">${fs.map((f,i)=>`<div class="fit"><button type="button" class="fopen" data-fo="${i}" title="Mở xem"><span class="fic">${esc(fExt(f))}</span><span class="fnm"><b>${esc(f.name)}</b><small>${esc(FCAT[f.cat]||"Tài liệu")}${f.size?" · "+fSize(f.size):""}${f.at?" · "+dmy(f.at):""}</small></span></button>${ro?"":`<button type="button" class="btn ghost sm icon" data-fr="${i}" title="Gỡ file" aria-label="Gỡ file">${IC.x}</button>`}</div>`).join("")}</div>`:`<div class="fnone">${ro?"Chưa có file đính kèm.":"Chưa có file. Đính kèm bản đã ký để mở xem nhanh ngay từ luồng văn bản."}</div>`}${ro?"":`<div class="fbar"><button type="button" class="btn sm" data-fa="sign">${S(CLIP,14)}Bản đã ký</button><button type="button" class="btn sm" data-fa="rel">${S(CLIP,14)}Tài liệu liên quan</button></div>`}</div>`};
 draw();
 box.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b||!box.contains(b))return;
  if(b.dataset.fo!=null)return viewFile(fs[+b.dataset.fo]);
  if(b.dataset.fr!=null){const f=fs.splice(+b.dataset.fr,1)[0];if(f&&f.store==="sb")removed.push(f.path);draw();o.onChange&&o.onChange();return toast("Đã gỡ file. Bấm Lưu để ghi nhận.",3000)}
  if(b.dataset.fa){const cat=b.dataset.fa,list=await pickFiles(true);if(!list.length)return;toast(`Đang tải lên ${list.length} file…`,60000);let ok=0,err="";
   for(const f of list){try{const r=await upDocFile(f);r.cat=cat;fs.push(r);ok++}catch(x){err=x.message}}
   draw();if(ok)o.onChange&&o.onChange();toast(err||`Đã đính kèm ${ok} file. Bấm Lưu để ghi nhận.`,err?5500:3500)}});
 return{files:()=>fs.map(f=>Object.assign({},f)),removed:()=>removed.slice()};
}

/* ===== Lịch thu tiền: Giá trị HĐ → (không bắt buộc) Giai đoạn → Đợt thu, mỗi đợt có điều kiện thu ===== */
const r2=x=>Math.round(x*100)/100;
const pctTx=x=>String(r2(x)).replace(".",",");
const pctNum=t=>{const v=parseFloat(String(t||"").replace(",","."));return isFinite(v)?v:0};
const near100=p=>Math.abs(p-100)<.05;
const CTS=[["bb","BB xác nhận","Biên bản xác nhận công việc"],["hd","HĐ nháp","Hóa đơn nháp"],["dn","Đề nghị TT","Văn bản đề nghị thanh toán"]];
const CTN={bb:"Biên bản xác nhận công việc",hd:"Hóa đơn nháp",dn:"Văn bản đề nghị thanh toán",k:"Chứng từ khác"};
const mBetween=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7));
const IC_SPLIT='<rect x="3.5" y="4" width="17" height="6" rx="1.5"/><rect x="3.5" y="14" width="7.5" height="6" rx="1.5"/><rect x="13" y="14" width="7.5" height="6" rx="1.5"/>';
/* ghi nhớ điều kiện tự nhập để lần sau chọn nhanh */
function keepConds(rows){const s=DB.settings;s.payConds=Array.isArray(s.payConds)?s.payConds:[];(rows||[]).forEach(r=>{const c=(r.dm==="cond"&&r.cond||"").trim();if(c&&!s.payConds.includes(c))s.payConds.unshift(c)});s.payConds=s.payConds.slice(0,20)}
function schedEditor(box,o){
 /* o: {value, rows, ro, paid, anchors:()=>({sign,eff}), onChange, lock:i=>bool (đợt khóa), docs:false (ẩn chứng từ), tag:i=>html (nhãn đợt), keep (đổi tổng giữ số tiền các đợt)} */
 let V=+o.value||0;const ro=!!o.ro,dis=ro?"disabled":"",showPaid=o.paid!==false,removed=[],lockI=i=>!!(o.lock&&o.lock(i)),VN=o.vname||"giá trị hợp đồng";
 const AN=()=>o.anchors?o.anchors():{};
 const blankItem=(pp,amount)=>({id:uid(),fix:false,pp,amount,dm:"date",due:"",cond:"",days:"",done:"",paid:0,paidDate:"",docs:[],_open:true});
 const ph=[];
 (o.rows||[]).forEach(r=>{const key=r.pi!=null?"i"+r.pi:"n"+(r.phase||"");let g=ph[ph.length-1];if(!g||g.key!==key){g={key,name:r.phase||"",pct:0,amount:0,items:[]};ph.push(g)}
  const dm=DM_KEYS.includes(r.dm)?r.dm:"date";
  g.items.push({id:r.id||uid(),fix:r.fix===true?true:r.fix===false?false:(o.rows||[]).length>1,pp:r.ppct!=null&&r.ppct!==""?+r.ppct:null,cp:+r.pct||0,amount:+r.amount||0,dm,due:dm==="date"?(r.due||""):"",cond:r.cond||"",days:r.days!=null&&r.days!==""?+r.days:"",done:r.done||"",paid:+r.paid||0,paidDate:r.paidDate||"",docs:(r.docs||[]).map(f=>Object.assign({},f))})});
 ph.forEach(g=>{g.amount=g.items.reduce((a,i)=>a+i.amount,0);const cp=g.items.reduce((a,i)=>a+i.cp,0);g.pct=V&&g.amount?g.amount/V*100:cp;
  g.items.forEach(i=>{if(g.amount)i.pp=i.amount/g.amount*100;else if(i.pp==null)i.pp=cp?i.cp/cp*100:0;delete i.cp;i._open=false})});
 {const f=ph.flatMap(g=>g.items).find(i=>!(i.amount>0&&i.paid>=i.amount));if(f)f._open=true}
 if(!ph.length)ph.push({name:"",pct:100,amount:V,items:[blankItem(100,V)]});
 let phased=ph.length>1;ph.forEach(g=>g.fix=phased);
 if(!phased){ph[0].pct=100;ph[0].amount=V;if(o.keep)ph[0].items.forEach(i=>{i.pp=V?i.amount/V*100:0})}
 const sumA=()=>ph.reduce((a,g)=>a+g.amount,0),sumP=()=>ph.reduce((a,g)=>a+g.pct,0);
 const gA=g=>g.items.reduce((a,i)=>a+i.amount,0),gP=g=>g.items.reduce((a,i)=>a+i.pp,0);
 const fire=()=>o.onChange&&o.onChange();
 const spread=g=>{g.items.forEach(i=>{if(i.pp>0)i.amount=Math.round(g.amount*i.pp/100);else if(i.amount>0&&g.amount)i.pp=i.amount/g.amount*100});const l=g.items[g.items.length-1];if(l&&g.amount&&near100(gP(g)))l.amount+=g.amount-gA(g)};
 const fixLast=()=>{const l=ph[ph.length-1];if(phased&&l&&V&&near100(sumP())){const d=V-sumA();if(d){l.amount+=d;spread(l)}}};
 /* Tự chia cho đủ 100%: đợt / giai đoạn chưa nhập tay (fix) và chưa thu tiền chia đều phần còn lại.
    Đợt nhập tay giữ nguyên. Thêm đợt khi đã đủ 100% mà không còn đợt tự chia: đợt cuối chưa thu chia bớt cho đợt mới. */
 const autoK=i=>!i.fix&&!(i.paid>0),autoP=g=>!g.fix&&!g.items.some(i=>i.paid>0);
 const balK=g=>{const A=g.items.filter(autoK);if(!A.length)return;const F=g.items.filter(i=>!autoK(i)),lp=Math.max(0,100-F.reduce((a,i)=>a+i.pp,0));
  if(g.amount){const la=Math.max(0,g.amount-F.reduce((a,i)=>a+i.amount,0)),e=Math.floor(la/A.length);A.forEach((i,x)=>{i.amount=x===A.length-1?la-e*(A.length-1):e;i.pp=i.amount/g.amount*100})}
  else A.forEach(i=>{i.pp=lp/A.length;i.amount=0})};
 const balP=()=>{if(!phased)return;const A=ph.filter(autoP);if(!A.length)return;const F=ph.filter(g=>!autoP(g)),lp=Math.max(0,100-F.reduce((a,g)=>a+g.pct,0));
  if(V){const la=Math.max(0,V-F.reduce((a,g)=>a+g.amount,0)),e=Math.floor(la/A.length);A.forEach((g,x)=>{g.amount=x===A.length-1?la-e*(A.length-1):e;g.pct=g.amount/V*100;spread(g)})}
  else A.forEach(g=>{g.pct=lp/A.length;g.amount=0;spread(g)})};
 /* không còn mục tự chia mà tổng đã đủ / còn thiếu: mở mục cuối chưa thu cho tự chia (trừ mục vừa sửa) */
 const freeLast=(arr,isA,canA,skip)=>{if(arr.some((x,k)=>k!==skip&&isA(x)))return;for(let k=arr.length-1;k>=0;k--)if(k!==skip&&canA(arr[k])){arr[k].fix=false;return}};
 const stOf=i=>{const d=insDue(i,AN());return i.amount>0&&i.paid>=i.amount?["ok","Đã thu đủ"]:d&&d<TODAY&&i.amount>0?["bad","Quá hạn thu"]:i.paid>0?["soon","Thu một phần"]:!d&&i.dm!=="date"?["wait",i.dm==="sign"?"Chờ ký":i.dm==="eff"?"Chờ hiệu lực":"Chờ điều kiện"]:["","Chưa thu"]};
 const dueLine=i=>{const d=insDue(i,AN());return d?"→ Hạn thu "+dmy(d):i.dm==="sign"?"Chưa có ngày ký":i.dm==="eff"?"Chưa có ngày hiệu lực":"Chưa có"};
 const dueTx=i=>{const d=insDue(i,AN());return d?"Hạn "+dmy(d)+(i.dm!=="date"?" · "+condTx(i):""):i.dm==="date"?"Chưa có hạn":condTx(i)};
 const tagD=(d,ok)=>Math.abs(d)<1?`<span class="tag ok">${ok||"Khớp"}</span>`:d>0?`<span class="tag soon">Còn thiếu ${fmt(d)} đ</span>`:`<span class="tag bad">Vượt ${fmt(-d)} đ</span>`;
 const gTot=g=>`<span>Các đợt: ${pctTx(g.amount&&Math.abs(g.amount-gA(g))<1?100:gP(g))}% · ${fmt(gA(g))} đ</span>${g.amount?tagD(g.amount-gA(g)):""}`;
 const totHTML=()=>{const A0=phased?sumA():gA(ph[0]),P0=phased?sumP():gP(ph[0]),d=V-A0;return`<b>${phased?`Tổng ${ph.length} giai đoạn`:`Tổng ${ph[0].items.length} đợt`}: ${pctTx(V&&Math.abs(d)<1?100:P0)}% · ${fmt(A0)} đ</b> ${V?tagD(d,"Khớp "+VN):'<span class="muted">· nhập giá trị để tính</span>'}`};
 const actHTML=(i,p,j,g)=>ro||lockI(i)?"":`${showPaid&&i.amount>0&&i.paid<i.amount?`<button type="button" class="btn ghost sm icon sfull" data-full="${p}-${j}" title="Ghi nhận đã thu đủ đợt này" aria-label="Thu đủ đợt này">${S('<path d="m5 12.5 4.5 4.5L19 7.5"/>',15)}</button>`:""}${g.items.length>1?`<button type="button" class="btn ghost sm icon" data-rmi="${p}-${j}" title="Xóa đợt" aria-label="Xóa đợt">${IC.x}</button>`:""}`;
 const condOpts=i=>{const saved=Array.isArray(DB.settings.payConds)?DB.settings.payConds:[],cs=[...new Set([...(i.dm==="cond"&&i.cond.trim()?[i.cond.trim()]:[]),...saved])];
  return DM_LIST.map(([v,l])=>`<option value="${v}" ${i.dm===v?"selected":""}>${l}</option>`).join("")
   +(cs.length?`<optgroup label="Điều kiện đã dùng">${cs.map(c=>`<option value="c:${esc(c)}" ${i.dm==="cond"&&i.cond.trim()===c?"selected":""}>Khi ${esc(c)}</option>`).join("")}</optgroup>`:"")
   +`<optgroup label="Khác"><option value="new" ${i.dm==="cond"&&!i.cond.trim()?"selected":""}>+ Điều kiện khác…</option><option value="per">Chia định kỳ (tháng / quý / năm)…</option></optgroup>`};
 const docsHTML=(i,p,j)=>{const by=t=>i.docs.map((f,x)=>({f,x})).filter(z=>(z.f.t||"k")===t);
  const chip=(z,lbl)=>`<button type="button" class="ctc on" data-dv="${p}-${j}-${z.x}" title="${esc(CTN[z.f.t||"k"])}: ${esc(z.f.name)}"><i>${S('<path d="m5 12.5 4.5 4.5L19 7.5"/>',12)}</i>${esc(lbl)}</button>`;
  return CTS.map(([t,s,l])=>{const zs=by(t);return zs.length?zs.map((z,n)=>chip(z,s+(zs.length>1?" "+(n+1):""))).join(""):ro?`<span class="ctc" title="${l}: chưa có">${s}</span>`:`<button type="button" class="ctc" data-du="${p}-${j}-${t}" title="Tải lên ${l}">${IC.plus}${s}</button>`}).join("")
   +by("k").map((z,n)=>chip(z,"Khác"+(by("k").length>1?" "+(n+1):""))).join("")
   +(ro?"":`<button type="button" class="ctc add" data-dk="${p}-${j}" aria-haspopup="menu" aria-expanded="false" title="Thêm chứng từ">${IC.plus}Thêm</button>`)};
 const kyHTML=(g,i,p,j)=>{const[c,t]=stOf(i),nd=i.docs.length,k=`${p}-${j}`,anc=DM_ANCHOR[i.dm],dz=ro||lockI(i)?"disabled":"";
  const cond=i.dm==="date"?`<span class="kgrp"><span class="kt">→ Hạn thu</span><input type="date" data-s="due" value="${i.due}" aria-label="Hạn thu" ${dz}></span>`
   :`${i.dm==="cond"?`<input data-s="cond" class="kcond" value="${esc(i.cond)}" placeholder="việc / mốc cần hoàn thành" aria-label="Điều kiện" ${dz}>`:""}<span class="kt">+</span><input data-s="days" class="kdays" inputmode="numeric" value="${i.days===""?"":i.days}" placeholder="0" aria-label="Số ngày" ${dz}><span class="kt">ngày</span>${anc?"":`<span class="kt kdue">${dueLine(i)}</span>`}`;
  return`<div class="ky ${i._open?"open":""}" data-p="${p}" data-j="${j}">
   <div class="kyh"><button type="button" class="kyt" data-tg="${k}" aria-expanded="${!!i._open}" title="Mở / thu gọn chi tiết đợt"><span class="kyl">Đợt</span><span class="sk ${c}">${j+1}</span><span class="kchv">${IC.chev}</span></button>
    <label class="kf kp"><input data-s="pp" inputmode="decimal" value="${i.pp?pctTx(i.pp):""}" placeholder="0" aria-label="Tỷ lệ %" ${dz}><em>${phased?"% GĐ":"% HĐ"}</em></label>
    <label class="kf ka"><input data-s="amount" inputmode="numeric" value="${i.amount?fmt(i.amount):""}" placeholder="0" aria-label="Số tiền đợt" ${dz}><em>đ</em></label>
    <span class="kys"><span class="kst ${c}">${t}</span><span class="kyd">${esc(dueTx(i))}</span>${o.tag?o.tag(i)||"":""}${nd?`<span class="kyc" title="${nd} chứng từ">${S(CLIP,12)}${nd}</span>`:""}</span>
    <span class="sact">${actHTML(i,p,j,g)}</span></div>
   <div class="kyb">
    ${lockI(i)&&!ro?'<div class="kr"><span class="kl"></span><div class="kc"><span class="kt">Đợt đã thu tiền hoặc có chứng từ nên giữ nguyên.</span></div></div>':""}
    <div class="kr"><span class="kl">Thu khi</span><div class="kc"><select data-s="dm" aria-label="Điều kiện thu" ${dz}>${condOpts(i)}</select>${cond}</div></div>
    ${anc?`<div class="kr"><span class="kl">${anc}</span><div class="kc"><input type="date" data-s="done" value="${i.done}" aria-label="${anc}" ${dz}><span class="kt kdue">${dueLine(i)}</span></div></div>`:""}
    ${i._per&&!ro?`<div class="kr kper"><span class="kl">Định kỳ</span><div class="kc"><span class="kt">Chia thành</span><input data-pq="n" class="kdays" inputmode="numeric" placeholder="số" aria-label="Số lần"><span class="kt">lần, mỗi</span><select data-pq="step" aria-label="Chu kỳ"><option value="">chọn chu kỳ</option><option value="1">tháng</option><option value="3">quý (3 tháng)</option><option value="6">6 tháng</option><option value="12">năm</option></select><span class="kt">từ</span><input type="date" data-pq="first" aria-label="Ngày thu lần đầu"><button type="button" class="btn sm org" data-pgo="${k}">Tạo</button><button type="button" class="btn ghost sm" data-pno="${k}">Hủy</button></div></div>`:""}
    ${showPaid?`<div class="kr"><span class="kl">Đã thu</span><div class="kc"><label class="kf ka"><input data-s="paid" inputmode="numeric" value="${i.paid?fmt(i.paid):""}" placeholder="0" aria-label="Số tiền đã thu" ${dz}><em>đ</em></label><span class="kgrp"><span class="kt">ngày thu</span><input type="date" data-s="paidDate" value="${i.paidDate}" aria-label="Ngày đã thu" ${dz}></span><span class="kt kwarn" ${i.paid>0&&!i.paidDate?"":"hidden"}>Chưa có ngày thu, cập nhật sau cũng được</span></div></div>`:""}
    ${o.docs===false?"":`<div class="kr"><span class="kl">Chứng từ</span><div class="kc ctl">${docsHTML(i,p,j)}</div></div>`}
   </div></div>`};
 const phHTML=(g,p)=>`<div class="sph" data-p="${p}">
  <div class="sphh"><span class="gdb">Giai đoạn ${p+1}</span><input class="sphn" data-pn="${p}" value="${esc(g.name)}" placeholder="Tên giai đoạn" aria-label="Tên giai đoạn ${p+1}" ${dis}>${ro?"":`<button type="button" class="btn ghost sm icon" data-rmp="${p}" title="Xóa giai đoạn" aria-label="Xóa giai đoạn ${p+1}">${IC.x}</button>`}</div>
  <div class="sphv"><span class="kl">Giá trị</span><label class="kf kp"><input data-g="pct" data-gi="${p}" inputmode="decimal" value="${g.pct?pctTx(g.pct):""}" placeholder="0" aria-label="% giá trị hợp đồng" ${dis}><em>% HĐ</em></label><span class="kt">=</span><label class="kf ka"><input data-g="amount" data-gi="${p}" inputmode="numeric" value="${g.amount?fmt(g.amount):""}" placeholder="0" aria-label="Giá trị giai đoạn" ${dis}><em>đ</em></label></div>
  <div class="kys-l">${g.items.map((i,j)=>kyHTML(g,i,p,j)).join("")}</div>
  <div class="sphf">${ro?"":`<button type="button" class="btn ghost sm" data-addi="${p}">${IC.plus}Thêm đợt</button>`}<span class="sp"></span><span class="gtot" data-gs="${p}">${gTot(g)}</span></div>
 </div>`;
 const draw=()=>{box.innerHTML=phased
  ?`<div class="sched">${ph.map(phHTML).join("")}${ro?"":`<div class="sbar"><button type="button" class="btn sm" data-addp>${IC.plus}Thêm giai đoạn</button></div>`}<div class="stot" aria-live="polite">${totHTML()}</div></div>`
  :`<div class="sched flat"><div class="kys-l">${ph[0].items.map((i,j)=>kyHTML(ph[0],i,0,j)).join("")}</div>${ro?"":`<div class="sbar"><button type="button" class="btn sm" data-addi="0">${IC.plus}Thêm đợt</button><button type="button" class="btn ghost sm" data-split>${S(IC_SPLIT,15)}Chia giai đoạn</button></div>`}<div class="stot" aria-live="polite">${totHTML()}</div></div>`};
 const kyEl=(p,j)=>box.querySelector(`.ky[data-p="${p}"][data-j="${j}"]`);
 const syncKy=(p,j)=>{const ky=kyEl(p,j);if(!ky)return;const g=ph[p],i=g.items[j],[c,t]=stOf(i);ky.querySelector(".sk").className="sk "+c;const st=ky.querySelector(".kst");st.className="kst "+c;st.textContent=t;ky.querySelector(".kyd").textContent=dueTx(i);ky.querySelector(".sact").innerHTML=actHTML(i,p,j,g);const kd=ky.querySelector(".kdue");if(kd)kd.textContent=dueLine(i);const kw=ky.querySelector(".kwarn");if(kw)kw.hidden=!(i.paid>0&&!i.paidDate)};
 const syncAll=skip=>{const set=(el,v)=>{if(el&&el!==skip&&el.value!==v)el.value=v};
  ph.forEach((g,p)=>{set(box.querySelector(`[data-g=pct][data-gi="${p}"]`),g.pct?pctTx(g.pct):"");set(box.querySelector(`[data-g=amount][data-gi="${p}"]`),g.amount?fmt(g.amount):"");
   g.items.forEach((i,j)=>{const ky=kyEl(p,j);if(!ky)return;set(ky.querySelector("[data-s=pp]"),i.pp?pctTx(i.pp):"");set(ky.querySelector("[data-s=amount]"),i.amount?fmt(i.amount):"");syncKy(p,j)});
   const s=box.querySelector(`[data-gs="${p}"]`);if(s)s.innerHTML=gTot(g)});
  const tt=box.querySelector(".stot");if(tt)tt.innerHTML=totHTML()};
 const toFlat=()=>{phased=false;const g=ph[0];g.pct=100;g.amount=V;g.fix=false;spread(g)};
 const upKy=async(p,j,t)=>{const list=await pickFiles(true);if(!list.length)return;const i=ph[p].items[j];toast(`Đang tải lên ${list.length} file…`,60000);let ok=0,err="";
  for(const f of list){try{const r=await upDocFile(f);r.t=t;i.docs.push(r);ok++}catch(x){err=x.message}}
  if(ok){if(t==="bb"&&i.dm==="bb"&&!i.done)i.done=TODAY;i._open=true;draw();fire()}toast(err||`Đã đính kèm ${ok} chứng từ. Bấm Lưu để ghi nhận.`,err?5500:3500)};
 draw();
 box.addEventListener("input",e=>{const t=e.target;
  if(t.dataset.pn!=null){ph[+t.dataset.pn].name=t.value;return}
  if(t.dataset.pq)return;
  if(t.dataset.g){const p=+t.dataset.gi,g=ph[p];g.fix=true;
   if(t.dataset.g==="pct"){t.value=t.value.replace(/[^\d.,]/g,"");g.pct=pctNum(t.value);if(V)g.amount=Math.round(V*g.pct/100)}
   else{const n=num(t.value);t.value=n?fmt(n):"";g.amount=n;g.pct=V?n/V*100:0}
   spread(g);freeLast(ph,autoP,x=>!x.items.some(i=>i.paid>0),p);balP();fixLast();syncAll(t);fire();return}
  const ky=t.closest(".ky");if(!ky||!t.dataset.s||t.dataset.s==="dm")return;const p=+ky.dataset.p,j=+ky.dataset.j,g=ph[p],i=g.items[j],f=t.dataset.s;
  if(f==="pp"){t.value=t.value.replace(/[^\d.,]/g,"");i.fix=true;i.pp=pctNum(t.value);if(g.amount)i.amount=Math.round(g.amount*i.pp/100);freeLast(g.items,autoK,x=>!(x.paid>0),j);balK(g)}
  else if(f==="amount"){const n=num(t.value);t.value=n?fmt(n):"";i.fix=true;i.amount=n;if(g.amount)i.pp=n/g.amount*100;freeLast(g.items,autoK,x=>!(x.paid>0),j);balK(g)}
  else if(f==="paid"){const n=num(t.value);t.value=n?fmt(n):"";i.paid=n;if(n>0)i.fix=true}
  else if(f==="days"){t.value=t.value.replace(/\D/g,"").slice(0,4);i.days=t.value===""?"":+t.value}
  else if(f==="cond")i.cond=t.value;
  else if(f==="due"||f==="done"||f==="paidDate")i[f]=t.value;
  syncAll(t);fire()});
 box.addEventListener("change",e=>{const t=e.target,ky=t.closest(".ky");if(!ky||!t.dataset.s)return;const p=+ky.dataset.p,j=+ky.dataset.j,i=ph[p].items[j];
  if(t.dataset.s==="dm"){const v=t.value;
   if(v==="per"){i._per=true;draw();const n=kyEl(p,j);if(n)n.querySelector("[data-pq=n]").focus();return}
   if(v==="new"){i.dm="cond";i.cond=""}else if(v.startsWith("c:")){i.dm="cond";i.cond=v.slice(2)}else i.dm=v;
   i._per=false;draw();fire();const n=kyEl(p,j),f=n&&n.querySelector(i.dm==="date"?"[data-s=due]":i.dm==="cond"&&!i.cond?"[data-s=cond]":"[data-s=days]");if(f)f.focus();return}
  if(t.dataset.s==="cond"){const sel=t.closest(".kc").querySelector("[data-s=dm]");if(sel)sel.innerHTML=condOpts(i);return}
  if(["due","done","paidDate","paid","days"].includes(t.dataset.s)){if(t.dataset.s==="paid")i.paid=num(t.value);else if(t.dataset.s!=="days")i[t.dataset.s]=t.value;syncKy(p,j);fire()}});
 box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!box.contains(b))return;const d=b.dataset;
  if(d.tg){const[p,j]=d.tg.split("-").map(Number),i=ph[p].items[j];i._open=!i._open;b.closest(".ky").classList.toggle("open",i._open);b.setAttribute("aria-expanded",i._open);return}
  if(d.addi!=null){const p=+d.addi,g=ph[p],it=blankItem(0,0);if(100-gP(g)<=.004)freeLast(g.items,autoK,i=>!(i.paid>0));ph.forEach(x=>x.items.forEach(i=>i._open=false));
   const ds=g.items.filter(i=>i.dm==="date"&&i.due).map(i=>i.due).sort();if(ds.length>=2){const m=mBetween(ds[ds.length-2],ds[ds.length-1]);if(m>0)it.due=addMonths(ds[ds.length-1],m)}
   g.items.push(it);balK(g);draw();fire();const n=kyEl(p,g.items.length-1);if(n)n.querySelector("[data-s=pp]").focus();return}
  if(d.split!=null){phased=true;const g0=ph[0];g0.pct=100;g0.amount=V;g0.fix=false;ph.push({name:"",pct:0,amount:0,items:[blankItem(100,0)],fix:false});balP();draw();fire();const n=box.querySelector('[data-g=pct][data-gi="0"]');if(n){n.focus();n.select()}return}
  if(d.addp!=null){if(100-sumP()<=.004)freeLast(ph,autoP,g=>!g.items.some(i=>i.paid>0));ph.push({name:"",pct:0,amount:0,items:[blankItem(100,0)],fix:false});balP();fixLast();draw();fire();const n=box.querySelector(`.sph[data-p="${ph.length-1}"] .sphn`);if(n)n.focus();return}
  if(d.rmi){const[p,j]=d.rmi.split("-").map(Number),i=ph[p].items[j];if(i.paid>0)return toast("Đợt này đã ghi nhận thu tiền. Xóa số đã thu trước khi xóa đợt.",4000);if(i.docs.length)return toast("Đợt này có chứng từ đính kèm. Gỡ chứng từ trước khi xóa đợt.",4000);ph[p].items.splice(j,1);freeLast(ph[p].items,autoK,i=>!(i.paid>0));balK(ph[p]);draw();fire();return}
  if(d.rmp!=null){const p=+d.rmp;if(ph[p].items.some(i=>i.paid>0||i.docs.length))return toast("Giai đoạn có đợt đã thu tiền hoặc có chứng từ, không xóa được.",4000);ph.splice(p,1);if(ph.length<2)toFlat();else{freeLast(ph,autoP,g=>!g.items.some(i=>i.paid>0));balP();fixLast()}draw();fire();return}
  if(d.full){const[p,j]=d.full.split("-").map(Number),i=ph[p].items[j];i.paid=i.amount;i.fix=true;if(!i.paidDate){const du=insDue(i,AN());i.paidDate=du&&du<TODAY?du:TODAY}draw();fire();return}
  if(d.pno){const[p,j]=d.pno.split("-").map(Number);ph[p].items[j]._per=false;draw();return}
  if(d.pgo){const[p,j]=d.pgo.split("-").map(Number),g=ph[p],i=g.items[j],ky=kyEl(p,j),q=s=>ky.querySelector(`[data-pq=${s}]`);
   const n=Math.min(120,Math.floor(+q("n").value||0)),step=+q("step").value||0,first=q("first").value;
   if(!(n>=2)){q("n").focus();return toast("Nhập số lần (từ 2 trở lên)")}if(!step){q("step").focus();return toast("Chọn chu kỳ")}if(!first){q("first").focus();return toast("Nhập ngày thu lần đầu")}
   if(i.paid>0||i.docs.length)return toast("Đợt này đã thu tiền hoặc có chứng từ, không chia lại được.",4000);
   const each=Math.floor(i.amount/n),items=[...Array(n)].map((_,x)=>{const am=i.amount?(x===n-1?i.amount-each*(n-1):each):0,it=blankItem(i.amount&&g.amount?am/g.amount*100:i.pp/n,am);it.fix=true;it.due=addMonths(first,x*step);it._open=false;return it});
   g.items.splice(j,1,...items);draw();fire();toast(`Đã tạo ${n} đợt, ${step===1?"mỗi tháng":step===3?"mỗi quý":step===12?"mỗi năm":"mỗi "+step+" tháng"} một lần.`,3500);return}
  if(d.du){const[p,j,t]=d.du.split("-");upKy(+p,+j,t);return}
  if(d.dk){const[p,j]=d.dk.split("-").map(Number);b.setAttribute("aria-expanded","true");
   showPop(b,`<div role="menu">${[...CTS,["k","Khác","Chứng từ khác"]].map(([t,s,l])=>`<button class="mi" role="menuitem" data-ct="${t}">${S(CLIP,15)}<span>${l}</span></button>`).join("")}</div>`);
   $$("#pop [data-ct]").forEach(x=>x.onclick=()=>{hidePop();upKy(p,j,x.dataset.ct)});return}
  if(d.dv){const[p,j,x]=d.dv.split("-").map(Number),i=ph[p].items[j],f=i.docs[x];viewFile(f,ro?null:()=>{i.docs.splice(x,1);if(f.store==="sb")removed.push(f.path);draw();fire()});return}
 });
 const lbl=(p,j)=>phased?`Giai đoạn ${p+1}, đợt ${j+1}`:`Đợt ${j+1}`;
 return{
  setValue(v){V=+v||0;if(o.keep){if(!phased){const g=ph[0];g.amount=V;g.items.forEach(i=>{i.pp=V?i.amount/V*100:0});balK(g)}else{ph.forEach(g=>{g.pct=V?g.amount/V*100:0});balP()}draw();return}if(!phased){const g=ph[0];g.pct=100;g.amount=V;spread(g)}else{ph.forEach(g=>{if(g.pct>0)g.amount=V?Math.round(V*g.pct/100):0;else if(g.amount>0&&V)g.pct=g.amount/V*100});fixLast();ph.forEach(spread)}draw()},
  refresh(){syncAll()},
  rows(){const xs=[],A=AN();ph.forEach((g,p)=>g.items.forEach(i=>{
    const r={id:i.id,phase:phased?g.name.trim():"",pct:r2(V?i.amount/V*100:g.pct*i.pp/100),ppct:r2(i.pp),amount:Math.round(i.amount),due:insDue(i,A),paid:Math.round(i.paid),paidDate:i.paidDate};
    if(i.fix)r.fix=true;if(phased)r.pi=p;
    if(i.dm!=="date"){r.dm=i.dm;r.days=i.days===""?0:+i.days;if(DM_ANCHOR[i.dm])r.done=i.done;if(i.dm==="cond")r.cond=i.cond.trim()}
    if(i.docs.length)r.docs=i.docs.map(f=>Object.assign({},f));xs.push(r)}));return xs},
  removed:()=>removed.slice(),
  check(){
   for(const[p,g]of ph.entries())for(const[j,i]of g.items.entries()){if(i.dm==="cond"&&!i.cond.trim())return`${lbl(p,j)}: nhập điều kiện thu tiền.`;if(i.paid>i.amount)return`${lbl(p,j)}: số đã thu lớn hơn số tiền của đợt.`}
   if(!V)return"";
   if(!phased){const A0=gA(ph[0]);return Math.abs(A0-V)>=1?`Tổng các đợt (${fmt(A0)} đ) chưa khớp ${VN} (${fmt(V)} đ).`:""}
   const A0=sumA();if(Math.abs(A0-V)>=1)return`Tổng giá trị các giai đoạn (${fmt(A0)} đ) chưa khớp ${VN} (${fmt(V)} đ).`;
   for(const[p,g]of ph.entries()){if(Math.abs(g.amount-gA(g))>=1)return`Giai đoạn ${p+1}${g.name.trim()?" ("+g.name.trim()+")":""}: tổng các đợt ${fmt(gA(g))} đ chưa khớp giá trị giai đoạn ${fmt(g.amount)} đ.`}
   return""}
 };
}

/* xem bản gốc của HĐ và các lần điều chỉnh bằng phụ lục: mỗi cột 1 bản, cột cuối = hiện hành */
function amendCompare(c){const V=amendVersions(c);if(!V.length)return;const cur=new Map(installments(c).map(i=>[i.id,i])),last=V[V.length-1].rows.map(r=>r.id),seen=new Set(last),order=[...last];
 V.forEach(v=>v.rows.forEach(r=>{if(!seen.has(r.id)){seen.add(r.id);order.push(r.id)}}));
 const cell=(v,k,id)=>{const r=v.rows.find(x=>x.id===id),pv=k?V[k-1].rows.find(x=>x.id===id):null;if(!r)return`<td class="cx">${pv?"Bỏ":"–"}</td>`;const cls=k&&!pv?"cn":k&&rowChg(pv,r).length?"cc":"";return`<td class="${cls}"><b>${short(r.amount)}</b><small>${esc(rowDue(r))}</small></td>`};
 const row=(lbl,f)=>`<tr class="cs"><th>${lbl}</th>${V.map((v,k)=>`<td>${f(v,k)}</td>`).join("")}</tr>`;
 openModal(`<h3>${esc(c.code||c.name)}: bản gốc và điều chỉnh</h3><p class="muted" style="margin:0 0 10px;font-size:13px">Cột cuối là bản đang áp dụng. Ô cam: thay đổi so với cột trước. Ô xanh: đợt mới thêm.</p>
 <div class="cmpw"><table class="cmpt"><thead><tr><th></th>${V.map(v=>`<th>${esc(v.lbl)}${v.sub?`<small>${esc(v.sub)}</small>`:""}</th>`).join("")}</tr></thead><tbody>
 ${row("Giá trị",(v,k)=>`<b>${short(v.value)}</b>${k&&v.value!==V[k-1].value?`<small>${v.value>V[k-1].value?"+":""}${short(v.value-V[k-1].value)}</small>`:""}`)}
 ${row("Số đợt",v=>String(v.rows.length))}
 ${row("Hết hạn",v=>v.end?dmy(v.end):"–")}
 ${order.map(id=>{const ci=cur.get(id);return`<tr><th>${ci?"Đợt "+ci.k:"Đợt đã bỏ"}${ci&&ci.paid>0?`<small>${ci.paid>=ci.amount?"Đã thu":"Thu một phần"}</small>`:""}</th>${V.map((v,k)=>cell(v,k,id)).join("")}</tr>`}).join("")}
 </tbody></table></div><div class="mrow"><button class="btn pri" id="mcls">Đóng</button></div>`,true);$("#mcls").onclick=closeModal}
/* ===== document drawer ===== */
function openDoc(id){const d=DB.docs.find(x=>x.id===id);if(d)docDrawer(d)}
/* tạo văn bản mới trùng mã với văn bản đã có trong cùng account: hỏi mở văn bản cũ để cập nhật hay vẫn tạo mới */
function dupDocAsk(accId,code,go){const c=fold((code||"").trim());const ex=c&&DB.docs.find(x=>x.accountId===accId&&fold((x.code||"").trim())===c);if(!ex)return go();
 openModal(`<h3>Mã văn bản đã có</h3><p>Account ${esc(accId)} đã có văn bản <b>${esc(ex.code)}</b>${ex.name?" · "+esc(ex.name):""}. Muốn sửa tiếp văn bản đó thì mở để cập nhật, không tạo mới.</p><div class="mrow"><button class="btn" id="mno">Quay lại</button><button class="btn" id="dupnew">Vẫn tạo mới</button><button class="btn pri" id="dupopen">Mở để cập nhật</button></div>`);
 $("#mno").onclick=closeModal;$("#dupnew").onclick=()=>{closeModal();go()};$("#dupopen").onclick=()=>{closeModal();closeDrawer();openDoc(ex.id)}}
function docDrawer(d0,preset){
 const isNew=!d0,d=d0?JSON.parse(JSON.stringify(d0)):blankDoc(preset);
 UI.sel=isNew?null:d.id;if(!isNew&&PAGES[UI.page].refresh)PAGES[UI.page].refresh();
 const ro=!canEdit(),dis=ro?"disabled":"",acc=accById(d.accountId);
 const parents=()=>DB.docs.filter(x=>x.accountId===d.accountId&&x.type==="Contract"&&x.id!==d.id);
 const wasOn=!isNew&&isAmend(d0)&&!!(d0.amend&&d0.amend.on),amL=!isNew&&d.type==="Contract"?amendsOf(d0):[];
 /* HĐ gốc: đang theo phụ lục điều chỉnh nào, bản gốc ra sao, nút xem bản gốc / điều chỉnh bằng phụ lục */
 const ambHTML=()=>{if(isNew||d.type!=="Contract")return"";const V=amendVersions(d0),pend=DB.docs.filter(x=>x.parentId===d.id&&isAmend(x)&&!(x.amend&&x.amend.on)&&x.status!=="Cancelled"),z=V[V.length-1];
  const btns=`${V.length?'<button type="button" class="btn ghost sm" id="dcmp">Xem bản gốc / so sánh</button>':""}${ro?"":`<button type="button" class="btn ghost sm" id="damd">${IC.plus}Điều chỉnh bằng phụ lục</button>`}`;
  if(!V.length&&!pend.length)return btns?`<div class="amda solo">${btns}</div>`:"";
  return`<div class="amdb">${V.length?`<div>Giá trị và lịch thu đang theo <b>${esc(z.lbl)}</b>${z.sub?" ("+esc(z.sub.toLowerCase())+")":""}. Bản gốc: ${short(V[0].value)} · ${V[0].rows.length} đợt${V[0].end?" · hết hạn "+dmy(V[0].end):""}.</div>`:""}${pend.map(x=>`<div class="muted">${esc(x.code||x.name||"Phụ lục")} (${x.draft?"nháp":esc((STATUS_VI[x.status]||"").toLowerCase())}) sẽ điều chỉnh khi ký: ${short(planValue(d0))} → ${short(x.amend?x.amend.value:0)}.</div>`).join("")}<div class="amda">${btns}</div></div>`};
 showDrawer(`<div class="dh"><i class="mk ${markCls(d)}" id="dmk"></i><h3>${isNew?"Thêm văn bản":esc(d.code||d.name)}</h3>${!isNew&&canEdit()?`<button class="btn ghost sm" id="dtask" title="Tạo việc cho văn bản này">${IC.check}<span class="lbl">Tạo việc</span></button>`:""}<button class="btn ghost icon" id="dx" aria-label="Đóng">${IC.x}</button></div>
 <div class="db" id="dform">
  <label class="togg ${d.draft?"on":""}" id="tgDraft"><input type="checkbox" name="draft" ${d.draft?"checked":""} ${dis}><span><b>Bản nháp</b> <span class="muted" style="font-size:12.5px">Chưa ký, chưa triển khai chính thức. Không tính doanh số, không nhắc hạn.</span></span></label>
  <div class="sec"><h4>Văn bản</h4><div class="fg">
   <div class="f"><label>Account</label><select name="accountId" ${dis}>${accOptions(d.accountId,false)}</select></div>
   <div class="f"><label>Loại văn bản</label><select name="type" ${dis}>${opts(TYPES,d.type)}</select></div>
   <div class="f w" id="fparent" ${d.type==="Contract"?"hidden":""}><label>Thuộc hợp đồng gốc (luồng)</label><select name="parentId" ${dis}><option value="">(chưa gắn)</option>${parents().map(p=>`<option value="${p.id}" ${d.parentId===p.id?"selected":""}>${esc(p.code||p.name)}${p.draft?" (nháp)":""}</option>`).join("")}</select></div>
   <div class="f w" id="fmode" ${d.type==="Appendix"?"":"hidden"}><label>Phụ lục dùng để</label><select name="mode" ${dis}><option value="add" ${isAmend(d)?"":"selected"}>Bổ sung (tính riêng)</option><option value="amend" ${isAmend(d)?"selected":""}>Điều chỉnh HĐ gốc</option></select></div>
   <div class="f"><label>Mã văn bản</label><input name="code" value="${esc(d.code)}" ${dis} placeholder="vd: aron-hd/261211"></div>
   <div class="f"><label>Trạng thái</label><select name="status" ${dis}>${stOpts(d,d.status)}</select></div>
   <div class="f w"><label>Tên văn bản</label><input name="name" value="${esc(d.name)}" ${dis}></div>
   <div class="f"><label>Nền tảng</label>${platSel("platform",d.platform,dis)}</div>
   <div class="f"><label>Hạng mục</label><select name="kind" ${dis}>${opts(KINDS,d.kind,KIND_VI)}</select></div>
   <div class="f"><label>Người phụ trách (PM)</label>${pmHTML(d.owner,dis)}</div>
  </div></div>
  <div class="sec"><h4>File văn bản</h4><div id="dfiles"></div></div>
  <div class="sec"><h4>Thời hạn</h4><div class="fg">
   <div class="f"><label>Ngày ký</label><input type="date" name="signDate" value="${d.signDate}" ${dis||(d.draft?"disabled":"")}></div>
   <div class="f"><label>Ngày hiệu lực</label><input type="date" name="effectiveDate" value="${d.effectiveDate}" ${dis}></div>
   <div class="f nam"><label>Ngày hết hạn</label><input type="date" name="endDate" value="${d.endDate}" ${dis}></div>
   <div class="f nam"><label>Tự gia hạn</label><select name="renewal" ${dis}>${opts(RENEWALS,d.renewal,RENEW_LBL)}</select></div>
   <div class="f nam"><label>Nhắc trước (ngày)</label><input name="remindDays" type="number" min="1" max="365" value="${esc(d.remindDays)}" placeholder="${DB.settings.remindDays} (mặc định)" ${dis}></div>
   <div class="f w nam"><label class="ck"><input type="checkbox" name="notify" ${d.notify!==false?"checked":""} ${dis}>Gửi email nhắc hạn cho văn bản này</label><div id="fhandled" style="margin-top:6px"></div></div>
  </div></div>
  <div class="sec" id="sval" ${isAmend(d)?"hidden":""}><h4>Giá trị và lịch thu tiền</h4>${ambHTML()}
   <div class="fg" style="margin-bottom:10px"><div class="f"><label>${amL.length?"Giá trị ký ban đầu (VND)":"Giá trị (VND)"}</label><input name="value" inputmode="numeric" value="${d.value?fmt(d.value):""}" ${dis} ${d.type==="CR (FOC)"?"disabled":""}></div><div class="f" id="dstx"></div></div>
   <div class="sum num" id="dsum"></div><div id="dsch" ${d.type==="CR (FOC)"?"hidden":""}></div>
  </div>
  <div class="sec" id="samd" ${isAmend(d)?"":"hidden"}><h4>Điều chỉnh hợp đồng gốc</h4><div id="amdbox"></div></div>
  <div class="sec"><h4>Ghi chú</h4><div class="f"><textarea name="notes" rows="3" ${dis}>${esc(d.notes)}</textarea></div></div>
 </div>
 <div class="df">${ro?'<span class="muted">Tài khoản chỉ có quyền xem.</span>':`<button class="btn pri" id="dsave">${isNew?"Thêm văn bản":"Cập nhật"}</button>${!isNew&&d.type==="Contract"?`<button class="btn" id="dchild">${IC.plus}Phụ lục / CR</button>`:""}<div class="sp"></div>${isNew?"":'<button class="btn dan" id="ddel">Xóa</button>'}`}</div>`,true);
 const F=$("#dform");F.classList.toggle("isam",isAmend(d));
 let AED=null,AEDro=false,AEDp="",AB=null,AON=false;
 const read=()=>{const o={};F.querySelectorAll("[name]:not(.sched [name])").forEach(el=>o[el.name]=el.type==="checkbox"?el.checked:el.value);o.value=num(o.value);o.parentId=o.type==="Contract"?null:(o.parentId||null);if(o.draft)o.signDate="";
  o.sch=2;o.installments=o.type==="CR (FOC)"?[]:ED.rows();delete o.terms;o.files=FB.files();
  const am=o.type==="Appendix"&&o.mode==="amend";o.mode=am?"amend":undefined;
  if(am){o.installments=[];o.endDate="";o.renewal="No";const A=cloneRows(d.amend||{});if(AED&&!AEDro){A.value=num(o.amendValue);A.endDate=o.amendEnd||"";A.rows=bareRows(AED.rows())}o.amend=A}else o.amend=undefined;
  delete o.amendValue;delete o.amendEnd;
  const hc=F.querySelector("#hcheck");o.expiryHandled=hc?(hc.checked?effectiveEnd(Object.assign({},d,o)):""):d.expiryHandled;return o};
 let ED=null;const FB=filesBox($("#dfiles"),{files:d.files,ro});
 const draw=keep=>{
  const tmp=Object.assign({},d,keep?read():{}),m=moneyOf(tmp),full=paidUp(tmp);
  $("#dsum").innerHTML=`<div><span>Giá trị</span><b>${short(m.value)}</b></div><div><span>Đã thu (${m.doneN}/${m.n} đợt)</span><b>${short(m.paid)}</b></div><div><span>Còn lại</span><b style="color:${m.overdue>0?"var(--red)":"inherit"}">${short(m.remain)}</b></div>`;
  $("#dstx").innerHTML=tmp.status==="Cancelled"||tmp.draft?"":full?`<label>Trạng thái tự động</label><div class="hint" style="font-size:12.5px;color:var(--green);margin-top:6px">Đã thu đủ các đợt → tự chuyển <b>Hoàn tất</b> khi lưu.</div>`:docValue(tmp)>0?`<label>&nbsp;</label><div class="hint" style="margin-top:6px">Thu đủ tất cả các đợt thì văn bản tự chuyển "Hoàn tất".</div>`:"";
  const e=expiryOf(tmp);$("#fhandled").innerHTML=(e.s==="soon"||e.s==="handled")?`<label class="ck"><input type="checkbox" id="hcheck" ${e.s==="handled"?"checked":""} ${dis}>Đã xử lý gia hạn, tắt nhắc cho kỳ hết hạn ${dmy(e.end)}</label>`:"";
 };
 const amTM=amL.length?amendTags(d0):null;
 ED=schedEditor($("#dsch"),{value:planValue(d),tag:amTM?i=>{const t=amTM.get(i.id);return t?`<span class="ktag ${t.t}" title="${esc(t.tx)}">${esc(t.by)} ${t.t==="add"?"thêm":"sửa"}</span>`:""}:null,rows:d.installments,ro:ro,paid:true,anchors:()=>({sign:F.querySelector("[name=draft]").checked?"":F.querySelector("[name=signDate]").value,eff:F.querySelector("[name=effectiveDate]").value}),onChange:()=>draw(true)});
 draw(false);
 /* phụ lục điều chỉnh HĐ gốc: chép lịch hiện hành của HĐ để sửa; đợt đã thu / có chứng từ bị khóa */
 const amdP=()=>{const id=F.querySelector("[name=parentId]").value;return id?DB.docs.find(x=>x.id===id):null};
 const updDiff=()=>{const el=$("#amdiff"),P=amdP();if(!el||!AED||!AB||!P)return;
  const nv=num(F.querySelector("[name=amendValue]").value),ne=F.querySelector("[name=amendEnd]").value||"",rows=AED.rows(),ch=schedDiff(AB.rows,rows),dv=nv-AB.value,pc=`<b>${esc(P.code||P.name)}</b>`;
  const tmp=Object.assign({},d,{type:"Appendix",mode:"amend",draft:F.querySelector("[name=draft]").checked,status:F.querySelector("[name=status]").value});
  $("#amdh").innerHTML=AON?(AEDro?`Đang áp dụng vào ${pc}. Phụ lục sau đã điều chỉnh tiếp nên ở đây chỉ để xem.`:amendLive(tmp)?`Đang áp dụng vào ${pc}. Sửa rồi bấm Cập nhật thì HĐ đổi theo.`:`Đang áp dụng vào ${pc}. Lưu với trạng thái này thì HĐ trở về như trước phụ lục.`)
   :amendLive(tmp)?`Bấm lưu thì giá trị, lịch thu và ngày hết hạn của ${pc} đổi theo phụ lục này.`:`Chưa áp dụng vì phụ lục đang là nháp / đang trao đổi. Khi chuyển sang đã ký, ${pc} đổi theo.`;
  const R=(k,v,c)=>`<div class="adr ${c||""}"><span class="adk">${k}</span><span>${v}</span></div>`;
  el.innerHTML=`<h5>So với ${AON?"HĐ trước khi áp dụng phụ lục":"HĐ hiện hành"}</h5>`+R("Giá trị HĐ",`${short(AB.value)} → <b>${short(nv)}</b>${dv?` <span class="tag blue">${dv>0?"+":""}${short(dv)}</span>`:""}`)+R("Số đợt",`${AB.rows.length} → <b>${rows.length}</b>`)
   +(ne!==(AB.end||"")?R("Hết hạn HĐ",`${AB.end?dmy(AB.end):"chưa có"} → <b>${ne?dmy(ne):"chưa có"}</b>`):"")
   +(ch.length?ch.map(c=>R(c.t==="add"?"Thêm":c.t==="chg"?"Sửa":"Bỏ",esc(c.tx),c.t)).join(""):R("Các đợt",'<span class="muted">Chưa đổi đợt nào</span>'))};
 const initAmend=()=>{const box=$("#amdbox"),P=amdP();AED=null;AB=null;AEDp=P?P.id:"";
  if(!P){box.innerHTML='<div class="hint">Chọn hợp đồng gốc ở mục Văn bản để điều chỉnh.</div>';return}
  AON=wasOn&&d0.parentId===P.id;const L=AON?amendsOf(P):[],z=L[L.length-1];AEDro=AON&&!!z&&z.id!==d0.id;
  const same=d.parentId===P.id,A=d.amend||{};
  AB=AON?{value:+d0.amend.base.value||0,end:d0.amend.base.endDate||"",rows:d0.amend.base.rows||[]}:{value:planValue(P),end:P.endDate||"",rows:bareRows(P.installments)};
  const rows=AON?(AEDro?keepPaid(cloneRows(d0.amend.rows),P.installments):cloneRows(P.installments)):same&&(A.rows||[]).length?keepPaid(cloneRows(A.rows),P.installments):cloneRows(P.installments);
  const v0=(AON||same)&&+A.value?+A.value:AB.value,e0=((AON||same)&&A.endDate)||P.endDate||"",dz=ro||AEDro?"disabled":"",nB=new Set(AB.rows.map(r=>r.id));
  box.innerHTML=`<div class="amdh" id="amdh"></div>
   <div class="fg"><div class="f"><label>Giá trị HĐ sau điều chỉnh (VND)</label><input name="amendValue" inputmode="numeric" value="${v0?fmt(v0):""}" ${dz}></div><div class="f"><label>Ngày hết hạn HĐ sau điều chỉnh</label><input type="date" name="amendEnd" value="${e0}" ${dz}></div></div>
   <div id="amsch"></div><div class="amdiff" id="amdiff" aria-live="polite"></div>`;
  AED=schedEditor($("#amsch"),{vname:"giá trị sau điều chỉnh",value:v0,rows,ro:!!dz,paid:false,docs:false,keep:true,lock:i=>i.paid>0||(i.docs||[]).length>0,tag:i=>nB.has(i.id)?"":'<span class="ktag add">Mới</span>',anchors:()=>({sign:P.draft?"":P.signDate,eff:P.effectiveDate}),onChange:updDiff});
  const vi=box.querySelector("[name=amendValue]");vi.addEventListener("input",()=>{const r=num(vi.value);vi.value=r?fmt(r):"";AED.setValue(r);updDiff()});
  box.querySelector("[name=amendEnd]").addEventListener("change",updDiff);updDiff()};
 const amTog=()=>{const ty=F.querySelector("[name=type]").value,am=ty==="Appendix"&&F.querySelector("[name=mode]").value==="amend";$("#fmode").hidden=ty!=="Appendix";$("#sval").hidden=am;$("#samd").hidden=!am;F.classList.toggle("isam",am);if(am&&(!AED||AEDp!==F.querySelector("[name=parentId]").value))initAmend()};
 if(isAmend(d))initAmend();
 F.addEventListener("change",e=>{const n=e.target.name;
  if(["type","mode","parentId"].includes(n))amTog();
  if(["draft","status"].includes(n)&&AED)updDiff();
  if(n==="draft"){$("#tgDraft").classList.toggle("on",e.target.checked);const sd=F.querySelector("[name=signDate]");sd.disabled=ro||e.target.checked;if(e.target.checked)sd.value="";$("#dmk").className="mk "+markCls(Object.assign({},d,read()))}
  if(n==="type"){$("#fparent").hidden=e.target.value==="Contract";$("#dmk").className="mk "+markCls(Object.assign({},d,read()));F.querySelector("[name=value]").disabled=ro||e.target.value==="CR (FOC)";$("#dsch").hidden=e.target.value==="CR (FOC)"}
  if(n==="accountId"){d.accountId=e.target.value;const ps=F.querySelector("[name=parentId]");ps.innerHTML='<option value="">(chưa gắn)</option>'+parents().map(p=>`<option value="${p.id}">${esc(p.code||p.name)}</option>`).join("")}
  if(["draft","signDate","effectiveDate"].includes(n))ED.refresh();
  if(["draft","type","value","endDate","renewal","status","remindDays"].includes(n))draw(true)});
 F.addEventListener("input",e=>{if(e.target.name==="value"){const r=num(e.target.value);e.target.value=r?fmt(r):"";ED.setValue(r+(+d.amendV||0));draw(true)}});
 $("#dx").onclick=closeDrawer;
 const tk=$("#dtask");if(tk)tk.onclick=()=>taskDrawer(null,{type:"task",accountId:d.accountId,docId:d.id,title:"Theo dõi "+(d.code||d.name),date:TODAY});
 const sv=$("#dsave");if(sv)sv.onclick=()=>{
  const o=read();if(!o.code&&!o.name)return toast("Nhập mã hoặc tên văn bản");
  const bad=F.querySelector(".dti.bad");if(bad){bad.focus();return toast("Có ô ngày chưa đúng. Nhập dạng dd/mm/yyyy, ví dụ 01082026")}
  if(o.mode==="amend"){if(!o.parentId)return toast("Chọn hợp đồng gốc cần điều chỉnh");if(!AED)return toast("Chưa có lịch thu điều chỉnh");if(!AEDro){if(!(o.amend.value>0))return toast("Nhập giá trị HĐ sau điều chỉnh");const ae=AED.check();if(ae)return toast(ae,5500)}}
  const se=o.type==="CR (FOC)"||o.mode==="amend"?"":ED.check();if(se)return toast(se,5500);
  if(o.endDate&&o.effectiveDate&&o.endDate<o.effectiveDate)return toast("Ngày hết hạn đang trước ngày hiệu lực");
  if(!o.draft&&!o.signDate&&o.status!=="Discussing"&&o.type!=="CR (FOC)"&&isNew)toast("Lưu ý: văn bản chính thức chưa có ngày ký",3500);
  keepConds(o.mode==="amend"?o.amend.rows:o.installments);Object.assign(d,o);const st0=d.status;autoStatus(d);if(d.status!==st0&&d.status==="Completed")setTimeout(()=>toast("Đã thu đủ: văn bản tự chuyển Hoàn tất",3500),900);
  const fin=()=>{
  const ae=syncAmend();if(ae)return toast(ae,6500);
  if(isNew){DB.docs.push(d);if(d.parentId)UI.open.add("c:"+d.parentId);saveOpen()}
  else{const i=DB.docs.findIndex(x=>x.id===d.id);if(d.type!=="Contract")DB.docs.forEach(x=>{if(x.parentId===d.id)x.parentId=null});if(d.accountId!==d0.accountId)DB.docs.forEach(x=>{if(x.parentId===d.id)x.accountId=d.accountId});if(i<0)DB.docs.push(d);else DB.docs[i]=d}
  UI.sel=null;closeDrawer();commit();rmDocFiles([...FB.removed(),...ED.removed()]);toast(isNew?"Đã thêm văn bản":"Đã cập nhật")};
  if(isNew)dupDocAsk(d.accountId,d.code,fin);else fin()};
 /* áp dụng / cập nhật / bỏ áp dụng phụ lục điều chỉnh vào HĐ gốc khi lưu */
 const amSig=x=>JSON.stringify(isAmend(x)&&x.amend?[x.parentId,Math.round(+x.amend.value||0),x.amend.endDate||"",(x.amend.rows||[]).map(r=>[r.id,Math.round(+r.amount||0),r.dm||"date",r.due||"",+r.days||0,r.cond||"",r.done||"",r.phase||"",r.pi==null?"":r.pi])]:null);
 const syncAmend=()=>{const P0=wasOn?DB.docs.find(x=>x.id===d0.parentId):null,P=isAmend(d)&&d.parentId?DB.docs.find(x=>x.id===d.parentId):null,want=amendLive(d)&&!!P;
  if(wasOn&&P0){
   if(want&&P===P0){if(amSig(d0)===amSig(d)){d.amend=d0.amend;d.value=d0.value;return""}
    const L=amendsOf(P0),z=L[L.length-1];if(z&&z.id!==d0.id)return amendBlock(d0,P0);
    const B=d0.amend.base;P0.installments=keepPaid(cloneRows(d.amend.rows),P0.installments);if(d.amend.endDate)P0.endDate=d.amend.endDate;else if(d0.amend.endDate)P0.endDate=B.endDate||"";
    d.value=Math.round((+d.amend.value||0)-(+B.value||0));P0.amendV=Math.round((+P0.amendV||0)-(+d0.value||0)+d.value);if(!P0.amendV)delete P0.amendV;
    Object.assign(d.amend,{on:true,at:d0.amend.at,base:B});autoStatus(P0);return""}
   const e=amendBlock(d0,P0);if(e)return e;amendRevert(d0,P0)}
  if(isAmend(d)){d.amend.on=false;delete d.amend.at;delete d.amend.base;if(want)amendApply(d,P);else if(P)d.value=Math.round((+d.amend.value||0)-planValue(P))}
  return""};
 const cb=$("#dcmp");if(cb)cb.onclick=()=>amendCompare(d0);
 const ab=$("#damd");if(ab)ab.onclick=()=>docDrawer(null,{accountId:d.accountId,parentId:d.id,type:"Appendix",mode:"amend",platform:d.platform,kind:d.kind,owner:d.owner,status:"Signed",sch:2});
 const ch=$("#dchild");if(ch)ch.onclick=()=>docDrawer(null,{accountId:d.accountId,parentId:d.id,type:"Appendix",platform:d.platform,kind:d.kind,owner:d.owner,status:"Signed",sch:2});
 const dl=$("#ddel");if(dl)dl.onclick=()=>{const kids=DB.docs.filter(x=>x.parentId===d.id),P0=wasOn?DB.docs.find(x=>x.id===d0.parentId):null;if(P0){const e=amendBlock(d0,P0);if(e)return toast(e,6500)}
  confirmBox("Xóa văn bản "+(d.code||d.name)+"?",P0?`Phụ lục này đang điều chỉnh ${esc(P0.code||P0.name)}. Xóa thì giá trị, lịch thu và ngày hết hạn của HĐ trở về như trước phụ lục.`:kids.length?`Hợp đồng này có ${kids.length} phụ lục/CR. Các phụ lục được giữ lại và chuyển sang mục "chưa gắn hợp đồng gốc".`:"Văn bản, lịch thu tiền và file đính kèm của nó sẽ bị xóa.","Xóa",()=>{if(P0)amendRevert(d0,P0);kids.forEach(k=>{k.parentId=null;if(k.amend){k.amend.on=false;delete k.amend.at;delete k.amend.base}});DB.docs=DB.docs.filter(x=>x.id!==d.id);rmDocFiles(docPaths(d0));DB.tasks.forEach(t=>{if(t.docId===d.id)t.docId=""});closeModal();UI.sel=null;closeDrawer();commit();toast("Đã xóa văn bản")},true)};
}

/* ===== data & notifications modal ===== */
const pcondHTML=()=>{const L=DB.settings.payConds||[];return L.length?L.map((c,k)=>`<span class="pcond">${esc(c)}<button type="button" data-pcx="${k}" title="Xóa" aria-label="Xóa điều kiện ${esc(c)}">${IC.x}</button></span>`).join(""):'<span class="muted" style="font-size:12.5px">Chưa có điều kiện nào.</span>'};
function dataModal(){
 const where=Store.mode==="supabase"?`${Store.viewAll?"Gộp tất cả thành viên (chỉ xem)":Store.sid===Store.own?"Kho dữ liệu riêng của bạn":"Kho dữ liệu của "+esc(storeName(Store.sid))} (Supabase). Đăng nhập: ${esc(Store.user?.email||"")}.`:Store.fileHandle?`File <b>${esc(Store.fileHandle.name)}</b> trên máy tính.`:"Chỉ trong trình duyệt này. Nên liên kết file hoặc xuất sao lưu định kỳ.";
 openModal(`<h3>Dữ liệu & Cài đặt</h3><p>Đang lưu ở: ${where}</p>
 ${Store.isAdmin&&Store.sb?`<div class="opt"><b>Xem dữ liệu của</b><span>Chỉ quản trị viên. Mỗi thành viên có kho riêng; chọn kho của từng người (xem và sửa được) hoặc gộp tất cả (chỉ xem).</span><div class="vsm vsl" id="dviews"><button type="button" class="btn sm" id="dview">${IC_WHO}${esc(storeName(Store.viewAll?"ALL":Store.sid))}</button></div></div>`:""}
 ${Store.mode!=="supabase"?`<div class="opt"><b>Lưu vào thư mục OneDrive trên máy tính</b><span>${fsOK?"Chọn file aron-data.json trong thư mục OneDrive. App tự ghi vào file, OneDrive tự đồng bộ. Dùng Chrome hoặc Edge trên máy tính.":"Trình duyệt này không ghi file trực tiếp được (Safari, iPhone). Dùng Xuất / Nhập file."}</span>${fsOK?'<div class="chips"><button class="btn sm" id="fnew">Tạo file mới</button><button class="btn sm" id="fopen">Mở file có sẵn</button><button class="btn sm ghost" id="frec">Mở lại file lần trước</button></div>':""}</div>`:""}
 <div class="opt"><b>Sao lưu thủ công</b><span>Tải toàn bộ dữ liệu về file JSON, hoặc nhập lại từ file.</span><div class="chips"><button class="btn sm" id="fexp">Xuất file JSON</button>${(typeof canWipe==="function"?canWipe():canEdit())?'<button class="btn sm" id="fimp">Nhập file JSON</button>':""}</div></div>
 <div class="opt"><b>Nhắc việc & email</b><span>Số ngày nhắc trước khi hết hạn. Bật/tắt từng loại email, người nhận, lịch sắp gửi và nhật ký gửi nằm ở mục Email thông báo.</span>
  <div class="fg"><div class="f"><label>Nhắc trước (ngày)</label><input id="rdays" type="number" min="1" max="365" value="${DB.settings.remindDays}" ${canEdit()?"":"disabled"}></div></div>
  <div class="chips" style="margin-top:10px">${canMail()?`<button class="btn sm" id="dmail">${IC.mail}Email thông báo</button>`:""}<button class="btn sm ghost" id="eprev">Xem trước email</button></div></div>
 <div class="opt"><b>Xuất & dọn dữ liệu</b><span>Xuất toàn bộ dữ liệu ra Excel, xuất báo cáo PDF / Word${typeof canWipe==="function"&&canWipe()?", nạp bộ dữ liệu mẫu để thử chức năng hoặc xóa toàn bộ dữ liệu":""}.</span><div class="chips"><button class="btn sm" id="dxls">${IC_XLS}Xuất Excel</button><button class="btn sm" id="drep">${IC_REP}Xuất báo cáo</button>${typeof canWipe==="function"&&canWipe()?`<button class="btn sm" id="ddemo">${IC_DEMO}Nạp dữ liệu mẫu</button><button class="btn sm dan" id="dwipe">${IC_DEL}Xóa toàn bộ dữ liệu</button>`:""}</div></div>
 ${canEdit()?`<div class="opt"><b>Điều kiện thu đã lưu</b><span>Các điều kiện tự gõ ở lịch thu được nhớ để chọn lại. Xóa bớt mục không dùng nữa (văn bản đã dùng không bị ảnh hưởng).</span><div class="chips" id="pconds">${pcondHTML()}</div></div>`:""}
 ${Store.isAdmin&&Store.sb?`<div class="opt"><b>Quản trị truy cập</b><span>Thêm / gỡ thành viên, duyệt yêu cầu truy cập, xem phiên đăng nhập gần nhất. Chỉ quản trị viên thấy mục này.</span><button class="btn sm" id="dadm">${IC.shield}Mở quản trị truy cập</button></div>`:""}
 ${Store.mode==="supabase"?'<div class="opt"><b>Tài khoản</b><span>Đăng xuất khỏi thiết bị này.</span><button class="btn sm" id="lout2">Đăng xuất</button></div>':""}
 <div class="mrow" style="justify-content:space-between;align-items:center"><button class="btn ghost sm" id="dabout" title="Thông tin tác giả & phiên bản">Made by ${esc(aboutData().nick)} · v${APP.ver}</button><button class="btn pri" id="mclose">Lưu & đóng</button></div>`);
 const on=(id,f)=>{const el=$("#"+id);if(el)el.onclick=f};
 on("fnew",()=>fileLink(true));on("fopen",()=>fileLink(false));on("frec",async()=>{if(await fileReconnect())closeModal();else toast("Chưa có file nào được liên kết trước đó")});
 on("dview",async()=>{try{await loadStores()}catch(e){return toast("Không tải được danh sách: "+(e.message||e),4000)}const L=$("#dviews");L.innerHTML=storeItems(Store.viewAll?"ALL":Store.sid);L.querySelectorAll("[data-vs]").forEach(b=>b.onclick=()=>viewStore(b.dataset.vs))});
 on("fexp",exportJSON);on("fimp",importJSON);on("lout2",async()=>{await Store.sb.auth.signOut();location.reload()});
 on("dadm",()=>{closeModal();go("admin")});on("dmail",()=>{closeModal();go("mail")});on("eprev",emailPreview);on("dabout",()=>aboutModal());on("dxls",exportExcel);on("drep",reportModal);on("ddemo",loadDemo);on("dwipe",wipeModal);
 const pc=$("#pconds");if(pc)pc.onclick=e=>{const x=e.target.closest("[data-pcx]");if(!x)return;DB.settings.payConds=(DB.settings.payConds||[]).filter((_,k)=>k!==+x.dataset.pcx);commit();pc.innerHTML=pcondHTML()};
 on("mclose",()=>{if(canEdit()){const v=Math.max(1,Math.min(365,+$("#rdays").value||45));if(v!==+DB.settings.remindDays){DB.settings.remindDays=v;commit()}}closeModal()});
}
function emailPreview(){
 if(typeof aronEmail!=="function")return toast("Chưa tải được mẫu email");
 const m=aronEmail(DB,{today:TODAY,all:true,appUrl:location.href.split("#")[0],logoUrl:new URL("logo-email.png",location.href).href});
 const mc=typeof aronMailCfg==="function"?aronMailCfg(DB):{on:true};openModal(`<h3>Xem trước email nhắc hạn</h3><p style="margin:2px 0 8px">Tới: <b>${esc(DB.settings.notifyTo||"(chưa có)")}</b>${mc.on?"":' · <span class="tag soon">Đang tạm dừng gửi</span>'}<br>Tiêu đề: ${esc(m.subject)}</p><iframe title="Xem trước email" style="width:100%;height:62vh;border:1px solid var(--line2);border-radius:12px;background:#f2f3f8" id="efr"></iframe><div class="mrow"><button class="btn" id="eback">Quay lại</button></div>`,true);
 $("#efr").srcdoc=m.html;$("#eback").onclick=dataModal;
}

/* ===== giao diện: Tự động / Desktop / Mobile (lưu riêng từng thiết bị) ===== */
const LAYOUTS=[["auto","Tự động"],["desktop","Desktop"],["mobile","Mobile"]];
const IC_LAY=S('<rect x="2.5" y="4" width="13" height="10" rx="1.5"/><path d="M6 17.5h6M9 14v3.5"/><rect x="16.5" y="8" width="5" height="11" rx="1.2"/>');
const layMode=()=>{const m=lsGet("aron_layout");return m==="desktop"||m==="mobile"?m:"auto"};
const layLabel=()=>{const m=layMode();return m==="auto"?"Tự động ("+(isMob()?"Mobile":"Desktop")+")":LAYOUTS.find(x=>x[0]===m)[1]};
const isMob=()=>document.documentElement.classList.contains("lay-m")||innerWidth<=860;
const _laySeen=new WeakSet();let _layStyle=null;
/* Chế độ Mobile: nhân bản mọi rule responsive (max-width) để áp dụng ở mọi kích thước màn hình */
function buildLayM(){
 if(!_layStyle){_layStyle=document.createElement("style");_layStyle.id="laym";document.head.appendChild(_layStyle)}
 const pre=sel=>sel.split(",").map(x=>{x=x.trim();if(/^html\b/.test(x))return x.replace(/^html/,"html.lay-m");if(/^:root\b/.test(x))return x.replace(/^:root/,":root.lay-m");return"html.lay-m "+x}).join(","),out=[];
 for(const sh of document.styleSheets){if(sh.ownerNode===_layStyle||_laySeen.has(sh))continue;let rs;try{rs=sh.cssRules}catch(e){continue}_laySeen.add(sh);
  for(const r of rs){if(!(r instanceof CSSMediaRule))continue;const q=r.media.mediaText,mx=q.match(/max-width:\s*(\d+)px/);if(!mx||/prefers|hover|print|orientation/.test(q))continue;const N=+mx[1],mn=q.match(/min-width:\s*(\d+)px/);
   const body=[...r.cssRules].filter(x=>x instanceof CSSStyleRule).map(x=>pre(x.selectorText)+"{"+x.style.cssText+"}").join("\n");if(!body)continue;
   out.push(N>=860?(mn?`@media (min-width:${mn[1]}px){${body}}`:body):`@media (max-width:${N}px)${mn?` and (min-width:${mn[1]}px)`:""}{${body}}`)}}
 if(out.length)_layStyle.textContent+=out.join("\n")+"\n";
}
function applyLayout(){const m=layMode(),r=document.documentElement,vp=document.querySelector('meta[name="viewport"]');
 if(m==="mobile")buildLayM();r.classList.toggle("lay-m",m==="mobile");r.classList.toggle("lay-d",m==="desktop");
 const touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>1;
 if(!vp)return;if(m==="desktop"&&touch){const land=matchMedia("(orientation: landscape)").matches,dw=land?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height),k=Math.min(1,Math.round(dw/1280*1000)/1000);vp.setAttribute("content",`width=1280,initial-scale=${k},minimum-scale=${k},viewport-fit=cover`)}
 else vp.setAttribute("content","width=device-width,initial-scale=1,viewport-fit=cover")}
addEventListener("orientationchange",()=>setTimeout(()=>{if(layMode()==="desktop")applyLayout()},300));
function setLayout(m){lsSet("aron_layout",m);applyLayout();$$("[data-lay]").forEach(b=>b.classList.toggle("on",b.dataset.lay===layMode()));const nl=$("#nLay");if(nl){nl.innerHTML=layTrig();nl.setAttribute("aria-checked",effLay()==="mobile");nl.title=layTitle()}
 setTimeout(()=>{if($(".shell")&&PAGES[UI.page])PAGES[UI.page].render()},180);toast("Giao diện: "+layLabel())}
const laySeg=id=>`<div class="seg laysg" id="${id}" role="group" aria-label="Chọn bố cục">${LAYOUTS.map(([k,l])=>`<button type="button" data-lay="${k}" class="${layMode()===k?"on":""}">${l}</button>`).join("")}</div>`;
const bindLay=root=>(root||document).querySelectorAll("[data-lay]").forEach(b=>b.onclick=()=>setLayout(b.dataset.lay));
/* menu trái (desktop): 1 dòng "Giao diện  [Tự động ⌄]" → xổ menu chọn có icon */
const layIc=(k,w=16)=>k==="mobile"?S('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',w):k==="desktop"?S('<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',w):IC_LAY;
/* Mặc định Tự động; gạt switch sang kiểu khác kiểu tự nhiên của màn hình thì ghi nhớ, gạt về đúng kiểu tự nhiên thì trở lại Tự động */
const natLay=()=>{const touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>1;const w=touch?(matchMedia("(orientation: landscape)").matches?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height)):innerWidth;return w<=860?"mobile":"desktop"};
const effLay=()=>layMode()==="auto"?natLay():layMode();
const flipLayout=t=>setLayout(t===natLay()?"auto":t);
const layTitle=()=>layMode()==="auto"?"Đang tự động theo màn hình · gạt để chuyển":"Đang chọn thủ công · gạt lại để về tự động";
const LSW_PC='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/></svg>',
 LSW_PH='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
const layTrig=()=>{const m=effLay()==="mobile";return`${layIc(m?"mobile":"desktop")}<span>Giao diện</span><span class="tsw2 lay ${m?"dk":""}" aria-hidden="true"><s class="g1">${LSW_PC}</s><s class="g2">${LSW_PH}</s><i><u class="ks">${LSW_PC}</u><u class="km">${LSW_PH}</u></i></span>`};
const IC_PH=S('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',15),IC_PC=S('<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',15);
/* nút chuyển nhanh Mobile ⇄ Desktop trên thanh trên cùng (chỉ hiện ở giao diện mobile) */
const laySwitch=()=>`<button type="button" class="lsw" id="btnLay" role="switch" aria-checked="false" title="Đang ở giao diện Mobile · bấm để chuyển sang Desktop" aria-label="Chuyển giao diện Mobile / Desktop"><span class="on">${IC_PH}<em>Mobile</em></span><span>${IC_PC}<em>Desktop</em></span></button>`;
applyLayout();

/* ===== about / tác giả (thông tin lưu trong database, chỉ master admin sửa) ===== */
const APP={ver:"1.0.56",date:"2026-12-04"};
const MASTER="hailongkq@live.com";
const ABOUT0={name:"Khổng Long",nick:"Khổng Long 🦖",year:"",role:"Ý tưởng và điều phối",by:"Claude Pro with Opus 5.5",phone:"",phoneNote:"Call / Zalo / Telegram...",emails:"",avatar:""};
const aboutData=()=>Object.assign({},ABOUT0,Store.about||{},(Store.sid==="main"||Store.mode!=="supabase")&&DB&&DB.settings&&DB.settings.about||{});
const canEditAbout=()=>Store.mode==="supabase"?!!(Store.isAdmin&&(Store.user?.email||"").toLowerCase()===MASTER&&Store.sid==="main"&&!Store.viewAll):canEdit();
const AB_TECH=`<svg class="ab-tech" viewBox="0 0 440 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-width="1.1"><path d="M-10 26h96l18 18h70l14-14h96" stroke="rgba(255,255,255,.10)"/><path d="M180 142V96l22-22h88l20 20h140" stroke="rgba(255,255,255,.08)"/><path d="M300 -10v30l18 18h132" stroke="rgba(244,129,31,.38)"/><path d="M-10 108h52l16-16h44" stroke="rgba(255,255,255,.07)"/></g><g fill="rgba(255,255,255,.22)"><circle cx="86" cy="26" r="2.2"/><circle cx="290" cy="74" r="2.2"/><circle cx="102" cy="92" r="2"/></g><circle cx="318" cy="38" r="2.6" fill="#f4811f"/></svg>`;
const abAv=a=>a.avatar?`<img class="ab-av" src="${esc(a.avatar)}" alt="${esc(a.name)}" width="72" height="72">`:`<span class="ab-av ab-ini">${esc(initials(a.name||"KL"))}</span>`;
const abMails=a=>String(a.emails||"").split(/[,;\s]+/).map(x=>x.trim()).filter(x=>/@/.test(x));
const abTel=p=>{const d=String(p||"").replace(/\D/g,"");return{d,intl:d.startsWith("0")?"+84"+d.slice(1):d?"+"+d:""}};
function squareJpeg(file,S=168){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight,s=Math.min(w,h),c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(im,(w-s)/2,(h-s)*.3,s,s,0,0,S,S);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",.84))};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("ảnh không hợp lệ"))};im.src=u})}
function aboutModal(edit){
 edit=edit===true&&canEditAbout();const a=aboutData(),ed=canEditAbout();
 if(!edit){const t=abTel(a.phone),ms=abMails(a);
  openModal(`<div class="ab"><div class="ab-top">${AB_TECH}<div class="ab-btns">${ed?`<button class="ab-x" id="abe" title="Sửa thông tin tác giả" aria-label="Sửa">${IC.edit}</button>`:""}<button class="ab-x" id="abx" aria-label="Đóng">${IC.x}</button></div>
   ${abAv(a)}<div class="ab-id"><span class="ab-k">Made by</span><h3>${esc(a.name)}</h3><span class="ab-nick">${esc(a.nick)}${a.year?" · "+esc(a.year):""}</span></div></div>
   <dl class="ab-l">
    <div><dt>Phiên bản</dt><dd><b>Version ${APP.ver}</b><small>Cập nhật ${dmy(APP.date)}</small></dd></div>
    <div><dt>Tác giả</dt><dd>${esc(a.name)}${a.year?` (${esc(a.year)})`:""}${a.role?`<small>${esc(a.role)}</small>`:""}</dd></div>
    ${a.by?`<div><dt>Thực hiện</dt><dd>${esc(a.by)}</dd></div>`:""}
    ${a.phone?`<div><dt>Phone</dt><dd><a href="tel:${t.intl}">${esc(a.phone)}</a>${a.phoneNote?`<small>${esc(a.phoneNote)}</small>`:""}</dd></div>`:""}
    ${ms.length?`<div><dt>E-mail</dt><dd>${ms.map(m=>`<a href="mailto:${esc(m)}">${esc(m)}</a>`).join("")}</dd></div>`:""}
   </dl>
   ${a.phone||ms.length?`<div class="ab-act">${a.phone?`<a class="btn sm" href="tel:${t.intl}">${IC.phone}Gọi</a><a class="btn sm" href="https://zalo.me/${t.d}" target="_blank" rel="noopener">${S('<path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/>',14)}Zalo</a>`:""}${ms.length?`<a class="btn sm" href="mailto:${esc(ms[0])}">${IC.mail}Email</a>`:""}</div>`:""}</div>`);
  $("#mbox").classList.add("abox");$("#abx").onclick=closeModal;const e=$("#abe");if(e)e.onclick=()=>aboutModal(true);return}
 const cur={avatar:a.avatar};
 const F=(id,l,v,ph="")=>`<div class="f"><label for="${id}">${l}</label><input id="${id}" value="${esc(v||"")}" placeholder="${esc(ph)}" autocomplete="off"></div>`;
 openModal(`<div class="ab"><div class="ab-top">${AB_TECH}<div class="ab-btns"><button class="ab-x" id="abx" aria-label="Đóng">${IC.x}</button></div>
  <label class="ab-avw" title="Đổi ảnh đại diện"><span id="abav">${abAv(a)}</span><span class="ab-cam">${S('<path d="M4 8.5h3l1.6-2.5h6.8L17 8.5h3v10H4z"/><circle cx="12" cy="13" r="3.4"/>',14)}</span><input type="file" accept="image/*" id="abf" hidden></label>
  <div class="ab-id"><span class="ab-k">Sửa thông tin tác giả</span><h3>${esc(a.name)}</h3><span class="ab-nick">Bấm vào ảnh để đổi avatar</span></div></div>
  <div class="ab-form">
   <div class="fg">${F("ab_name","Họ tên",a.name)}${F("ab_nick","Biệt danh (hiện trên badge)",a.nick)}</div>
   <div class="fg">${F("ab_year","Năm sinh",a.year)}${F("ab_role","Vai trò tác giả",a.role)}</div>
   ${F("ab_by","Thực hiện",a.by)}
   <div class="fg">${F("ab_phone","Điện thoại",a.phone,"091 xxx xxxx")}${F("ab_pnote","Ghi chú điện thoại",a.phoneNote)}</div>
   ${F("ab_mail","E-mail (cách nhau bằng dấu phẩy)",a.emails,"ten@domain.com, ten2@domain.com")}
   <div class="ab-note">Phiên bản <b>${APP.ver}</b> do hệ thống tự cập nhật theo mỗi lần nâng cấp app. <button class="lnk" id="abrm" type="button" ${a.avatar?"":"hidden"}>Bỏ ảnh đại diện</button></div>
  </div>
  <div class="ab-act"><button class="btn" id="abc">Hủy</button><button class="btn pri" id="abs">Lưu thông tin</button></div></div>`);
 $("#mbox").classList.add("abox");$("#abx").onclick=closeModal;$("#abc").onclick=()=>aboutModal();
 const draw=()=>{$("#abav").innerHTML=abAv(Object.assign({},a,{avatar:cur.avatar,name:$("#ab_name").value||a.name}));$("#abrm").hidden=!cur.avatar};
 $("#abf").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{cur.avatar=await squareJpeg(f);draw()}catch(er){toast("Không đọc được ảnh này, thử ảnh JPG/PNG khác")}};
 $("#abrm").onclick=()=>{cur.avatar="";draw()};
 $("#abs").onclick=()=>{if(!canEditAbout())return toast("Chỉ master admin mới sửa được");const v=id=>$("#"+id).value.trim();
  DB.settings.about={name:v("ab_name")||ABOUT0.name,nick:v("ab_nick")||ABOUT0.nick,year:v("ab_year"),role:v("ab_role"),by:v("ab_by"),phone:v("ab_phone"),phoneNote:v("ab_pnote"),emails:abMails({emails:v("ab_mail")}).join(", "),avatar:cur.avatar||""};
  Store.about=DB.settings.about;const nm=$("#nMade");if(nm)nm.textContent="Made by "+DB.settings.about.nick;commit();aboutModal();toast("Đã lưu thông tin tác giả")};
}

/* ===== boot ===== */
async function boot(){
 const th=lsGet("aron_theme");if(th)document.documentElement.dataset.theme=th;
 $("#scrim").onclick=closeDrawer;$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
 if(SUPA){try{if(!(await supaInit()))return}catch(e){console.error(e);$("#app").innerHTML=`<div class="login"><h2>∆R🅞N [CRM] Tool</h2><p class="err">Không kết nối được database: ${esc(e.message||e)}</p><button class="btn" onclick="location.reload()">Thử lại</button></div>`;return}
  Store.sb.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT")location.reload()});
  addEventListener("focus",async()=>{if($(".drawer.on")||$("#modal.on")||Store.viewAll||!Store.sid)return;try{const{data}=await Store.sb.from("aron_store").select("updated_at").eq("id",Store.sid).maybeSingle();if(data&&data.updated_at!==Store.remoteAt){await supaPull();render();toast("Đã cập nhật dữ liệu mới nhất")}}catch(e){}});
 }else{const raw=lsGet(LKEY);let parsed=null;try{parsed=raw?JSON.parse(raw):null}catch(e){}DB=normalize(parsed||(window.DEMO_DATA?JSON.parse(JSON.stringify(window.DEMO_DATA)):demoDB()));saveLocal();setSync("","Chỉ lưu trong trình duyệt")}
 if(UI.acc!=="ALL"&&!accById(UI.acc))UI.acc="ALL";
 addEventListener("resize",()=>{clearTimeout(window.__rz);window.__rz=setTimeout(()=>{if(["flows","sales","logs"].includes(UI.page)&&!$(".drawer.on"))PAGES[UI.page].render()},300)});
 render();
 if(Store.isAdmin&&typeof admBadge==="function")admBadge();
 if(SUPA){wipeCheck();addEventListener("focus",()=>setTimeout(wipeCheck,800))}
 if(!SUPA&&fsOK&&await idbGet("fh"))setSync("","Có file dữ liệu đã liên kết, vào Dữ liệu để mở lại");
 if("serviceWorker" in navigator&&location.protocol==="https:"&&!location.hostname.endsWith("claude.ai"))navigator.serviceWorker.register("sw.js").catch(()=>{});
}

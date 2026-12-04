"use strict";
/* ===== Quản trị truy cập (chỉ master admin) ===== */
async function admBadge(){if(!Store.isAdmin||!Store.sb)return;const{count}=await Store.sb.from("aron_requests").select("id",{count:"exact",head:true}).eq("status","new");const ac=$("#admcnt");if(ac){ac.hidden=!count;ac.textContent=count||""}if(count)toast(`Có ${count} yêu cầu truy cập đang chờ duyệt`,4000)}
/* phiên đăng nhập gần nhất của từng thành viên (hàm aron_member_logins chỉ trả dữ liệu cho admin) */
const uaInfo=ua=>{if(!ua)return{t:"—",m:false};const mob=/iPhone|Android.*Mobile/.test(ua),tab=/iPad|Android(?!.*Mobile)/.test(ua);
 const os=/iPhone/.test(ua)?"iPhone":/iPad/.test(ua)?"iPad":/Android/.test(ua)?"Android":/Windows/.test(ua)?"Windows":/Macintosh|Mac OS X/.test(ua)?(/Chrome|CriOS|Firefox|Edg/.test(ua)?"Mac":"Mac / iPad"):/Linux/.test(ua)?"Linux":"Thiết bị khác";
 const br=/Edg[A]?\//.test(ua)?"Edge":/OPR\//.test(ua)?"Opera":/CriOS|Chrome\//.test(ua)?"Chrome":/FxiOS|Firefox\//.test(ua)?"Firefox":/Safari\//.test(ua)?"Safari":"";return{t:os+(br?" · "+br:""),m:mob||tab}};
const dtVN=s=>{if(!s)return"—";const d=new Date(s),p=n=>String(n).padStart(2,"0");return`${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`};
const agoVN=s=>{if(!s)return"";const m=Math.round((Date.now()-new Date(s))/6e4);if(m<2)return"vừa xong";if(m<60)return m+" phút trước";const h=Math.round(m/60);if(h<24)return h+" giờ trước";const d=Math.round(h/24);return d===1?"hôm qua":d<31?d+" ngày trước":Math.round(d/30)+" tháng trước"};
function sessHTML(mem,lg,err){
 const hd=`<section class="panel" style="margin-top:16px"><div class="ph"><h2>Phiên đăng nhập gần nhất</h2><div class="sp"></div><button class="btn ghost sm" id="sessRf" title="Tải lại">Làm mới</button></div>`;
 if(err)return hd+`<div class="rnone">Chưa đọc được phiên đăng nhập: ${esc(err.message)}</div></section>`;
 const nm={};mem.forEach(m=>nm[m.email]=m.name);const now=Date.now();
 const rows=(lg||[]).map(r=>({...r,act:r.last_active||r.last_sign_in_at})).sort((a,b)=>(b.act?new Date(b.act):0)-(a.act?new Date(a.act):0));
 return hd+`<div class="tblw"><table class="ins sess"><thead><tr><th style="padding:8px 16px">Thành viên</th><th>Trạng thái</th><th>Đăng nhập lúc</th><th>Hoạt động gần nhất</th><th>Thiết bị · trình duyệt</th><th>IP</th><th class="r" style="padding-right:16px">Phiên mở</th></tr></thead><tbody>${rows.map(r=>{
  const on=r.last_active&&now-new Date(r.last_active)<70*6e4,u=uaInfo(r.user_agent),login=r.sess_start||r.last_sign_in_at;
  const st=!r.confirmed?'<span class="tag mute">Chưa kích hoạt</span>':!r.last_sign_in_at?'<span class="tag mute">Chưa đăng nhập</span>':on?'<span class="tag ok"><span class="dot ok"></span>Đang hoạt động</span>':r.sessions?'<span class="tag blue">Còn phiên</span>':'<span class="tag mute">Đã thoát</span>';
  return`<tr><td style="padding:8px 16px"><b>${esc(nm[r.email]||r.email)}</b>${nm[r.email]?`<small>${esc(r.email)}</small>`:""}</td><td>${st}</td><td class="num${login?"":" nil"}" data-l="Đăng nhập lúc">${dtVN(login)}</td><td class="${r.act?"":"nil"}" data-l="Hoạt động">${r.act?`<span class="num">${dtVN(r.act)}</span><small>${agoVN(r.act)}</small>`:"—"}</td><td class="${r.user_agent?"":"nil"}" data-l="Thiết bị">${r.user_agent?`<span class="dv">${layIc(u.m?"mobile":"desktop",15)}${esc(u.t)}</span>`:"—"}</td><td class="num${r.ip?"":" nil"}" data-l="IP">${esc(r.ip||"—")}</td><td class="r num${r.sessions?"":" nil"}" data-l="Phiên mở" style="padding-right:16px">${r.sessions||0}</td></tr>`}).join("")}</tbody></table></div>
 <div class="muted" style="font-size:12px;padding:8px 16px 14px">"Hoạt động gần nhất" cập nhật khoảng mỗi giờ khi người dùng còn mở app. "Phiên mở" là số thiết bị đang đăng nhập chưa thoát. Chỉ quản trị viên xem được mục này.</div></section>`}
/* đặt sẵn mật khẩu cho thành viên (Edge Function aron-set-password, chỉ admin) */
const IC_KEY=S('<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M16.5 6.5l2.5 2.5M14 9l2 2"/>',14);
const genPw=()=>{const A="ABCDEFGHJKLMNPQRSTUVWXYZ",a="abcdefghijkmnopqrstuvwxyz",d="23456789",x="@#$%&*!?",all=A+a+d+x,r=n=>{const u=new Uint32Array(1);crypto.getRandomValues(u);return u[0]%n},pick=t=>t[r(t.length)];
 const c=[pick(A),pick(a),pick(d),pick(x)];while(c.length<12)c.push(pick(all));for(let i=c.length-1;i>0;i--){const j=r(i+1);[c[i],c[j]]=[c[j],c[i]]}return c.join("")};
const IC_EYE=S('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',15);
/* Xem lại mật khẩu admin đã đặt (Vault). Người dùng đã tự đổi mật khẩu thì không còn xem được. */
async function viewPwModal(email){
 openModal(`<h3>Mật khẩu đã đặt</h3><p>Tài khoản <b>${esc(email)}</b></p><div class="muted">Đang tải…</div>`);
 const{data,error}=await Store.sb.rpc("aron_member_pw_get",{p_email:email});
 const r=data&&data[0];
 if(error||!r){openModal(`<h3>Mật khẩu đã đặt</h3><p>${error?esc(error.message):`Không còn xem được mật khẩu của <b>${esc(email)}</b>: người dùng đã tự đổi mật khẩu.`}</p><div class="mrow"><button class="btn" id="vpx">Đóng</button></div>`);$("#vpx").onclick=()=>{closeModal();if(UI.page==="admin")PAGES.admin.render()};return}
 openModal(`<h3>Mật khẩu đã đặt</h3><p>Tài khoản <b>${esc(email)}</b> · đặt lúc ${esc(new Date(r.set_at).toLocaleString("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}))}${r.set_by?" bởi "+esc(r.set_by):""}</p>
 <div style="display:flex;gap:6px"><input id="vpw" type="password" readonly value="${esc(r.pw)}" style="flex:1;min-width:0;font-family:ui-monospace,Menlo,Consolas,monospace;padding:7px 9px;border:1px solid var(--line);border-radius:9px;background:var(--bg)"><button class="btn sm" id="vps" type="button">Hiện</button><button class="btn sm" id="vpc" type="button">Sao chép</button></div>
 <p class="muted" style="font-size:12px;margin:8px 0 0">Chỉ xem được khi đây vẫn là mật khẩu hiện tại. Người dùng tự đổi mật khẩu thì bản lưu tự xóa.</p><div class="mrow"><button class="btn" id="vpx">Đóng</button></div>`);
 $("#vps").onclick=()=>{const i=$("#vpw"),sh=i.type==="password";i.type=sh?"text":"password";$("#vps").textContent=sh?"Ẩn":"Hiện"};
 $("#vpc").onclick=async()=>{try{await navigator.clipboard.writeText(r.pw);toast("Đã sao chép mật khẩu")}catch(e){$("#vpw").type="text";$("#vpw").select();toast("Bấm giữ để sao chép")}};
 $("#vpx").onclick=closeModal;
}
function setPwModal(email){
 openModal(`<h3>Đặt mật khẩu đăng nhập</h3><p>Tài khoản <b>${esc(email)}</b> dùng được ngay với mật khẩu này, không cần bấm link kích hoạt trong email. Nếu tài khoản đã có mật khẩu, mật khẩu cũ sẽ bị thay.</p>
 <div class="f"><label for="spw">Mật khẩu mới (8–72 ký tự)</label><div style="display:flex;gap:6px"><input id="spw" type="text" autocomplete="new-password" spellcheck="false" style="flex:1;font-family:ui-monospace,Menlo,Consolas,monospace" value="${genPw()}"><button class="btn sm" id="spgen" type="button" title="Tạo mật khẩu ngẫu nhiên">Tạo mới</button><button class="btn sm" id="spcp" type="button">Sao chép</button></div></div>
 <p class="muted" style="font-size:12px;margin:8px 0 0">Gửi mật khẩu cho người dùng qua kênh riêng (Zalo, gặp trực tiếp…), không gửi chung nhóm. Người dùng đăng nhập xong có thể dùng "Quên mật khẩu?" để tự đổi.</p>
 <div class="mrow"><button class="btn" id="spno">Hủy</button><button class="btn org" id="spok">${IC_KEY}Lưu mật khẩu</button></div>`);
 $("#spgen").onclick=()=>{$("#spw").value=genPw()};
 $("#spcp").onclick=async()=>{try{await navigator.clipboard.writeText($("#spw").value);toast("Đã sao chép mật khẩu")}catch(e){$("#spw").select();toast("Bấm giữ để sao chép")}};
 $("#spno").onclick=closeModal;
 $("#spok").onclick=async()=>{const pw=$("#spw").value;if(pw.length<8||pw.length>72)return toast("Mật khẩu cần 8–72 ký tự");
  const bt=$("#spok");bt.disabled=true;bt.textContent="Đang lưu…";
  let msg=null;try{const{data,error}=await Store.sb.functions.invoke("aron-set-password",{body:{email,password:pw}});
   if(error){msg=error.message;try{const j=await error.context.json();if(j&&j.error)msg=j.error}catch(e){}}
   else if(!data||!data.ok)msg=(data&&data.error)||"Không rõ lỗi";
   else{closeModal();toast(data.created?`Đã tạo tài khoản ${email} với mật khẩu mới`:`Đã đặt mật khẩu mới cho ${email}`,4500);if(UI.page==="admin")PAGES.admin.render();return}
  }catch(e){msg=e.message}
  bt.disabled=false;bt.innerHTML=IC_KEY+"Lưu mật khẩu";toast("Lỗi: "+msg,5000)};
}
PAGES.admin={
 async render(){
  if(!Store.isAdmin||!Store.sb){$("#page").innerHTML=topHTML("Quản trị truy cập",{acc:false,search:false})+'<div class="empty"><b>Chỉ quản trị viên mới mở được mục này</b></div>';return}
  $("#page").innerHTML=topHTML("Quản trị truy cập",{acc:false,search:false})+'<div class="empty">Đang tải…</div>';
  const[{data:mem,error:e1},{data:req,error:e2},{data:lg,error:e3},{data:pwl}]=await Promise.all([Store.sb.from("aron_members").select("email,name,role,is_admin,created_at,locked_at").order("created_at"),Store.sb.from("aron_requests").select("*").order("created_at",{ascending:false}).limit(100),Store.sb.rpc("aron_member_logins"),Store.sb.rpc("aron_member_pw_list"),loadStores().catch(()=>{})]);
  if(e1||e2){$("#page").innerHTML=topHTML("Quản trị truy cập",{acc:false,search:false})+`<div class="empty"><b>Không tải được dữ liệu</b>${esc((e1||e2).message)}</div>`;return}
  const me=(Store.user?.email||"").toLowerCase(),nw=req.filter(r=>r.status==="new"),pwm=Object.fromEntries((pwl||[]).map(x=>[x.email,x]));
  const ac=$("#admcnt");if(ac){ac.hidden=!nw.length;ac.textContent=nw.length}
  $("#page").innerHTML=topHTML("Quản trị truy cập",{acc:false,search:false})+`<div class="grid2 adm">
  <section class="panel"><div class="ph"><h2>Thành viên được đăng nhập (${mem.length})</h2></div>
   <div class="tblw"><table class="ins" style="font-size:13px"><thead><tr><th style="padding:8px 16px">Email</th><th class="th-nm">Tên</th><th>Admin</th><th></th></tr></thead><tbody>${mem.map(m=>`<tr data-m="${esc(m.email)}"><td style="padding:8px 16px"><b>${esc(m.email)}</b>${m.email===me?' <span class="tag key">Bạn</span>':""}${m.locked_at?' <span class="tag bad" title="Nhập sai mã xác nhận quá 3 lần">Bị khóa</span>':""}</td><td><input data-k="name" value="${esc(m.name||"")}" placeholder="Tên"></td><td style="text-align:center"><input type="checkbox" data-k="is_admin" ${m.is_admin?"checked":""} ${m.email===me?"disabled":""} style="width:auto"></td><td style="white-space:nowrap;padding-right:12px"><div class="macts">${(Store.rows||[]).some(r=>r.owner_email===m.email)&&m.email!==me?`<button class="btn ghost sm" data-vw="${esc(m.email)}" title="Mở kho dữ liệu của người này">${IC_WHO}Xem dữ liệu</button>`:""}${m.locked_at?`<button class="btn ghost sm" data-unl="${esc(m.email)}" title="Mở khóa tài khoản">Mở khóa</button>`:""}<button class="btn ghost sm" data-pw="${esc(m.email)}" title="Đặt sẵn mật khẩu, không cần kích hoạt qua email">${IC_KEY}Đặt MK</button>${pwm[m.email]?`<button class="btn ghost sm" data-pwv="${esc(m.email)}" title="Xem mật khẩu đã đặt">${IC_EYE}Xem MK</button>`:""}${m.email===me?"":`<button class="btn ghost sm dan mdel" data-del="${esc(m.email)}">Gỡ</button>`}</div></td></tr>`).join("")}</tbody></table></div>
   <div class="opt" style="margin:12px 16px 16px"><b>Thêm người dùng</b><span>Sau khi thêm: bấm "Đặt MK" để đặt sẵn mật khẩu (dùng ngay, không cần email kích hoạt), hoặc để người đó tự vào trang đăng nhập, chọn "Lần đầu sử dụng".</span><div class="fg"><div class="f"><input id="nmEmail" type="email" placeholder="email@congty.com"></div><div class="f"><input id="nmName" placeholder="Tên hiển thị"></div><div class="f"><button class="btn org" id="nmAdd" style="width:100%;justify-content:center">${IC.plus}Thêm</button></div></div></div>
   <div class="muted" style="font-size:12px;padding:0 16px 14px">Lưu ý: email xác nhận của gói Supabase miễn phí chỉ tới được email thành viên tổ chức Supabase. Người mới không nhận được email xác nhận thì báo em cấu hình máy chủ email riêng.</div></section>
  <section class="panel"><div class="ph"><h2>Yêu cầu truy cập</h2><div class="sp"></div><span class="tag ${nw.length?"soon":"mute"}">${nw.length} chờ duyệt</span></div><div class="rm">${req.length?req.map(r=>`<div class="ri" style="cursor:default;align-items:center"><div class="avatar ${r.status==="new"?"key":""}">${esc(initials(r.name))}</div><div class="t"><b>${esc(r.name)} <span class="tag ${r.status==="new"?"soon":r.status==="approved"?"ok":"mute"}">${{new:"Chờ duyệt",approved:"Đã duyệt",rejected:"Từ chối"}[r.status]}</span></b><span><a href="mailto:${esc(r.email)}">${esc(r.email)}</a>${r.phone?` · <a href="tel:${esc(r.phone.replace(/\s/g,""))}">${esc(r.phone)}</a>`:""} · ${new Date(r.created_at).toLocaleString("vi-VN",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</span>${r.note?`<span style="display:block">“${esc(r.note)}”</span>`:""}</div>${r.status==="new"?`<div style="display:flex;flex-direction:column;gap:4px"><button class="btn sm org" data-ok="${r.id}" data-role="edit">Duyệt</button><button class="btn sm ghost dan" data-no="${r.id}">Từ chối</button></div>`:`<button class="btn ghost sm" data-rdel="${r.id}" title="Xóa khỏi danh sách">${IC.x}</button>`}</div>`).join(""):'<div class="rnone">Chưa có yêu cầu nào. Người dùng gửi yêu cầu ở trang đăng nhập, tab "Yêu cầu truy cập".</div>'}</div></section></div>`+sessHTML(mem,lg,e3);
  this.bind(req);$("#sessRf").onclick=()=>this.render();
 },
 refresh(){},
 bind(req){
  bindTop();
  const run=async(p,ok)=>{const{error}=await p;if(error)return toast("Lỗi: "+error.message,5000);toast(ok);this.render()};
  $$("tr[data-m] [data-k]").forEach(el=>el.onchange=()=>{const email=el.closest("tr").dataset.m,k=el.dataset.k,v=el.type==="checkbox"?el.checked:el.value.trim();run(Store.sb.from("aron_members").update({[k]:v}).eq("email",email),"Đã cập nhật "+email)});
  $$("[data-del]").forEach(b=>b.onclick=()=>confirmBox("Gỡ quyền truy cập?",b.dataset.del+" sẽ không đăng nhập được nữa. Kho dữ liệu riêng của người này vẫn giữ lại, admin vẫn xem được.","Gỡ",()=>{closeModal();run(Store.sb.from("aron_members").delete().eq("email",b.dataset.del),"Đã gỡ "+b.dataset.del)},true));
  $$("[data-pw]").forEach(b=>b.onclick=()=>setPwModal(b.dataset.pw));
  $$("[data-vw]").forEach(b=>b.onclick=()=>{const r=(Store.rows||[]).find(x=>x.owner_email===b.dataset.vw);if(r){UI.page="flows";lsSet("aron_page","flows");viewStore(r.id)}});
  $$("[data-unl]").forEach(b=>b.onclick=()=>run(Store.sb.rpc("aron_member_unlock",{p_email:b.dataset.unl}),"Đã mở khóa "+b.dataset.unl));
  $$("[data-pwv]").forEach(b=>b.onclick=()=>viewPwModal(b.dataset.pwv));
  $("#nmAdd").onclick=()=>{const em=$("#nmEmail").value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return toast("Email chưa đúng");run(Store.sb.from("aron_members").insert({email:em,name:$("#nmName").value.trim()||null,role:"edit"}),"Đã thêm "+em)};
  $$("[data-ok]").forEach(b=>b.onclick=async()=>{const r=req.find(x=>x.id===b.dataset.ok);const{error}=await Store.sb.from("aron_members").upsert({email:r.email,name:r.name,role:b.dataset.role},{onConflict:"email"});if(error)return toast("Lỗi: "+error.message,5000);run(Store.sb.from("aron_requests").update({status:"approved"}).eq("id",r.id),"Đã cấp quyền cho "+r.email+". Báo họ vào trang đăng nhập, chọn \"Lần đầu sử dụng\".")});
  $$("[data-no]").forEach(b=>b.onclick=()=>run(Store.sb.from("aron_requests").update({status:"rejected"}).eq("id",b.dataset.no),"Đã từ chối yêu cầu"));
  $$("[data-rdel]").forEach(b=>b.onclick=()=>run(Store.sb.from("aron_requests").delete().eq("id",b.dataset.rdel),"Đã xóa"));
 }
};

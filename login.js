"use strict";
/* Màn hình đăng nhập (ghi đè renderLogin trong core.js) */
(function(){
const css=`
.lg{position:fixed;inset:0;overflow:auto;color-scheme:light;color:#1a1840;background:#eef0f5;
 background-image:radial-gradient(ellipse 60% 50% at 12% 10%,rgba(86,80,184,.16),transparent 70%),radial-gradient(ellipse 50% 45% at 92% 88%,rgba(244,129,31,.16),transparent 70%),radial-gradient(circle,rgba(34,30,95,.09) 1px,transparent 1.3px);
 background-size:auto,auto,22px 22px;display:grid;place-items:center;padding:24px 16px;font-family:"Be Vietnam Pro",system-ui,sans-serif}
.lg .bgc{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
.lg-card{position:relative;display:grid;grid-template-columns:1.05fr 1fr;width:min(960px,100%);background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 1px 2px rgba(26,24,64,.06),0 24px 60px -12px rgba(26,24,64,.22)}
.lg-l{position:relative;background:linear-gradient(150deg,#221e5f 0%,#2e2a7c 60%,#3a3494 100%);color:#fff;padding:36px 34px;display:flex;flex-direction:column;overflow:hidden;min-height:520px}
.lg-l .circ{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.lg-l>*{position:relative}
.lg-l img{width:132px;display:block}
.lg-l h1{font-size:22.4px;line-height:1.2;margin:30px 0 12px;font-weight:500;letter-spacing:.03em;color:#F4811F;text-shadow:0 0 9px rgba(244,129,31,.35);animation:bglow 4.5s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.lg-l h1{animation:none}}
.lg-l p{color:#cdcbf2;margin:0 0 26px;font-size:14.5px;line-height:1.6;max-width:34ch}
.lg-f{display:flex;flex-direction:column;gap:12px;margin-top:auto}
.lg-f div{display:flex;gap:12px;align-items:center;font-size:13.5px;color:#e9e8fb}
.lg-f i{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);flex:none;color:#fff}
.lg-f i.o{background:rgba(244,129,31,.2);border-color:rgba(244,129,31,.4);color:#ffb070}
.lg-foot{margin-top:26px}.lg-made{display:inline-block;font-size:11.5px;font-weight:600;color:#ffb070;border:1px solid rgba(244,129,31,.45);background:rgba(244,129,31,.12);border-radius:7px;padding:3px 9px;letter-spacing:.01em}
@media (max-width:820px){.lg-foot{display:block!important;margin-top:10px}}
.lg-lay{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:16px;font-size:12px;color:#8a89a3}
.lg-lay .seg{background:#f1f1f7;border-color:#e4e4ee}.lg-lay .seg button{padding:4px 11px;font-size:12px}
.lg-r{padding:40px 38px;display:flex;flex-direction:column;justify-content:center}
.lg-r h2{margin:0;font-size:22px;font-weight:700}
.lg-r .sub{color:#5d5f7e;margin:6px 0 22px;font-size:13.5px}
.lg-r label{display:block;font-size:12.5px;font-weight:600;color:#3d3f5c;margin:0 0 6px}
.lg-in{position:relative;margin-bottom:14px}
.lg-in>svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#8b8da7}
.lg-in input{width:100%;box-sizing:border-box;padding:11px 42px 11px 38px;border:1px solid #d8dae7;border-radius:11px;background:#f7f8fb;color:#1a1840;font:inherit;font-size:14px;transition:border-color .15s,box-shadow .15s,background .15s}
.lg-in input:focus{outline:none;border-color:#5650b8;background:#fff;box-shadow:0 0 0 4px rgba(86,80,184,.14)}
.lg-eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;color:#8b8da7;padding:6px;border-radius:8px;cursor:pointer}
.lg-eye:hover{color:#1a1840;background:#eef0f5}
.lg-go{width:100%;border:0;border-radius:11px;padding:12px;background:#f4811f;color:#fff;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;box-shadow:0 8px 18px -6px rgba(244,129,31,.55);transition:filter .15s,transform .15s}
.lg-go:hover{filter:brightness(1.05)}.lg-go:active{transform:translateY(1px)}
.lg-go:disabled{opacity:.6;cursor:wait}
.lg-row{display:flex;justify-content:space-between;align-items:center;margin:4px 0 18px;font-size:12.5px}
.lg-link{border:0;background:none;color:#2e2a7c;font:inherit;font-weight:600;cursor:pointer;padding:0}
.lg-link:hover{text-decoration:underline}
.lg-alt{margin-top:14px;width:100%;border:1px solid #d8dae7;background:#fff;border-radius:11px;padding:11px;font:inherit;font-weight:600;color:#2e2a7c;cursor:pointer}
.lg-alt:hover{border-color:#5650b8;background:#f7f7fd}
.lg-note{display:flex;gap:8px;align-items:flex-start;margin-top:20px;padding:10px 12px;border-radius:11px;background:#f3f4f9;color:#5d5f7e;font-size:12px;line-height:1.5}
.lg-note svg{flex:none;margin-top:1px;color:#5650b8}
.lg-err{background:#fbe3e1;color:#b3261e;border-radius:10px;padding:9px 12px;font-size:12.5px;margin-bottom:14px}
.lg-mode{display:flex;flex-wrap:nowrap;gap:2px;background:#eef0f5;border-radius:11px;padding:3px;margin-bottom:20px}
.lg-mode button{flex:1 1 auto;min-width:0;white-space:nowrap;text-align:center;border:0;background:none;font:inherit;font-size:13px;padding:6px 12px;border-radius:9px;color:#5d5f7e;cursor:pointer}
@media (max-width:480px){.lg-mode button{font-size:12.5px;padding:7px 6px;letter-spacing:-.01em}}
@media (max-width:350px){.lg-mode button{font-size:11.5px;padding:7px 4px}}
.lg-mode button.on{background:#fff;color:#1a1840;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
@keyframes lgPulse{0%,100%{opacity:.35;r:3}50%{opacity:1;r:4.5}}
.lg .pulse{animation:lgPulse 3.2s ease-in-out infinite}
.lg .pulse.d2{animation-delay:1.1s}.lg .pulse.d3{animation-delay:2.2s}
@media (prefers-reduced-motion:reduce){.lg .pulse{animation:none}}
@media (max-width:820px){.lg{place-items:start center}.lg-card{grid-template-columns:1fr}.lg-l{min-height:0;padding:24px 22px}.lg-l h1{font-size:21px;margin:18px 0 6px}.lg-l p{margin-bottom:6px;font-size:13.5px}.lg-f,.lg-foot{display:none}.lg-r{padding:26px 22px 28px}}
`;
const I=(p,w=17)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const BG=`<svg class="bgc" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#221e5f" stroke-opacity=".10" stroke-width="1.4"><path d="M0 120h180l40 40h160l30-30h140"/><path d="M0 210h90l50 50v120l30 30h70"/><path d="M60 900V720l40-40V560l30-30h90"/><path d="M1440 760h-200l-40-40h-170l-30 30h-120"/><path d="M1440 660h-110l-50-50V480l-30-30h-80"/><path d="M1380 0v170l-40 40v110l-30 30h-90"/><path d="M1120 900v-90l30-30h120l40-40h130"/></g><g fill="#221e5f" fill-opacity=".16"><circle cx="380" cy="160" r="4"/><circle cx="550" cy="130" r="4"/><circle cx="240" cy="410" r="4"/><circle cx="220" cy="530" r="4"/><circle cx="1000" cy="750" r="4"/><circle cx="1150" cy="450" r="4"/><circle cx="1220" cy="350" r="4"/></g><g fill="#f4811f"><circle class="pulse" cx="1240" cy="760" r="3.5"/><circle class="pulse d2" cx="180" cy="120" r="3.5"/><circle class="pulse d3" cx="1270" cy="780" r="3.5"/></g></svg>`;
const PANEL=`<svg class="circ" viewBox="0 0 480 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke-width="1.3"><path d="M-10 70h120l30 30h110l24-24h220" stroke="rgba(255,255,255,.10)"/><path d="M-10 140h60l40 40h170l30-30h200" stroke="rgba(255,255,255,.07)"/><path d="M490 330H360l-30 30H210l-24 24v190" stroke="rgba(244,129,31,.38)"/><path d="M420 -10v80l-40 40v120l-30 30" stroke="rgba(255,255,255,.09)"/><path d="M30 570V440l30-30h90l30-30" stroke="rgba(255,255,255,.08)"/></g><g fill="rgba(255,255,255,.3)"><circle cx="110" cy="70" r="3"/><circle cx="250" cy="100" r="3"/><circle cx="90" cy="180" r="3"/><circle cx="380" cy="110" r="3"/><circle cx="180" cy="380" r="3"/></g><g fill="#f4811f"><circle class="pulse" cx="330" cy="360" r="3.5"/><circle class="pulse d2" cx="186" cy="384" r="3.5"/></g></svg>`;
let mode="in";
function renderRequest(){
 const app=document.getElementById("app");app.querySelector(".lg-r")?null:null;
 window.renderLogin.__base(); // vẽ khung, rồi thay phần form
 const r=document.querySelector(".lg-r");
 r.innerHTML=`<div class="lg-mode" role="tablist"><button data-m="in">Đăng nhập</button><button data-m="up">Lần đầu sử dụng</button><button data-m="req" class="on">Yêu cầu truy cập</button></div>
 <h2>Yêu cầu quyền truy cập</h2><div class="sub">Để lại thông tin, quản trị viên sẽ liên hệ xác thực và cấp quyền cho anh/chị.</div>
 <label for="rqn">Họ và tên</label><div class="lg-in">${I('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 3.8-5.5 7-5.5s5.8 1.9 7 5.5"/>',16)}<input id="rqn" autocomplete="name" placeholder="Nguyễn Văn A"></div>
 <label for="rqe">Email</label><div class="lg-in">${I('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',16)}<input id="rqe" type="email" autocomplete="email" placeholder="ten@congty.com"></div>
 <label for="rqp">Số điện thoại</label><div class="lg-in">${I('<path d="M5 3.5h3.2l1.6 4.2-2 1.3a10 10 0 0 0 5.2 5.2l1.3-2 4.2 1.6V17a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 2.5 6.2 2.5 2.5 0 0 1 5 3.5z"/>',16)}<input id="rqp" type="tel" autocomplete="tel" placeholder="09xx xxx xxx"></div>
 <label for="rqx">Ghi chú (không bắt buộc)</label><div class="lg-in">${I('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z"/>',16)}<input id="rqx" placeholder="vd: Phòng Kinh doanh, cần xem account BGPVN"></div>
 <button class="lg-go" id="rqgo">Gửi yêu cầu</button>
 <div class="lg-note">${I('<path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5.1 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',15)}<span>Thông tin chỉ dùng để quản trị viên xác thực và liên hệ cấp quyền.</span></div>`;
 r.querySelectorAll(".lg-mode button").forEach(b=>b.onclick=()=>{mode=b.dataset.m;renderLogin()});
 setTimeout(()=>$("#rqn").focus(),50);
 $("#rqgo").onclick=async()=>{const n=$("#rqn").value.trim(),e=$("#rqe").value.trim(),p=$("#rqp").value.trim(),x=$("#rqx").value.trim();
  if(n.length<2)return toast("Nhập họ và tên");if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return toast("Email chưa đúng");if(p.replace(/\D/g,"").length<9)return toast("Nhập số điện thoại để quản trị viên liên hệ");
  const b=$("#rqgo");b.disabled=true;const{data,error}=await Store.sb.rpc("submit_access_request",{p_name:n,p_email:e,p_phone:p,p_note:x});b.disabled=false;
  if(error)return toast("Lỗi: "+error.message,5000);
  r.innerHTML=`<div style="text-align:center;padding:30px 6px"><div style="width:56px;height:56px;border-radius:50%;background:#e1f2e8;color:#1d7a4c;display:grid;place-items:center;margin:0 auto 14px">${I('<path d="m5 12.5 4.5 4.5L19 7.5"/>',26)}</div><h2>${data==="member"?"Email đã có quyền":"Đã gửi yêu cầu"}</h2><div class="sub" style="margin:8px 0 20px">${data==="member"?"Email này đã được cấp quyền. Chọn \"Lần đầu sử dụng\" để tạo mật khẩu.":data==="pending"?"Yêu cầu của anh/chị đã được ghi nhận trước đó, quản trị viên sẽ sớm liên hệ.":"Quản trị viên sẽ liên hệ qua email hoặc điện thoại để xác thực, sau đó anh/chị đăng nhập bằng tab \"Lần đầu sử dụng\"."}</div><button class="lg-alt" id="rqback">Quay lại đăng nhập</button></div>`;
  $("#rqback").onclick=()=>{mode=data==="member"?"up":"in";renderLogin()}};
}
window.renderLogin=function(msg){
 if(!document.getElementById("lgcss")){const s=document.createElement("style");s.id="lgcss";s.textContent=css;document.head.appendChild(s);if(typeof layMode==="function"&&layMode()==="mobile")buildLayM()}
 const signup=mode==="up";
 if(mode==="req"&&!window.renderLogin.__drawing){window.renderLogin.__drawing=1;try{return renderRequest(msg)}finally{window.renderLogin.__drawing=0}}
 document.getElementById("app").innerHTML=`<div class="lg">${BG}<div class="lg-card">
 <section class="lg-l">${PANEL}<img src="logo-white.png" alt="ARON"><h1>[CRM] Tool</h1><p>Quản lý Accounts • Sales • Doanh thu • Luồng Văn bản &amp; hơn nữa.</p>
  <div class="lg-f"><div><i>${I('<circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="12" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M6 7.2V19h9.8M6 12h9.8"/>')}</i>Quản lý văn bản theo luồng, tra cứu trực quan, tiện lợi.</div><div><i>${I('<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h4"/><path d="M14 3.5V8h4.5"/><path d="M8.5 11.5h6M8.5 15h3"/><path d="M20 19.5h-6l.9-1.3v-2.4a2.1 2.1 0 0 1 4.2 0v2.4z"/><path d="M16.2 21.2a.9.9 0 0 0 1.6 0"/>')}</i>Nhắc việc sắp đến hạn, xuất báo cáo chuyên nghiệp...</div><div><i>${I('<path d="M3.5 20h17"/><path d="M6 16.5v-4M10 16.5V9M14 16.5v-6"/><circle cx="18.5" cy="7.5" r="2.8"/><path d="M18.5 6.3v2.4"/>')}</i>Quản lý Doanh thu, Công nợ, Pipeline, Danh bạ...</div><div><i>${I('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m8 14.5 1.8 1.8 3.4-3.6M15 15.5h2"/>')}</i>Quản lý lịch làm việc, ghi log các tác vụ phụ...</div></div>
</section>
 <section class="lg-r"><div class="lg-mode" role="tablist"><button data-m="in" class="${signup?"":"on"}">Đăng nhập</button><button data-m="up" class="${signup?"on":""}">Lần đầu sử dụng</button><button data-m="req" class="${mode==="req"?"on":""}">Yêu cầu truy cập</button></div>
  <h2>${signup?"Tạo mật khẩu":"Chào mừng trở lại"}</h2><div class="sub">${signup?"Dùng email đã được cấp quyền. Hệ thống gửi email xác nhận một lần.":"Đăng nhập bằng email đã được cấp quyền."}</div>
  ${msg?`<div class="lg-err">${esc(msg)}</div>`:""}
  <label for="lem">Email</label><div class="lg-in">${I('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',16)}<input id="lem" type="email" autocomplete="email" placeholder="ten@aron.com.vn"></div>
  <label for="lpw">Mật khẩu</label><div class="lg-in">${I('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',16)}<input id="lpw" type="password" autocomplete="${signup?"new-password":"current-password"}" placeholder="${signup?"Tối thiểu 8 ký tự":"Mật khẩu"}"><button class="lg-eye" id="leye" type="button" aria-label="Hiện mật khẩu">${I('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',17)}</button></div>
  ${signup?"":`<div class="lg-row"><span></span><button class="lg-link" id="lforgot" type="button">Quên mật khẩu?</button></div>`}
  <button class="lg-go" id="lgo">${signup?"Tạo mật khẩu & gửi email xác nhận":"Đăng nhập"}</button>
  ${Store.user?'<button class="lg-alt" id="lout" type="button">Đăng xuất tài khoản hiện tại</button>':""}
  <div class="lg-note">${I('<path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5.1 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>',15)}<span>Dữ liệu được bảo vệ: chỉ email nằm trong danh sách thành viên mới xem được thông tin khách hàng.</span></div>
  ${typeof laySeg==="function"?`<div class="lg-lay"><span>Giao diện</span>${laySeg("lglay")}</div>`:""}
 </section></div></div>`;
 if(typeof bindLay==="function")bindLay(document.querySelector(".lg-r"));
 const em=()=>$("#lem").value.trim().toLowerCase(),pw=()=>$("#lpw").value,go=$("#lgo");
 setTimeout(()=>$("#lem").focus(),50);
 document.querySelectorAll(".lg-mode button").forEach(b=>b.onclick=()=>{mode=b.dataset.m;renderLogin()});
 $("#leye").onclick=()=>{const p=$("#lpw");p.type=p.type==="password"?"text":"password"};
 $("#lpw").onkeydown=e=>{if(e.key==="Enter")go.click()};
 go.onclick=async()=>{
  if(!em()||!pw())return toast("Nhập email và mật khẩu");
  go.disabled=true;
  try{
   if(mode==="up"){if(pw().length<8){toast("Mật khẩu tối thiểu 8 ký tự");return}
    const{data,error}=await Store.sb.auth.signUp({email:em(),password:pw(),options:{emailRedirectTo:location.origin+location.pathname}});
    if(error){toast(/rate|limit/i.test(error.message)?"Hệ thống đang giới hạn số email gửi đi, thử lại sau ít phút.":"Lỗi: "+error.message,5000);return}
    if(data.session)return location.reload();
    mode="in";renderLogin();toast("Đã gửi email xác nhận tới "+em()+". Bấm link trong email rồi đăng nhập.",6000);
   }else{
    const{error}=await Store.sb.auth.signInWithPassword({email:em(),password:pw()});
    if(error){toast(/confirm/i.test(error.message)?"Email chưa được xác nhận. Mở hộp thư và bấm link xác nhận trước.":/invalid/i.test(error.message)?"Sai email hoặc mật khẩu. Lần đầu dùng thì chọn tab \"Lần đầu sử dụng\".":"Lỗi: "+error.message,5000);return}
    location.reload();
   }
  }finally{go.disabled=false}
 };
 const fg=$("#lforgot");if(fg)fg.onclick=async()=>{if(!em())return toast("Nhập email trước rồi bấm Quên mật khẩu");const{error}=await Store.sb.auth.resetPasswordForEmail(em(),{redirectTo:location.origin+location.pathname});toast(error?"Lỗi: "+error.message:"Đã gửi email đặt lại mật khẩu tới "+em(),5000)};
 const lo=$("#lout");if(lo)lo.onclick=async()=>{await Store.sb.auth.signOut();location.reload()};
};
window.renderLogin.__base=()=>window.renderLogin();
})();
/* Đặt lại mật khẩu khi mở link "Quên mật khẩu" từ email */
(function(){const rec=/type=recovery/.test(location.hash);if(!rec)return;const orig=window.supaInit;window.supaInit=async function(){const ok=await orig();if(Store.sb){const{data:{session}}=await Store.sb.auth.getSession();if(session){openModal(`<h3>Đặt mật khẩu mới</h3><p>Nhập mật khẩu mới cho ${esc(session.user.email)}.</p><div class="f"><input id="npw" type="password" autocomplete="new-password" placeholder="Tối thiểu 8 ký tự"></div><div class="mrow"><button class="btn org" id="npok">Lưu mật khẩu</button></div>`);$("#npok").onclick=async()=>{const v=$("#npw").value;if(v.length<8)return toast("Mật khẩu tối thiểu 8 ký tự");const{error}=await Store.sb.auth.updateUser({password:v});if(error)return toast("Lỗi: "+error.message,5000);closeModal();toast("Đã đổi mật khẩu");history.replaceState(null,"",location.pathname)}}}return ok}})();

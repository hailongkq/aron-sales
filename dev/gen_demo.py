import json, itertools
c = itertools.count(1)
def i(): return "d%03d" % next(c)
def doc(acc, code, name, **k):
    d = dict(id=i(), accountId=acc, parentId=None, type="Contract", draft=False, code=code, name=name, platform="Oracle EBS", kind="Implementation", status="Signed", signDate="", effectiveDate="", deadline="", endDate="", renewal="No", value=0, terms="", installments=[], expiryHandled="", owner="Khổng Long", notify=True, remindDays="", notes="")
    d.update(k); return d
def ins(*r): return [dict(due=a, paid=b, paidDate=c_) for a, b, c_ in r]
def ct(n, t, p, e, k=False): return dict(name=n, title=t, phone=p, email=e, key=k)
A = [
 dict(id="SGPWR", name="CÔNG TY CP NĂNG LƯỢNG SAO GIANG", key=True, industry="Năng lượng", address="Tầng 12, 68 Nguyễn Huệ, Q.1, TP.HCM", taxCode="0312345678", website="saogiangpower.vn", notes="Dữ liệu mẫu. Khách chiến lược, ưu tiên gia hạn AMS.", contacts=[ct("Trần Minh Quân","Giám đốc Tài chính","0903 112 233","quan.tm@saogiangpower.vn",True), ct("Lê Thu Hà","Trưởng phòng CNTT","0918 445 566","ha.lt@saogiangpower.vn")]),
 dict(id="MKFOOD", name="CÔNG TY TNHH THỰC PHẨM MEKONG XANH", key=False, industry="Sản xuất", address="KCN Trà Nóc, TP. Cần Thơ", taxCode="1801234567", website="mekongxanh.vn", notes="Dữ liệu mẫu. Đang triển khai Fusion Cloud, chậm thanh toán.", contacts=[ct("Nguyễn Hoàng Phúc","CFO","0939 778 899","phuc.nh@mekongxanh.vn",True), ct("Võ Ngọc Anh","Kế toán trưởng","0907 223 344","anh.vn@mekongxanh.vn")]),
 dict(id="VLOG", name="CÔNG TY CP LOGISTICS VIỆT LONG", key=False, industry="Logistics", address="Số 5 Đường D2, KCN Sóng Thần, Bình Dương", taxCode="3701234567", website="vietlonglogistics.vn", notes="Dữ liệu mẫu. Có hợp đồng hủy và phụ lục chưa gắn hợp đồng gốc.", contacts=[ct("Đặng Quốc Việt","Tổng Giám đốc","0988 556 677","viet.dq@vietlonglogistics.vn",True)]),
 dict(id="CANGSG", name="CÔNG TY CP CẢNG BIỂN SÀI GÒN XANH", key=True, industry="Logistics", address="Số 1 Nguyễn Tất Thành, Q.4, TP.HCM", taxCode="0301122334", website="cangsaigonxanh.vn", notes="Dữ liệu mẫu. Thuê bao OCI + Database, gia hạn hằng năm.", contacts=[ct("Phan Thanh Sơn","Giám đốc CNTT","0909 334 455","son.pt@cangsaigonxanh.vn",True), ct("Ngô Mỹ Linh","Phó phòng Mua hàng","0938 667 788","linh.nm@cangsaigonxanh.vn")]),
 dict(id="BBTA", name="CÔNG TY CP BAO BÌ TÂN AN", key=False, industry="Giấy & bao bì", address="KCN Tân Đức, Long An", taxCode="1100223344", website="baobitanan.vn", notes="Dữ liệu mẫu. Khách mới chuyển từ cơ hội thắng tháng 10.", contacts=[ct("Lý Minh Tâm","Kế toán trưởng","0977 889 900","tam.lm@baobitanan.vn",True)]),
]
D = []
c1 = doc("SGPWR","SGP-HD-2023/01","Hợp đồng triển khai Oracle EBS R12.2",status="Completed",signDate="2023-03-10",effectiveDate="2023-03-15",deadline="2024-03-31",endDate="2024-06-30",value=5600000000,terms="30-30-20-20",installments=ins(("2023-03-30",1680000000,"2023-03-28"),("2023-09-30",1680000000,"2023-10-05"),("2024-01-31",1120000000,"2024-01-30"),("2024-06-30",1120000000,"2024-07-08")))
c2 = doc("SGPWR","SGP-AMS-2025","Hợp đồng bảo trì AMS 2025-2026",kind="Maintenance",platform="Oracle EBS, OCI",signDate="2025-12-05",effectiveDate="2025-12-15",endDate="2026-12-14",value=960000000,terms="25-25-25-25",installments=ins(("2026-01-15",240000000,"2026-01-12"),("2026-04-15",240000000,"2026-04-20"),("2026-07-15",240000000,"2026-07-15"),("2026-12-10",0,"")),notes="Sắp hết hạn, đang đàm phán gia hạn 2027.")
D += [c1,
 doc("SGPWR","SGP-HD-2023/01-PL01","Bổ sung phân hệ Quản lý tài sản",type="Appendix",parentId=c1["id"],status="Completed",signDate="2023-08-20",effectiveDate="2023-08-25",value=420000000,terms="50-50",installments=ins(("2023-09-15",210000000,"2023-09-14"),("2023-12-15",210000000,"2023-12-20"))),
 doc("SGPWR","SGP-HD-2023/01-PL02","Gia hạn tiến độ go-live",type="Appendix",parentId=c1["id"],status="Completed",signDate="2024-02-05",effectiveDate="2024-02-05"),
 doc("SGPWR","SGP-CR-2024/03","Điều chỉnh mẫu in phiếu chi",type="CR (FOC)",parentId=c1["id"],status="Completed",signDate="2024-05-12",effectiveDate="2024-05-12"),
 doc("SGPWR","SGP-HD-2023/01-PL03","Mở rộng cho nhà máy Ninh Thuận",type="Appendix",parentId=c1["id"],status="Processing",signDate="2025-09-15",effectiveDate="2025-09-20",deadline="2026-12-31",value=880000000,terms="50-50",installments=ins(("2025-10-15",440000000,"2025-10-14"),("2026-10-31",0,"")),notes="Kỳ 2 quá hạn, khách xin lùi đến khi nghiệm thu."),
 doc("SGPWR","SGP-HD-2023/01-PL04","Đào tạo người dùng cuối đợt 2",type="Appendix",parentId=c1["id"],status="Completed",signDate="2026-02-10",effectiveDate="2026-02-12",value=150000000,terms="100",installments=ins(("2026-03-15",150000000,"2026-03-10"))),
 c2,
 doc("SGPWR","SGP-CR-2026/01","Thêm báo cáo sản lượng điện theo giờ",type="CR (FOC)",parentId=c2["id"],kind="Maintenance",status="Testing",signDate="2026-10-05",effectiveDate="2026-10-05",deadline="2026-12-15"),
 doc("SGPWR","SGP-AMS-2027 (nháp)","Hợp đồng bảo trì AMS 2027",draft=True,status="Discussing",kind="Maintenance",platform="Oracle EBS, OCI",endDate="2027-12-14",value=1020000000,terms="25-25-25-25"),
 doc("SGPWR","SGP-OCI-SUB","Thuê bao hạ tầng OCI",kind="Subscription",platform="OCI",signDate="2024-02-20",effectiveDate="2024-03-01",endDate="2025-02-28",renewal="12 months",value=480000000,terms="100",installments=ins(("2026-03-05",480000000,"2026-03-04")),notes="Tự gia hạn hằng năm."),
]
m1 = doc("MKFOOD","MKX-HD-2025/02","Triển khai Oracle Fusion Cloud ERP",platform="Oracle Fusion Cloud",status="Testing",signDate="2025-06-02",effectiveDate="2025-06-10",deadline="2026-11-15",endDate="2027-03-31",value=3800000000,terms="20-30-30-20",installments=ins(("2025-06-30",760000000,"2025-06-28"),("2025-12-31",570000000,"2026-01-20"),("2026-10-15",0,""),("2027-03-31",0,"")),notes="Kỳ 2 mới thu 50%. Kỳ 3 quá hạn, UAT trễ tiến độ.")
D += [m1,
 doc("MKFOOD","MKX-HD-2025/02-PL01","Bổ sung 50 user license",type="Appendix",parentId=m1["id"],platform="Oracle Fusion Cloud",signDate="2025-11-03",effectiveDate="2025-11-05",value=450000000,terms="100",installments=ins(("2025-11-30",450000000,"2025-11-28"))),
 doc("MKFOOD","MKX-CR-2026/01","Sửa báo cáo tồn kho theo lô",type="CR (FOC)",parentId=m1["id"],platform="Oracle Fusion Cloud",status="Completed",signDate="2026-04-18",effectiveDate="2026-04-18"),
 doc("MKFOOD","MKX-HD-2025/02-PL02 (nháp)","Tích hợp hóa đơn điện tử",type="Appendix",parentId=m1["id"],draft=True,status="Discussing",platform="Oracle Fusion Cloud",value=280000000,terms="50-50"),
 doc("MKFOOD","MKX-HD-2025/02-PL03","Điều chỉnh tiến độ UAT",type="Appendix",parentId=m1["id"],platform="Oracle Fusion Cloud",status="Confirming",signDate="2026-11-20",effectiveDate="2026-11-20",deadline="2026-12-20"),
 doc("MKFOOD","MKX-OS-2026","Outsourcing nhân sự vận hành ERP 2026",kind="Outsourcing",platform="Oracle Fusion Cloud",signDate="2025-12-20",effectiveDate="2026-01-01",endDate="2026-12-31",value=720000000,terms="25-25-25-25",installments=ins(("2026-03-31",180000000,"2026-04-02"),("2026-06-30",180000000,"2026-06-30"),("2026-09-30",180000000,"2026-10-10"),("2026-12-20",0,""))),
]
v2 = doc("VLOG","VLG-HD-2026/01","Triển khai Oracle EBS cho kho vận",status="Processing",signDate="2026-03-02",effectiveDate="2026-03-05",deadline="2027-01-31",endDate="2027-04-30",value=2400000000,terms="30-40-30",installments=ins(("2026-03-31",720000000,"2026-03-30"),("2026-11-20",300000000,"2026-11-25"),("2027-02-28",0,"")),notes="Kỳ 2 khách mới trả 300/960 triệu.")
D += [doc("VLOG","VLG-LIC-2024","Bản quyền Oracle Database Enterprise",kind="Oracle License",platform="Oracle Database",status="Completed",signDate="2024-04-08",effectiveDate="2024-04-10",endDate="2025-04-09",value=650000000,terms="100",installments=ins(("2024-04-30",650000000,"2024-04-25"))),
 v2,
 doc("VLOG","VLG-HD-2026/01-PL01","Điều chỉnh tiến độ giai đoạn 2",type="Appendix",parentId=v2["id"],signDate="2026-08-14",effectiveDate="2026-08-15"),
 doc("VLOG","VLG-CR-2026/02","Thêm trường mã container trên phiếu nhập",type="CR (FOC)",parentId=v2["id"],status="Completed",signDate="2026-09-22",effectiveDate="2026-09-22"),
 doc("VLOG","VLG-HD-2026/01-PL02","Bổ sung tích hợp cân điện tử",type="Appendix",parentId=v2["id"],status="Signed",signDate="2026-10-28",effectiveDate="2026-11-01",value=210000000,terms="50-50",installments=ins(("2026-11-30",0,""),("2027-01-31",0,""))),
 doc("VLOG","VLG-HD-2025/05","Tư vấn chuyển đổi số (đã hủy)",status="Cancelled",signDate="2025-05-10",effectiveDate="2025-05-15",endDate="2025-12-31",value=300000000,terms="50-50",notes="Khách dừng dự án, đã thanh lý."),
 doc("VLOG","VLG-PL-2026/07","Phụ lục đào tạo bổ sung",type="Appendix",signDate="2026-07-01",effectiveDate="2026-07-01",value=120000000,terms="100",installments=ins(("2026-07-31",120000000,"2026-07-29")),notes="Chưa gắn hợp đồng gốc, cần xác nhận lại."),
]
k1 = doc("CANGSG","CSG-SUB-2024","Thuê bao Oracle Database Cloud + OCI",kind="Subscription",platform="OCI",signDate="2024-01-05",effectiveDate="2024-01-08",endDate="2025-01-07",renewal="12 months",value=1250000000,terms="50-50",installments=ins(("2026-01-20",625000000,"2026-01-18"),("2026-07-20",500000000,"2026-08-05")),notes="Kỳ 2 năm 2026 còn thiếu 125 triệu. Gia hạn tự động 08/01.")
D += [k1,
 doc("CANGSG","CSG-SUB-2024-PL01","Tăng dung lượng lưu trữ 20TB",type="Appendix",parentId=k1["id"],kind="Subscription",platform="OCI",signDate="2025-06-10",effectiveDate="2025-06-15",value=180000000,terms="100",installments=ins(("2025-07-15",180000000,"2025-07-10"))),
 doc("CANGSG","CSG-SUB-2024-PL02","Gia hạn và điều chỉnh đơn giá 2026",type="Appendix",parentId=k1["id"],kind="Subscription",platform="OCI",signDate="2025-12-28",effectiveDate="2026-01-08"),
 doc("CANGSG","CSG-HD-2026/DR","Triển khai Disaster Recovery trên OCI",platform="OCI",status="Drafted" if False else "Processing",signDate="2026-09-01",effectiveDate="2026-09-05",deadline="2026-12-20",endDate="2027-01-31",value=980000000,terms="40-40-20",installments=ins(("2026-09-30",392000000,"2026-09-28"),("2026-11-15",0,""),("2027-01-31",0,""))),
]
b1 = doc("BBTA","BBT-LIC-2026","License Oracle Database Standard 2026",kind="Oracle License",platform="Oracle Database",signDate="2026-11-02",effectiveDate="2026-11-05",endDate="2027-11-04",value=850000000,terms="50-50",installments=ins(("2026-11-15",425000000,"2026-11-14"),("2026-12-15",0,"")),notes="Chuyển từ cơ hội thắng tháng 10.")
D += [b1, doc("BBTA","BBT-AMS-2027 (nháp)","Hỗ trợ kỹ thuật Database 2027",draft=True,status="Discussing",kind="Maintenance",platform="Oracle Database",value=180000000,terms="100")]
def opp(**k):
    o = dict(id=i(), accountId="", prospect="", contact="", title="", platform="Oracle EBS", kind="Implementation", value=0, prob="", stage="lead", closeDate="", owner="Khổng Long", source="", nextStep="", nextDue="", notes="", acts=[], createdAt="2026-10-01", docId=""); o.update(k); return o
def act(d, ch, ct_, n="", nd=""): return dict(id=i(), date=d, channel=ch, content=ct_, next=n, nextDue=nd)
O = [opp(accountId="SGPWR",contact="Trần Minh Quân - CFO",title="Gia hạn AMS 2027",kind="Maintenance",value=1020000000,stage="nego",closeDate="2026-12-12",source="Khách cũ",nextStep="Chốt giá và điều khoản SLA",nextDue="2026-12-01",acts=[act("2026-10-20","Gặp trực tiếp","Khách đồng ý gia hạn, muốn giảm 5%"),act("2026-11-18","Gửi báo giá","Gửi báo giá 1,02 tỷ, SLA 4h","Chốt giá","2026-12-01")]),
 opp(accountId="MKFOOD",contact="Nguyễn Hoàng Phúc - CFO",title="Gói Oracle Analytics cho phòng Tài chính",platform="Oracle Fusion Cloud",value=650000000,stage="proposal",closeDate="2027-01-20",source="Khách cũ",nextStep="Gọi lại hỏi phản hồi báo giá",nextDue="2026-11-25",acts=[act("2026-11-10","Demo / Workshop","Demo dashboard công nợ, khách thích","Gửi báo giá","2026-11-15"),act("2026-11-15","Gửi báo giá","Đã gửi báo giá 650 triệu")]),
 opp(accountId="VLOG",contact="Đặng Quốc Việt - TGĐ",title="Tích hợp WMS với Oracle EBS",value=900000000,stage="contact",closeDate="2027-03-15",source="Khách cũ",nextStep="Khảo sát quy trình kho",nextDue="2026-12-05",acts=[act("2026-11-05","Gọi điện","Khách quan tâm tích hợp WMS hiện có","Hẹn khảo sát","2026-12-05")]),
 opp(accountId="CANGSG",contact="Phan Thanh Sơn - GĐ CNTT",title="Mở rộng DR sang vùng Singapore",platform="OCI",kind="Subscription",value=1400000000,stage="proposal",closeDate="2027-02-28",source="Khách cũ",nextStep="Trình bày phương án kỹ thuật",nextDue="2026-12-03",acts=[act("2026-11-12","Gặp trực tiếp","Khách muốn thêm vùng dự phòng","Gửi phương án","2026-11-22"),act("2026-11-22","Email","Đã gửi phương án và báo giá sơ bộ","Trình bày","2026-12-03")]),
 opp(accountId="BBTA",contact="Lý Minh Tâm - KTT",title="Hỗ trợ kỹ thuật Database 2027",platform="Oracle Database",kind="Maintenance",value=180000000,stage="contact",closeDate="2027-01-15",source="Khách cũ",nextStep="Gửi đề xuất gói hỗ trợ",nextDue="2026-12-08"),
 opp(prospect="CÔNG TY CP DƯỢC PHẨM AN KHANG",contact="Phạm Thị Lan - GĐ Tài chính, 0912 667 788",title="Triển khai ERP toàn công ty",value=3200000000,stage="lead",closeDate="2027-06-30",source="Website / Inbound",nextStep="Gọi giới thiệu năng lực",nextDue="2026-11-30",createdAt="2026-11-26"),
 opp(prospect="TẬP ĐOÀN THÉP HẢI NAM",contact="Hoàng Văn Nam - CIO, 0983 221 144",title="Chuyển đổi lên Oracle Fusion Cloud",platform="Oracle Fusion Cloud",value=6500000000,stage="contact",closeDate="2027-09-30",source="Đối tác / Oracle",nextStep="Gửi hồ sơ năng lực và case study ngành thép",nextDue="2026-11-29",acts=[act("2026-11-20","Gặp trực tiếp","Gặp tại sự kiện Oracle, khách đang tìm đối tác","Gửi hồ sơ năng lực","2026-11-29")]),
 opp(prospect="TRƯỜNG ĐẠI HỌC QUỐC TẾ MIỀN NAM",contact="TS. Vũ Hải - Trưởng phòng Tài vụ",title="Phân hệ tài chính cho khối trường",value=1600000000,stage="hold",closeDate="2027-08-31",source="Sự kiện",nextStep="Chờ ngân sách năm 2027",nextDue="2027-02-15",notes="Khách hoãn do chưa có ngân sách."),
 opp(accountId="BBTA",contact="Lý Minh Tâm - KTT",title="Gói license Oracle Database",platform="Oracle Database",kind="Oracle License",value=850000000,stage="won",closeDate="2026-10-30",source="Giới thiệu",docId=b1["id"],acts=[act("2026-10-28","Email","Khách xác nhận đặt hàng")]),
 opp(prospect="CÔNG TY TNHH NHỰA PHÚ TÂN",contact="Trịnh Văn Phú",title="Triển khai ERP sản xuất",value=1100000000,stage="hold",closeDate="2026-09-30",source="Tự tìm",notes="[Thua] Khách chọn giải pháp nội địa do giá, theo dõi lại năm 2027.",acts=[act("2026-09-25","Gọi điện","Khách báo chọn nhà cung cấp khác")])]
def task(t, title, acc, date, time="", dur=30, done=False, prio="normal", doc_="", loc="", att=""):
    return dict(id=i(), type=t, title=title, accountId=acc, docId=doc_, date=date, time=time, dur=dur, location=loc, attendees=att, done=done, prio=prio, notes="", sub=[])
T = [task("meet","Chốt gia hạn AMS 2027","SGPWR","2026-12-01","09:30",60,prio="high",doc_=c2["id"],loc="Văn phòng Sao Giang, Q.1",att="Anh Quân (CFO), chị Hà (IT)"),
 task("task","Nhắc MKFOOD thanh toán kỳ 3","MKFOOD","2026-11-28",prio="high",doc_=m1["id"]),
 task("task","Gửi hồ sơ năng lực cho Thép Hải Nam","","2026-11-29"),
 task("meet","Khảo sát kho Việt Long","VLOG","2026-12-05","14:00",120,doc_=v2["id"],loc="KCN Sóng Thần"),
 task("task","Đối soát công nợ quý 4 với Cảng SG Xanh","CANGSG","2026-11-26",prio="high"),
 task("meet","Trình bày phương án DR Singapore","CANGSG","2026-12-03","10:00",90,loc="Online (Teams)"),
 task("task","Xuất hóa đơn kỳ 2 BBTA","BBTA","2026-12-10",doc_=b1["id"]),
 task("task","Chuẩn bị báo cáo UAT cho Mekong Xanh","MKFOOD","2026-12-02"),
 task("meet","Họp nội bộ review pipeline tháng 12","","2026-12-01","16:00",60),
 task("task","Gửi thư cảm ơn sau sự kiện Oracle","","2026-11-22",done=True),
 task("task","Cập nhật danh bạ Việt Long","VLOG","2026-11-20",done=True,prio="low"),
 task("meet","Demo Analytics cho Mekong Xanh","MKFOOD","2026-11-10","09:00",120,done=True)]
def lg(d, cat, amt, acc, desc, pay="Cá nhân", st="pending"): return dict(id=i(), date=d, cat=cat, amount=amt, accountId=acc, desc=desc, pay=pay, status=st, files=[])
L = [lg("2026-11-20","meal",2350000,"SGPWR","Tiếp khách sau buổi gặp gia hạn AMS"),
 lg("2026-11-10","travel",3800000,"MKFOOD","Vé máy bay + taxi đi Cần Thơ demo",st="done"),
 lg("2026-11-21","mkt",5500000,"","In brochure cho sự kiện Oracle","Công ty","none"),
 lg("2026-10-15","gift",1800000,"VLOG","Quà khai trương kho mới",st="done"),
 lg("2026-11-05","travel",450000,"VLOG","Grab đi Bình Dương"),
 lg("2026-11-12","meal",1650000,"CANGSG","Cà phê + ăn trưa với anh Sơn"),
 lg("2026-11-14","shop",890000,"","Mua adapter + bút trình chiếu","Cá nhân","done"),
 lg("2026-10-28","gift",3200000,"BBTA","Quà cảm ơn ký hợp đồng license",st="done"),
 lg("2026-10-05","travel",2100000,"SGPWR","Xe đi Ninh Thuận khảo sát nhà máy",st="done"),
 lg("2026-09-18","mkt",12000000,"","Gian hàng hội thảo Chuyển đổi số","Công ty","none"),
 lg("2026-09-25","meal",980000,"","Ăn trưa đối tác Oracle"),
 lg("2026-11-26","travel",350000,"CANGSG","Taxi đi cảng đối soát công nợ"),
 lg("2026-11-27","other",500000,"","Phí gửi hồ sơ thầu chuyển phát nhanh")]
db = dict(version=3, settings=dict(remindDays=45, notifyTo="hailongkq@live.com"), accounts=A, docs=D, tasks=T, opps=O, logs=L)
s = json.dumps(db, ensure_ascii=False, separators=(',', ':'))
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', 'demo.js'), 'w', encoding='utf-8').write('window.DEMO_DATA=' + s + ';\n')
print(len(A), len(D), len(O), len(T), len(L), len(s))

import os, json

BASE = "/Users/mac/Downloads/FlyMate"
BUILD = os.path.join(BASE, "docs/d4_build")
TOTAL = 28

PLANE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fff"/></svg>'

css = r'''
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1600px;height:900px;overflow:hidden;background:#0b172d}
body{font-family:'Helvetica Neue',Helvetica,Arial,-apple-system,sans-serif;color:#12284F;-webkit-font-smoothing:antialiased}
.slide{position:relative;width:1600px;height:900px;overflow:hidden;background:linear-gradient(160deg,#F8FAFE 0%,#EEF4FB 58%,#F6FAF9 100%)}
.slide:not(.cover)::before{content:"";position:absolute;left:0;top:0;width:100%;height:5px;background:linear-gradient(90deg,#0E2350 0%,#2363EA 40%,#14B7A5 76%,#F9A23B 100%);z-index:9}
.hdr{position:absolute;left:56px;right:56px;top:27px;height:42px;display:flex;align-items:center;justify-content:flex-start;z-index:5}
.logo{display:flex;align-items:center;gap:10px}
.logo .mark{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#F97216,#FFB067);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(249,114,22,.25)}
.logo .word{font-size:24px;font-weight:900;letter-spacing:-.4px;color:#10254F}
.foot{position:absolute;left:56px;right:56px;bottom:18px;display:flex;justify-content:flex-end;align-items:center;font-size:11.5px;font-weight:700;color:#7A8BA5;z-index:5}
.foot .pg{color:#31517F;font-weight:900}
/* ============ screenshot page ============ */
.page{position:absolute;left:56px;right:56px;top:92px;bottom:46px;display:grid;grid-template-columns:minmax(0,1.66fr) minmax(0,.84fr);gap:36px;align-items:center}
.shot-card{background:#fff;border:1px solid #D7E3F2;border-radius:20px;padding:10px;box-shadow:0 14px 34px rgba(15,35,70,.12)}
.shot-card img{display:block;width:100%;height:auto;border-radius:12px}
.shot-card.tall{align-self:center}
.shot-card.tall img{max-height:700px;width:auto;max-width:100%;margin:0 auto}
.side{padding-right:6px}
.chip{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.13em;text-transform:uppercase;color:#1B4BB8;background:#EAF2FF;border:1px solid #CDDDF7;border-radius:99px;padding:6px 12px}
.side h1{font-size:36px;line-height:1.08;font-weight:900;letter-spacing:-.7px;color:#0F2247;margin-top:13px}
.side .accent{width:66px;height:5px;border-radius:99px;background:linear-gradient(90deg,#2363EA,#14B7A5);margin:16px 0 20px}
.side ul{list-style:none;display:flex;flex-direction:column;gap:14px}
.side li{display:flex;align-items:flex-start;gap:11px;font-size:17.5px;line-height:1.33;font-weight:800;color:#1B3A64}
.side li .dot{width:9px;height:9px;border-radius:50%;background:linear-gradient(135deg,#2363EA,#14B7A5);margin-top:7px;flex-shrink:0}
.side li:nth-child(2) .dot{background:linear-gradient(135deg,#14B7A5,#0FBA82)}
.side li:nth-child(3) .dot{background:linear-gradient(135deg,#6C63D9,#2363EA)}
.side li:nth-child(4) .dot{background:linear-gradient(135deg,#F97216,#FFB067)}
/* ============ cover / thanks ============ */
.cover{background:linear-gradient(135deg,#0A1E4C 0%,#10388C 30%,#1B58D6 56%,#1A9DC0 82%,#2CC9BA 100%)}
.cover .deco{position:absolute;inset:0;width:1600px;height:900px}
.cover-center{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:32px;z-index:2}
.cover .mark{width:152px;height:152px;border-radius:50%;background:linear-gradient(135deg,#F97216,#FFB067);display:flex;align-items:center;justify-content:center;border:4px solid rgba(255,255,255,.88);box-shadow:0 22px 58px rgba(4,18,56,.38),0 0 0 18px rgba(255,255,255,.07)}
.cover .word{font-size:148px;font-weight:900;color:#FFFFFF;letter-spacing:-5.2px;line-height:1;text-shadow:0 10px 32px rgba(4,18,56,.28)}
.cover .word .accent-word{color:#FFC46B}
.cover .mark svg{width:92px;height:92px}
.thanks .word{font-size:122px;letter-spacing:-4px}
/* ============ home activities ============ */
.acts{list-style:none;display:flex;flex-direction:column;gap:10px}
.acts li{display:flex;align-items:center;gap:11px;font-size:16.5px;font-weight:800;color:#17345F;line-height:1.2}
.acts li .ic{width:31px;height:31px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0}
/* ============ team page ============ */
.instr{position:absolute;left:56px;right:56px;top:90px;height:200px;border-radius:22px;background:linear-gradient(120deg,#0E2350 0%,#1B4BB8 45%,#0E9AA7 82%,#2A7FD4 100%);box-shadow:0 14px 32px rgba(14,45,110,.22);overflow:hidden}
.instr .glow{position:absolute;right:-36px;top:-50px;width:210px;height:210px;border-radius:50%;background:rgba(255,255,255,.10)}
.instr .glow2{position:absolute;right:170px;bottom:-80px;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.08)}
.teacher-photo{position:absolute;left:38px;top:27px;width:146px;height:146px;border-radius:50%;padding:5px;background:linear-gradient(135deg,#FFE08A,#FF8A65,#8C5BF4);box-shadow:0 10px 24px rgba(0,0,0,.25);z-index:2}
.teacher-photo .inner{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#EAF2FF;border:4px solid #fff}
.teacher-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 27%}
.instr-text{position:absolute;left:216px;top:22px;right:130px;z-index:2;color:#fff}
.inst-chip{display:inline-block;background:linear-gradient(90deg,#FFE08A,#FFB067,#FF8A65);color:#10254F;font-size:10.5px;font-weight:900;letter-spacing:1.1px;border-radius:99px;padding:5px 13px}
.inst-name{font-size:33px;font-weight:900;letter-spacing:-.5px;margin-top:7px;line-height:1.05;color:#fff}
.inst-title{font-size:16.5px;font-weight:800;color:#FFE3C2;margin-top:4px}
.inst-dept{font-size:13px;font-weight:700;color:#EAF4FF;margin-top:4px}
.inst-research{font-size:11.4px;font-weight:600;color:#D5E6FF;margin-top:4px}
.inst-cap{position:absolute;right:55px;top:55px;font-size:52px;opacity:.95;z-index:2}
.team-head{position:absolute;left:56px;top:308px;display:flex;align-items:center;gap:13px}
.team-head h2{font-size:26px;font-weight:900;letter-spacing:-.4px;color:#0F2247}
.team-grid{position:absolute;left:56px;right:56px;top:352px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.tcard{background:#fff;border:1px solid #D7E3F2;border-radius:19px;box-shadow:0 8px 22px rgba(15,35,70,.09);position:relative;height:432px;padding:18px 18px 14px;text-align:center;overflow:hidden}
.tcard .num{position:absolute;left:22px;top:19px;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:900}
.tphoto{width:154px;height:154px;border-radius:50%;margin:22px auto 0;padding:6px;position:relative}
.tphoto .in{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#fff;border:4px solid #fff}
.tphoto img{width:100%;height:100%;object-fit:cover;object-position:50% 28%}
.tname{font-size:21.5px;font-weight:900;color:#0F2247;margin-top:11px;letter-spacing:-.2px;line-height:1.1}
.tid{display:inline-block;background:#E8F1FF;color:#2363EA;font-weight:800;font-size:12.5px;border-radius:99px;padding:5px 14px;margin-top:5px}
.tline{height:1.5px;background:#E3ECF9;margin:11px 8px 9px}
.trole-l{font-size:9px;font-weight:900;color:#8597AD;letter-spacing:1.1px;margin-bottom:6px}
.trole{font-size:13.8px;font-weight:800;color:#10254F;line-height:1.42}
/* ============ advantages ============ */
.adv-grid{position:absolute;left:56px;right:56px;top:102px;bottom:54px;display:flex;flex-direction:column;justify-content:center}
.adv-title{text-align:center}
.adv-title h1{font-size:36px;font-weight:900;letter-spacing:-.7px;color:#0F2247;margin-top:10px}
.adv-title .accent{width:72px;height:5px;border-radius:99px;background:linear-gradient(90deg,#2363EA,#14B7A5,#6C63D9);margin:14px auto 0}
.adv-cols{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:26px}
.adv-card{background:#fff;border:1px solid #D7E3F2;border-radius:22px;padding:22px 26px;box-shadow:0 10px 28px rgba(15,35,70,.08)}
.adv-card h2{font-size:21px;font-weight:900;display:flex;align-items:center;gap:9px;margin-bottom:14px}
.adv-card.green h2{color:#0A7A5B}.adv-card.orange h2{color:#B4530A}
.adv-list{list-style:none;display:flex;flex-direction:column;gap:12px}
.adv-list li{display:flex;gap:11px;align-items:flex-start;font-size:16.5px;font-weight:800;color:#1B3A64;line-height:1.32}
.adv-list li .ic{width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0;margin-top:1px}
.adv-list li b{color:#0F2247}
.adv-list li span.arr{color:#7B8CA3;font-weight:700}
/* ============ future ============ */
.future-wrap{position:absolute;left:56px;right:56px;top:102px;bottom:54px;display:flex;flex-direction:column;justify-content:center}
.fut-title{text-align:center}
.fut-title h1{font-size:35px;font-weight:900;letter-spacing:-.7px;color:#0F2247;margin-top:10px}
.fut-title .accent{width:72px;height:5px;border-radius:99px;background:linear-gradient(90deg,#F97216,#6C63D9);margin:14px auto 0}
.fut-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:17px;margin-top:26px}
.fut-card{background:#fff;border:1px solid #D7E3F2;border-radius:19px;padding:17px 18px;box-shadow:0 8px 22px rgba(15,35,70,.08);border-top:5px solid var(--fc,#2363EA)}
.fut-card .fi{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;background:var(--fb,#E8F1FF)}
.fut-card h3{font-size:17px;font-weight:900;color:#0F2247;margin-top:10px;line-height:1.2}
.fut-card p{font-size:12.5px;line-height:1.45;color:#5F728B;font-weight:700;margin-top:4px}
/* ============ live demo video slide ============ */
.video-card{position:absolute;left:56px;top:180px;width:1032px;height:591px;background:#fff;border:1px solid #D7E3F2;border-radius:20px;padding:12px;box-shadow:0 14px 34px rgba(15,35,70,.12)}
.video-card img{display:block;width:1008px;height:567px;border-radius:12px;object-fit:cover}
.video-side{position:absolute;left:1136px;right:56px;top:196px}
.video-side h1{font-size:38px;line-height:1.08;font-weight:900;letter-spacing:-.7px;color:#0F2247;margin-top:13px}
.video-side .accent{width:66px;height:5px;border-radius:99px;background:linear-gradient(90deg,#2363EA,#14B7A5);margin:16px 0 18px}
.video-sub{font-size:15px;line-height:1.5;color:#5B6F88;font-weight:700;margin-bottom:22px}
.demo-steps{list-style:none;display:flex;flex-direction:column;gap:12px}
.demo-steps li{display:flex;align-items:center;gap:11px;font-size:16.5px;font-weight:800;color:#1B3A64}
.demo-steps .n{width:28px;height:28px;border-radius:50%;background:#EAF2FF;color:#1B4BB8;font-size:12.5px;font-weight:900;display:flex;align-items:center;justify-content:center;border:1px solid #CFE0FA;flex-shrink:0}
/* ============ Q&A slide ============ */
.qa-wrap{position:absolute;left:56px;right:56px;top:96px;bottom:46px}
.qa-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px}
.qa-head h1{font-size:34px;font-weight:900;letter-spacing:-.7px;color:#0F2247;margin-top:8px;line-height:1.05}
.qa-sub{font-size:14px;font-weight:700;color:#5B6F88;margin-top:5px}
.qa-list{display:flex;flex-direction:column;gap:14px;margin-top:21px}
.qa-item{display:flex;gap:18px;align-items:center;background:#fff;border:1px solid #D7E3F2;border-left:6px solid var(--qa,#2363EA);border-radius:16px;padding:17px 20px 17px 16px;box-shadow:0 8px 22px rgba(15,35,70,.075)}
.qa-badge{flex:0 0 124px;border-radius:11px;background:var(--qabg,#EAF2FF);color:var(--qa,#2363EA);font-size:11.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;padding:10px 8px;text-align:center;line-height:1.2}
.qa-body{flex:1;min-width:0}
.qa-q{font-size:18px;font-weight:900;color:#0F2247;line-height:1.25;letter-spacing:-.1px}
.qa-a{font-size:14.8px;line-height:1.45;font-weight:800;color:#1B3A64;margin-top:5px}
.qa-a b{color:#14315A;font-weight:900}
'''
open(os.path.join(BUILD,'style.css'),'w').write(css)

def hdr():
    return f'<div class="hdr"><div class="logo"><div class="mark">{PLANE}</div><div class="word">FlyMate</div></div></div>'

def foot(n):
    return f'<div class="foot"><div class="pg">{n:02d} / {TOTAL}</div></div>'

def page(n, body, cls='', header=True, footer=True):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>FlyMate D-4 · Slide {n:02d}</title><link rel="stylesheet" href="style.css"></head>
<body><div class="slide {cls}">
{hdr() if header else ''}
{body}
{foot(n) if footer else ''}
</div></body></html>'''

slides={}

# ---------- 1 COVER (theme inspired by FlyMate welcome popup) ----------
cover_deco = '''<svg class="deco" viewBox="0 0 1600 900" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
<defs>
 <radialGradient id="warm" cx=".84" cy=".10" r=".58"><stop stop-color="#FFD58A" stop-opacity=".38"/><stop offset="1" stop-color="#FFD58A" stop-opacity="0"/></radialGradient>
 <radialGradient id="cool" cx=".10" cy=".90" r=".58"><stop stop-color="#35E0CF" stop-opacity=".26"/><stop offset="1" stop-color="#35E0CF" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#warm)"/>
<rect width="1600" height="900" fill="url(#cool)"/>
<g fill="#fff" opacity=".07"><circle cx="210" cy="170" r="130"/><circle cx="1430" cy="760" r="190"/><circle cx="1310" cy="120" r="70"/><circle cx="760" cy="820" r="90"/></g>
<g fill="#fff" opacity=".11"><ellipse cx="292" cy="516" rx="100" ry="34"/><ellipse cx="356" cy="500" rx="62" ry="32"/><ellipse cx="1255" cy="256" rx="92" ry="30"/><ellipse cx="1308" cy="242" rx="56" ry="26"/></g>
<path d="M -40 728 C 260 474, 620 330, 980 432 S 1500 708, 1660 566" stroke="#fff" stroke-opacity=".36" stroke-width="3" stroke-dasharray="5 17" stroke-linecap="round"/>
<path d="M -60 800 C 340 614, 760 654, 1140 774 S 1520 818, 1660 696" stroke="#C7ECFF" stroke-opacity=".24" stroke-width="2.5" stroke-dasharray="4 14" stroke-linecap="round"/>
<g transform="translate(1340 600) rotate(22)"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fff" opacity=".9" transform="scale(2.0)"/></g>
<g transform="translate(176 706) rotate(-14)"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fff" opacity=".42" transform="scale(1.2)"/></g>
</svg>'''
big_plane = '<svg viewBox="0 0 24 24" fill="none"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fff"/></svg>'
slides[1] = (page(1, f'''{cover_deco}<div class="cover-center"><div class="mark">{big_plane}</div><div class="word"><span>Fly</span><span class="accent-word">Mate</span></div></div>''', cls='cover', header=False, footer=False),
 "Welcome everyone. This is FlyMate — our Smart Flight and Travel Planning Assistant, Topic T-15, Group 17.")

# ---------- 2 INSTRUCTOR & TEAM ----------
team = [
    ("01","Abrar Abdullah","202353080124",["Model-based system design","&amp; documentation review"],"#2363EA","#DCE9FF","teammate_1_abrar.jpg"),
    ("02","MONDOL DIPTO","202353080143",["Testing, repository management,","integration &amp; deployment"],"#F97216","#FFE6D2","teammate_2_mondol_dipto.jpg"),
    ("03","Mahamud Nadem","202353080023",["Backend REST API &amp;","database implementation"],"#14B7A5","#D5F7F2","teammate_3_mahamud_nadem.jpg"),
    ("04","Sagor Anup Chandra","202353080061",["Frontend UI/UX &amp;","API integration"],"#8C5BF4","#EADFFF","teammate_4_sagor_anup_chandra.jpg"),
]
cards=''.join(f'''<div class="tcard" style="border-top:6px solid {col}"><div class="num" style="background:{tint};color:{col}">{num}</div>
<div class="tphoto" style="background:{tint};border:4px solid {col}"><div class="in"><img src="{img}" alt="{name}"></div></div>
<div class="tname">{name}</div><div class="tid">{sid}</div><div class="tline"></div><div class="trole-l">PROJECT WORK / ROLE</div>
<div class="trole">{roles[0]}<br>{roles[1]}</div></div>''' for num,name,sid,roles,col,tint,img in team)
body2=f'''<div class="instr"><div class="glow"></div><div class="glow2"></div>
<div class="teacher-photo"><div class="inner"><img src="teacher_tanling.jpg" alt="Prof. Tan Ling"></div></div>
<div class="instr-text"><span class="inst-chip">COURSE INSTRUCTOR</span><div class="inst-name">Prof. Tan Ling (谈玲)</div>
<div class="inst-title">Professor · Supervisor of Doctorate Candidates</div>
<div class="inst-dept">School of Computer Science and Software (Public Computer Teaching Department) · NUIST</div>
<div class="inst-research">Research: Artificial Intelligence · Intelligent IoT · Computer Vision · Deep Learning · Meteorological Big Data</div></div>
<div class="inst-cap">🎓</div></div>
<div class="team-head"><h2>Meet Our Team</h2></div>
<div class="team-grid">{cards}</div>'''
slides[2] = (page(2, body2, cls='team-slide'),
 "Our instructor is Prof. Tan Ling from the School of Computer Science and Software at NUIST — Professor and Supervisor of Doctorate Candidates. Our four members and roles are: Abrar Abdullah — model-based system design and documentation review; MONDOL DIPTO — testing, repository management, integration and deployment; Mahamud Nadem — backend REST API and database implementation; Sagor Anup Chandra — frontend UI/UX and API integration.")

# ---------- screenshot page helper ----------
def shot_page(n, title, img, bullets, chip, note, tall=False):
    lis=''.join(f'<li><span class="dot"></span><div>{b}</div></li>' for b in bullets)
    body=f'''<div class="page">
  <div class="shot-card {'tall' if tall else ''}"><img src="{img}" alt="{title} — FlyMate website screenshot"></div>
  <div class="side"><span class="chip">{chip}</span><h1>{title}</h1><div class="accent"></div><ul>{lis}</ul></div>
</div>'''
    return page(n, body), note

# 3 Login
slides[3] = shot_page(3, "Login &amp; Welcome", "../screenshots/01_landing_login.jpeg",
    ["Real landing page with travel theme","Welcome popup → auto focus on login","Secure JWT login + role-based access"], "GET STARTED",
    "This is FlyMate's login page. The travel-themed landing welcomes the user, then the sign-in form with demo accounts is shown. Authentication is secured with JWT and role-based access.")
# 4 Home main activities
acts = [
    ("🏠","Home Dashboard","#E8F1FF"),("🤖","AI Assistant","#E6FBF3"),("✈️","Search Flights","#E8F1FF"),("🔖","Saved Flights","#FFF0DC"),
    ("🎫","My Bookings","#F0E7FF"),("🧳","Trips & Itinerary","#FFE9E2"),("👤","My Profile","#E6FBF3"),("📜","Help & Policies","#FFF0DC"),
]
acts_html=''.join(f'<li><span class="ic" style="background:{bg}">{ic}</span><div>{t}</div></li>' for ic,t,bg in acts)
body4=f'''<div class="page">
  <div class="shot-card"><img src="shots/home_top.jpeg" alt="FlyMate Home Page — main activities"></div>
  <div class="side"><span class="chip">HOME PAGE</span><h1>Main Activities</h1><div class="accent"></div><ul class="acts">{acts_html}</ul></div>
</div>'''
slides[4] = (page(4, body4), "This is our Home page, the main hub. The top banner links to Search Flights, My Bookings and Trips; the AI Travel Assistant plans a trip from budget, date and interests; and the quick cards plus sidebar open all main activities.")
# 5 AI
slides[5] = shot_page(5, "AI Travel Assistant", "shots/ai_transit_plan.jpeg",
    ["Budget + Date + Days + Interests","Auto Flight + Hotel + Areas","Budget Breakdown + Day Plan","Transit &amp; Layover Guidance"], "SMART PLANNER",
    "The AI Travel Assistant takes budget, date, number of days and interests, then builds a complete plan: recommended flight, hotel, areas to visit, budget breakdown and a day-by-day itinerary. If the selected flight has a layover, it also provides transit guidance.")
# 6-20: USER INTERFACE slides first, then ADMIN PANEL slides
seq = [
    # ---- TRAVELER / USER INTERFACE — grouped in sidebar order ----
    (6,"Search Flights","../screenshots/02_flight_search.jpeg","FLIGHT DISCOVERY",["One-way &amp; Round-trip Search","Searchable 86 Airports + Swap","7-Day Price Calendar","Filters, Sort &amp; Smart Fallback"],"The Search Flights page supports one-way and round-trip searches, searchable airports, swap, a 7-day price calendar, filters, sorting and smart fallback."),
    (7,"Compare Flights","../screenshots/03_flight_compare.jpeg","COMPARE",["Compare 2–4 Flights Side-by-Side","Fare · Duration · Cabin Class","Mixed-Currency Notice","Book from Comparison"],"Users can select two to four flights and compare fare, duration and cabin class side by side, with a currency notice and direct booking."),
    (8,"Saved Flights","../screenshots/04_saved_flights.jpeg","SAVED",["Save Favourite Flights","Quick Book &amp; Remove","Personal Saved List"],"Travelers can bookmark flights for later, open the saved list and book or remove options quickly."),
    (9,"My Bookings","../screenshots/12_my_bookings.jpeg","BOOKING",["All Bookings &amp; Status","Receipt · Pay · Cancel","Refund &amp; Flight Change"],"My Bookings shows all bookings with their status and allows payment, receipt view, cancellation, refund and flight change."),
    (10,"Book Flight","../screenshots/13_booking_form.jpeg","BOOKING",["Passenger &amp; Passport Details","Choose 1–4 Seats","Live Total Calculation"],"The booking form collects passenger and passport details, lets the user choose up to four seats and calculates the total."),
    (11,"Payment","../screenshots/14_mock_payment.jpeg","PAYMENT",["Select Payment Method","Transaction Receipt","Refund &amp; Change Support"],"The payment page completes the booking with a selected payment method and generates a receipt with a transaction reference."),
    (12,"Change Flight","../screenshots/17_change_flight.jpeg","MANAGE",["Alternative Same-Route Flights","Cabin-Based Change Fee","Maximum 2 Changes"],"The Change Flight page lists alternative flights on the same route, shows the cabin-based change fee and allows up to two changes."),
    (13,"Trips &amp; Itinerary","../screenshots/05_trips_itinerary.jpeg","PLANNING",["Trip Cards &amp; Date Range","Day-wise Activity Timeline","Budget Progress Cards","Add Activity Inside Trip Dates"],"The Trips page manages trip cards, day-wise activities, budget progress and activity dates inside each trip's date range."),
    (14,"Expenses &amp; Budget","../screenshots/06_expenses_budget.jpeg","BUDGET",["Add &amp; Edit Trip Expenses","Category-wise Breakdown","Automatic Remaining Budget"],"Users can record trip expenses and view category totals, spent amount and the automatically calculated remaining budget."),
    (15,"My Profile &amp; Settings","../screenshots/07_profile_mondol_dipto.jpeg","ACCOUNT",["Personal Information","Profile Photo Upload","Language · Country · Currency","White / Dark Mode"],"The profile page allows users to update personal details, upload a profile photo and choose language, country, currency and light or dark mode."),
    (16,"Help &amp; Policies","../screenshots/15_policies.jpeg","HELP",["Refund &amp; Flight Change Rules","Baggage &amp; Payment Policy","Privacy &amp; Security"],"The Policy Center lists refund, flight-change, baggage, payment and privacy policies for users."),
    # ---- ADMIN PANEL ----
    (17,"Admin Dashboard","../screenshots/08_admin_dashboard.jpeg","ADMIN",["Live System Statistics","Users · Flights · Airlines · Airports","Quick Actions","Admin-Only Access"],"The Admin Dashboard shows live system statistics and quick actions; it is protected and accessible only to administrators."),
    (18,"Manage Flights","../screenshots/09_admin_flights.jpeg","ADMIN",["Add / Edit / Delete Flights","Search &amp; Filter Flights","Referential Delete Protection"],"Administrators can add, edit, delete, search and filter flights, with protection against deleting referenced records."),
    (19,"Airlines &amp; Airports","../screenshots/10_admin_catalogue.jpeg","ADMIN",["Airlines 24 · Airports 86","Add / Edit / Delete Entries","Protected Reference Catalogue"],"The catalogue page manages airlines and airports used by flights, with add, edit and delete actions."),
    (20,"Manage Users","../screenshots/11_admin_users.jpeg","ADMIN",["Search &amp; Filter Users","Block / Unblock Accounts","Admin Route Protection"],"Administrators can search users and block or unblock accounts; normal travelers cannot access admin routes."),
]
for n,title,img,chip,bullets,note in seq:
    slides[n]=shot_page(n,title,img,bullets,chip,note)
# 21 Use Case Diagram (UML)
slides[21]=shot_page(21,"Use Case Diagram","../../diagrams/flymate_use_case_diagram.png",
    ["3 Actors: Visitor, Traveler, Administrator","11 Use Cases (UC-01 to UC-11)","Login (UC-02) unlocks protected use cases","Admin-only: flights, catalogue, users, stats"],"UML · USE CASE",
    "This is the UML use case diagram. It shows the system boundary, three actors (Visitor, Traveler and Administrator) and eleven use cases. Login UC-02 creates an authenticated session; after that the traveler can search and compare flights, save flights, manage trips and expenses, manage bookings and profile, while the administrator manages flights, catalogue, users and statistics.")
# 22 Architecture
slides[22]=shot_page(22,"System Architecture","../../diagrams/flymate_architecture_diagram.png",
    ["React SPA → Express REST API → SQLite","JWT + bcrypt Authentication","55 REST APIs · Swagger UI"],"SYSTEM DESIGN",
    "FlyMate uses a three-tier architecture: React frontend, Express REST API and SQLite database, connected by JSON APIs with JWT and bcrypt security.")
# 23 ER
slides[23]=shot_page(23,"ER Diagram","../../diagrams/flymate_er_diagram.png",
    ["8 Core + 3 Extension = 11 Tables","Primary &amp; Foreign Keys · 3NF","Bookings · Payments · Policies Extension"],"DATABASE",
    "This is the ER diagram. The database has eleven tables in third normal form, with primary keys, foreign keys and three extension tables for bookings, payments and policies.")
# 24 Advantages & Problems Solved
adv = ["All-in-one travel workspace","AI plan from budget, date &amp; time","Destination + layover guidance","Secure JWT + role-based access","55 documented REST APIs"]
prob = [("Fragmented flight search","Unified search &amp; compare"),("Total trip cost unclear","Automatic budget breakdown"),("No idea where to stay &amp; visit","Stay &amp; Explore suggestions"),("Layover confusion","Transit hotels, areas &amp; tips"),("Unclear booking &amp; refund rules","Clear receipts, fees &amp; policies")]
adv_html=''.join(f'<li><span class="ic" style="background:#DCF7EA;color:#0A7A5B">✓</span><div>{a}</div></li>' for a in adv)
prob_html=''.join(f'<li><span class="ic" style="background:#FFE4E6;color:#B4232A">✓</span><div><span>{p}</span> <span class="arr">→</span> <b>{s}</b></div></li>' for p,s in prob)
body23=f'''<div class="adv-grid">
 <div class="adv-title"><span class="chip">WHY FLYMATE</span><h1>Advantages &amp; Problems Solved</h1><div class="accent"></div></div>
 <div class="adv-cols">
   <div class="adv-card green"><h2>✅ Advantages</h2><ul class="adv-list">{adv_html}</ul></div>
   <div class="adv-card orange"><h2>🛠️ Problems Solved</h2><ul class="adv-list">{prob_html}</ul></div>
 </div>
</div>'''
slides[24]=(page(24,body23),"Key advantages of FlyMate and the problems it solves: unified search and compare, clear trip budget, stay and area suggestions, layover guidance, secure access and transparent booking rules.")
# 25 Future work
fut = [
    ("✈️","Live Airline &amp; Hotel APIs","Real-time inventory and prices","#2363EA","#E8F1FF"),
    ("💳","Payment Gateway Integration","Stripe · bKash · SSLCommerz","#F97216","#FFF0DC"),
    ("☁️","Cloud Deployment","AWS / Aliyun with CI/CD","#14B7A5","#D5F7F2"),
    ("📱","Mobile App / PWA","Responsive on all devices","#8C5BF4","#F0E7FF"),
    ("🤖","AI Chatbot &amp; Recommendations","LLM-powered personalized help","#0FBA82","#DCF7EA"),
    ("🌍","Multi-Currency &amp; Languages","Automatic conversion + more locales","#EF4444","#FFE4E6"),
]
fut_html=''.join(f'<div class="fut-card" style="--fc:{c};--fb:{b}"><div class="fi" style="background:{b}">{ic}</div><h3>{t}</h3><p>{d}</p></div>' for ic,t,d,c,b in fut)
body24=f'''<div class="future-wrap">
 <div class="fut-title"><span class="chip">NEXT STEPS</span><h1>Future Work &amp; Implementation Ideas</h1><div class="accent"></div></div>
 <div class="fut-grid">{fut_html}</div>
</div>'''
slides[25]=(page(25,body24),"For future work, we plan to integrate live airline and hotel APIs, add a real payment gateway, deploy on the cloud with CI/CD, build a mobile/PWA version, add an AI chatbot and support multi-currency and languages.")
# 26 Live Demo video slide
steps = ["Secure Login","Traveler Home","AI Trip Plan","Search Flights","Trips &amp; Budget","My Bookings"]
steps_html=''.join(f'<li><span class="n">{i+1}</span>{t}</li>' for i,t in enumerate(steps))
body25=f'''<div class="video-card"><img src="shots/video_poster.jpg" alt="FlyMate live demo video"></div>
<div class="video-side">
  <span class="chip">LIVE DEMO · 30 SECONDS</span>
  <h1>Live Demo</h1>
  <div class="accent"></div>
  <p class="video-sub">Watch the complete traveler flow — from secure login to a full trip plan in 30 seconds.</p>
  <ul class="demo-steps">{steps_html}</ul>
</div>'''
slides[26]=(page(26, body25),
 "Play the 30-second live demo video embedded on this slide. It shows the real FlyMate app: Welcome popup, secure traveler login, Home page, AI Travel Assistant building a Beijing trip plan, Search Flights results, Trips & Budget with Stay & Explore, My Bookings, and the FlyMate end card.")
# 27 Question & Answer slide
qa_items = [
    ("Group 18", "#2363EA", "#EAF2FF", "How are security measures handled?",
     "Passwords are hashed with bcrypt, login uses an 8-hour JWT, and every private API enforces role and ownership checks — with Zod validation and parameterized SQL."),
    ("Group 19", "#0F9E88", "#E1F8F3", "What is special about your AI Travel Assistant?",
     "It turns budget, date and interests into a complete trip — flight, hotel, areas, cost breakdown, day plan and layover guidance — with no external AI key."),
    ("Group 20", "#6B57D9", "#EFEAFE", "How do you protect user accounts and admin access?",
     "Passwords are never exposed, blocked users are rejected, and admin APIs and routes require the admin role — travelers cannot access admin pages or other users' data."),
    ("Group 21", "#D9660B", "#FFF0DF", "Why is your database design strong?",
     "11 normalized 3NF tables in pure SQL, with primary/foreign keys, CHECK/UNIQUE constraints, triggers, indexes and explicit migrations — no ORM hiding the logic."),
    ("Group 22", "#0A7A5B", "#DFF7EC", "How do you prove the system is reliable?",
     "33/33 automated tests (286 assertions), 34/34 functional cases and 16/16 browser E2E flows pass — four real defects were found, fixed and regression-tested."),
]
qa_html = ''
for grp, col, bg, q, a in qa_items:
    qa_html += f'''<div class="qa-item" style="--qa:{col};--qabg:{bg}">
  <div class="qa-badge">{grp}</div>
  <div class="qa-body"><div class="qa-q">{q}</div><div class="qa-a"><b>{a}</b></div></div>
</div>'''
body27 = f'''<div class="qa-wrap">
  <div class="qa-head">
    <div><span class="chip">PEER Q&amp;A · GROUPS 18–22</span><h1>Question &amp; Answer</h1>
    <div class="qa-sub">Questions from our classmates, answered clearly by Group 17.</div></div>
  </div>
  <div class="qa-list">{qa_html}</div>
</div>'''
slides[27]=(page(27, body27),
 "Question and answer session with Group 18 to Group 22. Group 18 — how are security measures handled: bcrypt password hashing, eight-hour JWT, role and ownership checks, Zod validation and parameterized SQL. Group 19 — what is special about our AI Travel Assistant: a deterministic local planner producing flight, hotel, areas, cost breakdown, itinerary and layover guidance with no external AI key. Group 20 — how user accounts and admin access are protected: hashes are never exposed, blocked accounts are rejected, admin APIs and routes require admin role, and ownership is enforced. Group 21 — why our database design is strong: 11 normalized 3NF tables in pure SQL with keys, constraints, triggers, indexes and explicit migrations. Group 22 — how we prove reliability: 33/33 tests with 286 assertions, 34 functional cases, 16 E2E flows and four defects found, fixed and regression-tested.")
# 28 Thank you
slides[28]=(page(28, f'''{cover_deco}<div class="cover-center"><div class="mark">{big_plane}</div><div class="word"><span>Thank </span><span class="accent-word">You</span></div></div>''', cls='cover thanks', header=False, footer=False),
 "Thank you for your attention. We are ready for your questions.")

# write html + notes
notes_map={}
for i in range(1,TOTAL+1):
    h,n=slides[i]; fn=f'slide{i:02d}.html'; open(os.path.join(BUILD,fn),'w').write(h); notes_map[f'slide{i:02d}']=n
open(os.path.join(BUILD,'notes.json'),'w').write(json.dumps(notes_map,ensure_ascii=False,indent=2))
print('built', TOTAL, 'slides')

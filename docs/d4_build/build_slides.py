import os, html

BASE = "/Users/mac/Downloads/FlyMate"
BUILD = os.path.join(BASE, "docs/d4_build")
os.makedirs(os.path.join(BUILD, "out"), exist_ok=True)

PLANE_SVG = '''<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fff"/></svg>'''

def topbar():
    return f'''<div class="topbar">
  <div class="brandmark">{PLANE_SVG}</div>
  <div class="brand">FlyMate</div>
  <div class="tb-right">
    <div class="tb-tag">D-4 PRESENTATION · TOPIC T-15 · GROUP 17</div>
    <div class="tb-sub">Software Project Development Training · Nanjing University of Information Science &amp; Technology</div>
  </div>
</div>'''

def page(n, body, cls="", footer_right=None, footer_note="FlyMate · T-15 · Group 17 · D-4 Presentation · 23 December 2026", wrap=True):
    if footer_right is None:
        footer_right = f"Slide {n:02d} / 15" if isinstance(n, int) and n <= 15 else f"Slide {n} / 19"
    body_html = f'<div class="content">{body}</div>' if wrap else body
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>FlyMate D-4 · Slide {n}</title>
<link rel="stylesheet" href="style.css"></head>
<body>
<div class="slide {cls}">
  <div class="bg-a"></div><div class="bg-b"></div><div class="bg-c"></div>
  {topbar()}
  {body_html}
  <div class="footer"><div>{footer_note}</div><div class="right">{footer_right}</div></div>
</div>
</body></html>'''

def kicker(text, color="blue"):
    return f'<div class="kicker k-{color}">{text}</div>'

def win(img, cls="", style=""):
    return f'''<div class="win {cls}" style="{style}"><div class="win-bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="win-title">127.0.0.1:5173 · FlyMate</span></div><img src="{img}" alt="FlyMate screen"></div>'''

# ---------------- CSS ----------------
css = r'''
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1600px;height:900px;overflow:hidden;background:#0b172d}
body{font-family:'Helvetica Neue',Helvetica,Arial,-apple-system,sans-serif;color:#10254F;-webkit-font-smoothing:antialiased}
.slide{position:relative;width:1600px;height:900px;overflow:hidden;background:linear-gradient(135deg,#F4F8FF 0%,#EEF9F7 52%,#FFF5EC 100%)}
.bg-a{position:absolute;width:480px;height:480px;border-radius:50%;right:-140px;top:-160px;background:radial-gradient(circle,rgba(140,91,244,.16),rgba(140,91,244,0) 68%);pointer-events:none}
.bg-b{position:absolute;width:420px;height:420px;border-radius:50%;left:-170px;bottom:-180px;background:radial-gradient(circle,rgba(249,114,22,.13),rgba(249,114,22,0) 68%);pointer-events:none}
.bg-c{position:absolute;width:320px;height:320px;border-radius:50%;left:46%;top:52%;background:radial-gradient(circle,rgba(20,183,165,.10),rgba(20,183,165,0) 68%);pointer-events:none}
.topbar{position:absolute;z-index:6;left:0;right:0;top:0;height:76px;background:linear-gradient(90deg,#10254F 0%,#2363EA 38%,#14B7A5 72%,#8C5BF4 100%);display:flex;align-items:center;padding:0 56px;color:#fff;box-shadow:0 6px 20px rgba(16,37,79,.18)}
.brandmark{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#F97216,#FFB067);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.2);flex-shrink:0}
.brand{font-size:30px;font-weight:900;letter-spacing:-.5px;margin-left:14px}
.tb-right{margin-left:auto;text-align:right}
.tb-tag{font-size:13.5px;font-weight:900;letter-spacing:.6px}
.tb-sub{font-size:11.5px;color:rgba(255,255,255,.88);margin-top:3px;font-weight:600}
.footer{position:absolute;z-index:5;left:56px;right:56px;bottom:18px;display:flex;justify-content:space-between;font-size:12.5px;color:#71809A;font-weight:600}
.footer .right{color:#2363EA;font-weight:900}
.content{position:absolute;z-index:3;left:56px;right:56px;top:102px;bottom:56px}
.kicker{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:#2363EA;background:#E8F1FF;border:1px solid #C9DDF8;border-radius:999px;padding:7px 14px}
.kicker.k-orange{color:#A15C07;background:#FFF0DC;border-color:#FFD9AE}
.kicker.k-purple{color:#6D3FE0;background:#F0E7FF;border-color:#DEC9FF}
.kicker.k-green{color:#0A7A5B;background:#DCF7EA;border-color:#B6EBD6}
.kicker.k-red{color:#B4232A;background:#FFE4E6;border-color:#FFC2C7;border-radius:999px}
.h1{font-size:38px;line-height:1.09;font-weight:900;letter-spacing:-.8px;color:#10254F;margin-top:12px}
.h1.small{font-size:33px}
.h1 .grad{background:linear-gradient(90deg,#2363EA 0%,#14B7A5 48%,#8C5BF4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.lead{font-size:16px;line-height:1.55;color:#52657F;margin-top:10px}
.card{background:#fff;border:1px solid #D6E4F7;border-radius:20px;box-shadow:0 8px 24px rgba(16,37,79,.08);position:relative}
.win{background:#fff;border-radius:15px;overflow:hidden;border:1px solid #CFE0FA;box-shadow:0 16px 38px rgba(16,37,79,.18)}
.win-bar{height:25px;background:linear-gradient(90deg,#10254F,#2363EA,#14B7A5);display:flex;align-items:center;padding:0 11px;gap:6px}
.dot{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.72)}
.win-title{margin-left:8px;color:rgba(255,255,255,.86);font-size:10px;font-weight:700;letter-spacing:.3px}
.win img{display:block;width:100%;height:auto}
.icon-box{width:50px;height:50px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:25px;flex-shrink:0}
.chip{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;font-size:12px;font-weight:800;background:#E8F1FF;color:#2363EA;border:1px solid #CFE0FA}
.chip.orange{background:#FFF0DC;color:#A15C07;border-color:#FFD9AE}
.chip.green{background:#DCF7EA;color:#0A7A5B;border-color:#B6EBD6}
.chip.purple{background:#F0E7FF;color:#6D3FE0;border-color:#DEC9FF}
.chip.red{background:#FFE4E6;color:#B4232A;border-color:#FFC2C7}
.statbar{display:flex;gap:14px;align-items:stretch}
.stat{flex:1;background:#fff;border:1px solid #D6E4F7;border-radius:18px;padding:15px 18px;box-shadow:0 6px 18px rgba(16,37,79,.07)}
.stat .v{font-size:31px;font-weight:900;line-height:1}
.stat .l{font-size:12px;font-weight:800;color:#586B86;margin-top:6px;text-transform:uppercase;letter-spacing:.06em}
.stat .s{font-size:11.5px;color:#73849B;margin-top:3px;font-weight:600}
/* ============ TITLE SLIDE ============ */
.title-slide{background:linear-gradient(128deg,#0B1D3E 0%,#123B80 30%,#2363EA 54%,#14B7A5 82%,#8C5BF4 116%)}
.title-route{position:absolute;inset:0;width:1600px;height:900px;opacity:.85}
.title-left{position:absolute;left:78px;top:110px;width:800px;z-index:3}
.t-kicker{display:inline-flex;align-items:center;gap:10px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.32);border-radius:99px;padding:9px 17px;color:#fff;font-size:12px;font-weight:900;letter-spacing:1.4px}
.t-title{font-size:126px;font-weight:900;line-height:.95;color:#fff;letter-spacing:-4px;margin-top:26px;text-shadow:0 12px 34px rgba(0,0,0,.22)}
.t-title .dotmark{display:inline-block;width:23px;height:23px;border-radius:50%;background:#FFB067;margin-left:8px;vertical-align:super;box-shadow:0 0 0 6px rgba(255,176,103,.22)}
.t-sub{font-size:35px;line-height:1.2;font-weight:800;color:#EAF4FF;margin-top:10px;letter-spacing:-.4px}
.t-sub b{color:#FFE3C2}
.t-divider{width:120px;height:6px;border-radius:99px;background:linear-gradient(90deg,#FFE08A,#FFB067,#FF8A65);margin:26px 0 18px}
.t-meta{font-size:18px;font-weight:700;color:#EAF4FF;line-height:1.65}
.t-meta .topic{display:inline-block;background:#F97216;color:#fff;border-radius:9px;padding:4px 11px;font-weight:900;font-size:16px;margin-right:8px}
.t-team{display:flex;flex-wrap:wrap;gap:8px 10px;margin-top:18px;max-width:760px}
.t-team span{font-size:13.5px;font-weight:700;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);border-radius:99px;padding:7px 12px}
.t-team span b{color:#FFE08A}
.t-instructor{margin-top:20px;display:inline-flex;align-items:center;gap:11px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.28);border-radius:16px;padding:11px 16px;color:#fff}
.t-instructor .ti-ico{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#FFE08A,#FF8A65);display:flex;align-items:center;justify-content:center;font-size:18px}
.t-instructor .n{font-size:16px;font-weight:900}
.t-instructor .r{font-size:11.5px;color:#D7E8FF;font-weight:600;margin-top:1px}
.t-foot{position:absolute;left:78px;bottom:34px;color:#D9E9FF;font-size:13px;font-weight:600;z-index:3;display:flex;gap:20px;align-items:center}
.t-foot b{color:#fff}
.t-shots{position:absolute;right:62px;top:130px;width:640px;height:680px;z-index:2}
.t-shot1{position:absolute;right:24px;top:0;width:570px;transform:rotate(-2.6deg);border-radius:16px;overflow:hidden;border:5px solid rgba(255,255,255,.88);box-shadow:0 26px 60px rgba(3,14,38,.42)}
.t-shot2{position:absolute;right:0;bottom:28px;width:600px;transform:rotate(1.8deg);border-radius:16px;overflow:hidden;border:5px solid rgba(255,255,255,.88);box-shadow:0 26px 60px rgba(3,14,38,.48)}
.t-shot1 img,.t-shot2 img{display:block;width:100%;height:auto}
.t-tag{position:absolute;right:390px;top:386px;z-index:5;background:#fff;border-radius:14px;padding:10px 14px;box-shadow:0 12px 30px rgba(3,14,38,.28);display:flex;gap:10px;align-items:center;transform:rotate(-1deg)}
.t-tag .ti{width:33px;height:33px;border-radius:10px;background:linear-gradient(135deg,#2363EA,#14B7A5);display:flex;align-items:center;justify-content:center;font-size:17px}
.t-tag .tt{font-size:12.5px;font-weight:900;color:#10254F}
.t-tag .ts{font-size:10.5px;color:#6B7C93;font-weight:700}
.t-mode{position:absolute;right:78px;bottom:34px;z-index:4;display:flex;gap:10px}
.t-mode span{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:99px;padding:8px 14px;font-size:12px;font-weight:800}
/* ============ TEAM SLIDE ============ */
.team-slide .instr{position:absolute;left:56px;right:56px;top:96px;height:226px;border-radius:24px;background:linear-gradient(120deg,#10254F 0%,#2363EA 42%,#14B7A5 78%,#8C5BF4 100%);box-shadow:0 16px 36px rgba(16,63,180,.26);overflow:hidden}
.team-slide .instr .glow{position:absolute;right:-40px;top:-55px;width:230px;height:230px;border-radius:50%;background:rgba(255,255,255,.10)}
.team-slide .instr .glow2{position:absolute;right:180px;bottom:-90px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.08)}
.teacher-photo{position:absolute;left:48px;top:35px;width:156px;height:156px;border-radius:50%;padding:5px;background:linear-gradient(135deg,#FFE08A,#FF8A65,#8C5BF4);box-shadow:0 10px 24px rgba(0,0,0,.25);z-index:2}
.teacher-photo .inner{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#EAF2FF;border:4px solid #fff}
.teacher-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 27%}
.teacher-badge{position:absolute;left:43px;top:175px;z-index:3;background:#fff;border:1px solid #C9DDF8;color:#586B86;font-size:8.5px;font-weight:900;letter-spacing:.2px;border-radius:99px;padding:4px 11px;box-shadow:0 4px 10px rgba(0,0,0,.12)}
.team-slide .instr-text{position:absolute;left:236px;top:30px;right:150px;z-index:2;color:#fff}
.team-slide .inst-chip{display:inline-block;background:linear-gradient(90deg,#FFE08A,#FFB067,#FF8A65);color:#10254F;font-size:11px;font-weight:900;letter-spacing:1.2px;border-radius:99px;padding:6px 14px}
.team-slide .inst-name{font-size:36px;font-weight:900;letter-spacing:-.5px;margin-top:9px;line-height:1.05;color:#fff}
.team-slide .inst-title{font-size:18px;font-weight:800;color:#FFE3C2;margin-top:5px}
.team-slide .inst-dept{font-size:14px;font-weight:700;color:#EAF4FF;margin-top:5px}
.team-slide .inst-research{font-size:12.2px;font-weight:600;color:#D5E6FF;margin-top:5px}
.team-slide .inst-cap{position:absolute;right:62px;top:62px;font-size:58px;z-index:2;opacity:.95}
.team-head{position:absolute;left:56px;top:344px;display:flex;align-items:center;gap:14px}
.team-head h2{font-size:28px;font-weight:900;letter-spacing:-.4px;color:#10254F}
.team-head .chip{font-size:11px;padding:7px 13px}
.team-note{position:absolute;right:56px;top:352px;font-size:12.5px;font-weight:700;color:#6B7C93}
.team-grid{position:absolute;left:56px;right:56px;top:394px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.tcard{background:#fff;border:1px solid #D6E4F7;border-radius:20px;box-shadow:0 8px 22px rgba(16,37,79,.10);position:relative;height:418px;padding:20px 20px 16px;text-align:center;overflow:hidden}
.tcard .top{position:absolute;left:0;right:0;top:0;height:7px}
.tcard .num{position:absolute;left:25px;top:20px;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900}
.tphoto{width:164px;height:164px;border-radius:50%;margin:21px auto 0;padding:6px;position:relative}
.tphoto .in{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#fff;border:4px solid #fff}
.tphoto img{width:100%;height:100%;object-fit:cover;object-position:50% 28%}
.tname{font-size:22px;font-weight:900;color:#10254F;margin-top:12px;letter-spacing:-.3px}
.tid{display:inline-block;background:#E8F1FF;color:#2363EA;font-weight:800;font-size:13px;border-radius:99px;padding:5px 15px;margin-top:6px}
.tline{height:1.5px;background:#E3ECF9;margin:12px 8px 10px}
.trole-l{font-size:9.5px;font-weight:900;color:#8597AD;letter-spacing:1.2px;margin-bottom:7px}
.trole{font-size:13.5px;font-weight:800;color:#10254F;line-height:1.42}
/* ============ AGENDA ============ */
.agenda-items{width:880px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ag-item{background:#fff;border:1px solid #D6E4F7;border-radius:18px;padding:17px 18px;display:flex;gap:14px;align-items:flex-start;box-shadow:0 6px 18px rgba(16,37,79,.07)}
.ag-num{width:43px;height:43px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:19px;flex-shrink:0}
.ag-t{font-size:16.5px;font-weight:900;color:#10254F;line-height:1.2}
.ag-d{font-size:12.3px;color:#637590;line-height:1.45;margin-top:4px;font-weight:600}
.agenda-right{position:absolute;right:0;top:0;width:560px;height:694px;border-radius:24px;background:linear-gradient(145deg,#10254F 0%,#1B45B0 44%,#2363EA 68%,#14B7A5 100%);box-shadow:0 16px 38px rgba(16,63,180,.28);overflow:hidden;color:#fff;padding:26px 28px}
.agenda-right .ar-glow{position:absolute;right:-80px;bottom:-70px;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.10)}
.agenda-right h3{font-size:21px;font-weight:900;position:relative}
.agenda-right .sub{font-size:12.5px;color:#CFE0FA;margin-top:4px;font-weight:600;position:relative}
.ag-stats{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin-top:18px;position:relative}
.ag-stat{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.22);border-radius:15px;padding:12px 13px}
.ag-stat .v{font-size:27px;font-weight:900;line-height:1;color:#fff}
.ag-stat .v small{font-size:14px;color:#FFE08A}
.ag-stat .l{font-size:10.5px;color:#D7E8FF;font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin-top:5px}
.agenda-shot{position:absolute;left:28px;right:28px;bottom:24px;border-radius:14px;overflow:hidden;border:3px solid rgba(255,255,255,.35);box-shadow:0 12px 26px rgba(0,0,0,.24);z-index:2}
.agenda-shot img{display:block;width:100%;height:170px;object-fit:cover;object-position:top center}
.agenda-note{position:absolute;left:28px;right:28px;bottom:204px;text-align:center;font-size:12px;color:#EAF4FF;font-weight:700;z-index:2}
/* ============ PROBLEM ============ */
.prob-left{position:absolute;left:0;top:8px;width:480px}
.prob-quote{margin-top:22px;background:#fff;border:1px solid #D6E4F7;border-left:7px solid #F97216;border-radius:16px;padding:18px 20px;box-shadow:0 8px 22px rgba(16,37,79,.08)}
.prob-quote .qm{font-size:36px;line-height:.8;color:#F97216;font-weight:900}
.prob-quote p{font-size:15px;line-height:1.55;font-weight:700;color:#263B59;margin-top:7px}
.prob-pills{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.prob-grid{position:absolute;right:0;top:0;width:920px;display:grid;grid-template-columns:1fr 1fr;gap:17px}
.prob-card{background:#fff;border:1px solid #D6E4F7;border-radius:20px;padding:20px 21px;box-shadow:0 8px 22px rgba(16,37,79,.08);min-height:218px}
.prob-card h3{font-size:18px;font-weight:900;margin-top:13px;color:#10254F}
.prob-card p{font-size:13.3px;line-height:1.55;color:#5DB0A8;color:#586B86;margin-top:7px;font-weight:600}
.prob-card .tagx{display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.08em;border-radius:99px;padding:4px 10px;margin-top:12px}
.prob-bottom{position:absolute;left:0;right:0;bottom:0;border-radius:20px;padding:17px 24px;background:linear-gradient(90deg,#10254F,#2363EA 55%,#14B7A5 100%);color:#fff;display:flex;align-items:center;gap:18px;box-shadow:0 10px 26px rgba(35,99,234,.24)}
.prob-bottom .pb-ico{font-size:30px}
.prob-bottom .pb-t{font-size:16px;font-weight:900}
.prob-bottom .pb-d{font-size:12.5px;color:#D9E9FF;margin-top:2px;font-weight:600}
/* ============ SOLUTION ============ */
.sol-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:6px}
.sol-card{background:#fff;border:1px solid #D6E4F7;border-radius:20px;padding:18px 19px 16px;box-shadow:0 8px 22px rgba(16,37,79,.08);height:204px;position:relative;overflow:hidden}
.sol-card .bar{position:absolute;left:0;right:0;top:0;height:5px}
.sol-card h3{font-size:17.5px;font-weight:900;margin-top:12px;line-height:1.2}
.sol-card p{font-size:12.8px;line-height:1.5;color:#5B6E88;margin-top:7px;font-weight:600}
.sol-card .chips{margin-top:10px;display:flex;gap:6px;flex-wrap:wrap}
.sol-card .chips span{font-size:10.5px;font-weight:800;color:#2363EA;background:#EEF5FF;border-radius:99px;padding:4px 8px}
.sol-stats{display:grid;grid-template-columns:repeat(5,1fr);gap:13px;margin-top:17px}
.sol-stat{border-radius:16px;padding:12px 14px;border:1px solid #D6E4F7;background:#fff}
.sol-stat .sv{font-size:24px;font-weight:900;line-height:1}
.sol-stat .sl{font-size:11px;font-weight:800;color:#65768D;text-transform:uppercase;letter-spacing:.05em;margin-top:4px}
/* ============ ARCHITECTURE ============ */
.arch-left{position:absolute;left:0;top:0;width:940px}
.arch-diagram{background:#fff;border:1px solid #D6E4F7;border-radius:22px;padding:14px;box-shadow:0 10px 26px rgba(16,37,79,.10);margin-top:16px}
.arch-diagram img{display:block;width:100%;height:auto;border-radius:12px}
.arch-caption{font-size:11.5px;color:#6B7C93;font-weight:600;margin-top:10px;text-align:center}
.arch-right{position:absolute;right:0;top:0;width:525px;display:flex;flex-direction:column;gap:13px}
.layer{background:#fff;border:1px solid #D6E4F7;border-radius:18px;padding:15px 17px;box-shadow:0 6px 18px rgba(16,37,79,.07);border-left:6px solid var(--lc,#2363EA)}
.layer h3{font-size:15.5px;font-weight:900;display:flex;align-items:center;gap:8px}
.layer h3 .lic{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:15px;background:var(--lb,#E8F1FF)}
.layer p{font-size:12.2px;line-height:1.5;color:#596D87;font-weight:600;margin-top:7px}
/* ============ DB API ============ */
.db-left{position:absolute;left:0;top:0;width:870px}
.db-diagram{background:#fff;border:1px solid #D6E4F7;border-radius:22px;padding:12px;box-shadow:0 10px 26px rgba(16,37,79,.10);margin-top:14px}
.db-diagram img{display:block;width:100%;height:auto;border-radius:12px;max-height:448px;object-fit:contain}
.db-tables{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
.db-tables span{font-size:11px;font-weight:800;background:#fff;border:1px solid #CFE0FA;color:#24508F;border-radius:99px;padding:5px 10px}
.db-tables span.ext{background:#F0E7FF;border-color:#DEC9FF;color:#6D3FE0}
.db-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.db-chips span{font-size:11px;font-weight:800;background:#E3FAF4;color:#0A7A5B;border:1px solid #BCEEDF;border-radius:10px;padding:6px 10px}
.db-right{position:absolute;right:0;top:0;width:600px}
.api-head{display:flex;justify-content:space-between;align-items:center;margin-top:14px}
.api-head h3{font-size:18px;font-weight:900}
.api-list{display:flex;flex-direction:column;gap:8px;margin-top:11px}
.api-row{display:flex;align-items:center;gap:10px}
.api-name{width:242px;font-size:12.5px;font-weight:800;color:#223A5E}
.api-bar{flex:1;height:17px;background:#EAF2FF;border-radius:99px;overflow:hidden;position:relative}
.api-bar span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--c1,#2363EA),var(--c2,#14B7A5))}
.api-count{width:40px;text-align:right;font-size:13px;font-weight:900;color:#10254F}
.api-total{margin-top:12px;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(90deg,#10254F,#2363EA);border-radius:14px;padding:12px 16px;color:#fff}
.api-total .big{font-size:24px;font-weight:900}
.api-total .lbl{font-size:11.5px;font-weight:700;color:#D7E8FF}
.api-examples{margin-top:14px;background:#10254F;border-radius:16px;padding:13px 15px;color:#D7E8FF;font-family:'SF Mono',Menlo,Consolas,monospace;font-size:11.5px;line-height:1.7;box-shadow:0 8px 20px rgba(16,37,79,.16)}
.api-examples b{color:#8FE3D5;font-weight:700}
/* ============ STACK ============ */
.stack-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:6px}
.stack-col{background:#fff;border:1px solid #D6E4F7;border-radius:20px;box-shadow:0 8px 22px rgba(16,37,79,.08);overflow:hidden;height:520px}
.stack-head{padding:16px 18px 14px;color:#fff}
.stack-head .ico{font-size:24px}
.stack-head h3{font-size:18px;font-weight:900;margin-top:7px}
.stack-head p{font-size:11.5px;color:rgba(255,255,255,.88);font-weight:600;margin-top:2px}
.stack-list{padding:12px 16px 10px;display:flex;flex-direction:column;gap:8px}
.stack-item{display:flex;gap:9px;align-items:flex-start}
.stack-item .ck{color:#0FBA82;font-weight:900;font-size:13px;margin-top:1px}
.stack-item .st{font-size:12.3px;font-weight:800;color:#17345F;line-height:1.35}
.stack-item .sd{font-size:10.8px;color:#6B7C93;font-weight:600;margin-top:1px}
.stack-foot{margin-top:15px;display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.stack-foot .footpill{background:#fff;border:1px solid #D6E4F7;border-radius:13px;padding:9px 10px;font-size:10.8px;font-weight:800;color:#2A4168;box-shadow:0 4px 12px rgba(16,37,79,.06);display:flex;align-items:center;justify-content:center;gap:6px;text-align:center;line-height:1.3}
.stack-foot .footpill b{color:#2363EA}
/* ============ ROLES ============ */
.roles-grid{display:grid;grid-template-columns:1.08fr .92fr;gap:18px;margin-top:4px}
.role-card{background:#fff;border:1px solid #D6E4F7;border-radius:22px;box-shadow:0 8px 24px rgba(16,37,79,.08);padding:20px 22px;position:relative;overflow:hidden}
.role-card .rh{display:flex;align-items:center;justify-content:space-between;gap:10px}
.role-card .rh h3{font-size:19px;font-weight:900}
.role-card .rh .rchip{font-size:10.5px;font-weight:900;border-radius:99px;padding:5px 11px}
.flow{display:flex;flex-direction:column;gap:0;margin-top:14px}
.flow-row{display:flex;gap:13px;align-items:flex-start;position:relative;padding-bottom:13px}
.flow-row:last-child{padding-bottom:0}
.flow-row::before{content:'';position:absolute;left:17px;top:34px;bottom:0;width:2px;background:#E1EBFA}
.flow-row:last-child::before{display:none}
.flow-ic{width:35px;height:35px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;position:relative;z-index:1;border:2px solid #fff;box-shadow:0 3px 8px rgba(16,37,79,.12)}
.flow-t{font-size:13.5px;font-weight:900;color:#17345F;line-height:1.25}
.flow-d{font-size:11.4px;color:#65768D;font-weight:600;margin-top:2px;line-height:1.4}
.rbac-strip{margin-top:16px;display:flex;gap:14px;align-items:stretch}
.rbac-box{flex:1;background:linear-gradient(135deg,#10254F,#2363EA 58%,#14B7A5 100%);border-radius:16px;padding:14px 18px;color:#fff;display:flex;align-items:center;gap:13px;box-shadow:0 8px 20px rgba(35,99,234,.20)}
.rbac-box .ri{font-size:26px}
.rbac-box .rv{font-size:18px;font-weight:900}
.rbac-box .rl{font-size:11px;color:#D7E8FF;font-weight:700;margin-top:2px}
/* ============ AI SLIDE ============ */
.ai-left{position:absolute;left:0;top:0;width:530px}
.ai-block{margin-top:14px}
.ai-block h3{font-size:13px;font-weight:900;text-transform:uppercase;letter-spacing:.8px;color:#2363EA;margin-bottom:8px}
.ai-chips{display:flex;gap:7px;flex-wrap:wrap}
.ai-chip{background:#fff;border:1px solid #CFE0FA;border-radius:11px;padding:7px 10px;font-size:11.5px;font-weight:800;color:#23416C;box-shadow:0 3px 10px rgba(16,37,79,.05)}
.ai-chip b{color:#2363EA}
.ai-steps{display:flex;flex-direction:column;gap:7px}
.ai-step{display:flex;gap:9px;align-items:flex-start;font-size:12.3px;line-height:1.45;color:#4F627C;font-weight:600}
.ai-step .n{width:21px;height:21px;border-radius:50%;background:linear-gradient(135deg,#2363EA,#14B7A5);color:#fff;font-size:10.5px;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px}
.ai-step b{color:#17345F}
.ai-callout{margin-top:14px;background:#FFF0DC;border:1px solid #FFD9AE;border-radius:14px;padding:10px 13px;font-size:11.8px;line-height:1.5;color:#7A4B12;font-weight:700}
.ai-right{position:absolute;right:0;top:0;width:930px}
.ai-note{margin-top:10px;display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:11.5px;font-weight:700;color:#6B7C93}
.ai-float{position:absolute;left:20px;bottom:26px;background:#fff;border:1px solid #D6E4F7;border-radius:13px;padding:9px 12px;box-shadow:0 10px 24px rgba(16,37,79,.22);display:flex;gap:8px;align-items:center;font-size:11px;font-weight:800;color:#17345F}
.ai-float .ic{font-size:17px}
/* ============ STAY/TRANSIT ============ */
.stay-left{position:absolute;left:0;top:0;width:510px}
.stay-block{background:#fff;border:1px solid #D6E4F7;border-radius:18px;padding:16px 18px;box-shadow:0 7px 20px rgba(16,37,79,.08);margin-top:13px}
.stay-block h3{font-size:15.5px;font-weight:900;display:flex;align-items:center;gap:8px}
.stay-block p{font-size:12.3px;line-height:1.55;color:#586B86;font-weight:600;margin-top:6px}
.stay-block .mini{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.stay-block .mini span{font-size:10.8px;font-weight:800;background:#EEF5FF;color:#2363EA;border-radius:99px;padding:4px 9px}
.stay-right{position:absolute;right:0;top:0;width:945px}
.stay-caption{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:11.5px;color:#6B7C93;font-weight:700}
.stay-stat{display:flex;gap:10px;margin-top:14px}
.stay-stat div{flex:1;background:#fff;border:1px solid #D6E4F7;border-radius:14px;padding:10px 12px;text-align:center}
.stay-stat b{display:block;font-size:19px;font-weight:900;color:#2363EA}
.stay-stat span{font-size:10.5px;font-weight:700;color:#6B7C93}
/* ============ DEMO ============ */
.demo-left{position:absolute;left:0;top:0;width:960px}
.demo-row{display:flex;gap:13px;align-items:flex-start;padding:10px 0;border-bottom:1px dashed #DDE8F7}
.demo-row:last-child{border-bottom:none}
.demo-time{width:96px;flex-shrink:0;background:#EAF2FF;border:1px solid #CFE0FA;color:#1E55C4;border-radius:9px;text-align:center;padding:6px 4px;font-size:11px;font-weight:900;margin-top:2px}
.demo-time.o{background:#FFF0DC;border-color:#FFD9AE;color:#A15C07}
.demo-ic{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.demo-t{font-size:14px;font-weight:900;color:#17345F}
.demo-d{font-size:11.6px;color:#62758F;font-weight:600;line-height:1.45;margin-top:2px}
.demo-right{position:absolute;right:0;top:0;width:490px}
.demo-shot{width:100%}
.demo-side{margin-top:14px;background:#fff;border:1px solid #D6E4F7;border-radius:17px;padding:14px 16px;box-shadow:0 7px 20px rgba(16,37,79,.08)}
.demo-side h3{font-size:14px;font-weight:900;color:#17345F;display:flex;align-items:center;gap:7px}
.demo-side ul{margin:8px 0 0 16px;display:flex;flex-direction:column;gap:5px}
.demo-side li{font-size:11.8px;color:#536680;font-weight:600;line-height:1.4}
/* ============ TESTING ============ */
.test-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:13px;margin-top:2px}
.test-stat{border-radius:18px;padding:13px 16px;color:#fff;position:relative;overflow:hidden;box-shadow:0 8px 20px rgba(16,37,79,.12)}
.test-stat .tv{font-size:32px;font-weight:900;line-height:1}
.test-stat .tl{font-size:11.5px;font-weight:800;margin-top:5px;letter-spacing:.03em}
.test-stat .ts{font-size:10.5px;font-weight:600;margin-top:3px;opacity:.9}
.test-left{position:absolute;left:0;top:150px;width:760px}
.test-block{background:#fff;border:1px solid #D6E4F7;border-radius:20px;padding:17px 19px;box-shadow:0 8px 22px rgba(16,37,79,.08);margin-bottom:14px}
.test-block h3{font-size:16px;font-weight:900;color:#17345F;margin-bottom:11px;display:flex;justify-content:space-between;align-items:center}
.test-block h3 span{font-size:11px;color:#2363EA;font-weight:800}
.pyr-row{display:flex;align-items:center;gap:10px;margin-bottom:9px}
.pyr-row:last-child{margin-bottom:0}
.pyr-label{width:100px;font-size:11.5px;font-weight:800;color:#263E62}
.pyr-track{flex:1;height:24px;border-radius:9px;background:#EEF4FF;overflow:hidden}
.pyr-fill{height:100%;border-radius:9px;display:flex;align-items:center;padding-left:10px;color:#fff;font-size:10.5px;font-weight:900;letter-spacing:.02em}
.pyr-val{width:145px;text-align:right;font-size:11.5px;font-weight:800;color:#17345F}
.boundary-row{display:flex;flex-wrap:wrap;gap:7px;margin-top:3px}
.boundary-row span{font-size:10.8px;font-weight:700;background:#F7FAFF;border:1px solid #DBE8FA;border-radius:9px;padding:5px 8px;color:#4B607C}
.test-right{position:absolute;right:0;top:150px;width:700px}
.def-table{width:100%;border-collapse:separate;border-spacing:0 6px}
.def-table th{font-size:10px;text-transform:uppercase;letter-spacing:.07em;color:#6C7E96;text-align:left;padding:0 8px 4px}
.def-table td{background:#F8FBFF;border-top:1px solid #E0EBF9;border-bottom:1px solid #E0EBF9;padding:7px 8px;font-size:11.2px;font-weight:600;color:#3A506D;vertical-align:middle}
.def-table td:first-child{border-left:1px solid #E0EBF9;border-radius:9px 0 0 9px;font-weight:900;color:#17345F;width:56px}
.def-table td:last-child{border-right:1px solid #E0EBF9;border-radius:0 9px 9px 0;width:94px;text-align:center}
.sev{display:inline-block;font-size:9.5px;font-weight:900;border-radius:99px;padding:3px 7px}
.sev.major{background:#FFE4E6;color:#B4232A}
.sev.minor{background:#FFF0DC;color:#A15C07}
.sev.ok{background:#DCF7EA;color:#0A7A5B}
.perf-card{display:flex;gap:13px;margin-top:14px}
.perf-item{flex:1;background:#fff;border:1px solid #D6E4F7;border-radius:16px;padding:12px 14px;box-shadow:0 6px 16px rgba(16,37,79,.06)}
.perf-item .pv{font-size:23px;font-weight:900;color:#0F7A5A;line-height:1}
.perf-item .pl{font-size:10.5px;font-weight:800;color:#6B7C93;text-transform:uppercase;letter-spacing:.05em;margin-top:4px}
.perf-item .pd{font-size:10.8px;color:#687B93;font-weight:600;margin-top:2px}
/* ============ CHALLENGES ============ */
.chal-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-top:2px}
.chal-card{background:#fff;border:1px solid #D6E4F7;border-radius:19px;padding:16px 17px;box-shadow:0 8px 22px rgba(16,37,79,.08);min-height:226px;position:relative;overflow:hidden}
.chal-card .cbar{position:absolute;left:0;top:0;bottom:0;width:5px}
.chal-card .ch-top{display:flex;align-items:center;gap:9px}
.chal-card .ch-ico{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0}
.chal-card h3{font-size:14.5px;font-weight:900;line-height:1.2;color:#17345F}
.chal-card .cproblem{font-size:11.6px;line-height:1.45;color:#7A5A55;font-weight:600;margin-top:10px;background:#FFF6F3;border:1px solid #FFE0D6;border-radius:10px;padding:7px 9px}
.chal-card .csol{font-size:11.6px;line-height:1.45;color:#38536F;font-weight:600;margin-top:8px}
.chal-card .csol b{color:#0A7A5B}
.chal-card .cres{position:absolute;left:17px;right:17px;bottom:12px;font-size:10.4px;font-weight:900;color:#2363EA;display:flex;align-items:center;gap:5px}
/* ============ TEAM CONTRIBUTION ============ */
.contrib-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:2px}
.contrib-card{background:#fff;border:1px solid #D6E4F7;border-radius:18px;padding:14px 15px;box-shadow:0 7px 20px rgba(16,37,79,.08);position:relative;overflow:hidden}
.contrib-card .top{position:absolute;left:0;right:0;top:0;height:5px}
.contrib-head{display:flex;align-items:center;gap:10px;margin-top:4px}
.contrib-head .cphoto{width:58px;height:58px;border-radius:50%;padding:3px;flex-shrink:0}
.contrib-head .cphoto .in{width:100%;height:100%;border-radius:50%;overflow:hidden;border:2px solid #fff;background:#fff}
.contrib-head .cphoto img{width:100%;height:100%;object-fit:cover;object-position:50% 27%}
.contrib-head h3{font-size:14.5px;font-weight:900;line-height:1.15}
.contrib-head .cid{font-size:10.5px;font-weight:800;color:#2363EA;margin-top:3px}
.contrib-role{font-size:10.8px;font-weight:800;color:#526680;margin-top:9px;line-height:1.35}
.contrib-list{margin:8px 0 0 15px;display:flex;flex-direction:column;gap:4px}
.contrib-list li{font-size:10.7px;line-height:1.38;color:#5D7089;font-weight:600}
.contrib-bottom{display:flex;gap:14px;margin-top:14px;align-items:stretch}
.contrib-delivery{flex:1.18;background:#fff;border:1px solid #D6E4F7;border-radius:18px;padding:15px 18px;box-shadow:0 7px 20px rgba(16,37,79,.07)}
.contrib-delivery h3{font-size:14px;font-weight:900;color:#17345F;margin-bottom:8px}
.deliv-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.deliv{background:#F5F9FF;border:1px solid #E0EBF9;border-radius:11px;padding:8px 10px}
.deliv b{display:block;font-size:14px;font-weight:900;color:#2363EA}
.deliv span{font-size:9.8px;font-weight:700;color:#65768D}
.thanks{flex:.82;border-radius:18px;background:linear-gradient(135deg,#10254F 0%,#2363EA 48%,#14B7A5 82%,#8C5BF4 116%);padding:16px 20px;color:#fff;position:relative;overflow:hidden;box-shadow:0 10px 26px rgba(35,99,234,.24)}
.thanks h2{font-size:28px;font-weight:900;line-height:1.05;letter-spacing:-.5px}
.thanks p{font-size:11.8px;color:#D7E8FF;font-weight:600;margin-top:6px;line-height:1.45}
.thanks .repo{display:inline-block;margin-top:8px;font-size:11.5px;font-weight:800;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);border-radius:99px;padding:5px 11px;color:#fff}
/* ============ BACKUP COMMON ============ */
.bk-tag{display:inline-block;background:#10254F;color:#fff;font-size:11px;font-weight:900;letter-spacing:.8px;border-radius:8px;padding:6px 10px;margin-right:8px}
.bk-table{width:100%;border-collapse:separate;border-spacing:0 7px}
.bk-table th{font-size:10px;text-transform:uppercase;letter-spacing:.07em;color:#6B7C93;text-align:left;padding:0 10px 4px}
.bk-table td{background:#fff;border-top:1px solid #D9E6F7;border-bottom:1px solid #D9E6F7;padding:8px 10px;font-size:11.8px;font-weight:600;color:#3E526D;vertical-align:top}
.bk-table td:first-child{border-left:1px solid #D9E6F7;border-radius:10px 0 0 10px;font-weight:900;color:#17345F}
.bk-table td:last-child{border-right:1px solid #D9E6F7;border-radius:0 10px 10px 0;text-align:center}
.bk-pill{display:inline-block;border-radius:99px;padding:3px 8px;font-size:10px;font-weight:900}
.bk-pill.b{background:#E8F1FF;color:#2363EA}.bk-pill.g{background:#DCF7EA;color:#0A7A5B}.bk-pill.o{background:#FFF0DC;color:#A15C07}.bk-pill.p{background:#F0E7FF;color:#6D3FE0}
.bk-cols{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:10px}
.bk-card{background:#fff;border:1px solid #D6E4F7;border-radius:18px;padding:14px 17px;box-shadow:0 6px 18px rgba(16,37,79,.07)}
.bk-card h3{font-size:14.5px;font-weight:900;color:#17345F;margin-bottom:8px;display:flex;align-items:center;gap:7px}
.bk-card ul{margin:0 0 0 17px;display:flex;flex-direction:column;gap:5px}
.bk-card li{font-size:11.7px;line-height:1.45;color:#536783;font-weight:600}
.bk-card li b{color:#17345F}
.db-tbl-card{background:#fff;border:1px solid #D6E4F7;border-radius:15px;padding:11px 13px;box-shadow:0 5px 14px rgba(16,37,79,.06)}
.db-tbl-card h4{font-size:13.5px;font-weight:900;color:#2363EA;display:flex;justify-content:space-between;align-items:center}
.db-tbl-card h4 span{font-size:9px;font-weight:900;color:#6D3FE0;background:#F0E7FF;border-radius:99px;padding:2px 7px}
.db-tbl-card p{font-size:10.3px;line-height:1.42;color:#5B6E87;font-weight:600;margin-top:4px}
.qa-item{background:#F7FAFF;border:1px solid #E0EBF9;border-radius:12px;padding:9px 11px;margin-bottom:7px}
.qa-q{font-size:11.6px;font-weight:900;color:#17345F}
.qa-a{font-size:10.8px;line-height:1.42;color:#566A84;font-weight:600;margin-top:3px}
.codebox{background:#10254F;border-radius:14px;padding:12px 14px;color:#D7E8FF;font-family:'SF Mono',Menlo,Consolas,monospace;font-size:11px;line-height:1.7}
.codebox b{color:#8FE3D5}
.bk-table.tight{border-spacing:0 4px}
.bk-table.tight td{padding:6px 10px;font-size:11.2px}
.bk-card.compact{padding:11px 14px}
.bk-card.compact ul{gap:3px}
.bk-card.compact li{font-size:11.2px;line-height:1.38}
'''
open(os.path.join(BUILD, "style.css"), "w").write(css)

slides = {}   # n -> (html, notes)

# =========================================================
# SLIDE 1 — TITLE
# =========================================================
s1 = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>FlyMate D-4 · Title</title><link rel="stylesheet" href="style.css"></head>
<body><div class="slide title-slide">
<svg class="title-route" viewBox="0 0 1600 900" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="glow" cx="0.8" cy="0.1" r="0.8"><stop stop-color="#FFE08A" stop-opacity=".38"/><stop offset="1" stop-color="#FFE08A" stop-opacity="0"/></radialGradient></defs>
  <rect width="1600" height="900" fill="url(#glow)"/>
  <circle cx="1480" cy="80" r="240" fill="#FFFFFF" opacity=".045"/><circle cx="980" cy="850" r="260" fill="#FFFFFF" opacity=".04"/>
  <path d="M -40 640 C 300 360, 680 250, 1080 390 S 1560 690, 1680 520" stroke="#FFFFFF" stroke-opacity=".26" stroke-width="2.5" stroke-dasharray="4 12" stroke-linecap="round"/>
  <path d="M -40 760 C 380 560, 820 620, 1180 760 S 1540 780, 1660 650" stroke="#FFE08A" stroke-opacity=".28" stroke-width="2" stroke-dasharray="3 11" stroke-linecap="round"/>
  <path d="M 640 120 C 900 230, 1180 160, 1480 250" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="2" stroke-dasharray="2 10"/>
  <g opacity=".22" fill="#FFFFFF">
    <circle cx="1030" cy="370" r="3"/><circle cx="1060" cy="380" r="2.6"/><circle cx="1090" cy="374" r="3"/><circle cx="1120" cy="390" r="2.4"/><circle cx="1150" cy="386" r="3"/>
    <circle cx="1050" cy="410" r="2.6"/><circle cx="1084" cy="418" r="3"/><circle cx="1116" cy="424" r="2.3"/><circle cx="1148" cy="430" r="2.8"/><circle cx="1180" cy="420" r="2.5"/>
    <circle cx="460" cy="760" r="2.5"/><circle cx="490" cy="776" r="2.2"/><circle cx="520" cy="764" r="2.8"/>
  </g>
  <g transform="translate(1206 138) rotate(18)"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fff" opacity=".78" transform="scale(1.8)"/></g>
  <g transform="translate(430 204) rotate(24)"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#FFE08A" opacity=".6" transform="scale(1.25)"/></g>
  <g transform="translate(766 538) rotate(78)"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" fill="#fff" opacity=".45" transform="scale(1.05)"/></g>
</svg>
<div class="title-left">
  <div class="t-kicker">✈ SOFTWARE PROJECT DEVELOPMENT TRAINING · D-4 PRESENTATION</div>
  <div class="t-title">FlyMate<span class="dotmark"></span></div>
  <div class="t-sub">Smart Flight &amp; Travel <b>Planning Assistant</b></div>
  <div class="t-divider"></div>
  <div class="t-meta">
    <span class="topic">TOPIC T-15</span> Group 17 &nbsp;·&nbsp; Nanjing University of Information Science &amp; Technology<br>
    <span style="font-size:15px;color:#CFE0FA">Flight search &amp; compare · trips &amp; budget · booking/refund · AI Travel Assistant · stay &amp; layover guide</span>
  </div>
  <div class="t-team">
    <span><b>Abrar Abdullah</b> · 202353080124</span>
    <span><b>MONDOL DIPTO</b> · 202353080143</span>
    <span><b>Mahamud Nadem</b> · 202353080023</span>
    <span><b>Sagor Anup Chandra</b> · 202353080061</span>
  </div>
  <div class="t-instructor">
    <div class="ti-ico">🎓</div>
    <div><div class="n">Course Instructor: Prof. Tan Ling (谈玲)</div><div class="r">Professor · Supervisor of Doctorate Candidates · School of Computer Science and Software, NUIST</div></div>
  </div>
</div>
<div class="t-shots">
  <div class="t-shot1"><img src="shots/home_ai.jpeg" alt="FlyMate home + AI Travel Assistant"></div>
  <div class="t-shot2"><img src="shots/ai_transit_plan.jpeg" alt="AI Travel Assistant plan with transit flight"></div>
  <div class="t-tag"><div class="ti">🤖</div><div><div class="tt">AI Travel Assistant</div><div class="ts">Budget · time · date → complete plan</div></div></div>
</div>
<div class="t-foot"><span><b>23 December 2026</b></span><span>github.com/Dipto143/Software-project_FlyMate</span><span>D-4 · Presentation &amp; Live Defense</span></div>
<div class="t-mode"><span>☀️ White / 🌙 Dark</span><span>10-min live demo + 5-min Q&amp;A</span></div>
</div></body></html>'''
notes1 = "Good morning/afternoon everyone. This is FlyMate, our T-15 Smart Flight and Travel Planning Assistant for Group 17. Our instructor is Prof. Tan Ling. I will present the problem, solution, architecture, live demo, test results and team contribution, followed by a short Q&A."
slides[1] = (s1, notes1)

# =========================================================
# SLIDE 2 — INSTRUCTOR & TEAM
# =========================================================
members_html = []
mdata = [
    ("01","Abrar Abdullah","202353080124",["Requirements, documentation","&amp; design review"],"#2363EA","#DCE9FF","teammate_1_abrar.jpg"),
    ("02","MONDOL DIPTO","202353080143",["Testing, repository management,","integration &amp; deployment"],"#F97216","#FFE6D2","teammate_2_mondol_dipto.jpg"),
    ("03","Mahamud Nadem","202353080023",["Backend REST API &amp;","database implementation"],"#14B7A5","#D5F7F2","teammate_3_mahamud_nadem.jpg"),
    ("04","Sagor Anup Chandra","202353080061",["Frontend UI/UX &amp;","API integration"],"#8C5BF4","#EADFFF","teammate_4_sagor_anup_chandra.jpg"),
]
for num, name, sid, roles, col, tint, img in mdata:
    members_html.append(f'''<div class="tcard" style="border-top:7px solid {col}">
  <div class="num" style="background:{tint};color:{col}">{num}</div>
  <div class="tphoto" style="background:{tint};border:5px solid {col}"><div class="in"><img src="{img}" alt="{name}"></div></div>
  <div class="tname">{name}</div>
  <div class="tid">{sid}</div>
  <div class="tline"></div>
  <div class="trole-l">PROJECT WORK / ROLE</div>
  <div class="trole">{roles[0]}<br>{roles[1]}</div>
</div>''')
team_body = f'''
<div class="instr">
  <div class="glow"></div><div class="glow2"></div>
  <div class="teacher-photo"><div class="inner"><img src="teacher_tanling.jpg" alt="Prof. Tan Ling"></div></div>
  <div class="teacher-badge">NUIST FACULTY PROFILE</div>
  <div class="instr-text">
    <span class="inst-chip">COURSE INSTRUCTOR</span>
    <div class="inst-name">Prof. Tan Ling (谈玲)</div>
    <div class="inst-title">Professor · Supervisor of Doctorate Candidates</div>
    <div class="inst-dept">School of Computer Science and Software (Public Computer Teaching Department) · NUIST</div>
    <div class="inst-research">Research: Artificial Intelligence · Intelligent IoT · Computer Vision · Deep Learning · Meteorological Big Data</div>
  </div>
  <div class="inst-cap">🎓</div>
</div>
<div class="team-head"><h2>Meet Our Team</h2><span class="chip orange">GROUP 17 · 4 MEMBERS</span></div>
<div class="team-note">T-15 · Flight &amp; Travel Planning Assistant · individual roles</div>
<div class="team-grid">{''.join(members_html)}</div>
'''
s2 = page(2, team_body, cls="team-slide", wrap=False)
notes2 = "First, our instructor: Prof. Tan Ling from the School of Computer Science and Software at NUIST — Professor and Supervisor of Doctorate Candidates. Her research covers AI, intelligent IoT, computer vision, deep learning and meteorological big data. Our four-member team is listed with photos, IDs and individual responsibilities: Abrar on requirements and documentation, I am MONDOL DIPTO leading testing, repository and integration, Mahamud on backend/database, and Sagor on frontend/UI."
slides[2] = (s2, notes2)

# =========================================================
# SLIDE 3 — AGENDA
# =========================================================
ag = [
    ("1","🧭","Problem &amp; motivation","Why flight + stay + budget planning is fragmented","background:#E8F1FF;color:#2363EA"),
    ("2","💡","Our solution &amp; modules","Six core capabilities that form one travel workspace","background:#FFF0DC;color:#A15C07"),
    ("3","🏗️","Architecture &amp; database","3-tier REST design · 11-table 3NF SQLite schema · 55 APIs","background:#E4F9F3;color:#0A8F66"),
    ("4","🧰","Tech stack &amp; security","React 18 + Express + JWT/bcrypt + SQLite + Swagger","background:#F0E7FF;color:#6D3FE0"),
    ("5","🤖","AI Assistant &amp; Stay/Explore","Budget/time/date planner · hotels, areas &amp; transit guide","background:#FFF0DC;color:#A15C07"),
    ("6","🎬","Live demo (10 min)","Traveler &amp; Admin end-to-end storyboard","background:#FFE4E6;color:#B4232A"),
    ("7","🧪","Testing &amp; quality","Phase 4: 33 tests · 34 cases · 16 E2E flows · 4 fixes","background:#E4F9F3;color:#0A8F66"),
    ("8","🏆","Challenges, team &amp; close","Real problems solved · contributions · Q&amp;A","background:#E8F1FF;color:#2363EA"),
]
ag_html = ''.join(f'<div class="ag-item"><div class="ag-num" style="{st}">{ic}</div><div><div class="ag-t">{n}. {t}</div><div class="ag-d">{d}</div></div></div>' for n,ic,t,d,st in ag)
s3 = page(3, f'''
<div style="position:absolute;left:0;top:0;width:880px">
  {kicker("PRESENTATION ROADMAP · 10 MINUTES + 5 MINUTES Q&amp;A")}
  <div class="h1">What we will cover today</div>
  <div class="lead">From the problem and design to a working full-stack system, a live demo and the evidence behind it.</div>
  <div class="agenda-items" style="margin-top:19px">{ag_html}</div>
</div>
<div class="agenda-right">
  <div class="ar-glow"></div>
  <h3>FlyMate at a glance</h3>
  <div class="sub">Everything demonstrated today is running locally, from a deterministic seed.</div>
  <div class="ag-stats">
    <div class="ag-stat"><div class="v">55</div><div class="l">REST operations</div></div>
    <div class="ag-stat"><div class="v">11</div><div class="l">Tables · 3NF</div></div>
    <div class="ag-stat"><div class="v">16</div><div class="l">Page modules · 19 routes</div></div>
    <div class="ag-stat"><div class="v">33<small>/33</small></div><div class="l">Automated tests · 286 assertions</div></div>
    <div class="ag-stat"><div class="v">34<small>/34</small></div><div class="l">Functional cases</div></div>
    <div class="ag-stat"><div class="v">4<small>/4</small></div><div class="l">Defects fixed &amp; verified</div></div>
  </div>
  <div class="agenda-note">Live app: <b>127.0.0.1:5173</b> · API: <b>localhost:5050</b> · Swagger: <b>/api/docs</b></div>
  <div class="agenda-shot"><img src="shots/home_ai.jpeg" alt="FlyMate home screen"></div>
</div>
''')
notes3 = "Here is our 10-minute roadmap: the problem, our solution, architecture and database, tech stack and security, the AI assistant and transit-aware suggestions, then a live demo, testing evidence, challenges and team contribution. The right panel gives the numbers: 55 REST operations, 11 tables, 16 page modules, 33 passing automated tests and 34 functional cases."
slides[3] = (s3, notes3)

# =========================================================
# SLIDE 4 — PROBLEM
# =========================================================
problems = [
    ("🔎","Fragmented flight search","Comparing routes, dates, airlines, cabins and fares across multiple tabs is slow — especially for popular student routes like Dhaka ↔ Beijing / Nanjing.","PAIN 01","#E8F1FF;color:#2363EA"),
    ("💸","Budget anxiety","Travelers juggle flight fare, hotel, food, local transport and activities separately — total cost is unclear until it is too late.","PAIN 02","#FFF0DC;color:#A15C07"),
    ("🏨","Stays &amp; areas are an afterthought","Most flight tools stop at the ticket. Where to stay, what is nearby, and what is worth seeing at the destination or transit city is left to scattered searches.","PAIN 03","#E4F9F3;color:#0A8F66"),
    ("✈️","Layover blind spot","Connecting flights can mean a 2-hour or 8-hour layover. Travelers need to know whether to stay airside, rest near the airport, or explore the city — and whether that is feasible.","PAIN 04","#F0E7FF;color:#6D3FE0"),
]
prob_html = ''.join(f'<div class="prob-card"><div class="icon-box" style="background:{bg};color:{fg}">{ic}</div><h3>{t}</h3><p>{d}</p><span class="tagx" style="background:{bg};color:{fg}">{tag}</span></div>' for ic,t,d,tag,bg_fg in problems for bg,fg in [bg_fg.split(';')])
# simpler: construct manually to avoid parsing issues
prob_html = ''
for ic,t,d,tag,st in problems:
    bg, fg = st.split(';')
    fg = fg.split(':')[1]
    prob_html += f'<div class="prob-card"><div class="icon-box" style="background:{bg};color:{fg}">{ic}</div><h3>{t}</h3><p>{d}</p><span class="tagx" style="background:{bg};color:{fg}">{tag}</span></div>'
s4 = page(4, f'''
<div class="prob-left">
  {kicker("01 · PROBLEM STATEMENT", "orange")}
  <div class="h1">Planning a trip is more than <span class="grad">finding a flight</span></div>
  <div class="lead">A traveler has to coordinate flights, dates, budget, stays, local areas and — when a flight is indirect — an entire second location at the layover point.</div>
  <div class="prob-quote"><div class="qm">“</div><p>Can one assistant turn a budget, a date and available time into a complete, affordable trip — and still help at the transit stop?</p></div>
  <div class="prob-pills"><span class="chip">🎯 Budget-aware</span><span class="chip orange">📅 Date-aware</span><span class="chip green">⏱️ Time-aware</span><span class="chip purple">🛫 Transit-aware</span></div>
</div>
<div class="prob-grid">{prob_html}</div>
<div class="prob-bottom"><div class="pb-ico">✈️</div><div><div class="pb-t">Focus corridor: Dhaka ↔ Chinese university cities — and beyond</div><div class="pb-d">International students and budget travelers need clear options, not ten disconnected searches.</div></div></div>
''')
notes4 = "The problem has four parts: flight search is fragmented, total cost is unclear, stays and nearby areas are left out, and layovers are a blind spot. Our focus is international students and budget travelers, especially routes between Dhaka and Chinese university cities. The key question: can one assistant turn budget, date and time into a complete plan, including transit stops?"
slides[4] = (s4, notes4)

# =========================================================
# SLIDE 5 — SOLUTION
# =========================================================
solutions = [
    ("🔎","Smart Flight Discovery","One-way / round-trip search, searchable 86 airports, swap, price calendar, filters, sorting, smart fallback and 2–4 flight comparison.","Search · Compare · Save","#2363EA","#DCE9FF","#2363EA"),
    ("🧳","Trips, Itinerary &amp; Budget","Plan trips, schedule activities inside trip dates, record expenses and see remaining budget automatically.","Trips · Activities · Expenses","#F97216","#FFE6D2","#F97216"),
    ("🎫","Booking, Payment &amp; Changes","Passport validation, seats 1–4, payment receipt, refunds by cabin fee and up to two flight changes with fees.","Secure lifecycle · 409 guards","#8C5BF4","#EADFFF","#8C5BF4"),
    ("🤖","AI Travel Assistant","Budget + days + date + interests → flight, stay, areas, budget breakdown, day-by-day plan and one-click save to My Trips.","Auto destination · Transit-aware","#14B7A5","#D5F7F2","#14B7A5"),
    ("🧭","Stay &amp; Explore + Layover Guide","Auto-suggested hotels and interesting areas for the destination — and the same guidance for any transit city on the selected flight.","24 cities + fallback · 6 transit flights","#0FBA82","#DCF7EA","#0FBA82"),
    ("🛡️","Admin &amp; Trust Layer","Dashboard statistics, flight / airline / airport CRUD, user block-unblock, RBAC and ownership checks, Policy Center.","JWT + bcrypt · 50 protected ops","#EF4444","#FFE4E6","#EF4444"),
]
sol_html = ''.join(f'<div class="sol-card"><div class="bar" style="background:{col}"></div><div class="icon-box" style="background:{tint};color:{col}">{ic}</div><h3>{t}</h3><p>{d}</p><div class="chips"><span>{tag}</span></div></div>' for ic,t,d,tag,col,tint,_ in solutions)
s5 = page(5, f'''
{kicker("02 · OUR SOLUTION")}
<div class="h1">One assistant for the <span class="grad">entire journey</span></div>
<div class="lead">FlyMate combines flight discovery, trip planning, booking rules and local guidance in a single full-stack workspace — with a built-in AI planner at its centre.</div>
<div class="sol-grid">{sol_html}</div>
<div class="sol-stats">
  <div class="sol-stat"><div class="sv" style="color:#2363EA">55</div><div class="sl">REST operations</div></div>
  <div class="sol-stat"><div class="sv" style="color:#F97216">11</div><div class="sl">tables · 3NF</div></div>
  <div class="sol-stat"><div class="sv" style="color:#8C5BF4">16</div><div class="sl">page modules</div></div>
  <div class="sol-stat"><div class="sv" style="color:#14B7A5">24</div><div class="sl">curated city guides</div></div>
  <div class="sol-stat"><div class="sv" style="color:#0A7A5B">33/33</div><div class="sl">tests passing</div></div>
</div>
''')
notes5 = "Our solution is six capabilities in one workspace: smart flight discovery; trips, itinerary and budget; the booking and change lifecycle; the AI Travel Assistant; Stay & Explore with layover guidance; and the admin and trust layer. The stats at the bottom summarise the delivered system: 55 REST operations, 11 tables in 3NF, 16 page modules, 24 curated city guides and 33/33 passing tests."
slides[5] = (s5, notes5)

# =========================================================
# SLIDE 6 — ARCHITECTURE
# =========================================================
s6 = page(6, f'''
<div class="arch-left">
  {kicker("03 · SYSTEM ARCHITECTURE")}
  <div class="h1 small">Three-tier, <span class="grad">REST-first</span> architecture</div>
  <div class="lead">React SPA ↔ Express REST API ↔ SQLite — separated presentation, application and data layers with JWT security and a single JSON contract.</div>
  <div class="arch-diagram"><img src="../../diagrams/flymate_architecture_diagram.png" alt="FlyMate three-tier architecture"></div>
  <div class="arch-caption">Presentation (React 18 + Vite + MUI) → Application (Express 4 + JWT/bcrypt/Zod) → Data (SQLite 3, 11-table 3NF) · Vite proxy /api → :5050</div>
</div>
<div class="arch-right">
  <div class="layer" style="--lc:#2363EA;--lb:#E8F1FF">
    <h3><span class="lic">🖥️</span> Presentation tier</h3>
    <p>React 18 + Vite + MUI 6 SPA · 16 page modules / 19 routes · Axios interceptors attach Bearer token and handle 401 → login · light / dark themes.</p>
  </div>
  <div class="layer" style="--lc:#14B7A5;--lb:#D5F7F2">
    <h3><span class="lic">⚙️</span> Application tier</h3>
    <p>Express 4 (Node 20): router/controller → Zod validation &amp; auth middleware → service logic → mapper/query. Central error handler returns consistent JSON + HTTP status codes (4xx/5xx).</p>
  </div>
  <div class="layer" style="--lc:#8C5BF4;--lb:#EADFFF">
    <h3><span class="lic">🗄️</span> Data tier</h3>
    <p>SQLite 3 via better-sqlite3: 11 tables in 3NF, FKs ON (CASCADE/RESTRICT), CHECK/UNIQUE, 11 indexes, 5 date-range triggers, additive ensureMigrations(). Prepared SQL + DTO mappers.</p>
  </div>
  <div class="layer" style="--lc:#F97216;--lb:#FFE6D2">
    <h3><span class="lic">🔐</span> Security &amp; runtime</h3>
    <p>JWT HS256 (8 h) with bcryptjs 10 rounds · 50 Bearer-protected / 5 public ops · role + ownership checks · browser → Vite :5173 → proxy /api → Express :5050 → SQLite.</p>
  </div>
</div>
''')
notes6 = "This is our three-tier architecture. The React SPA handles presentation and calls the Express REST API through Vite's /api proxy. Express routes pass through Zod validation and JWT auth middleware into services and prepared SQL mappers, then SQLite. Security is JWT HS256 with 8-hour expiry and bcrypt with 10 rounds; 50 of 55 operations require a Bearer token, and role and ownership checks protect resources. The error handler gives consistent JSON and correct status codes."
slides[6] = (s6, notes6)

# =========================================================
# SLIDE 7 — DB & API
# =========================================================
api_rows = [
    ("Auth",4,"#2363EA","#14B7A5"),("Profile + catalogue",4,"#14B7A5","#0FBA82"),("Flights &amp; discovery",5,"#8C5BF4","#2363EA"),
    ("Saved flights",3,"#F97216","#FFB067"),("Trips / activities / expenses / budget",14,"#0FBA82","#14B7A5"),("Admin (flights, airlines, airports, users, stats)",13,"#2363EA","#8C5BF4"),
    ("Bookings &amp; payments",8,"#8C5BF4","#F97216"),("Policies",2,"#14B7A5","#0FBA82"),("AI assistant + travel guide",2,"#EF4444","#F97216"),
]
api_rows_html = ''.join(f'<div class="api-row"><div class="api-name">{n}</div><div class="api-bar"><span style="width:{min(100, c/14*100):.0f}%;--c1:{c1};--c2:{c2}"></span></div><div class="api-count">{c}</div></div>' for n,c,c1,c2 in api_rows)
s7 = page(7, f'''
<div class="db-left">
  {kicker("03 · DATABASE &amp; API CONTRACT")}
  <div class="h1 small">11 tables in 3NF · <span class="grad">55 documented APIs</span></div>
  <div class="db-diagram"><img src="../../diagrams/flymate_er_diagram.png" alt="FlyMate ER diagram"></div>
  <div class="db-tables">
    <span>users</span><span>airlines</span><span>airports</span><span>flights</span><span>trips</span><span>trip_activities</span><span>expenses</span><span>saved_flights</span>
    <span class="ext">bookings</span><span class="ext">payments</span><span class="ext">policies</span>
  </div>
  <div class="db-chips"><span>🔑 PK + FK (CASCADE / RESTRICT)</span><span>✅ CHECK · UNIQUE</span><span>⚡ 11 indexes</span><span>⏱️ 5 date triggers</span><span>🔁 ensureMigrations()</span><span>🧪 integrity_check ok</span></div>
</div>
<div class="db-right">
  <div class="api-head"><h3>REST operations by module</h3><span class="chip">Swagger UI · /api/docs</span></div>
  <div class="api-list">{api_rows_html}</div>
  <div class="api-total"><div><div class="big">55 operations</div><div class="lbl">41 paths · 50 Bearer-protected · 5 public</div></div><div class="big">JSON</div></div>
  <div class="api-examples">
    <b>GET</b> /api/flights?origin=DAC&amp;destination=PEK&amp;date=2026-12-28<br>
    <b>POST</b> /api/bookings → 201 pending_payment · <b>POST</b> /:id/pay → TXN-…<br>
    <b>GET</b> /api/travel-guide?destination=PEK&amp;transit=PVG&amp;layover=125<br>
    <b>POST</b> /api/assistant/plan → flight + stay + areas + budget + itinerary<br>
    <span style="color:#FFE08A">200 / 201 / 204 · 400 · 401 · 402 · 403 · 404 · 409 · 500</span>
  </div>
</div>
''')
notes7 = "The relational model has eight baseline tables plus bookings, payments and policies, all in third normal form. We enforce primary and foreign keys, CHECK and UNIQUE constraints, 11 indexes and five triggers for date-range integrity, and migrations add new columns safely. APIs are grouped by module: 55 documented operations over 41 paths, exposed in Swagger UI. 50 require a Bearer token, while five are public — register, login, deals and the two policy read endpoints."
slides[7] = (s7, notes7)

# =========================================================
# SLIDE 8 — TECH STACK
# =========================================================
cols = [
    ("🖥️","Frontend","Presentation layer","linear-gradient(135deg,#10254F,#2363EA)",[
        ("React 18.3 + Vite 5.4","SPA scaffold, HMR, production build"),
        ("Material UI 6.2","Theming, components, dark/light modes"),
        ("React Router 6.28","19 client routes + protected guards"),
        ("Axios 1.7","Interceptors attach JWT &amp; handle 401"),
        ("One-way data flow","Context + local state · loading/error/empty"),
        ("Chrome E2E tested","Headless CDP flows · zero console errors"),
    ]),
    ("⚙️","Backend","Application layer","linear-gradient(135deg,#0F766E,#14B7A5)",[
        ("Node.js 20 + Express 4.21","Factory-injected routers, middleware chain"),
        ("jsonwebtoken 9","HS256 JWT · 8-hour expiry · Bearer auth"),
        ("bcryptjs 2.4","10 salt rounds · hashes never returned"),
        ("Zod 3.24 validation","Strict body/query/params schemas"),
        ("Swagger UI Express 5","55 documented operations at /api/docs"),
        ("Global error handler","AppError → JSON + correct 4xx/5xx status"),
    ]),
    ("🗄️","Database","Data layer","linear-gradient(135deg,#7C3AED,#8C5BF4)",[
        ("SQLite 3 + better-sqlite3","Zero-config relational store for local demo"),
        ("SQL schema.sql","11 tables · 3NF · DDL source of truth"),
        ("Integrity rules","FK ON, CASCADE/RESTRICT, CHECK, UNIQUE"),
        ("Indexes + triggers","11 indexes · 5 date-range triggers"),
        ("Prepared SQL + mappers","Parameterised queries &amp; DTO mapping"),
        ("ensureMigrations()","Safe additive columns · seed reset script"),
    ]),
    ("🧪","DevOps &amp; QA","Tooling layer","linear-gradient(135deg,#D9600C,#F97216)",[
        ("Git + GitHub","52 commits · local tag v1.0-test"),
        ("Vitest 2.1 + Supertest 7","33 tests · 286 assertions · in-memory DB"),
        ("Swagger + urllib checks","Contract and boundary probes"),
        ("Vite proxy /api → :5050","Single origin in dev, CORS configured"),
        (".env.example + start.sh","No secrets committed · one-command launch"),
        ("README + D-1…D-4 docs","Full documentation and evidence trail"),
    ]),
]
stack_html = ''
for ico, title, sub, grad, items in cols:
    lis = ''.join(f'<div class="stack-item"><span class="ck">✓</span><div><div class="st">{st}</div><div class="sd">{sd}</div></div></div>' for st,sd in items)
    stack_html += f'<div class="stack-col"><div class="stack-head" style="background:{grad}"><div class="ico">{ico}</div><h3>{title}</h3><p>{sub}</p></div><div class="stack-list">{lis}</div></div>'
s8 = page(8, f'''
{kicker("04 · TECHNOLOGY STACK &amp; SECURITY")}
<div class="h1 small">Built with the <span class="grad">course-approved</span> full-stack choices</div>
<div class="lead">Every layer is separated and talks through REST/JSON — no server-side templates, no plaintext passwords, no unvalidated input.</div>
<div class="stack-grid" style="margin-top:16px">{stack_html}</div>
<div class="stack-foot">
  <div class="footpill">🛡️ <b>JWT + bcrypt</b> on every protected route</div>
  <div class="footpill">🧩 <b>55 REST operations</b> documented in Swagger UI</div>
  <div class="footpill">🗄️ <b>SQL + 3NF</b> schema with enforced foreign keys</div>
  <div class="footpill">✅ <b>33/33 tests</b> · 286 assertions · Vite build pass</div>
  <div class="footpill">📦 <b>Full-stack</b> · React SPA + Express API</div>
</div>
''')
notes8 = "This slide maps our stack to the course expectations. The frontend uses React 18, Vite and Material UI with Axios interceptors. The backend is Express with JWT, bcrypt and Zod validation. Data is SQLite with SQL DDL, third normal form, foreign keys, indexes and triggers; we use prepared SQL and mapper functions. QA uses Vitest, Supertest, Swagger checks and headless Chrome, and Git history includes 52 commits with a local freeze tag."
slides[8] = (s8, notes8)

# =========================================================
# SLIDE 9 — ROLES & JOURNEY
# =========================================================
traveler_steps = [
    ("👤","Register / Login","JWT session · validation · blocked-account guard","#E8F1FF"),
    ("🏠","Home + AI Assistant","Hero, quick cards, deals, budget/date/time planner","#FFF0DC"),
    ("✈️","Search &amp; Compare","Round-trip toggle, searchable airports, calendar, filters, fallback","#E4F9F3"),
    ("🔖","Save &amp; Compare","Bookmarks, 2–4 side-by-side comparison, currency notice","#F0E7FF"),
    ("🧳","Trips &amp; Budget","Itinerary activities, expenses, automatic remaining budget","#E8F1FF"),
    ("🎫","Book, Pay &amp; Manage","Passport rules, payment receipt, refund &amp; change flights","#FFF0DC"),
    ("🧭","Stay &amp; Explore","Hotels &amp; areas for destination and transit layover","#E4F9F3"),
    ("⚙️","Profile &amp; Settings","Photo upload, language/country/currency, theme, policies","#F0E7FF"),
]
admin_steps = [
    ("📊","Dashboard","Aggregate stats: 4 users, 500 flights, 24 airlines, 86 airports, trips/saved"),
    ("🛫","Manage Flights","Search/filter, create, update, delete with referential conflict guards"),
    ("🏢","Airlines &amp; Airports","Catalogue CRUD; delete blocked when referenced (409)"),
    ("👥","Users","Search/filter, block/unblock account status; protected admin role"),
    ("📜","Policies &amp; Oversight","Manage content scope; public policy center with 5 documents"),
]
trav_html = ''.join(f'<div class="flow-row"><div class="flow-ic" style="background:{bg}">{ic}</div><div><div class="flow-t">{t}</div><div class="flow-d">{d}</div></div></div>' for ic,t,d,bg in traveler_steps)
adm_html = ''.join(f'<div class="flow-row"><div class="flow-ic" style="background:#FFE6D2">{ic}</div><div><div class="flow-t">{t}</div><div class="flow-d">{d}</div></div></div>' for ic,t,d in admin_steps)
s9 = page(9, f'''
{kicker("04 · USER ROLES &amp; CORE JOURNEY")}
<div class="h1 small">Two roles, one complete <span class="grad">travel journey</span></div>
<div class="lead">Traveler features cover the full plan-to-booking loop; Admin features keep the catalogue, users and content trustworthy.</div>
<div class="roles-grid" style="margin-top:12px">
  <div class="role-card">
    <div class="rh"><h3>🧳 Traveler — 8-step journey</h3><span class="rchip" style="background:#E8F1FF;color:#2363EA">16 pages · 11 traveler routes</span></div>
    <div class="flow">{trav_html}</div>
  </div>
  <div class="role-card">
    <div class="rh"><h3>🛡️ Administrator — control centre</h3><span class="rchip" style="background:#FFF0DC;color:#A15C07">4 admin pages · role-guarded</span></div>
    <div class="flow">{adm_html}</div>
    <div class="rbac-strip">
      <div class="rbac-box" style="padding:11px 14px"><div class="ri">🔐</div><div><div class="rv" style="font-size:15px">50 protected · 5 public</div><div class="rl">JWT Bearer · role + ownership checks</div></div></div>
    </div>
  </div>
</div>
<div class="rbac-strip" style="margin-top:15px">
  <div class="rbac-box"><div class="ri">👥</div><div><div class="rv">2 roles · RBAC + ownership</div><div class="rl">Traveler ↔ own trips / activities / expenses / bookings · Admin-only catalogue &amp; users</div></div></div>
  <div class="rbac-box" style="background:linear-gradient(135deg,#7C3AED,#8C5BF4 55%,#2363EA)"><div class="ri">🧭</div><div><div class="rv">16 page modules · 19 routes</div><div class="rl">Loading · validation · error · empty states on every screen</div></div></div>
  <div class="rbac-box" style="background:linear-gradient(135deg,#0F766E,#14B7A5 60%,#0FBA82)"><div class="ri">🗣️</div><div><div class="rv">4 team roles</div><div class="rl">Requirements · Backend · Frontend · Testing &amp; delivery</div></div></div>
</div>
''')
notes9 = "Travelers follow an eight-step journey from register and login through the AI assistant, search, compare, save, trips and budget, booking and payment, stay and layover guidance, profile and settings. Admins get a guarded control centre: dashboard statistics, flight CRUD, airline and airport catalogue, user block/unblock, and policies. All of this is protected by two roles with ownership checks — 50 protected endpoints and 5 public ones, across 16 page modules and 19 routes."
slides[9] = (s9, notes9)

# =========================================================
# SLIDE 10 — AI ASSISTANT
# =========================================================
s10 = page(10, f'''
<div class="ai-left">
  {kicker("CORE INNOVATION · AI TRAVEL ASSISTANT", "orange")}
  <div class="h1 small">Budget + time + date → <span class="grad">a complete trip plan</span></div>
  <div class="lead">The assistant turns a few constraints into a flight, stay, local areas, a full budget breakdown and a day-by-day plan — and saves it as a real trip in one click.</div>
  <div class="ai-block"><h3>Inputs</h3><div class="ai-chips">
    <span class="ai-chip"><b>From</b> DAC</span><span class="ai-chip"><b>To</b> PEK / auto-pick ✨</span><span class="ai-chip"><b>Start</b> 2026-12-28</span><span class="ai-chip"><b>Time</b> 5 days</span><span class="ai-chip"><b>Budget</b> $1,500</span><span class="ai-chip"><b>Travelers</b> 1–4</span><span class="ai-chip"><b>Interests</b> Culture · Food · Nature …</span>
  </div></div>
  <div class="ai-block"><h3>How it plans</h3>
    <div class="ai-steps">
      <div class="ai-step"><span class="n">1</span><div><b>Find flights</b> for the route + date (nearest date within ±7 days if needed) and rank auto-destination candidates.</div></div>
      <div class="ai-step"><span class="n">2</span><div><b>Score options</b> by budget fit, interest match, trip length, cheapest/direct flight and traveller count.</div></div>
      <div class="ai-step"><span class="n">3</span><div><b>Allocate budget</b> — flights → stay tier → food → local transport → activities, keeping total within budget where possible.</div></div>
      <div class="ai-step"><span class="n">4</span><div><b>Build the day-by-day itinerary</b> from matching areas, food stops and check-in/out — and add transit guidance when the flight has a layover.</div></div>
    </div>
  </div>
  <div class="ai-callout">⚙️ Built-in deterministic planner — no external AI key/API · USD-only estimates · validates day, budget, currency &amp; transit · re-plan around any flight option</div>
</div>
<div class="ai-right">
  {win("shots/ai_transit_plan.jpeg")}
  <div class="ai-float"><span class="ic">🛫</span><div>Chosen: MU564 via PVG · 2h 5m layover<br><span style="font-weight:600;color:#6B7C93">Budget $1,477.50 of $1,500 · $22.50 left</span></div></div>
  <div class="ai-note"><span>Live plan from the running app — recommended flight, budget, stay and transit notice.</span><span>Live evidence · AI Travel Assistant</span></div>
</div>
''')
notes10 = "The AI Travel Assistant is our core innovation. You give origin, destination or let AI pick from departures, start date, days, budget, travellers and interests. The built-in deterministic planner prefers USD flights, falls back to the nearest date if needed, ranks destinations by budget and interest fit, chooses an affordable hotel tier, matches areas to interests and builds a day-by-day itinerary. When the selected flight has a transit, it also gives layover guidance. It uses no external AI service or key — the logic is local and testable."
slides[10] = (s10, notes10)

# =========================================================
# SLIDE 11 — STAY / EXPLORE + TRANSIT
# =========================================================
s11 = page(11, f'''
<div class="stay-left">
  {kicker("CORE INNOVATION · STAY &amp; EXPLORE + LAYOVER GUIDE", "green")}
  <div class="h1 small">Stays &amp; areas — at the destination <span class="grad">and every layover</span></div>
  <div class="lead">The same intelligence supports both ends of a journey: where to sleep and what to see at the destination, and what to do while waiting for a connecting flight.</div>
  <div class="stay-block">
    <h3>🏨 Destination guide <span class="chip" style="font-size:10px">24 curated cities + fallback</span></h3>
    <p>Hotels across budget, mid-range, comfort and transit-friendly tiers with area, rating, nightly estimate and perks. Nearby interesting areas include type, area, entry cost, duration, best time and why.</p>
    <div class="mini"><span>Auto-suggested stays</span><span>Interesting areas</span><span>Local foods</span><span>Best time to visit</span></div>
  </div>
  <div class="stay-block">
    <h3>🛫 Transit / layover guide <span class="chip orange" style="font-size:10px">6 seeded transit flights</span></h3>
    <p>Select a connecting flight and the guide adds the transit city: airport hotels with day-use &amp; overnight prices, capsule/lounge options, short nearby areas and layover-time advice.</p>
    <div class="mini"><span>Layover 2h 5m</span><span>Stay airside</span><span>≥6 h: city possible</span><span>Visa &amp; transfer tips</span></div>
  </div>
  <div class="stay-stat"><div><b>4</b><span>hotel tiers / city</span></div><div><b>5</b><span>areas / city</span></div><div><b>3</b><span>airport transit hotels</span></div><div><b>+</b><span>Add to itinerary</span></div></div>
</div>
<div class="stay-right">
  {win("shots/flights_guide.jpeg")}
  <div class="stay-caption"><span>Flight Search → Stay &amp; Explore for Beijing (PEK) and transit guide for Shanghai (PVG) — auto-loaded for the searched route.</span><span>Trips page also supports “+ Add to itinerary”</span></div>
</div>
''')
notes11 = "Stay and Explore supports both the destination and any layover. Destination guides combine 24 curated cities plus a fallback for every airport: four hotel tiers, areas with entry cost, duration, best time and reason, foods and transport tips. For transit flights, the guide adds transit hotels with day-use and overnight rates, capsules, short nearby areas and advice based on layover length — under three hours stay airside, six hours or more city may be possible if visas allow. On the Trips page these suggestions can be added directly to the itinerary."
slides[11] = (s11, notes11)

# =========================================================
# SLIDE 12 — DEMO STORYBOARD
# =========================================================
demo_steps = [
    ("0:00–1:00","🌅","Landing &amp; login","Welcome popup (2 s) → scrolls to login + pulse · invalid then valid login · White/Dark toggle · quick sign-in accounts.","o"),
    ("1:00–3:00","🤖","AI Travel Assistant","Budget $1,500 · 5 days · date 2026-12-28 · interests; plan → switch to MU564 via PVG → layover warning + transit guide → “Add plan to My Trips”.",""),
    ("3:00–4:30","🧳","Trips &amp; budget","Open saved 5-day Beijing trip · Stay & Explore guide · “Add to itinerary” → Added ✓ · itinerary timeline &amp; budget cards · expenses page.",""),
    ("4:30–6:30","✈️","Search &amp; compare","One-way → Round trip · searchable 86 airports + swap · 7-day price calendar · filters/sort/pagination · smart fallback notice · compare 2 flights · save.","o"),
    ("6:30–8:00","🎫","Booking &amp; payment","Book MU564 · passenger/passport validation · seats · payment page · receipt with TXN ref · My Bookings · refund &amp; change flight rules.",""),
    ("8:00–9:00","⚙️","Profile, settings &amp; policies","Profile photo upload · Settings (Language, Country, Currency) · policy center · White/Dark mode.",""),
    ("9:00–10:00","🛡️","Admin walkthrough","Admin login → dashboard stats · Manage Flights CRUD · Airlines &amp; Airports catalogue · Users block/unblock · then Q&amp;A (5 min).","o"),
]
demo_rows = ''.join(f'<div class="demo-row"><div class="demo-time {cls}">{t}</div><div class="demo-ic" style="background:#EEF5FF">{ic}</div><div><div class="demo-t">{title}</div><div class="demo-d">{desc}</div></div></div>' for t,ic,title,desc,cls in demo_steps)
s12 = page(12, f'''
<div class="demo-left">
  {kicker("05 · LIVE DEMO STORYBOARD · 10 MINUTES", "red")}
  <div class="h1 small">From empty screen to <span class="grad">complete journey</span> — live</div>
  <div class="lead">Seeded clean before the demo with <b>npm run seed</b> · app at 127.0.0.1:5173 · API at localhost:5050 · never edit code during demo.</div>
  <div style="margin-top:10px">{demo_rows}</div>
</div>
<div class="demo-right">
  {win("shots/ai_transit_plan.jpeg")}
  <div class="demo-side">
    <h3>🎬 Demo checklist</h3>
    <ul>
      <li>Run <b>cd backend &amp;&amp; npm run seed</b> before starting.</li>
      <li>Traveler: <b>dipto@example.com / Traveler123</b> · Admin: <b>admin@flymate.com / Admin123!</b></li>
      <li>Fallback: clean seed resets trips to 3; screenshots in backup slides cover any failure.</li>
      <li>Keep 2–3 minutes buffer from demo; Q&amp;A uses Backup 1–4.</li>
    </ul>
  </div>
</div>
''')
notes12 = "This is the 10-minute live demo script. Start clean with npm run seed. Minute 0 to 1: landing popup, theme toggle, invalid and valid login. Minute 1 to 3: the AI assistant — generate a plan, switch to the transit flight MU564 via Shanghai, show the layover guidance, then add the plan to My Trips. Minute 3 to 4.5: open the saved trip, add a guide item to the itinerary, show the budget and expenses. Minute 4.5 to 6.5: flight search one-way and round trip, searchable airports, swap, price calendar, filters, fallback, compare and save. Minute 6.5 to 8: booking with passport validation, payment receipt, refund and change rules. Minute 8 to 9: profile, settings, policies, dark mode. Minute 9 to 10: admin dashboard, flights, catalogue, users. Then 5 minutes of Q&A."
slides[12] = (s12, notes12)

# =========================================================
# SLIDE 13 — TESTING & QUALITY
# =========================================================
def_table = [
    ("P4-01","Travel guide accepted transit = destination","Major","Fixed ✓"),
    ("P4-02","Unknown flightId silently returned generic plan","Major","Fixed ✓"),
    ("P4-03","EUR fare treated as USD in budget totals","Major","Fixed ✓"),
    ("P4-04","String loading → invalid MUI disabled warning","Minor","Fixed ✓"),
]
def_rows = ''.join(f'<tr><td>{i}</td><td>{d}</td><td><span class="sev {"major" if sev=="Major" else "minor"}">{sev}</span></td><td><span class="sev ok">{st}</span></td></tr>' for i,d,sev,st in def_table)
s13 = page(13, f'''
<div class="test-stats">
  <div class="test-stat" style="background:linear-gradient(135deg,#2363EA,#14B7A5)"><div class="tv">33 / 33</div><div class="tl">Automated tests pass</div><div class="ts">8 unit · 25 API suites · 286 assertions</div></div>
  <div class="test-stat" style="background:linear-gradient(135deg,#7C3AED,#8C5BF4)"><div class="tv">34 / 34</div><div class="tl">Functional cases pass</div><div class="ts">TC-01…TC-34 · 6-field template</div></div>
  <div class="test-stat" style="background:linear-gradient(135deg,#D9600C,#F97216)"><div class="tv">16 / 16</div><div class="tl">Browser E2E flows</div><div class="ts">Traveler + Admin · light/dark · 0 console errors</div></div>
  <div class="test-stat" style="background:linear-gradient(135deg,#0F766E,#0FBA82)"><div class="tv">3.0 ms</div><div class="tl">Avg flight search</div><div class="ts">p95 3.6 ms · max 4.2 ms vs 2 s target</div></div>
</div>
<div class="test-left">
  <div class="test-block">
    <h3>Test pyramid — coverage executed <span>Phase 4 · S12–S14 · 6 hours</span></h3>
    <div class="pyr-row"><div class="pyr-label">Unit</div><div class="pyr-track"><div class="pyr-fill" style="width:35%;background:linear-gradient(90deg,#2363EA,#14B7A5)">8 tests · 34 assertions</div></div><div class="pyr-val">UT-01…UT-08 ✓</div></div>
    <div class="pyr-row"><div class="pyr-label">Integration / API</div><div class="pyr-track"><div class="pyr-fill" style="width:80%;background:linear-gradient(90deg,#14B7A5,#0FBA82)">25 suites · 252 assertions</div></div><div class="pyr-val">55 operations covered ✓</div></div>
    <div class="pyr-row"><div class="pyr-label">Functional / E2E</div><div class="pyr-track"><div class="pyr-fill" style="width:92%;background:linear-gradient(90deg,#8C5BF4,#2363EA)">34 functional cases · 16 browser flows</div></div><div class="pyr-val">TC-01…TC-34 ✓</div></div>
    <div class="pyr-row"><div class="pyr-label">Performance</div><div class="pyr-track"><div class="pyr-fill" style="width:70%;background:linear-gradient(90deg,#F97216,#FFB067)">20 / 20 searches ≤ 2 s</div></div><div class="pyr-val">avg 3.0 ms · p95 3.6 ms</div></div>
  </div>
  <div class="test-block" style="margin-bottom:0">
    <h3>Test design &amp; boundaries exercised</h3>
    <div class="boundary-row">
      <span>Seats: 0 / 1 / 4 / 5 → 2-seat = fare×2</span><span>Days: 1 / 14 / 15</span><span>Budget: 49 / 50 / 1000</span><span>Layover: 29 / 30 / 120 / 1440 / 1441</span><span>Password: 7 / 8 / 72 / 73</span><span>Passport expiry: departure−1 / on / +1</span><span>Trip dates &amp; activity range triggers</span><span>Currency: USD vs EUR</span>
    </div>
    <p style="font-size:11.2px;color:#65768D;font-weight:600;margin-top:8px;line-height:1.45">✓ Equivalence classes &nbsp; ✓ Boundary value &nbsp; ✓ Scenario-based &nbsp; ✓ Exploratory error-guessing &nbsp; ✓ Actual results recorded honestly incl. first-cycle failures</p>
  </div>
</div>
<div class="test-right">
  <div class="test-block" style="margin-bottom:12px">
    <h3>Bug report &amp; fix log <span>4 found · 4 fixed · 0 open Critical/High</span></h3>
    <table class="def-table"><thead><tr><th>ID</th><th>Defect</th><th>Severity</th><th>Status</th></tr></thead><tbody>{def_rows}</tbody></table>
    <div style="font-size:10.8px;color:#65768D;font-weight:600;margin-top:4px">Each fix includes a regression test; P4-01…04 re-tested in automated suite + browser flows &amp; TC-30/31/32/27 retests → 100%.</div>
  </div>
  <div class="perf-card" style="margin-top:0">
    <div class="perf-item"><div class="pv">ok</div><div class="pl">Database integrity</div><div class="pd">integrity_check ok · FK check empty · 11 tables 3NF · clean seed</div></div>
    <div class="perf-item"><div class="pv">0</div><div class="pl">Console errors</div><div class="pd">final browser E2E after P4-04 fix · 1280/1440 widths · light/dark</div></div>
    <div class="perf-item"><div class="pv">100%</div><div class="pl">Final pass rate</div><div class="pd">33/33 tests · 34/34 functional · 16/16 flows · build pass</div></div>
  </div>
</div>
''')
notes13 = "Phase 4 Testing gives us the quality evidence. We passed 33 of 33 automated tests with 286 assertions: 8 unit tests, 25 API suites, plus 34 functional cases and 16 browser flows with zero console errors after fixes. Flight search averaged 3.0 milliseconds, p95 3.6, far under the two-second target. We logged four defects — three Major API issues around transit validation, unknown flight IDs and currency handling, and one Minor UI issue with a disabled prop warning. All four were fixed with regression tests and re-verified. The database integrity check is ok."
slides[13] = (s13, notes13)

# =========================================================
# SLIDE 14 — CHALLENGES & SOLUTIONS
# =========================================================
challenges = [
    ("🔌","Port 5000 conflict","API could not bind locally — macOS AirPlay Receiver occupies port 5000.","Moved API to port 5050; Vite proxy /api → localhost:5050; documented in .env.example &amp; README.","✔ stable local full-stack run","#2363EA","#E8F1FF"),
    ("🔎","Zero-result searches","Popular Dhaka → Nanjing/Beijing filters returned no matching flights.","Seeded popular routes + smart fallback: relax airline/cabin/fare first, then show same-route other dates + Reset filters.","✔ CA701 $620 · useful recovery","#F97216","#FFF0DC"),
    ("🗓️","Round-trip UX glitch","Return-date helper text changed field height; field floated out of alignment.","Removed helper text below field, moved validation to inline alert, restructured to two-row form + Outbound/Return tabs.","✔ aligned &amp; validated","#8C5BF4","#F0E7FF"),
    ("🌙","Dark-mode contrast","Cards, chips, tables, inputs and active nav were hard to read in dark mode.","Added targeted dark.css overrides + persisted ThemeModeContext; verified every route at 1280/1440 px.","✔ readable · zero console errors","#14B7A5","#D5F7F2"),
    ("🧪","Phase 4 planner bugs","Transit = destination accepted; unknown flightId ignored; EUR fare counted as USD; loading state passed string to disabled.","Validation guards + USD-only planner queries + typed loading state; added regression tests; re-ran all 33 tests &amp; 16 flows.","✔ P4-01…P4-04 fixed &amp; verified","#EF4444","#FFE4E6"),
    ("🗃️","Integrity &amp; data safety","Referenced catalogue records could be deleted or orphaned; dates could escape trip range.","FK CASCADE/RESTRICT + CHECK/UNIQUE + 5 triggers + global 409 mapping + additive migrations; integrity checks in tests.","✔ 0 orphan rows · integrity ok","#0FBA82","#DCF7EA"),
]
chal_html = ''.join(f'<div class="chal-card"><div class="cbar" style="background:{col}"></div><div class="ch-top"><div class="ch-ico" style="background:{tint}">{ico}</div><h3>{t}</h3></div><div class="cproblem">⚠️ {prob}</div><div class="csol"><b>Fix →</b> {fix}</div><div class="cres">✅ {res}</div></div>' for ico,t,prob,fix,res,col,tint in challenges)
s14 = page(14, f'''
{kicker("06 · CHALLENGES &amp; SOLUTIONS")}
<div class="h1 small">What broke along the way — and <span class="grad">how we fixed it</span></div>
<div class="lead">Real engineering challenges from the build and test cycle, each with a concrete change and verified outcome.</div>
<div class="chal-grid" style="margin-top:10px">{chal_html}</div>
''')
notes14 = "These are real challenges we hit. Port 5000 was blocked by macOS AirPlay, so we moved the API to 5050 and proxied /api through Vite. Filters returned zero results on popular Dhaka routes, so we seeded realistic routes and added a smart fallback that relaxes filters then shows other dates. Round-trip return-date alignment was fixed with a two-row form and inline validation. Dark-mode contrast got targeted overrides and a persisted theme context. Phase 4 found four defects in the AI planner, all fixed with regression tests. And we protected data with foreign keys, checks, triggers and 409 mapping."
slides[14] = (s14, notes14)

# =========================================================
# SLIDE 15 — TEAM CONTRIBUTION & THANK YOU
# =========================================================
contrib = [
    ("Abrar Abdullah","202353080124","Requirements · documentation · design review",["Requirements traceability &amp; acceptance criteria","D-2 v1.1, README &amp; policy docs review","Test plan &amp; D-3 review · defect triage"],"#2363EA","#DCE9FF","teammate_1_abrar.jpg"),
    ("MONDOL DIPTO","202353080143","Testing · repository · integration &amp; deployment",["Integration, browser E2E &amp; defect fixes","Sprint execution · AI/transit/UX features","Git hygiene, reports, code freeze tag"],"#F97216","#FFE6D2","teammate_2_mondol_dipto.jpg"),
    ("Mahamud Nadem","202353080023","Backend REST API &amp; database implementation",["11-table 3NF schema + seed &amp; constraints","CRUD APIs, auth, validation, error handler","P4-01…P4-03 API fixes + regression tests"],"#14B7A5","#D5F7F2","teammate_3_mahamud_nadem.jpg"),
    ("Sagor Anup Chandra","202353080061","Frontend UI/UX &amp; API integration",["React SPA, MUI theme, responsive layouts","All traveler &amp; admin pages + AI panel","P4-04 frontend fix · browser evidence"],"#8C5BF4","#EADFFF","teammate_4_sagor_anup_chandra.jpg"),
]
contrib_html = ''.join(f'''<div class="contrib-card"><div class="top" style="background:{col}"></div>
<div class="contrib-head"><div class="cphoto" style="background:{tint}"><div class="in"><img src="{img}" alt="{name}"></div></div><div><h3>{name}</h3><div class="cid">{sid}</div></div></div>
<div class="contrib-role">{role}</div><ul class="contrib-list">{''.join(f'<li>{x}</li>' for x in pts)}</ul></div>''' for name,sid,role,pts,col,tint,img in contrib)
s15 = page(15, f'''
{kicker("07 · TEAM CONTRIBUTION &amp; CLOSING", "purple")}
<div class="h1 small">Four roles, one delivery — <span class="grad">thank you</span></div>
<div class="lead">All members contributed across requirements, backend, frontend and testing, and can explain the full system — database, API logic and frontend flow.</div>
<div class="contrib-grid" style="margin-top:12px">{contrib_html}</div>
<div class="contrib-bottom">
  <div class="contrib-delivery">
    <h3>📦 Delivery summary</h3>
    <div class="deliv-grid">
      <div class="deliv"><b>52</b><span>meaningful Git commits</span></div>
      <div class="deliv"><b>v1.0-test</b><span>local annotated freeze tag</span></div>
      <div class="deliv"><b>D-1…D-4</b><span>SRS · design · test · presentation</span></div>
      <div class="deliv"><b>55</b><span>REST operations · Swagger</span></div>
      <div class="deliv"><b>33/33</b><span>tests · 286 assertions</span></div>
      <div class="deliv"><b>16</b><span>screenshots + evidence</span></div>
    </div>
    <p style="font-size:10.8px;color:#65768D;font-weight:600;margin-top:8px;line-height:1.45">Reports: D-1 SRS, D-2 Design v1.1, D-3 Test baseline, four individual Phase 3 + four Phase 4 reports · README updated with final state &amp; setup.</p>
  </div>
  <div class="thanks">
    <div style="position:absolute;right:-60px;top:-60px;width:190px;height:190px;border-radius:50%;background:rgba(255,255,255,.12)"></div>
    <h2>Thank you.<br>Questions?</h2>
    <p>FlyMate — Smart Flight &amp; Travel Planning Assistant · T-15 · Group 17. With sincere thanks to our instructor, Prof. Tan Ling.</p>
    <span class="repo">github.com/Dipto143/Software-project_FlyMate</span>
  </div>
</div>
''')
notes15 = "Finally, team contribution. Abrar led requirements, documentation and design review. I coordinated testing, repository, integration and delivery; Mahamud owned the backend and database; Sagor built the frontend UI/UX and API integration. The delivery summary shows 52 commits, the v1.0-test freeze tag, D-1 to D-4 deliverables, 55 APIs and 33 passing tests. Thank you — we are ready for your questions."
slides[15] = (s15, notes15)

# =========================================================
# BACKUP B1 — API INVENTORY
# =========================================================
b1_rows = [
    ("Auth","4","POST /api/auth/register · /login · /logout · GET /me","50 protected · 5 public"),
    ("Profile","2","GET /api/profile · PUT /api/profile","Bearer + own account"),
    ("Catalogue","2","GET /api/airlines · GET /api/airports","Bearer"),
    ("Flights","5","GET /api/flights · /deals · /price-calendar · /compare · /:id","deals public; rest Bearer"),
    ("Saved flights","3","GET /api/saved-flights · POST · DELETE /:flightId","Bearer + ownership"),
    ("Trips, activities, expenses","14","Trips CRUD · budget · activities list/create/update/delete · expenses list/create/update/delete","Bearer + ownership"),
    ("Admin","13","Flights CRUD · airlines create/update/delete · airports create/update/delete · users list + status · stats","Admin role"),
    ("Bookings","8","list · create · get · pay · refund · cancel · change-options · change","Bearer + ownership"),
    ("Policies","2","GET /api/policies · GET /api/policies/:slug","Public"),
    ("AI assistant &amp; guide","2","GET /api/travel-guide · POST /api/assistant/plan","Bearer"),
]
b1_html = ''.join(f'<tr><td>{m}</td><td><b>{c}</b></td><td>{ep}</td><td><span class="bk-pill {"o" if a.startswith("50") else "b"}">{a}</span></td></tr>' for m,c,ep,a in b1_rows)
b1 = page("B1", f'''
{kicker("BACKUP 1 · API INVENTORY")}
<div class="h1 small"><span class="bk-tag">BACKUP</span> 55 REST operations across 9 modules</div>
<div class="lead">Every operation is documented in Swagger UI at <b>http://localhost:5050/api/docs</b> · JSON request/response · consistent status codes · 41 paths.</div>
<table class="bk-table tight" style="margin-top:8px">
<thead><tr><th>Module</th><th>Ops</th><th>Representative endpoints</th><th>Access</th></tr></thead>
<tbody>{b1_html}
<tr><td><b>Total</b></td><td><b>55</b></td><td><b>41 paths</b> · 50 Bearer-protected + 5 public (register, login, deals, policies list/detail)</td><td><span class="bk-pill g">All verified</span></td></tr>
</tbody></table>
<div class="bk-cols" style="margin-top:0">
  <div class="bk-card compact"><h3>🔐 Security checks exercised</h3><ul>
    <li><b>401</b> missing/invalid/expired JWT · <b>403</b> forbidden role/ownership/blocked account</li>
    <li><b>400</b> Zod validation + SQLite CHECK/trigger · <b>404</b> missing resources · <b>409</b> duplicates/references/state</li>
    <li><b>402</b> payment failure retry · <b>200/201/204</b> success</li>
  </ul></div>
  <div class="bk-card compact"><h3>🧾 Response envelopes</h3><div class="codebox" style="margin-top:4px;font-size:10.2px;padding:9px 11px;line-height:1.55">200 {{ "data": [...], "pagination": {{"page":1,"limit":20,"total":5}} }}<br>201 {{ "booking": {{ "bookingRef": "FM-…", "status": "pending_payment" }} }}<br>400 {{ "error": {{ "code": "VALIDATION_ERROR", "message": "...", "details": [...] }} }}</div></div>
</div>
''', footer_right="Backup B1 / 19")
slides["B1"] = (b1, "Backup slide: API inventory across 55 operations and 41 paths, grouped by module with access level, plus security checks and response envelopes. Use if asked for complete endpoint details.")

# =========================================================
# BACKUP B2 — DATABASE SCHEMA
# =========================================================
tables = [
    ("users","id PK · email UNIQUE · password_hash · role CHECK · status CHECK · created_at","Auth, RBAC, profile; owner FK for trips, saved flights, bookings"),
    ("airlines","id PK · code UNIQUE (2–3) · name","Catalogue; referenced by flights (RESTRICT)"),
    ("airports","id PK · iata_code UNIQUE (3) · name · city · country · timezone","Origin, destination and transit references (RESTRICT)"),
    ("flights","id PK · airline_id / origin / destination / transit_airport_id FKs · flight_no · departure_at · arrival_at · cabin_class CHECK · base_fare ≥ 0 · currency len 3 · layover_minutes · CHECKs: arrival > departure, origin ≠ destination, transit ≠ endpoints · UNIQUE(airline, flight_no, departure_at)","Core searchable catalogue (500 seeded; 6 transit)"),
    ("trips","id PK · user_id FK CASCADE · title · destination · start_date · end_date · planned_budget ≥ 0 · currency · CHECK end ≥ start","Traveler trip plans"),
    ("trip_activities","id PK · trip_id FK CASCADE · title · activity_date · start_time · location · notes","Itinerary items; date inside trip range (trigger)"),
    ("expenses","id PK · trip_id FK CASCADE · category · description · amount ≥ 0 · expense_date","Budget tracking; date trigger + summary"),
    ("saved_flights","PK(user_id, flight_id) · user FK CASCADE · flight FK RESTRICT · saved_at","Bookmarks; composite key blocks duplicates"),
    ("bookings","id PK · booking_ref UNIQUE · user FK CASCADE · flight FK RESTRICT · passenger/passport fields · seats 1–4 · total/currency · status pending/confirmed/cancelled · refund/change fields","Booking lifecycle"),
    ("payments","id PK · payment_ref UNIQUE · booking FK CASCADE · amount · method CHECK · status paid/failed/refunded · transaction_ref · paid_at","Payment attempts and refunds"),
    ("policies","id PK · slug UNIQUE · title · summary · content · updated_at","5 public policy documents"),
]
tbl_html = ''.join(f'<div class="db-tbl-card"><h4>{n} <span>{"extension" if n in ("bookings","payments","policies") else "baseline"}</span></h4><p>{cols}</p><p style="color:#7E8FA6;margin-top:3px">{purpose}</p></div>' for n,cols,purpose in tables)
b2 = page("B2", f'''
{kicker("BACKUP 2 · DATABASE SCHEMA")}
<div class="h1 small"><span class="bk-tag">BACKUP</span> 11-table SQLite schema in 3NF</div>
<div class="lead">Primary keys on every table · foreign keys enforced with <b>PRAGMA foreign_keys = ON</b> · CHECK/UNIQUE constraints · 11 indexes · 5 triggers · additive migrations.</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:13px">{tbl_html}</div>
<div class="db-chips" style="margin-top:5px">
  <span>🗄️ 3NF: atomic columns, no partial/transitive dependencies</span>
  <span>🔑 CASCADE: user → trips/bookings/saved; trip → activities/expenses</span>
  <span>🛑 RESTRICT: airline/airport/flight referenced by flight/booking</span>
  <span>⏱️ 5 triggers: trip date range &amp; activity/expense boundaries</span>
  <span>⚡ Indexes: route+date, airline, destination, cabin+fare, trips, activities, expenses, saved, bookings, payments</span>
  <span>✅ PRAGMA integrity_check = ok · foreign_key_check empty</span>
</div>
''', footer_right="Backup B2 / 19")
slides["B2"] = (b2, "Backup slide: detailed 11-table SQLite schema in third normal form with columns, keys, constraints, indexes, triggers and integrity checks. Use if asked how data integrity or migrations work.")

# =========================================================
# BACKUP B3 — TEST EVIDENCE & CHECKLIST
# =========================================================
b3 = page("B3", f'''
{kicker("BACKUP 3 · TEST EVIDENCE &amp; FREEZE")}
<div class="h1 small"><span class="bk-tag">BACKUP</span> How we tested &amp; froze the build</div>
<div class="bk-cols" style="margin-top:12px">
  <div class="bk-card">
    <h3>⚙️ Automated test execution</h3>
    <div class="codebox">cd backend &amp;&amp; npm test<br><b>✓ tests/unit.test.js</b> (8 tests · 34 assertions)<br><b>✓ tests/api.test.js</b> (25 suites · 252 assertions)<br><b>Test Files 2 passed · Tests 33 passed · 286 assertions</b><br>npm run seed → 4 users · 24 airlines · 86 airports · 500 flights (6 transit) · 3 trips · 1 booking · 5 policies</div>
    <h3 style="margin-top:12px">🧪 Unit tests UT-01…UT-08</h3>
    <ul><li><b>UT-01</b> deriveDurationMinutes · 385 min / invalid 0</li><li><b>UT-02</b> isValidPassword (8–72, letter+digit)</li><li><b>UT-03</b> isValidDate / isDateWithinRange</li><li><b>UT-04</b> budget summary + roundMoney 0.1+0.2</li><li><b>UT-05</b> isComparableCurrencies</li><li><b>UT-06</b> normalizeCurrency + mapFlight DTO</li><li><b>UT-07</b> refund fees 0/10/20/30%</li><li><b>UT-08</b> change fee 0/20/35/50 + max 2</li></ul>
  </div>
  <div class="bk-card">
    <h3>🐞 Defect log P4-01…P4-04 (all Fixed &amp; Verified)</h3>
    <table class="def-table" style="margin-top:2px"><thead><tr><th>ID</th><th>Defect</th><th>Severity</th><th>Status</th></tr></thead><tbody>
      <tr><td>P4-01</td><td>Transit = destination accepted in travel-guide → fixed 400 INVALID_TRANSIT</td><td><span class="sev major">Major</span></td><td><span class="sev ok">Verified</span></td></tr>
      <tr><td>P4-02</td><td>Unknown flightId ignored → fixed 404 FLIGHT_NOT_FOUND</td><td><span class="sev major">Major</span></td><td><span class="sev ok">Verified</span></td></tr>
      <tr><td>P4-03</td><td>EUR fare counted as USD → fixed USD-only planner + 400 UNSUPPORTED_CURRENCY</td><td><span class="sev major">Major</span></td><td><span class="sev ok">Verified</span></td></tr>
      <tr><td>P4-04</td><td>String loading → invalid disabled prop warning → fixed boolean loading / numeric flightBusy</td><td><span class="sev minor">Minor</span></td><td><span class="sev ok">Verified</span></td></tr>
    </tbody></table>
    <h3 style="margin-top:12px">✅ Freeze checklist (Phase 4 DoD)</h3>
    <ul><li>15+ functional (34) &amp; 5+ unit (8) cases executed · honest results recorded</li><li>P0/P1 bugs closed · 4/4 defects fixed &amp; regression verified · 0 open Critical/Major</li><li>Performance: 20/20 ≤ 2 s · avg 3.0 ms · p95 3.6 ms · max 4.2 ms; DB integrity ok</li><li>README + API notes updated · 4 individual Phase 4 PDF reports generated</li><li>Code frozen · local annotated tag <b>v1.0-test</b> · GitHub sync pending owner action</li></ul>
  </div>
</div>
''', footer_right="Backup B3 / 19")
slides["B3"] = (b3, "Backup slide: detailed test evidence — commands, unit test list, defect log P4-01 to P4-04 and the code-freeze checklist. Use for questions about testing methodology, performance or defect resolution.")

# =========================================================
# BACKUP B4 — QA PREP / SETUP / LIMITS
# =========================================================
b4 = page("B4", f'''
{kicker("BACKUP 4 · Q&amp;A PREP · DEMO SETUP &amp; LIMITS")}
<div class="h1 small"><span class="bk-tag">BACKUP</span> Likely questions, setup &amp; honest limits</div>
<div class="bk-cols" style="margin-top:12px">
  <div class="bk-card">
    <h3>❓ Likely Q&amp;A — short answers</h3>
    <div class="qa-item"><div class="qa-q">Why React + Express + SQLite?</div><div class="qa-a">Allowed course stack choices: separated SPA + REST API, zero-config relational SQLite for local defense, JWT/bcrypt security, Swagger contract.</div></div>
    <div class="qa-item"><div class="qa-q">Is an ORM used?</div><div class="qa-a">No ORM library — we use SQL DDL in schema.sql, parameterised better-sqlite3 statements and explicit mapper functions (mapFlight, mapTrip, mapUser). SQL, FKs, 3NF, indexes and migrations are explicit.</div></div>
    <div class="qa-item"><div class="qa-q">How does the AI Assistant work without an LLM?</div><div class="qa-a">A deterministic local planner over real FlyMate flight rows + curated city guides: filters USD flights/dates, scores destinations by budget/interest, chooses hotel tier and areas, builds budget + day-by-day itinerary. No external key/API; USD planning estimates only.</div></div>
    <div class="qa-item"><div class="qa-q">How are auth &amp; ownership enforced?</div><div class="qa-a">bcrypt 10 rounds on register/login; JWT HS256 (8 h) with sub + role; authRequired verifies token and active status; requireRole('admin') + per-resource user_id checks; hashes never returned.</div></div>
    <div class="qa-item"><div class="qa-q">What is real vs simulated in booking/payment?</div><div class="qa-a">Local booking, payment status, refund and change flows store method labels and TXN/RFD references only — no real payment gateway, card data, money transfer or airline ticket is issued.</div></div>
    <div class="qa-item" style="margin-bottom:0"><div class="qa-q">Why 55 operations if D-2 says 53?</div><div class="qa-a">D-2 v1.1 documented 53 at Phase 3 sign-off; two AI/guide endpoints and flight transit columns were added afterwards — README and Swagger reflect 55.</div></div>
  </div>
  <div class="bk-card">
    <h3>🚀 Run &amp; demo setup</h3>
    <div class="codebox">cd FlyMate/backend &amp;&amp; npm install &amp;&amp; npm run seed<br>npm start&nbsp;&nbsp;# API http://localhost:5050<br>cd ../frontend &amp;&amp; npm run dev&nbsp;&nbsp;# app http://127.0.0.1:5173<br>Swagger: http://localhost:5050/api/docs</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:11px">
      <div class="qa-item" style="margin:0"><div class="qa-q">Traveler account</div><div class="qa-a">dipto@example.com / Traveler123</div></div>
      <div class="qa-item" style="margin:0"><div class="qa-q">Admin account</div><div class="qa-a">admin@flymate.com / Admin123!</div></div>
      <div class="qa-item" style="margin:0"><div class="qa-q">Blocked test account</div><div class="qa-a">blocked@example.com / Traveler123</div></div>
      <div class="qa-item" style="margin:0"><div class="qa-q">Clean reset</div><div class="qa-a">cd backend &amp;&amp; npm run seed</div></div>
    </div>
    <h3 style="margin-top:13px">⚠️ Honest limitations &amp; future work</h3>
    <ul><li><b>Data:</b> seeded/curated planning data — not live airline/hotel inventory; no FX conversion (USD planning).</li>
    <li><b>Payments:</b> no real gateway/ticket; no card storage; local status/references only.</li>
    <li><b>Technical debt:</b> prepared SQL + mappers instead of ORM; SQLite single-file instead of MySQL/PostgreSQL; desktop-first 1280 px layout (mobile-responsive below 960 px not full).</li>
    <li><b>Next:</b> cloud deployment (optional bonus), mobile PWA polish, accessibility audit, real provider/gateway integration with compliance, password reset/refresh tokens.</li>
    <li><b>Repository:</b> local commits + <b>v1.0-test</b> tag complete; GitHub push/upload needs owner authentication.</li></ul>
  </div>
</div>
''', footer_right="Backup B4 / 19")
slides["B4"] = (b4, "Backup slide: Q&A preparation, demo setup commands and accounts, and honest limitations/future work. Use for instructor questions about implementation choices, scale, security or scope.")

# write all HTML files
order = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,"B1","B2","B3","B4"]
for idx, n in enumerate(order, start=1):
    html_text, notes = slides[n]
    fname = f"slide{idx:02d}.html"
    open(os.path.join(BUILD, fname), "w").write(html_text)
    print(fname, len(html_text), "| notes", len(notes))
import json
notes_map = {}
for idx, n in enumerate(order, start=1):
    notes_map[f"slide{idx:02d}"] = slides[n][1]
open(os.path.join(BUILD, "notes.json"), "w").write(json.dumps(notes_map, ensure_ascii=False, indent=2))

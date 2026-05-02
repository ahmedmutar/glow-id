import { useState, useEffect, useRef, useCallback } from "react";

/* --- INJECT FONTS --------------------------------------------------------- */
if (!document.getElementById("glow-fonts")) {
  const l = document.createElement("link");
  l.id = "glow-fonts"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=DM+Sans:wght@300;400;500;600&display=swap";
  document.head.appendChild(l);
}

/* --- GLOBAL CSS ----------------------------------------------------------- */
const CSS = `
:root {
  --ivory:#FAF7F2; --cream:#F3EDE3; --blush:#E8C5B0;
  --rose:#C4856A; --rose2:#A85F47;
  --plum:#2C1A14; --plum2:#4A2E24;
  --gold:#C9A96E; --gold2:#E8D5A3;
  --sage:#8BA888; --white:#FFFFFF;
  --muted:#7A6055; --border:rgba(196,133,106,0.18);
  --shadow:0 8px 48px rgba(44,26,20,0.12);
  --display:'Cormorant Garamond',Georgia,serif;
  --body:'DM Sans',system-ui,sans-serif;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:var(--body);background:var(--ivory);color:var(--plum);overflow-x:hidden;cursor:none}
::selection{background:var(--blush);color:var(--plum)}
img{display:block} button,input,select,textarea{font-family:var(--body);outline:none} a{text-decoration:none;color:inherit}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:var(--cream)} ::-webkit-scrollbar-thumb{background:var(--blush);border-radius:2px}

/* CURSOR */
#glow-cursor-dot{position:fixed;pointer-events:none;z-index:9999;width:8px;height:8px;border-radius:50%;background:var(--rose);transform:translate(-50%,-50%);transition:width .3s,height .3s,background .3s;mix-blend-mode:multiply}
#glow-cursor-ring{position:fixed;pointer-events:none;z-index:9998;width:36px;height:36px;border-radius:50%;border:1.5px solid var(--rose);transform:translate(-50%,-50%);transition:all .18s ease;opacity:.55}

/* KEYFRAMES */
@keyframes fadeUp{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@keyframes blob1{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}50%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}}
@keyframes blob2{0%,100%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}50%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}}
@keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
@keyframes slideUp{from{opacity:0;transform:translateX(-50%) translateY(14px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}

/* REVEAL */
.rev{opacity:0;transform:translateY(36px);transition:opacity .7s ease,transform .7s ease}
.rev.in{opacity:1;transform:translateY(0)}
.rd1{transition-delay:.1s}.rd2{transition-delay:.2s}.rd3{transition-delay:.3s}.rd4{transition-delay:.4s}

/* NAV */
.nav{position:fixed;top:0;left:0;right:0;z-index:500;height:66px;padding:0 40px;display:flex;align-items:center;transition:background .4s,box-shadow .4s}
.nav.sc{background:rgba(250,247,242,.9);backdrop-filter:blur(20px);box-shadow:0 1px 0 var(--border)}
.nav-logo{font-family:var(--display);font-size:26px;font-weight:300;font-style:italic;color:var(--plum);cursor:pointer;flex:1;letter-spacing:.02em}
.nav-logo span{color:var(--rose);font-style:normal}
.nav-links{display:flex;gap:2px;margin-right:18px}
.nav-link{font-size:13px;font-weight:400;color:var(--muted);padding:7px 13px;border-radius:100px;cursor:pointer;transition:all .2s;position:relative}
.nav-link::after{content:'';position:absolute;bottom:4px;left:50%;right:50%;height:1px;background:var(--rose);transition:left .25s,right .25s}
.nav-link:hover,.nav-link.act{color:var(--rose)}
.nav-link:hover::after,.nav-link.act::after{left:16px;right:16px}
.nav-actions{display:flex;gap:4px}
.nav-btn{width:38px;height:38px;border-radius:50%;border:none;background:transparent;display:flex;align-items:center;justify-content:center;color:var(--muted);cursor:pointer;transition:all .2s;position:relative}
.nav-btn:hover{background:var(--cream);color:var(--rose)}
.cbadge{position:absolute;top:4px;right:4px;background:var(--rose);color:#fff;border-radius:50%;width:15px;height:15px;font-size:9px;font-weight:700;display:flex;align-items:center;justify-content:center}

/* HERO */
.hero{min-height:100vh;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;background:linear-gradient(165deg,#FAF7F2 0%,#F3EDE3 35%,#EDD9C8 65%,#E8C5B0 100%)}
.hblob{position:absolute;pointer-events:none;background:radial-gradient(circle,var(--blush) 0%,transparent 70%);opacity:.4;filter:blur(60px)}
.hb1{width:600px;height:600px;top:-80px;right:-80px;animation:blob1 8s ease-in-out infinite}
.hb2{width:380px;height:380px;bottom:-40px;left:-60px;animation:blob2 10s ease-in-out infinite}
.hb3{width:260px;height:260px;top:45%;left:42%;opacity:.22;animation:blob1 13s ease-in-out infinite reverse}
.hero-inner{position:relative;z-index:2;text-align:center;padding:110px 40px 70px;max-width:920px}
.hero-tag{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:var(--rose2);background:rgba(196,133,106,.1);padding:6px 18px;border-radius:100px;margin-bottom:26px;border:1px solid rgba(196,133,106,.2);animation:fadeIn 1s ease both}
.hero-h1{font-family:var(--display);font-size:clamp(52px,8vw,96px);font-weight:300;line-height:1.08;color:var(--plum);margin-bottom:26px;letter-spacing:-.01em;animation:fadeUp 1s .2s ease both}
.hero-h1 em{font-style:italic;color:var(--rose)}
.hero-h1 strong{font-weight:300;background:linear-gradient(90deg,var(--plum),var(--rose),var(--gold),var(--rose),var(--plum));background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:shimmer 4s linear 1s infinite}
.hero-sub{font-size:17px;font-weight:300;color:var(--muted);max-width:500px;margin:0 auto 42px;line-height:1.78;animation:fadeUp 1s .35s ease both}
.hero-ctas{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;animation:fadeUp 1s .5s ease both}
.hero-scroll{position:absolute;bottom:32px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--muted);font-size:10px;letter-spacing:.16em;text-transform:uppercase;animation:fadeIn 1.5s 1s ease both}
.hero-scroll-line{width:1px;height:44px;background:linear-gradient(to bottom,var(--rose),transparent);animation:float 2s ease-in-out infinite}

/* BUTTONS */
.btn-p{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 28px;border-radius:100px;border:none;cursor:pointer;background:linear-gradient(135deg,var(--rose),var(--rose2));color:#fff;font-size:14px;font-weight:500;box-shadow:0 6px 24px rgba(196,133,106,.3);transition:all .3s}
.btn-p:hover{transform:translateY(-2px);box-shadow:0 10px 32px rgba(196,133,106,.45)}
.btn-hp{padding:15px 34px;border-radius:100px;font-size:14px;font-weight:500;cursor:pointer;border:none;background:linear-gradient(135deg,var(--rose),var(--rose2));color:#fff;box-shadow:0 8px 32px rgba(196,133,106,.35);transition:all .3s;letter-spacing:.03em}
.btn-hp:hover{transform:translateY(-2px);box-shadow:0 14px 40px rgba(196,133,106,.45)}
.btn-ho{padding:14px 34px;border-radius:100px;font-size:14px;font-weight:500;cursor:pointer;background:rgba(255,255,255,.6);color:var(--rose2);border:1.5px solid rgba(196,133,106,.35);backdrop-filter:blur(12px);transition:all .3s;letter-spacing:.03em}
.btn-ho:hover{background:rgba(255,255,255,.88);transform:translateY(-2px)}
.btn-g{display:inline-flex;align-items:center;gap:7px;padding:10px 22px;border-radius:100px;cursor:pointer;background:transparent;color:var(--rose);border:1.5px solid rgba(196,133,106,.3);font-size:13px;font-weight:500;transition:all .2s}
.btn-g:hover{background:var(--rose);color:#fff;border-color:var(--rose)}
.btn-back{display:inline-flex;align-items:center;gap:7px;color:var(--rose);font-size:13px;font-weight:500;background:none;border:none;cursor:pointer;margin-bottom:26px;padding:0}

/* MARQUEE */
.mq-track{overflow:hidden;background:var(--plum);padding:14px 0}
.mq-inner{display:flex;white-space:nowrap;animation:marquee 22s linear infinite}
.mq-item{font-family:var(--display);font-style:italic;font-size:15px;color:var(--gold2);font-weight:300;padding:0 38px;display:flex;align-items:center;gap:14px}
.mq-dot{width:4px;height:4px;border-radius:50%;background:var(--rose);flex-shrink:0}

/* SECTION */
.sec{padding:88px 60px}
.sec-dark{background:var(--plum);color:var(--ivory)}
.sec-cream{background:var(--cream)}
.sec-tag{display:inline-block;font-size:10px;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:var(--rose);margin-bottom:12px}
.sec-tag-g{color:var(--gold)}
.sec-title{font-family:var(--display);font-size:clamp(34px,4vw,54px);font-weight:300;line-height:1.15;color:var(--plum);margin-bottom:14px}
.sec-title em{font-style:italic;color:var(--rose)}
.sec-title-w{color:var(--ivory)}
.sec-sub{font-size:15px;font-weight:300;color:var(--muted);line-height:1.78;max-width:480px}
.sec-sub-w{color:rgba(250,247,242,.55)}
.sec-row{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:46px;flex-wrap:wrap;gap:14px}

/* CAT CARD */
.cat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px}
.cat-card{position:relative;overflow:hidden;border-radius:20px;padding:28px 20px;cursor:pointer;border:1px solid var(--border);background:rgba(255,255,255,.6);backdrop-filter:blur(12px);transition:all .35s;text-align:center}
.cat-card::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(196,133,106,.09) 0%,transparent 60%);opacity:0;transition:opacity .35s}
.cat-card:hover{transform:translateY(-6px);box-shadow:0 20px 60px rgba(196,133,106,.16);border-color:rgba(196,133,106,.3)}
.cat-card:hover::before{opacity:1}
.cat-emoji{font-size:34px;margin-bottom:10px;display:block;transition:transform .35s}
.cat-card:hover .cat-emoji{transform:scale(1.2) rotate(-5deg)}
.cat-name{font-family:var(--display);font-size:18px;font-weight:400;color:var(--plum);margin-bottom:3px}
.cat-count{font-size:11px;color:var(--muted)}

/* PRODUCT CARD */
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:22px}
.pc{background:#fff;border-radius:20px;overflow:hidden;cursor:pointer;transition:all .35s;box-shadow:0 2px 14px rgba(44,26,20,.06);border:1px solid transparent}
.pc:hover{transform:translateY(-8px);box-shadow:0 24px 64px rgba(44,26,20,.12);border-color:rgba(196,133,106,.18)}
.pc-img{position:relative;padding-top:108%;overflow:hidden;background:linear-gradient(135deg,var(--cream) 0%,var(--ivory) 100%)}
.pc-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s ease}
.pc:hover .pc-img img{transform:scale(1.07)}
.pbadge{position:absolute;top:11px;left:11px;font-size:10px;font-weight:700;padding:4px 10px;border-radius:100px;letter-spacing:.05em;text-transform:uppercase}
.bb{background:linear-gradient(135deg,#C9A96E,#E8D5A3);color:#4A3000}
.bn{background:linear-gradient(135deg,#8BA888,#B8D4B5);color:#1A3A18}
.bp{background:linear-gradient(135deg,var(--rose),var(--rose2));color:#fff}
.bs{background:rgba(0,0,0,.07);color:#888}
.wbtn{position:absolute;top:11px;right:11px;width:33px;height:33px;border-radius:50%;border:none;background:rgba(255,255,255,.88);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .25s;box-shadow:0 2px 10px rgba(0,0,0,.09)}
.wbtn:hover{transform:scale(1.15);background:#fff}
.pinfo{padding:15px 17px 18px}
.pbrand{font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:3px}
.pname{font-family:var(--display);font-size:17px;font-weight:400;color:var(--plum);margin-bottom:7px;line-height:1.3}
.pbot{display:flex;align-items:center;justify-content:space-between;margin-top:10px}
.pprice{font-size:15px;font-weight:600;color:var(--plum)}
.porig{font-size:11px;color:#CCC;text-decoration:line-through;margin-top:1px}
.addbtn{padding:7px 15px;border-radius:100px;border:none;background:linear-gradient(135deg,var(--rose),var(--rose2));color:#fff;font-size:12px;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:4px;transition:all .25s;box-shadow:0 4px 14px rgba(196,133,106,.28)}
.addbtn:hover{transform:translateY(-1px);box-shadow:0 8px 22px rgba(196,133,106,.42)}

/* ARTICLE */
.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:24px}
.ac{background:#fff;border-radius:20px;overflow:hidden;cursor:pointer;transition:all .35s;box-shadow:0 2px 14px rgba(44,26,20,.06)}
.ac:hover{transform:translateY(-5px);box-shadow:0 20px 54px rgba(44,26,20,.11)}
.ac-iw{overflow:hidden}
.ac img{width:100%;height:195px;object-fit:cover;transition:transform .5s}
.ac:hover img{transform:scale(1.05)}
.ac-body{padding:17px 19px 20px}
.acat{display:inline-block;font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--rose);background:rgba(196,133,106,.1);padding:4px 10px;border-radius:100px;margin-bottom:9px}
.atitle{font-family:var(--display);font-size:19px;font-weight:400;color:var(--plum);line-height:1.35;margin-bottom:7px}
.aexc{font-size:13px;color:var(--muted);line-height:1.65;margin-bottom:11px}
.ameta{font-size:11px;color:#BBB;display:flex;gap:9px}

/* SERVICE */
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(295px,1fr));gap:24px}
.sc-card{background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 4px 22px rgba(44,26,20,.08);transition:all .35s}
.sc-card:hover{transform:translateY(-5px);box-shadow:0 22px 60px rgba(44,26,20,.12)}
.sc-iw{overflow:hidden}
.sc-img{width:100%;height:215px;object-fit:cover;transition:transform .5s}
.sc-card:hover .sc-img{transform:scale(1.05)}
.sc-body{padding:20px 22px 24px}
.sname{font-family:var(--display);font-size:24px;font-weight:400;color:var(--plum);margin-bottom:5px}
.smeta{display:flex;gap:12px;align-items:center;margin-bottom:11px}
.sprice{font-size:17px;font-weight:600;color:var(--rose)}
.sdur{font-size:12px;color:var(--muted)}
.sdesc{font-size:13px;color:var(--muted);line-height:1.7;margin-bottom:13px}
.lpills{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:16px}
.lpill{font-size:11px;background:var(--cream);color:var(--muted);padding:3px 9px;border-radius:100px}

/* CONSULTANT */
.cgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:20px;max-width:700px;margin:0 auto}
.cc{background:rgba(255,255,255,.7);backdrop-filter:blur(20px);border:1px solid var(--border);border-radius:22px;padding:26px 22px;text-align:center;transition:all .35s}
.cc:hover{transform:translateY(-4px);box-shadow:var(--shadow)}
.cc.sel{border-color:var(--rose);background:rgba(196,133,106,.06)}
.cav{width:78px;height:78px;border-radius:50%;object-fit:cover;margin:0 auto 13px;border:3px solid var(--cream);box-shadow:0 4px 18px rgba(196,133,106,.18)}
.cname{font-family:var(--display);font-size:19px;font-weight:400;color:var(--plum);margin-bottom:3px}
.ctitle{font-size:13px;color:var(--muted);margin-bottom:9px}
.ctags{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-bottom:13px}
.ctag{background:rgba(196,133,106,.1);color:var(--rose2);font-size:11px;padding:3px 9px;border-radius:100px}

/* GLASS CARD */
.glass{background:rgba(255,255,255,.55);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.6);border-radius:22px;padding:26px;box-shadow:0 8px 38px rgba(44,26,20,.08)}

/* FORM */
.fg{margin-bottom:15px}
.fl{display:block;font-size:11px;font-weight:600;color:var(--muted);margin-bottom:5px;letter-spacing:.05em;text-transform:uppercase}
.fi{width:100%;padding:11px 15px;border-radius:11px;border:1.5px solid var(--border);background:rgba(255,255,255,.8);font-size:14px;color:var(--plum);transition:border-color .2s,box-shadow .2s}
.fi:focus{border-color:var(--rose);box-shadow:0 0 0 3px rgba(196,133,106,.12)}
.fsel{appearance:none;cursor:pointer}
.fta{resize:vertical;min-height:88px}
.frow{display:grid;grid-template-columns:1fr 1fr;gap:13px}

/* FILTER PILLS */
.fps{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:20px}
.fp{padding:7px 17px;border-radius:100px;font-size:13px;border:1.5px solid var(--border);background:rgba(255,255,255,.7);color:var(--muted);cursor:pointer;transition:all .2s;backdrop-filter:blur(8px)}
.fp:hover{border-color:var(--rose);color:var(--rose)}
.fp.on{background:var(--rose);border-color:var(--rose);color:#fff;box-shadow:0 4px 14px rgba(196,133,106,.28)}

/* SEARCH */
.sw{position:relative}
.si-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);pointer-events:none}
.si{width:100%;padding:11px 15px 11px 41px;border-radius:100px;border:1.5px solid var(--border);background:rgba(255,255,255,.8);font-size:14px;color:var(--plum);transition:all .2s;backdrop-filter:blur(8px)}
.si:focus{border-color:var(--rose);box-shadow:0 0 0 3px rgba(196,133,106,.12);outline:none}

/* CART */
.cart-layout{display:grid;grid-template-columns:1fr 355px;gap:30px}
.ci{display:flex;gap:15px;padding:19px 0;border-bottom:1px solid var(--border)}
.cimg{width:78px;height:78px;border-radius:13px;object-fit:cover;flex-shrink:0}
.qty-c{display:inline-flex;align-items:center;border:1.5px solid var(--border);border-radius:100px;overflow:hidden}
.qbtn{width:31px;height:31px;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--muted);transition:all .15s}
.qbtn:hover{background:var(--cream);color:var(--rose)}
.qnum{width:31px;text-align:center;font-size:14px;font-weight:500}
.os-box{background:linear-gradient(135deg,var(--plum) 0%,var(--plum2) 100%);border-radius:22px;padding:26px;color:var(--ivory);position:sticky;top:86px}
.os-title{font-family:var(--display);font-size:22px;font-weight:300;margin-bottom:20px;font-style:italic}
.os-row{display:flex;justify-content:space-between;font-size:14px;color:rgba(250,247,242,.65);margin-bottom:11px}
.os-total{display:flex;justify-content:space-between;font-size:16px;font-weight:600;color:var(--gold2);padding-top:14px;border-top:1px solid rgba(255,255,255,.1);margin-top:4px}
.cop-row{display:flex;gap:8px;margin-bottom:15px}
.cop-in{flex:1;padding:9px 15px;border-radius:100px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.1);color:var(--ivory);font-size:13px}
.cop-in::placeholder{color:rgba(250,247,242,.38)}
.cop-in:focus{outline:none;border-color:var(--gold)}
.cop-btn{padding:9px 18px;border-radius:100px;border:none;background:var(--gold);color:var(--plum);font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .2s}
.cop-btn:hover{background:var(--gold2)}

/* CHECKOUT STEPS */
.steps{display:flex;align-items:center;margin-bottom:34px}
.sdot{width:29px;height:29px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;transition:all .3s}
.sdot.done{background:var(--sage);color:#fff}
.sdot.act{background:linear-gradient(135deg,var(--rose),var(--rose2));color:#fff;box-shadow:0 4px 14px rgba(196,133,106,.38)}
.sdot.pend{background:var(--cream);color:var(--muted)}
.slabel{font-size:13px;font-weight:500;margin-left:7px}
.slabel.act{color:var(--rose)}
.slabel.pend{color:var(--muted)}
.sline{flex:1;height:1px;background:var(--border);margin:0 9px}

/* PAY OPTION */
.popt{border:1.5px solid var(--border);border-radius:13px;padding:13px 17px;margin-bottom:9px;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:11px}
.popt:hover{border-color:var(--rose);background:rgba(196,133,106,.04)}
.popt.sel{border-color:var(--rose);background:rgba(196,133,106,.06)}
.pradio{width:17px;height:17px;border-radius:50%;border:2px solid var(--border);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s}
.pradio.sel{border-color:var(--rose)}
.pdot{width:7px;height:7px;border-radius:50%;background:var(--rose)}

/* TABS */
.tbar{display:flex;border-bottom:1px solid var(--border);margin-bottom:26px;gap:3px}
.titem{padding:11px 19px;font-size:14px;font-weight:400;color:var(--muted);cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;transition:all .2s}
.titem:hover{color:var(--rose)}
.titem.on{color:var(--rose);border-bottom-color:var(--rose);font-weight:500}

/* DASHBOARD */
.dlayout{display:flex;gap:30px}
.dsidebar{width:215px;flex-shrink:0}
.ducard{background:linear-gradient(135deg,var(--plum),var(--plum2));border-radius:18px;padding:22px;text-align:center;margin-bottom:12px;color:var(--ivory)}
.dav{width:58px;height:58px;border-radius:50%;background:rgba(196,133,106,.28);display:flex;align-items:center;justify-content:center;margin:0 auto 11px;font-family:var(--display);font-size:22px;font-style:italic;color:var(--gold2)}
.dmenu{display:flex;flex-direction:column;gap:3px}
.dmi{padding:10px 14px;border-radius:11px;font-size:13px;cursor:pointer;color:var(--muted);transition:all .2s}
.dmi:hover{background:var(--cream);color:var(--rose)}
.dmi.on{background:rgba(196,133,106,.1);color:var(--rose);font-weight:500}
.ocard{background:#fff;border:1px solid var(--border);border-radius:15px;padding:16px 19px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:flex-start;transition:box-shadow .2s}
.ocard:hover{box-shadow:0 4px 18px rgba(44,26,20,.07)}
.sp{font-size:11px;font-weight:600;padding:3px 11px;border-radius:100px}
.sp-s{background:#FFF3E0;color:#E65100}
.sp-d{background:#E8F5E9;color:#2E7D32}
.sp-sc{background:#E3F2FD;color:#1565C0}

/* ADMIN STATS */
.stat-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:26px}
.stat-card{background:linear-gradient(135deg,var(--plum),var(--plum2));color:var(--ivory);border-radius:16px;padding:18px 20px;position:relative;overflow:hidden}
.stat-card::after{content:'';position:absolute;top:-20px;right:-20px;width:80px;height:80px;border-radius:50%;background:rgba(255,255,255,.05)}
.s-lbl{font-size:11px;color:rgba(250,247,242,.55);margin-bottom:7px}
.s-val{font-family:var(--display);font-size:26px;font-weight:300;color:var(--gold2);margin-bottom:4px}
.s-chg{font-size:11px;color:var(--sage)}

/* FEATURED ARTICLE */
.feat{background:#fff;border-radius:22px;overflow:hidden;display:grid;grid-template-columns:1.3fr 1fr;box-shadow:0 4px 30px rgba(44,26,20,.09);cursor:pointer;margin-bottom:38px;transition:all .35s}
.feat:hover{transform:translateY(-4px);box-shadow:0 16px 58px rgba(44,26,20,.13)}
.feat-iw{overflow:hidden}
.feat-img{width:100%;height:340px;object-fit:cover;transition:transform .5s}
.feat:hover .feat-img{transform:scale(1.04)}
.feat-body{padding:38px 34px;display:flex;flex-direction:column;justify-content:center}
.feat-body h2{font-family:var(--display);font-size:26px;font-weight:300;color:var(--plum);line-height:1.3;margin-bottom:13px}
.feat-body p{font-size:13px;color:var(--muted);line-height:1.78;margin-bottom:16px}

/* STATS ROW (DARK) */
.stats-row{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:44px 0}
.stat-item{text-align:center;padding:30px;border-right:1px solid rgba(250,247,242,.09)}
.stat-item:last-child{border-right:none}
.stat-num{font-family:var(--display);font-size:46px;font-weight:300;color:var(--gold2);font-style:italic}
.stat-lbl{font-size:12px;color:rgba(250,247,242,.45);margin-top:5px;letter-spacing:.07em}

/* PRODUCT DETAIL */
.pd-layout{display:grid;grid-template-columns:1fr 1fr;gap:56px}
.pd-img{border-radius:22px;overflow:hidden;aspect-ratio:1;background:var(--cream)}
.pd-img img{width:100%;height:100%;object-fit:cover}

/* SUCCESS */
.spage{text-align:center;padding:100px 40px}
.sicon{width:88px;height:88px;border-radius:50%;background:linear-gradient(135deg,var(--sage),#6AA668);display:flex;align-items:center;justify-content:center;margin:0 auto 26px;box-shadow:0 8px 30px rgba(139,168,136,.38)}
.stitle{font-family:var(--display);font-size:40px;font-weight:300;font-style:italic;color:var(--plum);margin-bottom:11px}
.ssub{font-size:15px;color:var(--muted);line-height:1.7;max-width:420px;margin:0 auto 34px}

/* EMPTY */
.empty{text-align:center;padding:72px 0}
.empty-e{font-size:52px;margin-bottom:14px}
.empty-t{font-family:var(--display);font-size:22px;font-weight:300;font-style:italic;color:var(--muted);margin-bottom:22px}

/* TOAST */
.toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);background:var(--plum);color:var(--ivory);padding:13px 22px;border-radius:100px;font-size:14px;z-index:9000;display:flex;align-items:center;gap:9px;box-shadow:0 8px 38px rgba(44,26,20,.28);animation:slideUp .3s ease;white-space:nowrap;border:1px solid rgba(196,133,106,.18)}
.tdot{width:7px;height:7px;border-radius:50%;background:var(--rose);flex-shrink:0}

/* PAGE WRAP */
.pw{max-width:1200px;margin:0 auto;padding:100px 60px 60px}
.ptag{display:inline-block;font-size:10px;font-weight:500;letter-spacing:.18em;text-transform:uppercase;color:var(--rose);margin-bottom:10px}
.ph1{font-family:var(--display);font-size:clamp(34px,4vw,50px);font-weight:300;color:var(--plum);margin-bottom:7px;line-height:1.15}
.ph1 em{font-style:italic;color:var(--rose)}
.psub{font-size:15px;color:var(--muted);margin-bottom:34px;line-height:1.65;font-weight:300}

/* WA */
.wa-btn{display:inline-flex;align-items:center;gap:7px;background:rgba(37,211,102,.14);color:#25D366;padding:8px 17px;border-radius:100px;font-size:13px;font-weight:500;border:1px solid rgba(37,211,102,.22);transition:all .2s}
.wa-btn:hover{background:rgba(37,211,102,.24)}

/* FOOTER */
.footer{background:var(--plum);padding:68px 60px 34px}
.fg-grid{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:38px;max-width:1200px;margin:0 auto 44px}
.fl-logo{font-family:var(--display);font-size:28px;font-weight:300;font-style:italic;color:var(--ivory);margin-bottom:12px}
.fl-logo span{color:var(--rose);font-style:normal}
.fl-desc{font-size:13px;line-height:1.8;color:rgba(250,247,242,.38);margin-bottom:18px}
.fl-head{font-size:10px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--ivory);margin-bottom:14px}
.fl-link{font-size:13px;color:rgba(250,247,242,.38);margin-bottom:9px;cursor:pointer;transition:color .2s;display:block}
.fl-link:hover{color:var(--gold)}
.fl-bottom{border-top:1px solid rgba(255,255,255,.06);padding-top:22px;display:flex;justify-content:space-between;font-size:11px;color:rgba(250,247,242,.22);max-width:1200px;margin:0 auto}
`;

if (!document.getElementById("glow-css")) {
  const s = document.createElement("style");
  s.id = "glow-css"; s.textContent = CSS;
  document.head.appendChild(s);
}

/* --- DATA ----------------------------------------------------------------- */
const PRODUCTS = [
  { id:1,  name:"Luminous Glow Serum",      brand:"Glowskin",   cat:"skincare",  concern:["dark spots","hydration"], price:285000, orig:340000, stock:24, rating:4.8, rev:312, img:"https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80", badge:"Bestseller" },
  { id:2,  name:"Matte Velvet Foundation",  brand:"Beauté",     cat:"makeup",    concern:["acne"],                   price:198000, orig:null,   stock:15, rating:4.6, rev:189, img:"https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=500&q=80", badge:null },
  { id:3,  name:"Rose Hip Body Oil",        brand:"PureNature", cat:"body care", concern:["hydration","dark spots"], price:165000, orig:200000, stock:42, rating:4.9, rev:421, img:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500&q=80", badge:"New" },
  { id:4,  name:"Jade Roller Set",          brand:"ZenTools",   cat:"tools",     concern:["hydration"],              price:125000, orig:null,   stock:8,  rating:4.7, rev:95,  img:"https://images.unsplash.com/photo-1601049676869-702ea24cfd58?w=500&q=80", badge:null },
  { id:5,  name:"Niacinamide 10% Serum",   brand:"Glowskin",   cat:"skincare",  concern:["acne","dark spots"],      price:145000, orig:null,   stock:31, rating:4.7, rev:567, img:"https://images.unsplash.com/photo-1612817288484-6f916006741a?w=500&q=80", badge:"Popular" },
  { id:6,  name:"Lip Plumping Gloss",      brand:"Beauté",     cat:"makeup",    concern:[],                         price:89000,  orig:110000, stock:19, rating:4.5, rev:203, img:"https://images.unsplash.com/photo-1586495777744-4e6232bf2994?w=500&q=80", badge:null },
  { id:7,  name:"Centella Calming Toner",  brand:"PureNature", cat:"skincare",  concern:["hydration","acne"],       price:175000, orig:null,   stock:0,  rating:4.9, rev:388, img:"https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80", badge:"Sold Out" },
  { id:8,  name:"Gua Sha Rose Quartz",     brand:"ZenTools",   cat:"tools",     concern:[],                         price:95000,  orig:120000, stock:14, rating:4.6, rev:77,  img:"https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=500&q=80", badge:null },
  { id:9,  name:"Hyaluronic Acid Cream",   brand:"Glowskin",   cat:"skincare",  concern:["hydration"],              price:220000, orig:null,   stock:27, rating:4.8, rev:445, img:"https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=500&q=80", badge:null },
  { id:10, name:"Brightening Eye Cream",   brand:"PureNature", cat:"skincare",  concern:["dark spots","hydration"], price:255000, orig:290000, stock:11, rating:4.7, rev:167, img:"https://images.unsplash.com/photo-1631814580164-d9e72fdb3f32?w=500&q=80", badge:null },
  { id:11, name:"Exfoliating Body Scrub",  brand:"PureNature", cat:"body care", concern:["dark spots"],             price:135000, orig:null,   stock:33, rating:4.5, rev:214, img:"https://images.unsplash.com/photo-1614159636577-d3a2f69a6b4b?w=500&q=80", badge:null },
  { id:12, name:"SPF 50 Daily Sunscreen",  brand:"Glowskin",   cat:"skincare",  concern:["acne","dark spots"],      price:155000, orig:185000, stock:38, rating:4.9, rev:612, img:"https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500&q=80", badge:"Bestseller" },
];
const ARTICLES = [
  { id:1, title:"Panduan Lengkap Skincare Routine untuk Pemula", cat:"Skincare Routine", author:"dr. Ayasha Putri", date:"12 Apr 2025", time:"8 min", img:"https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80", excerpt:"Memulai rutinitas perawatan kulit bisa terasa membingungkan. Berikut panduan step-by-step yang mudah diikuti sehari-hari." },
  { id:2, title:"Niacinamide vs Vitamin C: Mana yang Cocok?",    cat:"Ingredients Guide", author:"Rania Sari",     date:"5 Apr 2025",  time:"6 min", img:"https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80", excerpt:"Dua bahan aktif terpopuler yang sering membingungkan. Simak perbedaan dan cara menggunakannya bersama." },
  { id:3, title:"Review Jujur: 5 Sunscreen Lokal Terbaik 2025",  cat:"Product Reviews",  author:"Mia Kusuma",     date:"28 Mar 2025", time:"10 min",img:"https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800&q=80", excerpt:"Kami mencoba 5 sunscreen lokal selama 30 hari. Inilah hasil review jujur kami tanpa sponsor." },
  { id:4, title:"Merawat Kulit Berminyak di Iklim Tropis",        cat:"Beauty Tips",      author:"dr. Ayasha Putri",date:"20 Mar 2025", time:"7 min", img:"https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80", excerpt:"Tinggal di daerah panas dan lembap punya tantangan tersendiri untuk kulit berminyak." },
];
const SERVICES = [
  { id:1, name:"Facial Treatment",  duration:"90 menit",  price:350000, desc:"Deep cleansing facial dengan teknologi ultrasonic untuk kulit bersih, cerah, dan lembap secara instan.", img:"https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=700&q=80", locs:["Jakarta Selatan","Jakarta Pusat","Home Service"] },
  { id:2, name:"Chemical Peel",     duration:"60 menit",  price:480000, desc:"Eksfoliasi mendalam dengan asam glikolat dan salisilat untuk kulit lebih mulus, cerah, dan merata.", img:"https://images.unsplash.com/photo-1611186871525-57b8b2d16fb5?w=700&q=80", locs:["Jakarta Selatan","Jakarta Pusat"] },
  { id:3, name:"Eyelash Extension", duration:"120 menit", price:250000, desc:"Volume lashes dengan bulu sintetis berkualitas tinggi, tahan hingga 3-4 minggu dengan perawatan rutin.", img:"https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=700&q=80", locs:["Jakarta Selatan","Home Service"] },
];
const CONSULTANTS = [
  { id:1, name:"dr. Ayasha Putri",   title:"Dermatologist",               spec:["acne","anti-aging","sensitive skin"],         rating:4.9, rev:234, exp:"8 tahun", avail:true, img:"https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&q=80" },
  { id:2, name:"Rania Sari, S.Farm", title:"Pharmacist & Skincare Expert", spec:["ingredients","routine building","product rec."], rating:4.8, rev:187, exp:"5 tahun", avail:true, img:"https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80" },
];

/* --- HELPERS -------------------------------------------------------------- */
const fmt = n => "Rp " + n.toLocaleString("id-ID");

const Stars = ({ r, sz=13 }) => (
  <span style={{display:"inline-flex",gap:2}}>
    {[1,2,3,4,5].map(i=>(
      <svg key={i} width={sz} height={sz} viewBox="0 0 24 24" fill={i<=Math.round(r)?"#C9A96E":"#E8DDD4"}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ))}
  </span>
);

const I = ({ n, s=18, c="currentColor" }) => {
  const p = {
    cart:  <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
    heart: <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
    heartF:<svg width={s} height={s} fill={c} stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
    check: <svg width={s} height={s} fill="none" stroke={c} strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>,
    trash: <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
    search:<svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    user:  <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    back:  <svg width={s} height={s} fill="none" stroke={c} strokeWidth="2" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    chevR: <svg width={s} height={s} fill="none" stroke={c} strokeWidth="2" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>,
    plus:  <svg width={s} height={s} fill="none" stroke={c} strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    minus: <svg width={s} height={s} fill="none" stroke={c} strokeWidth="2" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    spark: <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/></svg>,
    wa:    <svg width={s} height={s} fill={c} viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>,
    bar:   <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    grid:  <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    edit:  <svg width={s} height={s} fill="none" stroke={c} strokeWidth="1.7" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  };
  return p[n] || null;
};

const bc = b => ({Bestseller:"bb",New:"bn",Popular:"bp","Sold Out":"bs"})[b]||"bb";

/* --- CURSOR --------------------------------------------------------------- */
function Cursor() {
  const dot = useRef(null); const ring = useRef(null);
  useEffect(() => {
    const mv = e => {
      if (dot.current)  { dot.current.style.left=e.clientX+"px"; dot.current.style.top=e.clientY+"px"; }
      if (ring.current) { ring.current.style.left=e.clientX+"px"; ring.current.style.top=e.clientY+"px"; }
    };
    window.addEventListener("mousemove", mv);
    return () => window.removeEventListener("mousemove", mv);
  }, []);
  return (<><div id="glow-cursor-dot" ref={dot}/><div id="glow-cursor-ring" ref={ring}/></>);
}

/* --- REVEAL HOOK ---------------------------------------------------------- */
function useReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll(".rev").forEach(el => obs.observe(el));
    return () => obs.disconnect();
  });
}

/* --- SCROLL NAV ----------------------------------------------------------- */
function useScrolled() {
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const h = () => setSc(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return sc;
}

/* --- PRODUCT CARD --------------------------------------------------------- */
function PC({ p, onAdd, wishlist, onWish, onView }) {
  const inW = wishlist.includes(p.id);
  return (
    <div className="pc" onClick={()=>onView(p)}>
      <div className="pc-img">
        <img src={p.img} alt={p.name} loading="lazy"/>
        {p.badge && <span className={`pbadge ${bc(p.badge)}`}>{p.badge}</span>}
        <button className={`wbtn${inW?" active":""}`} onClick={e=>{e.stopPropagation();onWish(p.id);}}>
          <I n={inW?"heartF":"heart"} s={15} c={inW?"#C4856A":"#AAA"}/>
        </button>
      </div>
      <div className="pinfo">
        <div className="pbrand">{p.brand}</div>
        <div className="pname">{p.name}</div>
        <div style={{marginBottom:10}}><Stars r={p.rating}/> <span style={{fontSize:11,color:"#BBB",marginLeft:4}}>({p.rev})</span></div>
        <div className="pbot">
          <div>
            <div className="pprice">{fmt(p.price)}</div>
            {p.orig && <div className="porig">{fmt(p.orig)}</div>}
          </div>
          {p.stock>0
            ? <button className="addbtn" onClick={e=>{e.stopPropagation();onAdd(p);}}><I n="cart" s={12} c="#fff"/> Tambah</button>
            : <span style={{fontSize:11,color:"#CCC"}}>Habis</span>
          }
        </div>
      </div>
    </div>
  );
}

/* --- NAV ------------------------------------------------------------------ */
function Nav({ page, nav, cc }) {
  const sc = useScrolled();
  return (
    <nav className={`nav${sc?" sc":""}`}>
      <div className="nav-logo" onClick={()=>nav("home")}>glow<span>.</span>id</div>
      <div className="nav-links">
        {[["home","Beranda"],["shop","Produk"],["services","Layanan"],["articles","Artikel"],["consult","Konsultasi"]].map(([id,lbl])=>(
          <div key={id} className={`nav-link${page===id?" act":""}`} onClick={()=>nav(id)}>{lbl}</div>
        ))}
      </div>
      <div className="nav-actions">
        <button className="nav-btn" onClick={()=>nav("dashboard")}><I n="user" s={18} c="#7A6055"/></button>
        <button className="nav-btn" onClick={()=>nav("cart")} style={{position:"relative"}}>
          <I n="cart" s={18} c="#7A6055"/>
          {cc>0 && <span className="cbadge">{cc}</span>}
        </button>
        <button className="nav-btn" onClick={()=>nav("admin")} style={{fontSize:15,fontWeight:600,color:"#7A6055"}}>⚙</button>
      </div>
    </nav>
  );
}

/* --- MARQUEE -------------------------------------------------------------- */
function Marquee() {
  const items = ["Skincare Terpilih","Konsultasi Dokter","Home Service","Bahan Aktif Premium","Cruelty Free","Dermatologist Tested","100% Authentic","Free Ongkir"];
  const d = [...items,...items];
  return (
    <div className="mq-track">
      <div className="mq-inner">
        {d.map((t,i)=><span key={i} className="mq-item">{t}<span className="mq-dot"/></span>)}
      </div>
    </div>
  );
}

/* --- HOME ----------------------------------------------------------------- */
function Home({ nav, onAdd, wishlist, onWish, onView }) {
  useReveal();
  const top = PRODUCTS.filter(p=>p.badge==="Bestseller"||p.badge==="Popular").slice(0,4);
  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="hblob hb1"/><div className="hblob hb2"/><div className="hblob hb3"/>
        <div className="hero-inner">
          <div className="hero-tag"><I n="spark" s={11} c="#A85F47"/> Skincare & Beauty</div>
          <h1 className="hero-h1">Kulit <em>Sehat</em>,<br/><strong>Kamu Bersinar</strong></h1>
          <p className="hero-sub">Produk skincare terpilih, konsultasi dokter kulit, dan layanan kecantikan premium - semua dalam satu platform.</p>
          <div className="hero-ctas">
            <button className="btn-hp" onClick={()=>nav("shop")}>Belanja Sekarang</button>
            <button className="btn-ho" onClick={()=>nav("consult")}>Konsultasi Gratis</button>
          </div>
        </div>
        <div className="hero-scroll"><span>Scroll</span><div className="hero-scroll-line"/></div>
      </section>

      <Marquee/>

      {/* CATEGORIES */}
      <section className="sec">
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <div className="rev sec-row">
            <div><div className="sec-tag">Eksplorasi</div><div className="sec-title">Pilih <em>Kategori</em></div><div className="sec-sub">Temukan produk sesuai kebutuhan dan jenis kulitmu</div></div>
            <button className="btn-g" onClick={()=>nav("shop")}>Lihat Semua <I n="chevR" s={13} c="currentColor"/></button>
          </div>
          <div className="cat-grid">
            {[["Skincare","✨",6],["Makeup","💄",3],["Body Care","🌿",2],["Tools","🪨",2]].map(([nm,ic,cnt],i)=>(
              <div key={nm} className={`cat-card rev rd${i+1}`} onClick={()=>nav("shop")}>
                <span className="cat-emoji">{ic}</span>
                <div className="cat-name">{nm}</div>
                <div className="cat-count">{cnt} produk</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="sec sec-cream">
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <div className="rev sec-row">
            <div><div className="sec-tag">Terpopuler</div><div className="sec-title">Produk <em>Favorit</em></div><div className="sec-sub">Dipilih oleh ribuan pelanggan setia kami</div></div>
            <button className="btn-g" onClick={()=>nav("shop")}>Lihat Semua <I n="chevR" s={13} c="currentColor"/></button>
          </div>
          <div className="pgrid">
            {top.map((p,i)=><div key={p.id} className={`rev rd${i+1}`}><PC p={p} onAdd={onAdd} wishlist={wishlist} onWish={onWish} onView={onView}/></div>)}
          </div>
        </div>
      </section>

      {/* DARK STATS */}
      <section className="sec sec-dark" style={{padding:"76px 60px"}}>
        <div style={{maxWidth:1200,margin:"0 auto",textAlign:"center"}}>
          <div className="rev"><div className="sec-tag sec-tag-g">Kepercayaan</div><div className="sec-title sec-title-w">Angka yang <em>Berbicara</em></div></div>
          <div className="stats-row rev">
            {[["50K+","Pelanggan Aktif"],["4.9★","Rating Rata-rata"],["200+","Produk Terpilih"]].map(([num,lbl])=>(
              <div key={lbl} className="stat-item"><div className="stat-num">{num}</div><div className="stat-lbl">{lbl}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES BANNER */}
      <section className="sec">
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <div className="rev" style={{background:"linear-gradient(135deg,#2C1A14 0%,#4A2E24 100%)",borderRadius:26,padding:"56px 52px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:24,overflow:"hidden",position:"relative"}}>
            <div style={{position:"absolute",top:-40,right:80,width:180,height:180,borderRadius:"50%",background:"rgba(196,133,106,.1)"}}/>
            <div style={{position:"absolute",bottom:-50,right:-40,width:260,height:260,borderRadius:"50%",background:"rgba(201,169,110,.07)"}}/>
            <div style={{position:"relative"}}>
              <div className="sec-tag sec-tag-g" style={{marginBottom:13}}>Layanan Premium</div>
              <div style={{fontFamily:"var(--display)",fontSize:"clamp(26px,4vw,42px)",fontWeight:300,color:"var(--ivory)",lineHeight:1.2,marginBottom:12}}>Kecantikan<br/><em style={{fontStyle:"italic",color:"var(--gold)"}}>di Ujung Jari</em></div>
              <div style={{fontSize:14,color:"rgba(250,247,242,.55)",lineHeight:1.75,maxWidth:370}}>Facial treatment, chemical peel, eyelash extension - tersedia di klinik pilihan maupun home service.</div>
            </div>
            <button className="btn-hp" onClick={()=>nav("services")} style={{position:"relative"}}>Pesan Sekarang</button>
          </div>
        </div>
      </section>

      {/* ARTICLES */}
      <section className="sec sec-cream">
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <div className="rev sec-row">
            <div><div className="sec-tag">Editorial</div><div className="sec-title">Artikel <em>Terkini</em></div><div className="sec-sub">Tips dan panduan dari para ahli kecantikan terpercaya</div></div>
            <button className="btn-g" onClick={()=>nav("articles")}>Lihat Semua <I n="chevR" s={13} c="currentColor"/></button>
          </div>
          <div className="agrid">
            {ARTICLES.slice(0,3).map((a,i)=>(
              <div key={a.id} className={`ac rev rd${i+1}`} onClick={()=>nav("articles")}>
                <div className="ac-iw"><img src={a.img} alt={a.title} loading="lazy"/></div>
                <div className="ac-body">
                  <span className="acat">{a.cat}</span>
                  <div className="atitle">{a.title}</div>
                  <div className="aexc">{a.excerpt}</div>
                  <div className="ameta"><span>{a.author}</span><span>·</span><span>{a.time} baca</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONSULTANTS */}
      <section className="sec">
        <div style={{maxWidth:1200,margin:"0 auto",textAlign:"center"}}>
          <div className="rev" style={{marginBottom:38}}><div className="sec-tag">Tim Ahli</div><div className="sec-title">Konsultan <em>Kami</em></div><div className="sec-sub" style={{margin:"0 auto"}}>Konsultasi langsung dengan dermatologis dan ahli skincare berpengalaman</div></div>
          <div className="cgrid">
            {CONSULTANTS.map((c,i)=>(
              <div key={c.id} className={`cc rev rd${i+1}`}>
                <img className="cav" src={c.img} alt={c.name}/>
                <div className="cname">{c.name}</div>
                <div className="ctitle">{c.title} · {c.exp}</div>
                <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:6,marginBottom:9}}><Stars r={c.rating}/><span style={{fontSize:11,color:"#BBB"}}>{c.rating} ({c.rev})</span></div>
                <div className="ctags">{c.spec.map(s=><span key={s} className="ctag">{s}</span>)}</div>
                <div style={{fontSize:11,marginBottom:15,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
                  <span style={{width:7,height:7,borderRadius:"50%",background:c.avail?"#8BA888":"#CCC",display:"inline-block"}}/>
                  <span style={{color:c.avail?"#8BA888":"#CCC"}}>{c.avail?"Tersedia hari ini":"Tidak tersedia"}</span>
                </div>
                <button className="btn-p" style={{width:"100%"}} onClick={()=>nav("consult")}>Konsultasi Sekarang</button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* --- SHOP ----------------------------------------------------------------- */
function Shop({ onAdd, wishlist, onWish, onView }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("popular");
  const [concern, setConcern] = useState("all");
  useReveal();

  let f = PRODUCTS.filter(p => {
    if (cat!=="all" && p.cat!==cat) return false;
    if (concern!=="all" && !p.concern.includes(concern)) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.brand.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  if (sort==="price-low") f=[...f].sort((a,b)=>a.price-b.price);
  else if (sort==="price-high") f=[...f].sort((a,b)=>b.price-a.price);
  else if (sort==="rating") f=[...f].sort((a,b)=>b.rating-a.rating);
  else f=[...f].sort((a,b)=>b.rev-a.rev);

  return (
    <div className="pw">
      <div className="rev"><div className="ptag">Koleksi</div><h1 className="ph1">Semua <em>Produk</em></h1><p className="psub">{f.length} produk ditemukan untuk kamu</p></div>
      <div style={{display:"flex",gap:11,marginBottom:20,flexWrap:"wrap"}} className="rev">
        <div className="sw" style={{flex:1,minWidth:200}}>
          <span className="si-icon"><I n="search" s={15} c="#CCC"/></span>
          <input className="si" placeholder="Cari produk atau brand…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <select className="fi fsel" value={sort} onChange={e=>setSort(e.target.value)} style={{width:"auto",padding:"11px 40px 11px 16px",borderRadius:100,backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none' stroke='%237A6055' stroke-width='1.5'%3E%3Cpath d='M1 1l4 4 4-4'/%3E%3C/svg%3E")`,backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center"}}>
          <option value="popular">Terpopuler</option>
          <option value="rating">Rating Tertinggi</option>
          <option value="price-low">Harga Termurah</option>
          <option value="price-high">Harga Termahal</option>
        </select>
      </div>
      <div className="fps rev">
        {["all","skincare","makeup","body care","tools"].map(c=>(
          <span key={c} className={`fp${cat===c?" on":""}`} onClick={()=>setCat(c)}>{c==="all"?"Semua":c}</span>
        ))}
      </div>
      <div style={{display:"flex",gap:7,marginBottom:30,flexWrap:"wrap",alignItems:"center"}} className="rev">
        <span style={{fontSize:12,color:"var(--muted)"}}>Masalah kulit:</span>
        {["all","acne","dark spots","hydration"].map(c=>(
          <span key={c} className={`fp${concern===c?" on":""}`} onClick={()=>setConcern(c)} style={{fontSize:12,padding:"5px 13px"}}>{c==="all"?"Semua":c}</span>
        ))}
      </div>
      <div className="pgrid">
        {f.map(p=><div key={p.id} className="rev"><PC p={p} onAdd={onAdd} wishlist={wishlist} onWish={onWish} onView={onView}/></div>)}
      </div>
      {f.length===0 && <div className="empty"><div className="empty-e">🔍</div><div className="empty-t">Produk tidak ditemukan</div></div>}
    </div>
  );
}

/* --- PRODUCT DETAIL ------------------------------------------------------- */
function PDetail({ product, onAdd, wishlist, onWish, onBack }) {
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("desc");
  useReveal();
  const inW = wishlist.includes(product.id);
  const tc = {
    desc:        <p style={{fontSize:14,color:"var(--muted)",lineHeight:1.88}}>Produk {product.name} diformulasikan untuk mengatasi masalah kulit sehari-hari. Bebas paraben, sulfat, dan pewangi buatan. Cocok untuk pemakaian pagi dan malam. Diuji secara dermatologis dan aman untuk kulit sensitif.</p>,
    ingredients: <p style={{fontSize:13,color:"var(--muted)",lineHeight:2.05}}>Aqua, Niacinamide, Zinc PCA, Hyaluronic Acid, Panthenol, Allantoin, Sodium Hyaluronate, Centella Asiatica Extract, Aloe Barbadensis Leaf Juice, Tocopherol, Glycerin, Carbomer, Triethanolamine.</p>,
    howto:       <ol style={{fontSize:14,color:"var(--muted)",lineHeight:2.3,paddingLeft:18}}><li>Bersihkan wajah terlebih dahulu</li><li>Tuangkan 2-3 tetes ke telapak tangan</li><li>Oleskan merata ke wajah dan leher</li><li>Tepuk perlahan hingga meresap sempurna</li><li>Lanjutkan dengan moisturizer dan sunscreen</li></ol>,
    reviews: <div>{[{u:"Karina S.",r:5,t:"Cocok banget! Pori-pori lebih kecil setelah 2 minggu.",d:"15 Mar 2025"},{u:"Dewi R.",r:4,t:"Teksturnya ringan dan cepat meresap. Kulit jadi lebih cerah.",d:"2 Mar 2025"}].map((rv,i)=>(
      <div key={i} style={{borderBottom:"1px solid var(--border)",paddingBottom:15,marginBottom:15}}>
        <div style={{display:"flex",gap:9,marginBottom:6}}>
          <div style={{width:33,height:33,borderRadius:"50%",background:"var(--cream)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"var(--display)",fontSize:15,color:"var(--rose)"}}>{rv.u[0]}</div>
          <div><div style={{fontSize:13,fontWeight:500,color:"var(--plum)"}}>{rv.u}</div><div style={{display:"flex",gap:5,alignItems:"center"}}><Stars r={rv.r} sz={11}/><span style={{fontSize:10,color:"#CCC",marginLeft:4}}>{rv.d}</span></div></div>
        </div>
        <p style={{fontSize:13,color:"var(--muted)",lineHeight:1.7,margin:0}}>{rv.t}</p>
      </div>
    ))}</div>,
  };
  return (
    <div className="pw">
      <button className="btn-back" onClick={onBack}><I n="back" s={14} c="var(--rose)"/> Kembali ke Produk</button>
      <div className="pd-layout rev">
        <div className="pd-img"><img src={product.img} alt={product.name} style={{width:"100%",height:"100%",objectFit:"cover"}}/></div>
        <div style={{display:"flex",flexDirection:"column",justifyContent:"center"}}>
          <div style={{fontSize:10,fontWeight:600,letterSpacing:"0.1em",textTransform:"uppercase",color:"var(--muted)",marginBottom:7}}>{product.brand} · {product.cat}</div>
          <h1 style={{fontFamily:"var(--display)",fontSize:36,fontWeight:300,color:"var(--plum)",marginBottom:13,lineHeight:1.15}}>{product.name}</h1>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:18}}><Stars r={product.rating} sz={15}/><span style={{fontSize:12,color:"#BBB"}}>{product.rating} ({product.rev} ulasan)</span></div>
          <div style={{marginBottom:20}}>
            <span style={{fontFamily:"var(--display)",fontSize:34,fontWeight:400,color:"var(--plum)"}}>{fmt(product.price)}</span>
            {product.orig && <span style={{fontSize:15,color:"#CCC",textDecoration:"line-through",marginLeft:11}}>{fmt(product.orig)}</span>}
          </div>
          <div style={{background:product.stock>0?"rgba(139,168,136,.12)":"#F5F5F5",color:product.stock>0?"#4A7A48":"#AAA",padding:"7px 15px",borderRadius:100,fontSize:12,display:"inline-block",marginBottom:24}}>
            {product.stock>0?`✓ Stok tersedia (${product.stock} pcs)`:"✕ Stok habis"}
          </div>
          {product.stock>0 && <>
            <div style={{display:"flex",alignItems:"center",gap:13,marginBottom:19}}>
              <span style={{fontSize:13,color:"var(--muted)"}}>Jumlah:</span>
              <div className="qty-c">
                <button className="qbtn" onClick={()=>setQty(q=>Math.max(1,q-1))}><I n="minus" s={13}/></button>
                <span className="qnum">{qty}</span>
                <button className="qbtn" onClick={()=>setQty(q=>Math.min(product.stock,q+1))}><I n="plus" s={13}/></button>
              </div>
            </div>
            <div style={{display:"flex",gap:11}}>
              <button className="btn-p" style={{flex:1}} onClick={()=>onAdd(product,qty)}><I n="cart" s={15} c="#fff"/> Tambah ke Keranjang</button>
              <button onClick={()=>onWish(product.id)} style={{width:46,borderRadius:"50%",border:"1.5px solid",borderColor:inW?"var(--rose)":"var(--border)",background:inW?"rgba(196,133,106,.08)":"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <I n={inW?"heartF":"heart"} s={17} c={inW?"var(--rose)":"#999"}/>
              </button>
            </div>
          </>}
        </div>
      </div>
      <div style={{marginTop:48}} className="rev">
        <div className="tbar">{[["desc","Deskripsi"],["ingredients","Bahan Aktif"],["howto","Cara Pakai"],["reviews","Ulasan"]].map(([id,lbl])=>(
          <div key={id} className={`titem${tab===id?" on":""}`} onClick={()=>setTab(id)}>{lbl}</div>
        ))}</div>
        <div style={{maxWidth:580}}>{tc[tab]}</div>
      </div>
    </div>
  );
}

/* --- CART ----------------------------------------------------------------- */
function Cart({ cart, onUpdate, onRemove, nav }) {
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(false);
  const [err, setErr] = useState("");
  useReveal();
  const sub = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const disc = applied ? Math.round(sub*.1) : 0;
  const total = sub-disc+25000;

  return (
    <div className="pw">
      <div className="rev"><div className="ptag">Keranjang</div><h1 className="ph1"><em>Keranjang</em> Belanja</h1></div>
      {cart.length===0
        ? <div className="empty rev"><div className="empty-e">🛒</div><div className="empty-t">Keranjangmu masih kosong</div><button className="btn-p" onClick={()=>nav("shop")}>Mulai Belanja</button></div>
        : <div className="cart-layout">
            <div className="rev">
              {cart.map(item=>(
                <div key={item.id} className="ci">
                  <img className="cimg" src={item.img} alt={item.name} loading="lazy"/>
                  <div style={{flex:1}}>
                    <div style={{fontSize:10,color:"var(--muted)",fontWeight:600,textTransform:"uppercase",letterSpacing:".08em",marginBottom:3}}>{item.brand}</div>
                    <div style={{fontFamily:"var(--display)",fontSize:18,color:"var(--plum)",marginBottom:9}}>{item.name}</div>
                    <div style={{display:"flex",alignItems:"center",gap:11}}>
                      <div className="qty-c">
                        <button className="qbtn" onClick={()=>onUpdate(item.id,item.qty-1)}><I n="minus" s={12}/></button>
                        <span className="qnum">{item.qty}</span>
                        <button className="qbtn" onClick={()=>onUpdate(item.id,item.qty+1)}><I n="plus" s={12}/></button>
                      </div>
                      <span style={{fontSize:15,fontWeight:600,color:"var(--plum)"}}>{fmt(item.price*item.qty)}</span>
                    </div>
                  </div>
                  <button onClick={()=>onRemove(item.id)} style={{background:"none",border:"none",cursor:"pointer",padding:3,color:"#CCC"}}><I n="trash" s={15} c="#CCC"/></button>
                </div>
              ))}
            </div>
            <div className="os-box rev">
              <div className="os-title">Ringkasan Pesanan</div>
              <div className="cop-row">
                <input className="cop-in" placeholder="Kode promo (GLOW10)" value={coupon} onChange={e=>setCoupon(e.target.value)}/>
                <button className="cop-btn" onClick={()=>{if(coupon.toUpperCase()==="GLOW10"){setApplied(true);setErr("");}else{setApplied(false);setErr("Kode tidak valid");}}}>Pakai</button>
              </div>
              {applied && <div style={{background:"rgba(139,168,136,.15)",color:"#6AA668",fontSize:12,padding:"5px 13px",borderRadius:100,marginBottom:14}}>✓ Diskon 10% berhasil diterapkan</div>}
              {err && <div style={{background:"rgba(255,100,0,.1)",color:"#E65100",fontSize:12,padding:"5px 13px",borderRadius:100,marginBottom:14}}>{err}</div>}
              <div className="os-row"><span>Subtotal</span><span style={{color:"var(--ivory)"}}>{fmt(sub)}</span></div>
              <div className="os-row"><span>Diskon</span><span style={{color:applied?"#8BA888":"rgba(250,247,242,.35)"}}>{applied?`-${fmt(disc)}`:"-"}</span></div>
              <div className="os-row"><span>Ongkos Kirim</span><span style={{color:"var(--ivory)"}}>Rp 25.000</span></div>
              <div className="os-total"><span>Total</span><span>{fmt(total)}</span></div>
              <button className="btn-hp" style={{width:"100%",marginTop:20}} onClick={()=>nav("checkout")}>Checkout →</button>
              <div style={{textAlign:"center",marginTop:13}}>
                <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="wa-btn"><I n="wa" s={14} c="#25D366"/> Butuh bantuan?</a>
              </div>
            </div>
          </div>
      }
    </div>
  );
}

/* --- CHECKOUT ------------------------------------------------------------- */
function Checkout({ cart, nav }) {
  const [step, setStep] = useState(1);
  const [pay, setPay] = useState("transfer");
  const [done, setDone] = useState(false);
  useReveal();
  const total = cart.reduce((s,i)=>s+i.price*i.qty,0)+25000;

  if (done) return (
    <div className="spage rev">
      <div className="sicon"><I n="check" s={36} c="#fff"/></div>
      <div className="stitle">Pesanan Berhasil!</div>
      <p className="ssub">No. pesanan: <strong>#GLW-{Math.floor(Math.random()*90000+10000)}</strong><br/>Konfirmasi dikirim ke email kamu. Lacak di dashboard.</p>
      <button className="btn-p" onClick={()=>nav("home")}>Kembali ke Beranda</button>
    </div>
  );

  const sl = s => step>s?"done":step===s?"act":"pend";
  return (
    <div className="pw" style={{maxWidth:820}}>
      <div className="rev"><div className="ptag">Checkout</div><h1 className="ph1"><em>Checkout</em></h1></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 240px",gap:28}}>
        <div className="rev">
          <div className="steps">
            {["Alamat","Pengiriman","Pembayaran"].map((s,i)=>(
              <div key={s} style={{display:"flex",alignItems:"center",flex:i<2?1:"auto"}}>
                <div style={{display:"flex",alignItems:"center"}}>
                  <div className={`sdot ${sl(i+1)}`}>{step>i+1?<I n="check" s={12} c="#fff"/>:i+1}</div>
                  <div className={`slabel ${sl(i+1)}`}>{s}</div>
                </div>
                {i<2 && <div className="sline"/>}
              </div>
            ))}
          </div>
          {step===1 && <>
            {[["Nama Lengkap","Karina Dewi"],["No. WhatsApp","081234567890"],["Alamat Lengkap","Jl. Kemang Raya No. 12"],["Kota","Jakarta Selatan"],["Kode Pos","12730"]].map(([l,ph])=>(
              <div key={l} className="fg"><label className="fl">{l}</label><input className="fi" placeholder={ph}/></div>
            ))}
            <button className="btn-p" style={{marginTop:8}} onClick={()=>setStep(2)}>Lanjut ke Pengiriman →</button>
          </>}
          {step===2 && <>
            {[["JNE Regular","2-3 hari",15000],["JNE YES","1 hari",25000],["SiCepat BEST","1-2 hari",18000]].map(([nm,t,pr])=>(
              <div key={nm} style={{border:"1.5px solid var(--border)",borderRadius:13,padding:"13px 17px",marginBottom:9,cursor:"pointer",transition:"all .2s"}} onMouseEnter={e=>e.currentTarget.style.borderColor="var(--rose)"} onMouseLeave={e=>e.currentTarget.style.borderColor="var(--border)"}>
                <div style={{display:"flex",justifyContent:"space-between"}}>
                  <div><div style={{fontWeight:500,color:"var(--plum)",marginBottom:2}}>{nm}</div><div style={{fontSize:12,color:"var(--muted)"}}>{t} kerja</div></div>
                  <div style={{fontWeight:600,color:"var(--rose)"}}>{fmt(pr)}</div>
                </div>
              </div>
            ))}
            <button className="btn-p" style={{width:"100%",marginTop:7}} onClick={()=>setStep(3)}>Lanjut ke Pembayaran →</button>
          </>}
          {step===3 && <>
            {[["transfer","Transfer Bank"],["qris","QRIS"],["cod","Bayar di Tempat (COD)"],["card","Kartu Kredit/Debit"]].map(([v,lbl])=>(
              <div key={v} className={`popt${pay===v?" sel":""}`} onClick={()=>setPay(v)}>
                <div className={`pradio${pay===v?" sel":""}`}>{pay===v&&<div className="pdot"/>}</div>
                <span style={{fontSize:14,color:"var(--plum)"}}>{lbl}</span>
              </div>
            ))}
            <button className="btn-p" style={{width:"100%",marginTop:9}} onClick={()=>setDone(true)}>Bayar {fmt(total)}</button>
          </>}
        </div>
        <div className="glass rev" style={{height:"fit-content",position:"sticky",top:86,padding:20}}>
          <div style={{fontFamily:"var(--display)",fontSize:16,fontStyle:"italic",color:"var(--plum)",marginBottom:13}}>Pesanan ({cart.length})</div>
          {cart.map(i=>(
            <div key={i.id} style={{display:"flex",gap:8,marginBottom:9}}>
              <img src={i.img} alt={i.name} style={{width:42,height:42,borderRadius:9,objectFit:"cover"}}/>
              <div><div style={{fontSize:12,fontWeight:500,color:"var(--plum)",lineHeight:1.3}}>{i.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>x{i.qty} · {fmt(i.price*i.qty)}</div></div>
            </div>
          ))}
          <div style={{borderTop:"1px solid var(--border)",paddingTop:11,display:"flex",justifyContent:"space-between",fontWeight:600,color:"var(--plum)"}}>
            <span>Total</span><span>{fmt(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --- ARTICLES ------------------------------------------------------------- */
function Articles({ nav }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("all");
  useReveal();
  const f = ARTICLES.filter(a => {
    if (cat!=="all" && a.cat!==cat) return false;
    if (search && !a.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  return (
    <div className="pw">
      <div className="rev"><div className="ptag">Editorial</div><h1 className="ph1">Artikel <em>& Blog</em></h1><p className="psub">Tips, panduan, dan inspirasi dari para ahli kecantikan</p></div>
      <div style={{display:"flex",gap:11,marginBottom:18,flexWrap:"wrap"}} className="rev">
        <div className="sw" style={{maxWidth:340,flex:1}}>
          <span className="si-icon"><I n="search" s={15} c="#CCC"/></span>
          <input className="si" placeholder="Cari artikel…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
      </div>
      <div className="fps rev">
        {["all","Skincare Routine","Ingredients Guide","Product Reviews","Beauty Tips"].map(c=>(
          <span key={c} className={`fp${cat===c?" on":""}`} onClick={()=>setCat(c)}>{c==="all"?"Semua":c}</span>
        ))}
      </div>
      {cat==="all"&&!search&&f.length>0 && (
        <div className="feat rev" onClick={()=>nav("articles")}>
          <div className="feat-iw"><img className="feat-img" src={f[0].img} alt={f[0].title} loading="lazy"/></div>
          <div className="feat-body">
            <span className="acat">{f[0].cat}</span>
            <h2>{f[0].title}</h2>
            <p>{f[0].excerpt}</p>
            <div className="ameta"><span>{f[0].author}</span><span>·</span><span>{f[0].date}</span><span>·</span><span>{f[0].time} baca</span></div>
          </div>
        </div>
      )}
      <div className="agrid">
        {f.slice(cat==="all"&&!search?1:0).map((a,i)=>(
          <div key={a.id} className={`ac rev rd${Math.min(i+1,4)}`} onClick={()=>nav("articles")}>
            <div className="ac-iw"><img src={a.img} alt={a.title} loading="lazy"/></div>
            <div className="ac-body">
              <span className="acat">{a.cat}</span>
              <div className="atitle">{a.title}</div>
              <div className="aexc">{a.excerpt}</div>
              <div className="ameta"><span>{a.author}</span><span>·</span><span>{a.time} baca</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- CONSULT -------------------------------------------------------------- */
function Consult() {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState(null);
  const [type, setType] = useState("chat");
  const [done, setDone] = useState(false);
  useReveal();

  if (done) return (
    <div className="spage rev">
      <div style={{fontSize:62,marginBottom:22}}>💬</div>
      <div className="stitle">Konsultasi Terjadwal!</div>
      <p className="ssub">Konfirmasi via WhatsApp akan dikirim 1 jam sebelum sesi dimulai.</p>
      <button className="btn-p" onClick={()=>{setDone(false);setStep(0);setSel(null);}}>Kembali</button>
    </div>
  );

  return (
    <div className="pw">
      <div className="rev"><div className="ptag">Konsultasi</div><h1 className="ph1">Bicara dengan <em>Ahlinya</em></h1><p className="psub">Konsultasi langsung dengan dokter kulit dan ahli skincare berpengalaman kami</p></div>
      {step===0 && <>
        <h3 style={{fontSize:14,fontWeight:500,color:"var(--plum)",marginBottom:18}} className="rev">Pilih Konsultan</h3>
        <div className="cgrid" style={{maxWidth:"100%",margin:"0 0 28px"}}>
          {CONSULTANTS.map((c,i)=>(
            <div key={c.id} className={`cc${sel?.id===c.id?" sel":""} rev rd${i+1}`} onClick={()=>setSel(c)} style={{cursor:"pointer"}}>
              <img className="cav" src={c.img} alt={c.name}/>
              <div className="cname">{c.name}</div>
              <div className="ctitle">{c.title} · {c.exp}</div>
              <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:5,marginBottom:9}}><Stars r={c.rating}/><span style={{fontSize:11,color:"#BBB"}}>{c.rating} ({c.rev})</span></div>
              <div className="ctags">{c.spec.map(s=><span key={s} className="ctag">{s}</span>)}</div>
              <div style={{fontSize:11,marginTop:9,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
                <span style={{width:7,height:7,borderRadius:"50%",background:c.avail?"#8BA888":"#CCC",display:"inline-block"}}/>
                <span style={{color:c.avail?"#8BA888":"#CCC"}}>{c.avail?"Tersedia hari ini":"Tidak tersedia"}</span>
              </div>
            </div>
          ))}
        </div>
        {sel && <button className="btn-p rev" onClick={()=>setStep(1)}>Lanjut dengan {sel.name} →</button>}
      </>}
      {step===1 && (
        <div style={{maxWidth:520}} className="rev">
          <button className="btn-back" onClick={()=>setStep(0)}><I n="back" s={14} c="var(--rose)"/> Ganti konsultan</button>
          <h3 style={{fontSize:14,fontWeight:500,color:"var(--plum)",marginBottom:13}}>Tipe Konsultasi</h3>
          <div style={{display:"flex",gap:11,marginBottom:26}}>
            {[["chat","💬","Chat"],["video","📹","Video Call"],["visit","🏥","Tatap Muka"]].map(([v,ic,lbl])=>(
              <button key={v} onClick={()=>setType(v)} style={{flex:1,padding:"13px 6px",borderRadius:14,border:`1.5px solid ${type===v?"var(--rose)":"var(--border)"}`,background:type===v?"rgba(196,133,106,.07)":"rgba(255,255,255,.7)",cursor:"pointer",fontSize:13,fontWeight:type===v?500:400,color:type===v?"var(--rose)":"var(--muted)",backdropFilter:"blur(8px)",transition:"all .2s"}}>
                <div style={{fontSize:20,marginBottom:5}}>{ic}</div>{lbl}
              </button>
            ))}
          </div>
          <h3 style={{fontSize:14,fontWeight:500,color:"var(--plum)",marginBottom:13}}>Form Pra-Konsultasi</h3>
          {[{l:"Jenis Kulit",t:"select",o:["Normal","Kering","Berminyak","Kombinasi","Sensitif"]},{l:"Masalah Utama",t:"select",o:["Jerawat","Flek hitam","Kusam","Kerutan","Pori besar"]}].map(f=>(
            <div key={f.l} className="fg"><label className="fl">{f.l}</label><select className="fi fsel">{f.o.map(o=><option key={o}>{o}</option>)}</select></div>
          ))}
          <div className="fg"><label className="fl">Produk yang Sedang Dipakai</label><textarea className="fi fta"/></div>
          <div className="fg"><label className="fl">Alergi (jika ada)</label><input className="fi"/></div>
          <div className="frow" style={{marginBottom:15}}>
            <div className="fg"><label className="fl">Tanggal</label><input type="date" className="fi"/></div>
            <div className="fg"><label className="fl">Waktu</label><select className="fi fsel">{["09:00","10:00","11:00","13:00","14:00","15:00"].map(t=><option key={t}>{t}</option>)}</select></div>
          </div>
          <button className="btn-p" style={{width:"100%"}} onClick={()=>setDone(true)}>Konfirmasi Konsultasi</button>
        </div>
      )}
    </div>
  );
}

/* --- SERVICES ------------------------------------------------------------- */
function Services() {
  const [booking, setBooking] = useState(null);
  const [done, setDone] = useState(false);
  useReveal();

  if (done) return (
    <div className="spage rev">
      <div className="sicon"><I n="check" s={36} c="#fff"/></div>
      <div className="stitle">Booking Berhasil!</div>
      <p className="ssub">Reminder dikirim ke WhatsApp kamu 2 jam sebelum jadwal perawatan.</p>
      <button className="btn-p" onClick={()=>{setDone(false);setBooking(null);}}>Kembali</button>
    </div>
  );

  if (booking) return (
    <div className="pw" style={{maxWidth:520}}>
      <button className="btn-back" onClick={()=>setBooking(null)}><I n="back" s={14} c="var(--rose)"/> Kembali</button>
      <div className="rev">
        <div className="ptag">Booking Layanan</div>
        <h1 className="ph1">{booking.name}</h1>
        <p className="psub">{booking.duration} · <span style={{color:"var(--rose)",fontWeight:600}}>{fmt(booking.price)}</span></p>
        {[["Nama Lengkap","text"],["No. WhatsApp","tel"],["Email","email"]].map(([l,t])=>(
          <div key={l} className="fg"><label className="fl">{l}</label><input type={t} className="fi"/></div>
        ))}
        <div className="fg"><label className="fl">Lokasi</label><select className="fi fsel">{booking.locs.map(l=><option key={l}>{l}</option>)}</select></div>
        <div className="frow" style={{marginBottom:15}}>
          <div className="fg"><label className="fl">Tanggal</label><input type="date" className="fi"/></div>
          <div className="fg"><label className="fl">Waktu</label><select className="fi fsel">{["10:00","11:00","13:00","14:00","15:00","16:00"].map(t=><option key={t}>{t}</option>)}</select></div>
        </div>
        <div style={{background:"var(--cream)",borderRadius:13,padding:15,fontSize:13,color:"var(--muted)",lineHeight:1.75,marginBottom:18}}>
          <div style={{fontWeight:500,color:"var(--plum)",marginBottom:4}}>Kebijakan Pembatalan</div>
          Pembatalan gratis hingga 24 jam sebelum jadwal. Penjadwalan ulang maksimal 2 kali.
        </div>
        <button className="btn-p" style={{width:"100%"}} onClick={()=>setDone(true)}>Konfirmasi Booking - {fmt(booking.price)}</button>
      </div>
    </div>
  );

  return (
    <div className="pw">
      <div className="rev"><div className="ptag">Perawatan</div><h1 className="ph1">Layanan <em>Kecantikan</em></h1><p className="psub">Tersedia di klinik pilihan maupun home service ke lokasi kamu</p></div>
      <div className="sgrid">
        {SERVICES.map((s,i)=>(
          <div key={s.id} className={`sc-card rev rd${i+1}`}>
            <div className="sc-iw"><img className="sc-img" src={s.img} alt={s.name} loading="lazy"/></div>
            <div className="sc-body">
              <div className="sname">{s.name}</div>
              <div className="smeta"><span className="sprice">{fmt(s.price)}</span><span className="sdur">⏱ {s.duration}</span></div>
              <div className="sdesc">{s.desc}</div>
              <div className="lpills">{s.locs.map(l=><span key={l} className="lpill">📍 {l}</span>)}</div>
              <button className="btn-p" style={{width:"100%"}} onClick={()=>setBooking(s)}>Pesan Sekarang</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- DASHBOARD ------------------------------------------------------------ */
function Dashboard({ wishlist, nav }) {
  const [tab, setTab] = useState("orders");
  useReveal();
  const orders = [{id:"#GLW-28401",date:"10 Apr 2025",status:"Dikirim",total:430000,items:2},{id:"#GLW-27823",date:"28 Mar 2025",status:"Selesai",total:285000,items:1}];
  return (
    <div className="pw">
      <div className="dlayout">
        <div className="dsidebar rev">
          <div className="ducard">
            <div className="dav">K</div>
            <div style={{fontSize:15,fontFamily:"var(--display)",color:"var(--ivory)",marginBottom:2}}>Karina Dewi</div>
            <div style={{fontSize:11,color:"rgba(250,247,242,.45)",marginBottom:11}}>Kulit: Kombinasi</div>
            <div style={{background:"rgba(201,169,110,.18)",color:"var(--gold2)",padding:"3px 11px",borderRadius:100,fontSize:11,fontWeight:500,display:"inline-block"}}>⭐ 250 poin</div>
          </div>
          <div className="dmenu">
            {[["orders","Pesanan"],["appointments","Jadwal"],["wishlist","Wishlist"],["profile","Profil"]].map(([id,lbl])=>(
              <div key={id} className={`dmi${tab===id?" on":""}`} onClick={()=>setTab(id)}>{lbl}</div>
            ))}
          </div>
        </div>
        <div style={{flex:1}} className="rev">
          {tab==="orders" && <>
            <h2 style={{fontFamily:"var(--display)",fontSize:28,fontWeight:300,color:"var(--plum)",marginBottom:20}}>Pesanan <em>Saya</em></h2>
            {orders.map(o=>(
              <div key={o.id} className="ocard">
                <div><div style={{fontWeight:600,color:"var(--plum)",marginBottom:2}}>{o.id}</div><div style={{fontSize:12,color:"var(--muted)"}}>{o.date} · {o.items} produk</div></div>
                <div style={{display:"flex",gap:9,alignItems:"center"}}>
                  <span className={`sp ${o.status==="Selesai"?"sp-d":"sp-s"}`}>{o.status}</span>
                  <span style={{fontWeight:600,color:"var(--plum)"}}>{fmt(o.total)}</span>
                </div>
              </div>
            ))}
          </>}
          {tab==="appointments" && <>
            <h2 style={{fontFamily:"var(--display)",fontSize:28,fontWeight:300,color:"var(--plum)",marginBottom:20}}>Jadwal <em>& Konsultasi</em></h2>
            <div className="ocard">
              <div><div style={{fontSize:9,color:"var(--muted)",fontWeight:700,textTransform:"uppercase",letterSpacing:".08em",marginBottom:3}}>KONSULTASI · Online Chat</div><div style={{fontFamily:"var(--display)",fontSize:17,color:"var(--plum)"}}>dr. Ayasha Putri</div><div style={{fontSize:12,color:"var(--muted)"}}>Rabu, 30 Apr 2025 · 10:00</div></div>
              <span className="sp sp-sc">Terjadwal</span>
            </div>
            <button className="btn-p" style={{marginTop:14}} onClick={()=>nav("consult")}>+ Buat Konsultasi Baru</button>
          </>}
          {tab==="wishlist" && <>
            <h2 style={{fontFamily:"var(--display)",fontSize:28,fontWeight:300,color:"var(--plum)",marginBottom:20}}>Wishlist <em>Saya</em></h2>
            {wishlist.length===0
              ? <div className="empty"><div className="empty-e">❤️</div><div className="empty-t">Belum ada produk di wishlist</div></div>
              : <div className="pgrid">{PRODUCTS.filter(p=>wishlist.includes(p.id)).map(p=>(
                  <div key={p.id} style={{background:"#fff",borderRadius:16,overflow:"hidden",boxShadow:"0 2px 12px rgba(44,26,20,.06)"}}>
                    <img src={p.img} alt={p.name} style={{width:"100%",height:130,objectFit:"cover"}}/>
                    <div style={{padding:12}}><div style={{fontFamily:"var(--display)",fontSize:15,color:"var(--plum)",marginBottom:4}}>{p.name}</div><div style={{fontWeight:600,color:"var(--rose)"}}>{fmt(p.price)}</div></div>
                  </div>
                ))}</div>
            }
          </>}
          {tab==="profile" && <>
            <h2 style={{fontFamily:"var(--display)",fontSize:28,fontWeight:300,color:"var(--plum)",marginBottom:20}}>Profil <em>Saya</em></h2>
            <div style={{display:"flex",flexDirection:"column",gap:9,maxWidth:380}}>
              {[["Nama Lengkap","Karina Dewi"],["Email","karina@email.com"],["No. WhatsApp","081234567890"],["Jenis Kulit","Kombinasi"],["Masalah Kulit","Dark Spots, Hydration"]].map(([l,v])=>(
                <div key={l} style={{background:"#fff",border:"1px solid var(--border)",borderRadius:13,padding:"11px 16px"}}>
                  <div style={{fontSize:9,color:"#CCC",fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:2}}>{l}</div>
                  <div style={{fontSize:14,color:"var(--plum)"}}>{v}</div>
                </div>
              ))}
              <button className="btn-p" style={{alignSelf:"flex-start",marginTop:5}}>Edit Profil</button>
            </div>
          </>}
        </div>
      </div>
    </div>
  );
}

/* --- ADMIN ---------------------------------------------------------------- */
function Admin() {
  const [tab, setTab] = useState("analytics");
  useReveal();
  return (
    <div className="pw">
      <div className="rev"><div className="ptag">Internal</div><h1 className="ph1">Admin <em>Panel</em></h1></div>
      <div style={{display:"flex",gap:26}}>
        <div style={{width:195,flexShrink:0}} className="rev">
          <div className="dmenu">
            {[["analytics","Analitik",<I n="bar" s={14}/>],["products","Produk",<I n="grid" s={14}/>],["orders","Pesanan",<I n="cart" s={14}/>],["articles","Artikel",<I n="edit" s={14}/>],["customers","Pelanggan",<I n="user" s={14}/>]].map(([id,lbl,ic])=>(
              <div key={id} className={`dmi${tab===id?" on":""}`} onClick={()=>setTab(id)} style={{display:"flex",alignItems:"center",gap:8}}>{ic}{lbl}</div>
            ))}
          </div>
        </div>
        <div style={{flex:1}} className="rev">
          {tab==="analytics" && <>
            <h2 style={{fontFamily:"var(--display)",fontSize:24,fontWeight:300,color:"var(--plum)",marginBottom:20}}>Analitik <em>Penjualan</em></h2>
            <div className="stat-cards">
              {[["Total Penjualan","Rp 48.2jt","↑ 12%"],["Pesanan Baru","34","↑ 8%"],["Produk Aktif","12","100%"],["Pelanggan Baru","127","↑ 23%"]].map(([l,v,c])=>(
                <div key={l} className="stat-card"><div className="s-lbl">{l}</div><div className="s-val">{v}</div><div className="s-chg">{c}</div></div>
              ))}
            </div>
            <div style={{background:"#fff",border:"1px solid var(--border)",borderRadius:18,padding:22}}>
              <div style={{fontFamily:"var(--display)",fontSize:18,fontWeight:300,color:"var(--plum)",marginBottom:16}}>Produk <em>Terlaris</em></div>
              {PRODUCTS.sort((a,b)=>b.rev-a.rev).slice(0,5).map((p,i)=>(
                <div key={p.id} style={{display:"flex",alignItems:"center",gap:13,padding:"9px 0",borderBottom:"1px solid var(--border)"}}>
                  <div style={{width:22,fontSize:12,fontWeight:600,color:"var(--muted)"}}>{i+1}</div>
                  <img src={p.img} alt={p.name} style={{width:38,height:38,borderRadius:9,objectFit:"cover"}}/>
                  <div style={{flex:1}}><div style={{fontSize:13,fontWeight:500,color:"var(--plum)"}}>{p.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>{p.rev} ulasan</div></div>
                  <div style={{fontWeight:600,color:"var(--rose)"}}>{fmt(p.price)}</div>
                </div>
              ))}
            </div>
          </>}
          {tab==="products" && <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <h2 style={{fontFamily:"var(--display)",fontSize:24,fontWeight:300,color:"var(--plum)"}}>Manajemen <em>Produk</em></h2>
              <button className="btn-p" style={{fontSize:12,padding:"9px 18px"}}>+ Tambah</button>
            </div>
            <div style={{background:"#fff",border:"1px solid var(--border)",borderRadius:16,overflow:"hidden"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead><tr style={{background:"var(--cream)",borderBottom:"1px solid var(--border)"}}>
                  {["Produk","Brand","Stok","Harga","Status",""].map(h=><th key={h} style={{padding:"11px 14px",fontSize:10,fontWeight:700,color:"var(--muted)",textAlign:"left",letterSpacing:".07em",textTransform:"uppercase"}}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {PRODUCTS.map(p=>(
                    <tr key={p.id} style={{borderBottom:"1px solid var(--border)"}}>
                      <td style={{padding:"10px 14px"}}><div style={{display:"flex",alignItems:"center",gap:9}}><img src={p.img} alt={p.name} style={{width:36,height:36,borderRadius:8,objectFit:"cover"}}/><span style={{fontSize:13,fontWeight:500,color:"var(--plum)"}}>{p.name}</span></div></td>
                      <td style={{padding:"10px 14px",fontSize:12,color:"var(--muted)"}}>{p.brand}</td>
                      <td style={{padding:"10px 14px",fontSize:12,fontWeight:p.stock<5?600:400,color:p.stock<5?"#E65100":"var(--muted)"}}>{p.stock}</td>
                      <td style={{padding:"10px 14px",fontSize:13,fontWeight:600,color:"var(--plum)"}}>{fmt(p.price)}</td>
                      <td style={{padding:"10px 14px"}}><span className={`sp ${p.stock>0?"sp-d":"sp-s"}`}>{p.stock>0?"Aktif":"Habis"}</span></td>
                      <td style={{padding:"10px 14px"}}><button style={{background:"none",border:"none",color:"var(--rose)",cursor:"pointer",fontSize:12,fontWeight:500}}>Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>}
          {["orders","articles","customers"].includes(tab) && (
            <div style={{textAlign:"center",padding:"60px 0"}}>
              <div style={{fontSize:46,marginBottom:14}}>{{orders:"📦",articles:"📝",customers:"👥"}[tab]}</div>
              <div style={{fontFamily:"var(--display)",fontSize:22,fontStyle:"italic",color:"var(--muted)"}}>Modul memerlukan koneksi database</div>
              <div style={{fontSize:13,color:"#CCC",marginTop:7}}>Pasang Supabase untuk mengaktifkan fitur penuh</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* --- FOOTER --------------------------------------------------------------- */
function Footer({ nav }) {
  return (
    <footer className="footer">
      <div className="fg-grid">
        <div>
          <div className="fl-logo">glow<span>.</span>id</div>
          <p className="fl-desc">Platform skincare & kecantikan premium untuk perempuan Indonesia. Dipercaya lebih dari 50.000 pelanggan aktif.</p>
          <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="wa-btn"><I n="wa" s={14} c="#25D366"/> Chat via WhatsApp</a>
        </div>
        {[["Produk",["Skincare","Makeup","Body Care","Tools & Aksesoris"]],["Layanan",["Facial Treatment","Chemical Peel","Eyelash Extension","Home Service"]],["Info",["Artikel & Blog","Konsultasi","Tentang Kami","Kebijakan Privasi"]]].map(([title,links])=>(
          <div key={title}>
            <div className="fl-head">{title}</div>
            {links.map(l=><span key={l} className="fl-link">{l}</span>)}
          </div>
        ))}
      </div>
      <div className="fl-bottom">
        <span>© 2025 glow.id - All rights reserved</span>
        <span>Midtrans · BPOM Certified · SSL Secured</span>
      </div>
    </footer>
  );
}

/* --- ROOT APP ------------------------------------------------------------- */
export default function App() {
  const [page, setPage]   = useState("home");
  const [cart, setCart]   = useState([]);
  const [wish, setWish]   = useState([]);
  const [vp,   setVP]     = useState(null);
  const [toast,setToast]  = useState("");

  const showToast = useCallback(msg => {
    setToast(msg); setTimeout(() => setToast(""), 2400);
  }, []);

  const addCart = useCallback((product, qty=1) => {
    setCart(prev => {
      const ex = prev.find(i=>i.id===product.id);
      if (ex) return prev.map(i=>i.id===product.id?{...i,qty:i.qty+qty}:i);
      return [...prev, {...product, qty}];
    });
    showToast(`${product.name} ditambahkan ke keranjang`);
  }, [showToast]);

  const updateQty = useCallback((id, qty) => {
    if (qty<1) setCart(prev=>prev.filter(i=>i.id!==id));
    else setCart(prev=>prev.map(i=>i.id===id?{...i,qty}:i));
  }, []);

  const removeCart = useCallback(id => setCart(prev=>prev.filter(i=>i.id!==id)), []);
  const toggleWish = useCallback(id => setWish(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]), []);

  const nav = useCallback((p) => {
    setPage(p);
    window.scrollTo({top:0, behavior:"smooth"});
  }, []);

  const viewProduct = useCallback(p => { setVP(p); nav("product"); }, [nav]);

  const cc = cart.reduce((s,i)=>s+i.qty,0);

  return (
    <>
      <Cursor/>
      <Nav page={page} nav={nav} cc={cc}/>
      {page==="home"      && <Home       nav={nav} onAdd={addCart} wishlist={wish} onWish={toggleWish} onView={viewProduct}/>}
      {page==="shop"      && <Shop       onAdd={addCart} wishlist={wish} onWish={toggleWish} onView={viewProduct}/>}
      {page==="product"   && vp && <PDetail product={vp} onAdd={addCart} wishlist={wish} onWish={toggleWish} onBack={()=>nav("shop")}/>}
      {page==="cart"      && <Cart       cart={cart} onUpdate={updateQty} onRemove={removeCart} nav={nav}/>}
      {page==="checkout"  && <Checkout   cart={cart} nav={p=>{setCart([]);nav(p);}}/>}
      {page==="articles"  && <Articles   nav={nav}/>}
      {page==="consult"   && <Consult/>}
      {page==="services"  && <Services/>}
      {page==="dashboard" && <Dashboard  wishlist={wish} nav={nav}/>}
      {page==="admin"     && <Admin/>}
      <Footer nav={nav}/>
      {toast && <div className="toast"><span className="tdot"/>{toast}</div>}
    </>
  );
}

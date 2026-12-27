(function () {
  if (window.__dnav) return;
  window.__dnav = true;

  const CSS = `
  #dnav{position:fixed;left:0;bottom:0;width:100%;display:flex;align-items:flex-end;padding:8px 2px 7px;margin:0;
    background:rgba(10,12,30,.92);backdrop-filter:blur(14px);border-top:1px solid #2a3560;z-index:1000;
    font-family:system-ui,'Segoe UI',sans-serif;animation:dnUp .6s ease both}
  #dnav a{position:relative;isolation:isolate;flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;color:#fff;
    text-decoration:none;font-size:19px;line-height:1.2;transform:none;transition:color .2s}
  #dnav a span.dn-t{font-size:11px;white-space:nowrap}
  #dnav .dn-i{display:block;height:28px;line-height:28px;transition:transform .25s}
  #dnav a:hover .dn-i,#dnav a:active .dn-i{transform:translateY(-4px) scale(1.18)}
  #dnav a.active{color:#fff;font-weight:700}
  #dnav a.active::before{content:"";position:absolute;z-index:-1;top:-5px;bottom:-4px;left:3px;right:3px;border-radius:16px;
    background:linear-gradient(120deg,#4f46e5,#9333ea,#db2777,#4f46e5);background-size:300% 100%;
    animation:dnPop .5s ease both,dnGlow 3s linear infinite}
  #dnav a.active::after{content:"";position:absolute;top:-12px;width:22px;height:4px;border-radius:4px;background:#ffb04d;
    box-shadow:0 0 10px 2px #ff9933;animation:dnBar 1.4s ease-in-out infinite}
  #dnav a.active .dn-i{animation:dnBob 2s ease-in-out infinite}
  #dnav .you .dn-i{position:relative;width:28px;height:28px}
  #dnav .dn-ring{position:absolute;inset:-3px;border-radius:50%;
    background:conic-gradient(#ff9933,#fff,#138808,#4f46e5,#ff4d9d,#ff9933);animation:dnSpin 3s linear infinite}
  #dnav .dn-pic{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:#141b38;border:2px solid #0a0c1e;
    box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700}
  #dnav .dn-pic img{width:100%;height:100%;object-fit:cover}
  #dnav .you.out .dn-pic{animation:dnWave 2.8s ease-in-out infinite}
  #dnav .dn-dot{position:absolute;top:-3px;right:-4px;width:8px;height:8px;border-radius:50%;background:#00e68a;
    border:2px solid #0a0c1e;animation:dnDot 1.8s ease-in-out infinite}
  #dnav svg{position:absolute;right:-7px;bottom:-5px;width:15px;height:15px}
  body{padding-bottom:80px}
  @keyframes dnPop{from{transform:scale(.4);opacity:0}}
  @keyframes dnGlow{0%{background-position:0 0;box-shadow:0 0 8px #6366f1}50%{box-shadow:0 0 18px #c026d3}100%{background-position:300% 0;box-shadow:0 0 8px #6366f1}}
  @keyframes dnBar{50%{width:34px}}
  @keyframes dnUp{from{transform:translateY(100%)}}
  @keyframes dnBob{50%{transform:translateY(-4px)}}
  @keyframes dnSpin{to{transform:rotate(360deg)}}
  @keyframes dnDot{50%{transform:scale(1.35)}}
  @keyframes dnWave{0%,70%,100%{transform:rotate(0)}78%{transform:rotate(-15deg)}86%{transform:rotate(12deg)}}
  @media (prefers-reduced-motion:reduce){#dnav,#dnav *,#dnav a::before,#dnav a::after{animation:none!important;transition:none!important}}
  `;

  const ITEMS = [
    ["index.html", "🏠", "Home"],
    ["index2.html", "🏡", "Home 2"],
    ["gamehub.html", "🎮", "Game Hub"],
    ["quizhub.html", "🧠", "Quiz"],
    ["ai.html", "🤖", "AI"]
  ];

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function start() {
    const style = el("style", "", CSS);
    document.head.appendChild(style);

    let page = location.pathname.split("/").pop() || "index.html";
    if (!page.includes(".")) page += ".html";
    const nav = el("nav");
    nav.id = "dnav";
    ITEMS.forEach(([href, icon, label]) => {
      const a = el("a", href === page ? "active" : "");
      if (href === page) a.setAttribute("aria-current", "page");
      a.href = href;
      a.append(el("span", "dn-i", icon), el("span", "dn-t", label));
      nav.appendChild(a);
    });

    const you = el("a", "you out");
    nav.appendChild(you);
    document.body.appendChild(nav);
    draw(you, null, page);
    watchLogin(you, page).catch(() => {});
  }

  const safe = u => typeof u === "string" && (/^data:image\/(jpeg|png|webp);base64,/.test(u) || /^https:\/\//.test(u)) ? u : "";

  function draw(you, user, page) {
    you.className = "you" + (user ? "" : " out") + (page === "profile.html" ? " active" : "");
    you.href = user ? "profile.html" : "login.html";
    you.title = user ? user.name : "Login";

    const icon = el("span", "dn-i");
    const pic = el("span", "dn-pic");
    if (user && user.photo) {
      const img = el("img");
      img.src = user.photo;
      img.alt = "";
      pic.appendChild(img);
    } else {
      pic.textContent = user ? (user.name.trim().charAt(0).toUpperCase() || "?") : "👤";
    }
    icon.append(el("span", "dn-ring"), pic);
    if (user) icon.appendChild(el("span", "dn-dot"));
    if (user && user.tick) {
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      const circle = document.createElementNS(NS, "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "11");
      circle.setAttribute("fill", "#1d9bf0");
      const check = document.createElementNS(NS, "path");
      check.setAttribute("d", "M6.5 12.5l3.5 3.5 7.5-8");
      check.setAttribute("fill", "none");
      check.setAttribute("stroke", "#fff");
      check.setAttribute("stroke-width", "3");
      svg.append(circle, check);
      icon.appendChild(svg);
    }
    you.replaceChildren(icon, el("span", "dn-t", "You"));
  }

  async function watchLogin(you, page) {
    const base = "https://www.gstatic.com/firebasejs/10.14.1/";
    const [A, U, D] = await Promise.all([
      import(base + "firebase-app.js"),
      import(base + "firebase-auth.js"),
      import(base + "firebase-database.js")
    ]);
    const app = A.getApps()[0] || A.initializeApp({
      apiKey: "AIzaSyDz443NrLvqfceSGMzNPThMS3vuJ2z0vPY",
      authDomain: "dhannjay-website.firebaseapp.com",
      databaseURL: "https://dhannjay-website-default-rtdb.firebaseio.com",
      projectId: "dhannjay-website",
      storageBucket: "dhannjay-website.firebasestorage.app",
      messagingSenderId: "73314948186",
      appId: "1:73314948186:web:e7d64f04ba3221a21df463",
      measurementId: "G-Y76NHS7ZV8"
    });
    const db = D.getDatabase(app);
    let offUser = null, offBadge = null;

    U.onAuthStateChanged(U.getAuth(app), u => {
      if (offUser) { offUser(); offUser = null; }
      if (offBadge) { offBadge(); offBadge = null; }
      if (!u) { draw(you, null, page); return; }

      const user = {
        name: u.displayName || (u.email || "").split("@")[0] || "Profile",
        photo: safe(u.photoURL),
        tick: false
      };
      draw(you, user, page);
      offUser = D.onValue(D.ref(db, "users/" + u.uid), s => {
        const d = s.val();
        if (!d) return;
        user.name = String(d.name || user.name);
        user.photo = safe(d.photo) || safe(u.photoURL);
        draw(you, user, page);
      }, () => {});
      offBadge = D.onValue(D.ref(db, "badges/" + u.uid), s => {
        user.tick = s.val() === true;
        draw(you, user, page);
      }, () => {});
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

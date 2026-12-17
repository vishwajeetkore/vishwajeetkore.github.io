(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
  $("#theme").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
  });

  /* ---------- Mobile menu ---------- */
  const menu = $("#menu");
  $("#burger").addEventListener("click", () => menu.classList.toggle("open"));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => menu.classList.remove("open")));

  /* ---------- Nav hide on scroll, progress, to-top, active link ---------- */
  const nav = $("#nav"), prog = $("#progress"), toTop = $("#toTop");
  let lastY = 0;
  const sections = $$("main section[id]");
  const links = $$("#menu a");
  addEventListener("scroll", () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (y / h) * 100 + "%";
    nav.classList.toggle("hide", y > lastY && y > 300 && !menu.classList.contains("open"));
    lastY = y;
    toTop.classList.toggle("show", y > 600);
    let cur = "";
    sections.forEach((s) => { if (y >= s.offsetTop - 200) cur = s.id; });
    links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + cur));
  }, { passive: true });
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Typing effect ---------- */
  const roles = ["AWS DevOps Engineer", "Kubernetes (EKS) Specialist", "CI/CD Pipeline Builder", "DevSecOps Enthusiast", "Production Support Engineer"];
  const typed = $("#typed");
  let ri = 0, ci = 0, del = false;
  (function type() {
    const word = roles[ri];
    typed.textContent = word.slice(0, ci);
    if (!del && ci === word.length) { del = true; return setTimeout(type, 1600); }
    if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; }
    ci += del ? -1 : 1;
    setTimeout(type, del ? 40 : 85);
  })();

  /* ---------- Background: connected particle network ---------- */
  const cv = $("#bg"), ctx = cv.getContext("2d");
  let W, H, pts = [];
  const mouse = { x: -9999, y: -9999 };
  function size() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    const n = Math.min(110, Math.floor((W * H) / 16000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45, r: Math.random() * 1.6 + 0.6,
    }));
  }
  size(); addEventListener("resize", size);
  addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const light = root.dataset.theme === "light";
    const dot = light ? "99,102,241" : "130,150,255";
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = `rgba(${dot},0.8)`; ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], dd = Math.hypot(p.x - q.x, p.y - q.y);
        if (dd < 125) {
          ctx.strokeStyle = `rgba(${dot},${(1 - dd / 125) * 0.28})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    if (!reduce) requestAnimationFrame(draw);
  }
  draw();

  /* ---------- Cursor glow ---------- */
  const glow = $("#glow");
  addEventListener("mousemove", (e) => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; });

  /* ---------- Scroll reveal + counters ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      const c = $("[data-count]", e.target);
      if (c) count(c);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 90 + "ms"; io.observe(el); });
  function count(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * ease) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 3D tilt + magnetic buttons ---------- */
  if (matchMedia("(hover:hover)").matches && !reduce) {
    $$(".tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = "transform 0.08s";
        el.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateZ(6px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transition = "transform 0.5s"; el.style.transform = ""; });
    });
    $$(".magnetic").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- CI/CD pipeline ---------- */
  const stages = [
    { t: "Commit", d: "Developers push to GitHub or Bitbucket. Webhooks trigger Jenkins and GitHub Actions automatically.", c: "git push origin feature/loan-service" },
    { t: "Build", d: "Maven builds the Java/Spring Boot service and Docker packages it into an image.", c: "mvn clean package && docker build -t app:$BUILD_NUMBER ." },
    { t: "Code Quality", d: "SonarQube analyses code quality and security hotspots before anything moves forward.", c: "mvn sonar:sonar -Dsonar.projectKey=app" },
    { t: "Security Scan", d: "Trivy scans the image for vulnerabilities, so only secure releases are promoted.", c: "trivy image --severity HIGH,CRITICAL app:$BUILD_NUMBER" },
    { t: "Deploy to EKS", d: "Helm deploys to Amazon EKS with probes and HPA, with controlled rollouts and quick rollbacks.", c: "helm upgrade --install app ./chart -n prod --atomic" },
    { t: "Monitor", d: "Prometheus, Grafana and CloudWatch watch the release and alert early so incidents are caught fast.", c: "kubectl rollout status deploy/app -n prod" },
  ];
  const pipeEls = $$(".stage"), fill = $("#pipeFill"), detail = $("#pipeDetail");
  let cur = 0, auto = true;
  function setStage(i) {
    cur = i;
    pipeEls.forEach((s, k) => { s.classList.toggle("active", k === i); s.classList.toggle("done", k < i); });
    fill.style.width = (i / (stages.length - 1)) * 100 + "%";
    const s = stages[i];
    detail.innerHTML = `<div><h4>${s.t}</h4><p>${s.d}</p></div><pre>$ ${s.c}</pre>`;
  }
  pipeEls.forEach((s) => s.addEventListener("click", () => { auto = false; setStage(+s.dataset.i); }));
  setStage(0);
  setInterval(() => { if (auto && !document.hidden) setStage((cur + 1) % stages.length); }, 2600);

  /* ---------- Skills ---------- */
  const skills = [
    ["☁", "AWS", "Cloud", "cloud"], ["⚙", "Jenkins", "CI/CD", "cloud"], ["🛠", "AWS DevOps", "Cloud", "cloud"],
    ["📦", "Maven", "Build", "cloud"], ["🔐", "AWS IAM", "Security", "cloud"], ["⛭", "Terraform", "IaC", "cloud"],
    ["🔁", "CI/CD Pipelines", "Automation", "cloud"],
    ["🐳", "Docker", "Containers", "containers"], ["☸", "Kubernetes (EKS)", "Orchestration", "containers"], ["⎈", "Helm", "Packaging", "containers"],
    ["🔥", "Prometheus", "Monitoring", "containers"], ["📊", "Grafana", "Dashboards", "containers"], ["👁", "CloudWatch", "Monitoring", "containers"],
    ["🌿", "Git", "Version Control", "vcs"], ["🐙", "GitHub", "Version Control", "vcs"], ["🪣", "Bitbucket", "Version Control", "vcs"],
    ["🧪", "SonarQube", "Code Quality", "vcs"], ["🛡", "Trivy", "Security Scan", "vcs"],
    ["🐧", "Linux", "OS", "os"], ["🪟", "Windows", "OS", "os"], ["🗄", "AWS RDS", "Database", "os"],
    ["🐱", "Apache Tomcat", "Server", "os"], ["📋", "Jira", "Tracking", "os"], ["🎫", "ServiceNow", "ITSM", "os"],
  ];
  const grid = $("#skillGrid");
  function renderSkills(f) {
    grid.innerHTML = skills.filter((s) => f === "all" || s[3] === f)
      .map((s, i) => `<div class="skill" style="animation-delay:${i * 35}ms"><span class="ic">${s[0]}</span><b>${s[1]}</b><small>${s[2]}</small></div>`).join("");
  }
  renderSkills("all");
  $$(".f").forEach((b) => b.addEventListener("click", () => {
    $$(".f").forEach((x) => x.classList.remove("active")); b.classList.add("active"); renderSkills(b.dataset.f);
  }));

  /* ---------- Terminal ---------- */
  const out = $("#termOut"), inp = $("#termIn"), body = $("#termBody");
  const hist = []; let hp = 0;
  const print = (html, cls = "") => { const d = document.createElement("div"); d.className = "ln " + cls; d.innerHTML = html; out.appendChild(d); body.scrollTop = body.scrollHeight; };
  const cmds = {
    help: () => print(`Available commands:
  <span class="hl">about</span>       who I am
  <span class="hl">skills</span>      tools I work with
  <span class="hl">experience</span>  where I work
  <span class="hl">projects</span>    what I've built
  <span class="hl">education</span>   my degrees
  <span class="hl">contact</span>     how to reach me
  <span class="hl">resume</span>      download my resume
  <span class="hl">theme</span>       toggle dark/light
  <span class="hl">clear</span>       clear the screen`),
    about: () => print(`<span class="ok">Vishwajeet Kore</span> - DevOps Engineer, 3+ years.
CI/CD, Kubernetes deployments and AWS cloud infrastructure.
Based in Thane, Maharashtra.`),
    whoami: () => cmds.about(),
    skills: () => print(`<span class="pp">Cloud &amp; DevOps</span>   AWS, Jenkins, Maven, IAM, Terraform, CI/CD
<span class="pp">Containers</span>        Docker, Kubernetes (EKS), Helm, Prometheus, Grafana, CloudWatch
<span class="pp">Version Control</span>   Git, GitHub, Bitbucket, SonarQube, Trivy
<span class="pp">OS &amp; Tools</span>       Linux, Windows, RDS, Tomcat, Jira, ServiceNow`),
    experience: () => print(`<span class="ok">AWS DevOps Engineer</span> @ AutomationEdge Technologies
08/2024 - Present · Thane, Maharashtra
EC2/IAM/VPC/RDS, Terraform, Jenkins, EKS, Prometheus, RCA &amp; incident handling.`),
    projects: () => print(`1. <span class="hl">Digital Banking CI/CD &amp; Cloud Automation</span> - IDFC FIRST Bank
2. <span class="hl">Loan Management Platform Deployment &amp; Optimization</span> - IDFC FIRST Bank`),
    education: () => print(`MCA - D. Y. Patil Institute, Akurdi, Pune (2022-2024)
B.Sc. Computer Science - Shivraj College, Gadhinglaj (2019-2022)`),
    contact: () => print(`Email    <a class="hl" href="mailto:vishwkore@gmail.com">vishwkore@gmail.com</a>
Phone    +91 91721 86431
LinkedIn linkedin.com/in/vishwajeet-kore-93447925a
GitHub   github.com/vishwajeetkore`),
    resume: () => { print("Downloading resume...", "ok"); const a = document.createElement("a"); a.href = "Vishwajeet_Kore_Resume.pdf"; a.download = ""; a.click(); },
    theme: () => { $("#theme").click(); print("Theme toggled.", "ok"); },
    ls: () => print("about  skills  experience  projects  education  contact"),
    date: () => print(new Date().toString()),
    clear: () => (out.innerHTML = ""),
    sudo: () => print("vishwajeet is not in the sudoers file. This incident will be reported. 😄", "er"),
    kubectl: () => print(`NAME                    READY   STATUS    RESTARTS
portfolio-7d9c8b6f5-x2k9p   1/1     <span class="ok">Running</span>   0`),
  };
  print(`Welcome to Vishwajeet's terminal. Type <span class="hl">help</span> to begin.`, "ok");
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const v = inp.value.trim(); inp.value = "";
      if (!v) return;
      hist.push(v); hp = hist.length;
      print(`<span class="ps">vishwajeet@portfolio:~$</span> ${v.replace(/</g, "&lt;")}`);
      const fn = cmds[v.toLowerCase().split(" ")[0]];
      fn ? fn() : print(`command not found: ${v.replace(/</g, "&lt;")}. Try <span class="hl">help</span>`, "er");
    } else if (e.key === "ArrowUp") { e.preventDefault(); if (hp > 0) inp.value = hist[--hp]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); inp.value = hp < hist.length - 1 ? hist[++hp] : ((hp = hist.length), ""); }
  });
  body.addEventListener("click", () => inp.focus());

  /* ---------- Contact form -> mailto ---------- */
  $("#form").addEventListener("submit", (e) => {
    e.preventDefault();
    const n = $("#fName").value, em = $("#fEmail").value, m = $("#fMsg").value;
    const sub = encodeURIComponent("Portfolio enquiry from " + n);
    const bod = encodeURIComponent(m + "\n\n- " + n + " (" + em + ")");
    location.href = `mailto:vishwkore@gmail.com?subject=${sub}&body=${bod}`;
  });

  $("#year").textContent = new Date().getFullYear();
})();

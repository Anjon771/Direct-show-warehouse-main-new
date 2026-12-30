// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The red one comes out, the pile leans, then everybody is on the floor
  const pl = [...$("pl").children], EX = [90, 420, 190, 330, 130, 470, 250, 380], EY = [560, 566, 540, 556, 520, 540, 508, 516], ER = [8, -12, 160, 24, -30, 14, -8, 40];
  function scene(p) {
    const s = part(p, 0.08, 0.66), f = part(p, 0.7, 0.86), g = f * f, w = Math.sin(p * 46) * part(p, 0.26, 0.6) * 2.2, ln = part(p, 0.42, 0.7);
    pl.forEach((b, i) => { const y0 = 384 - i * 50 + part(p, 0.6, 0.7) * 26, x0 = 240 - ln * i * i * 1.6 + w * i, r0 = -ln * i * 1.7 + w * 0.6; b.setAttribute("transform", `translate(${x0 + (EX[i] - x0) * f} ${y0 + (EY[i] - y0) * g}) rotate(${r0 + (ER[i] - r0) * f})`); });
    const rx = 240 + s * 170; $("rd").setAttribute("transform", `translate(${rx + part(p, 0.86, 1) * 0} ${434 + g * 96}) rotate(${g * -6})`); $("hn").setAttribute("transform", `translate(${rx + 142 + (1 - part(p, 0, 0.08)) * 200 + part(p, 0.7, 0.78) * 420} 434)`);
    $("hl").style.opacity = p > 0.88 || (p > 0.3 && p < 0.44) ? 1 : 0; $("tx").textContent = p > 0.88 ? "Hello?" : "Can I help?";
  }
  const AT = [0, 0.27, 0.5, 0.74]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}

/* Charts for reports/sheep-industry/. Full ECharts options are generated into window.__SPECS. */
(function () {
  window.__JS_ERRORS = [];
  window.addEventListener("error", function (e) { window.__JS_ERRORS.push(String(e.message || e)); });
  var SPECS = window.__SPECS, INST = {};
  var FONT = '"Source Serif 4", "Songti SC", "Noto Serif CJK SC", "PingFang SC", "Microsoft YaHei", serif';

  function draw(k, v) {
    var o = SPECS[k][v];
    o.textStyle = Object.assign({}, o.textStyle, { fontFamily: FONT });
    INST[k].setOption(o, true);
  }
  function init() {
    window.__CHARTS = INST;
    document.querySelectorAll(".chart[id^='chart_']").forEach(function (el) {
      var k = el.id.slice(6);
      INST[k] = echarts.init(el, null, { renderer: "canvas" });
      draw(k, el.dataset.defaultView);
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn btn-sm png-btn"; b.textContent = "存 PNG";
      b.addEventListener("click", function () {
        var a = document.createElement("a");
        a.href = INST[k].getDataURL({ type: "png", pixelRatio: 2, backgroundColor: "#fffefb" });
        a.download = k + ".png"; a.click();
      });
      el.parentElement.querySelector(".fig-tools").appendChild(b);
    });
    document.querySelectorAll(".fig-tools [data-view]").forEach(function (b) {
      b.addEventListener("click", function () {
        b.parentElement.querySelectorAll("[data-view]").forEach(function (o) { o.classList.toggle("active", o === b); o.setAttribute("aria-pressed", o === b); });
        draw(b.dataset.cid, b.dataset.view);
      });
    });
    var t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () { Object.keys(INST).forEach(function (k) { INST[k].resize(); }); }, 120);
    });
    ["beforeprint", "afterprint"].forEach(function (ev) {
      window.addEventListener(ev, function () {
        document.querySelectorAll("details.app").forEach(function (d) { if (ev === "beforeprint") { d.dataset.was = d.open ? 1 : 0; d.open = true; } else if (d.dataset.was === "0") d.open = false; });
        Object.keys(INST).forEach(function (k) { INST[k].resize(); });
      });
    });
    spy();
  }

  function setupSpy() {
    // 当前位置：页面上最后一个已越过顶部基准线的标题；滚到页底时取最后一个
    var links = Array.prototype.slice.call(document.querySelectorAll(".sidebar nav a[data-target], .mobile-nav a[data-target]"));
    var side = document.querySelector(".sidebar"), current = document.getElementById("read-current");
    var map = {}, targets = [], last = null, queued = false;
    links.forEach(function (a) {
      var id = a.getAttribute("data-target"), el = document.getElementById(id);
      if (!map[id]) { map[id] = []; if (el) targets.push(el); }
      map[id].push(a);
    });
    function update() {
      queued = false;
      var hit = null, end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      targets.forEach(function (el) { if (el.getBoundingClientRect().top <= 96) hit = el; });
      if (end && window.scrollY > 0) hit = targets[targets.length - 1];
      if (hit === last) return;
      last = hit;
      links.forEach(function (a) { a.classList.remove("active"); });
      if (!hit) return;
      map[hit.id].forEach(function (a) { a.classList.add("active"); });
      if (current) current.textContent = map[hit.id][0].textContent;
      if (side && side.clientHeight) {
        var s = side.getBoundingClientRect(), r = side.querySelector("a.active").getBoundingClientRect();
        if (r.top < s.top + 40 || r.bottom > s.bottom - 40) side.scrollTop += r.top - s.top - side.clientHeight / 3;
      }
    }
    function queue() { if (!queued) { queued = true; window.requestAnimationFrame(update); } }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.querySelectorAll(".mobile-nav a[href^='#']").forEach(function (a) {
      a.addEventListener("click", function () { var d = a.closest("details"); if (d) d.open = false; });
    });
    update();
  }

  function spy() {
    setupSpy();
    var bar = document.getElementById("read-progress");
    function upd() { var h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + "%"; }
    window.addEventListener("scroll", upd, { passive: true }); upd();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

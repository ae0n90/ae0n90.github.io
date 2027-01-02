/* Charts for reports/feed-grain/. Specs are generated into #chart-specs-json. */
(function () {
  window.__JS_ERRORS = [];
  window.addEventListener("error", function (e) { window.__JS_ERRORS.push(String(e.message || e)); });
  var SPECS = JSON.parse(document.getElementById("chart-specs-json").textContent);
  var FONT = '"Source Serif 4", "Songti SC", "Noto Serif CJK SC", "PingFang SC", "Microsoft YaHei", serif';
  var INK = "#1f2320", MUTED = "#5c615c";
  var PAL = ["#1d4a3c", "#b07a2a", "#326b91", "#9a4338", "#5b9a84", "#7a6248", "#7a5c9e", "#6d7a72"];
  var INST = {}, CUR = {};

  function num(v, d) {
    if (v === null || v === undefined || v === "" || isNaN(v)) return "无数据";
    return Number(v).toLocaleString("zh-CN", { minimumFractionDigits: d, maximumFractionDigits: d }).replace("-", "−");
  }
  function axis(a, small) {
    return Object.assign({}, a, {
      axisLabel: Object.assign({ color: MUTED, fontFamily: FONT, fontSize: small ? 10 : 11, hideOverlap: true }, a.axisLabel || {}),
      axisLine: { lineStyle: { color: "#b9c7bd" } },
      splitLine: { show: a.type === "value" && a.grid !== false, lineStyle: { color: "#e6ece7" } },
      nameTextStyle: { color: MUTED, fontFamily: FONT, fontSize: 11, align: a.nameLocation === "middle" ? "center" : a.position === "right" ? "right" : "left" }
    });
  }
  function build(m) {
    var small = window.innerWidth <= 720;
    var cat = axis({ type: "category", data: m.x, boundaryGap: m.series.some(function (s) { return s.type === "bar"; }), axisTick: { alignWithLabel: true } }, small);
    if (m.horizontal) { cat.inverse = true; cat.axisLabel.hideOverlap = false; cat.axisLabel.interval = 0; }
    var vals = m.axes.map(function (a, i) {
      return axis({ type: "value", name: a.name, min: a.min, max: a.max, grid: i === 0, position: m.horizontal ? undefined : (i ? "right" : "left"), nameGap: m.horizontal ? 26 : 14, nameLocation: m.horizontal ? "middle" : "end" }, small);
    });
    return {
      animation: false, backgroundColor: "transparent", color: m.colors || PAL,
      textStyle: { fontFamily: FONT, color: INK },
      legend: m.series.length > 1 ? { top: 0, type: "scroll", textStyle: { color: INK, fontFamily: FONT, fontSize: 11.5 } } : undefined,
      grid: { left: m.horizontal ? 12 : 8, right: m.axes.length > 1 ? 8 : 22, top: m.series.length > 1 ? 62 : 40, bottom: m.horizontal ? 34 : 10, containLabel: true },
      tooltip: {
        trigger: "axis", confine: true, axisPointer: { type: m.horizontal || m.series[0].type === "bar" ? "shadow" : "line" },
        backgroundColor: "rgba(255,252,247,0.97)", borderColor: "#e4e0d8",
        textStyle: { color: INK, fontFamily: FONT, fontSize: 12 },
        formatter: function (ps) {
          var h = "<b>" + ps[0].axisValueLabel + "</b>";
          ps.forEach(function (p) {
            var s = m.series[p.seriesIndex];
            h += "<br>" + p.marker + p.seriesName + "：" + num(p.value, s.d === undefined ? 0 : s.d) + (p.value === null || p.value === undefined ? "" : " " + (s.unit || ""));
          });
          return h;
        }
      },
      xAxis: m.horizontal ? vals : cat, yAxis: m.horizontal ? cat : vals,
      series: m.series.map(function (s, i) {
        var o = { name: s.name, type: s.type, data: s.data, connectNulls: false };
        if (s.axis) o[m.horizontal ? "xAxisIndex" : "yAxisIndex"] = s.axis;
        if (s.stack) o.stack = s.stack;
        if (s.color) o.itemStyle = { color: s.color };
        if (s.type === "bar") o.barMaxWidth = 34;
        if (s.type === "line") {
          o.symbol = ["circle", "rect", "triangle", "diamond"][i % 4];
          o.symbolSize = 6; o.showSymbol = !(small && m.x.length > 20);
          o.lineStyle = { width: 2.2, type: s.dash || "solid" };
        }
        if (s.label) o.label = { show: true, position: s.stack ? "inside" : (m.horizontal ? "right" : "top"), color: s.stack ? "#fff" : INK, fontFamily: FONT, fontSize: 11, formatter: function (p) { return num(p.value, s.d || 0); } };
        if (i === 0 && m.zero) o.markLine = { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: "#8aa396", type: "solid" }, data: [m.horizontal ? { xAxis: 0 } : { yAxis: 0 }] };
        return o;
      })
    };
  }
  function draw(id, k) { CUR[id] = k; INST[id].setOption(build(SPECS[id][k]), true); }

  function init() {
    document.querySelectorAll(".chart[data-cid]").forEach(function (el) {
      INST[el.id] = echarts.init(el, null, { renderer: "canvas" });
      draw(el.id, 0);
      var tools = el.parentElement.querySelector(".fig-tools"), b = document.createElement("button");
      b.type = "button"; b.className = "btn btn-sm png-btn"; b.textContent = "存 PNG";
      b.addEventListener("click", function () {
        var a = document.createElement("a");
        a.href = INST[el.id].getDataURL({ type: "png", pixelRatio: 2, backgroundColor: "#fffefb" });
        a.download = el.id + ".png"; a.click();
      });
      tools.appendChild(b);
    });
    document.querySelectorAll("[data-mode-cid]").forEach(function (b) {
      b.addEventListener("click", function () {
        b.parentElement.querySelectorAll("[data-mode-cid]").forEach(function (o) { o.classList.toggle("active", o === b); o.setAttribute("aria-pressed", o === b); });
        draw(b.dataset.modeCid, Number(b.dataset.action));
      });
    });
    var t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () { Object.keys(INST).forEach(function (k) { INST[k].resize(); draw(k, CUR[k]); }); }, 120);
    });
    ["beforeprint", "afterprint"].forEach(function (ev) {
      window.addEventListener(ev, function () {
        document.querySelectorAll("details.app").forEach(function (d) { if (ev === "beforeprint") { d.dataset.was = d.open ? 1 : 0; d.open = true; } else if (d.dataset.was === "0") d.open = false; });
        Object.keys(INST).forEach(function (k) { INST[k].resize(); });
      });
    });
    scenario(); spy();
  }

  /* 2030 soybean-meal arithmetic: same formula as Table "情景" in the text. */
  function scenario() {
    var g = document.getElementById("sc-g"), s = document.getElementById("sc-s"), out = document.getElementById("sc-out");
    if (!g) return;
    function upd() {
      var gv = Number(g.value), sv = Number(s.value), i = Math.pow(1 + gv / 100, 5) * sv / 13 * 100;
      document.getElementById("sc-gv").textContent = num(gv, 1) + "%";
      document.getElementById("sc-sv").textContent = num(sv, 1) + "%";
      out.innerHTML = "2030年豆粕用量相当于基期的 <strong>" + num(i, 1) + "%</strong>（" + (i < 99.95 ? "减少 " + num(100 - i, 1) : i > 100.05 ? "增加 " + num(i - 100, 1) : "变化 0.0") + "%）。";
    }
    g.addEventListener("input", upd); s.addEventListener("input", upd); upd();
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

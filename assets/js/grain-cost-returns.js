(function () {
  window.__JS_ERRORS = [];
  window.addEventListener("error", function (e) {
    window.__JS_ERRORS.push(String(e.message || e));
  });

  var SPECS = JSON.parse(document.getElementById("chart-specs-json").textContent);
  var METAS = JSON.parse(document.getElementById("chart-meta-json").textContent);
  var INST = {};
  var STATE = {};
  var DPR = 1;
  var FONT = '"Source Serif 4", "Songti SC", "Noto Serif CJK SC", "PingFang SC", "Microsoft YaHei", serif';
  var INK = "#1f2320";
  var MUTED = "#5c615c";
  var LINE = "#e4e0d8";
  var PAL = ["#1d4a3c", "#2f6a57", "#b07a2a", "#9a4338", "#326b91", "#7a6248", "#4d6a8a", "#6d7a72"];
  var COLOR_MAP = {
    "#183A59": "#1d4a3c",
    "#2A7F86": "#2f6a57",
    "#D99A2B": "#b07a2a",
    "#C25E50": "#9a4338",
    "#3B6E8F": "#326b91",
    "#8D6E63": "#7a6248",
    "#5B6FB5": "#4d6a8a",
    "#7C8B9A": "#6d7a72",
    "#E07A5F": "#c46a4a",
    "#B5463B": "#8f3d34",
    "#1F6E6C": "#1d4a3c",
    "#B5463B": "#9a4338"
  };
  var DASHES = ["solid", "dashed", "dotted", "solid", "dashed", "dotted", "solid", "dashed"];
  var SYMBOLS = ["circle", "rect", "triangle", "diamond", "circle", "rect", "triangle", "diamond"];

  function currentDpr() {
    return Math.max(1, Math.min(window.devicePixelRatio || 1, 3));
  }

  function mapColor(c) {
    if (!c || typeof c !== "string") return c;
    return COLOR_MAP[c] || COLOR_MAP[c.toUpperCase()] || c;
  }

  function remapStyle(style) {
    if (!style || typeof style !== "object") return style;
    if (style.color) style.color = mapColor(style.color);
    return style;
  }

  function polishSeries(series, cid) {
    if (!Array.isArray(series)) return series;
    var lineCount = series.filter(function (s) { return s && s.type === "line"; }).length;
    series.forEach(function (s, i) {
      if (!s) return;
      if (s.itemStyle) remapStyle(s.itemStyle);
      if (s.lineStyle && s.lineStyle.color) s.lineStyle.color = mapColor(s.lineStyle.color);
      if (s.areaStyle && s.areaStyle.color) s.areaStyle.color = mapColor(s.areaStyle.color);
      if (Array.isArray(s.data)) {
        s.data.forEach(function (d) {
          if (d && typeof d === "object" && d.itemStyle) remapStyle(d.itemStyle);
        });
      }
      if (s.type === "line") {
        s.lineStyle = Object.assign({ width: 2.2 }, s.lineStyle || {});
        if (lineCount > 1 && (!s.lineStyle.type || s.lineStyle.type === "solid")) {
          s.lineStyle.type = DASHES[i % DASHES.length];
        }
        if (!s.symbol || s.symbol === "circle") s.symbol = SYMBOLS[i % SYMBOLS.length];
        s.symbolSize = s.symbolSize || (lineCount > 4 ? 6 : 7);
        s.showSymbol = s.showSymbol !== false;
      }
      if (s.markLine && s.markLine.lineStyle && s.markLine.lineStyle.color) {
        s.markLine.lineStyle.color = "#8aa396";
      }
    });
    return series;
  }

  function polishAxis(axis) {
    if (!axis) return axis;
    var list = Array.isArray(axis) ? axis : [axis];
    list.forEach(function (a) {
      if (!a) return;
      a.axisLabel = Object.assign({ color: MUTED, fontSize: 11, fontFamily: FONT }, a.axisLabel || {});
      a.axisLine = Object.assign({ lineStyle: { color: "#b9c7bd" } }, a.axisLine || {});
      if (a.splitLine !== false) {
        a.splitLine = Object.assign({ lineStyle: { color: "#e6ece7" } }, a.splitLine || {});
      }
      a.nameTextStyle = Object.assign({ color: MUTED, fontFamily: FONT }, a.nameTextStyle || {});
    });
    return axis;
  }

  function polishOption(opt, cid) {
    if (!opt) return opt;
    opt.backgroundColor = "transparent";
    opt.color = PAL;
    opt.textStyle = Object.assign({ fontFamily: FONT, color: INK, fontSize: 12 }, opt.textStyle || {}, { fontFamily: FONT, color: INK });
    if (opt.legend) {
      opt.legend.textStyle = Object.assign({ color: INK, fontFamily: FONT, fontSize: 11.5 }, opt.legend.textStyle || {});
      opt.legend.itemGap = opt.legend.itemGap || 12;
    }
    if (opt.tooltip) {
      opt.tooltip.backgroundColor = "rgba(255,252,247,0.97)";
      opt.tooltip.borderColor = LINE;
      opt.tooltip.textStyle = Object.assign({ color: INK, fontFamily: FONT, fontSize: 12 }, opt.tooltip.textStyle || {});
      opt.tooltip.extraCssText = "font-variant-numeric: tabular-nums; box-shadow: none;";
    }
    if (opt.toolbox && opt.toolbox.feature && opt.toolbox.feature.saveAsImage) {
      opt.toolbox.feature.saveAsImage.pixelRatio = Math.max(2, currentDpr());
      opt.toolbox.feature.saveAsImage.backgroundColor = "#fffcf7";
    }
    polishAxis(opt.xAxis);
    polishAxis(opt.yAxis);
    polishSeries(opt.series, cid);
    tightenForViewport(opt);
    return opt;
  }

  function tightenForViewport(opt) {
    if (!opt || window.innerWidth > 720) return opt;
    var xa = Array.isArray(opt.xAxis) ? opt.xAxis[0] : opt.xAxis;
    if (xa && xa.type === "category" && xa.data && xa.data.length > 16) {
      xa.axisLabel = xa.axisLabel || {};
      var n = xa.data.length;
      xa.axisLabel.interval = function (index) { return index === 0 || index === n - 1 || index % 10 === 0; };
      xa.axisLabel.fontSize = 10;
    }
    if (xa && xa.type === "value" && xa.min >= 1990) {
      xa.axisLabel = Object.assign({}, xa.axisLabel || {}, { fontSize: 10, hideOverlap: true });
    }
    (opt.series || []).forEach(function (s) {
      if (s && s.markLine && Array.isArray(s.markLine.data)) {
        s.markLine.data.forEach(function (d) {
          if (d && d.label) d.label.show = false;
        });
      }
    });
    if (opt.grid) {
      var g = Array.isArray(opt.grid) ? opt.grid[0] : opt.grid;
      if (g) {
        var namedY = (Array.isArray(opt.yAxis) ? opt.yAxis : [opt.yAxis]).some(function (y) { return y && y.name; });
        g.left = namedY ? Math.max(g.left || 48, 70) : Math.min(g.left || 48, 42);
        g.right = Math.min(g.right || 36, 28);
        g.top = Math.max(g.top || 56, 52);
      }
    }
    return opt;
  }

  function fnum(v, d) {
    if (v === null || v === undefined || isNaN(v)) return "-";
    return Number(v).toLocaleString("zh-CN", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function makeLabelFormatter(m) {
    return function (p) {
      var val = (p.data && typeof p.data === "object" && p.data.actual !== undefined) ? p.data.actual : (Array.isArray(p.value) ? p.value[1] : p.value);
      if (val === null || val === undefined) return "";
      var d = m.label_fmt === "toFixed0" ? 0 : (m.label_fmt === "toFixed2" ? 2 : 1);
      if (p.data && p.data.is_delta) return (val > 0 ? "+" : "") + fnum(val, d);
      if (m.signedLabel && val > 0) return "+" + fnum(val, d);
      return fnum(val, d);
    };
  }

  function makeTooltip(m, cid) {
    return function (params) {
      var list = Array.isArray(params) ? params : [params];
      list = list.filter(function (p) { return !(m.wf && p.seriesName === "辅助底"); });
      if (!list.length) return "";
      var state = STATE[cid] || {};
      var unitMap = state.unitMap || m.units || {};
      var dec = m.decimals !== undefined ? m.decimals : 2;

      if (state.scatterCorn) {
        var v = list[0].value;
        return '<div style="font-weight:700;margin-bottom:4px;">' + list[0].name + "</div>" +
          '<div>每亩净利润：<b style="color:' + (v[1] >= 0 ? "#1d4a3c" : "#9a4338") + '">' + fnum(v[1], 2) + " 元/亩</b></div>" +
          "<div>土地成本：" + fnum(v[0], 2) + " 元/亩</div>" +
          "<div>人工成本：" + fnum(v[2], 2) + " 元/亩</div>" +
          "<div>现金收益：" + fnum(v[3], 2) + " 元/亩</div>" +
          "<div>主产品单产：" + fnum(v[4], 2) + " 公斤/亩</div>";
      }
      var first = list[0];
      var title = "";
      if (m.isTimeCat) title = (first.axisValue || first.name) + " 年";
      else if (m.cat_axis || m.horizontal) title = first.name || first.axisValueLabel || first.axisValue;
      else title = (Array.isArray(first.value) ? first.value[0] : first.axisValue) + " 年";
      var out = '<div style="font-weight:700;margin-bottom:5px;border-bottom:1px solid #d9e1da;padding-bottom:4px;">' + title + "</div>";
      list.forEach(function (p) {
        var val = Array.isArray(p.value) ? p.value[1] : p.value;
        var unit = unitMap[p.seriesName] !== undefined ? unitMap[p.seriesName] : "";
        var lbl = p.seriesName;
        if (m.wf) {
          if (p.data && p.data.actual !== undefined) val = p.data.actual;
          lbl = p.name;
        }
        var prefix = (m.wf && p.data && p.data.is_delta && val > 0) ? "+" : "";
        if (val !== null && val !== undefined) {
          out += '<div style="display:flex;justify-content:space-between;gap:22px;margin:2px 0;">' +
            "<span>" + p.marker + lbl + "</span><b>" + prefix + fnum(val, dec) + (unit ? " " + unit : "") + "</b></div>";
        }
      });
      return out;
    };
  }

  function buildWfData(p) {
    var c0 = p.c0, c1 = p.c1, eq = p.eq, ew = p.ew;
    var l1 = c0 + eq, l2 = l1 + ew;
    var items = [
      { name: p.y0 + "年人工成本", low: 0, high: c0, actual: c0, isDelta: false, color: "#183A59" },
      { name: "用工数量变动效应", low: Math.min(c0, l1), high: Math.max(c0, l1), actual: eq, isDelta: true, color: eq >= 0 ? "#2A7F86" : "#C25E50" },
      { name: "综合日工价变动效应", low: Math.min(l1, l2), high: Math.max(l1, l2), actual: ew, isDelta: true, color: ew >= 0 ? "#2A7F86" : "#C25E50" },
      { name: p.y1 + "年人工成本", low: 0, high: c1, actual: c1, isDelta: false, color: "#183A59" }
    ];
    items.forEach(function (it) {
      var txt = (it.isDelta && it.actual > 0 ? "+" : "") + Number(it.actual).toFixed(1);
      it.labelText = txt.replace("-", "−");
    });
    return items;
  }

  function makeWfSeries(items) {
    var sdata = items.map(function (it, i) {
      return { value: [i, it.low, it.high], name: it.name, itemStyle: { color: it.color } };
    });
    return {
      name: "人工成本瀑布", type: "custom", encode: { x: 0, y: [1, 2] },
      data: sdata,
      renderItem: function (params, api) {
        var idx = params.dataIndex;
        var it = items[idx];
        if (!it) return { type: "group", children: [] };
        var pLow = api.coord([api.value(0), api.value(1)]);
        var pHigh = api.coord([api.value(0), api.value(2)]);
        var yTop = Math.min(pLow[1], pHigh[1]);
        var h = Math.max(2, Math.abs(pLow[1] - pHigh[1]));
        var w = 56, x = pLow[0] - w / 2;
        return { type: "group", children: [
          { type: "rect", shape: { x: x, y: yTop, width: w, height: h, r: 1 }, style: { fill: it.color } },
          { type: "text", style: { text: it.labelText, x: x + w / 2, y: yTop - 8, textAlign: "center", textVerticalAlign: "bottom", fontSize: 12.5, fontWeight: 700, fontFamily: FONT, fill: it.color } }
        ] };
      }
    };
  }

  function makeWfTip(items) {
    return function (params) {
      var it = items[params.dataIndex];
      if (!it) return "";
      var v = (it.isDelta && it.actual > 0 ? "+" : "") + Number(it.actual).toFixed(2).replace("-", "−");
      return '<div style="font-weight:700;margin-bottom:4px;">' + it.name + "</div><div>金额：<b>" + v + " 元/亩</b></div>";
    };
  }

  function themedSet(inst, patch, extra) {
    polishOption(patch);
    inst.setOption(patch, extra);
  }

  function initOne(cid) {
    var el = document.getElementById(cid);
    if (!el) return;
    var opt = JSON.parse(JSON.stringify(SPECS[cid]));
    var m = METAS[cid] || {};
    if (m.barOnly || m.horizontal || m.barOnlyAxisPointer) {
      opt.tooltip.axisPointer = { type: "shadow" };
    }
    var ya = Array.isArray(opt.yAxis) ? opt.yAxis : [opt.yAxis];
    ya.forEach(function (y) { if (y) delete y.name; });
    var xa = Array.isArray(opt.xAxis) ? opt.xAxis : [opt.xAxis];
    xa.forEach(function (x) {
      if (x && x.type === "value") {
        var prevF = x.axisLabel && x.axisLabel.formatter;
        if (!(typeof prevF === "string" && prevF.indexOf("%") >= 0)) {
          x.axisLabel = Object.assign({}, x.axisLabel || {}, { formatter: function (v) { return String(v).replace(/,/g, ""); } });
        }
      }
    });
    if (m.isTimeCat && opt.xAxis && opt.xAxis.data) {
      var catN = opt.xAxis.data.length;
      opt.xAxis.axisLabel = opt.xAxis.axisLabel || {};
      opt.xAxis.axisLabel.interval = function (index) { return index === 0 || index === catN - 1 || index % 5 === 0; };
    }
    if (!m.wfCustom) opt.tooltip.formatter = makeTooltip(m, cid);

    if (m.label_fmt) {
      opt.series.forEach(function (s) {
        if (s.type === "bar" && s.label && s.label.show) {
          s.label.formatter = makeLabelFormatter(m);
        }
      });
    }

    if (m.wfCustom) {
      var wp = SPECS.fig5b_lmdi_presets[m.wfDefault];
      var witems = buildWfData(wp);
      var cats = [wp.y0 + "年\n人工成本", "用工数量\n变动效应", "综合日工价\n变动效应", wp.y1 + "年\n人工成本"];
      opt.xAxis = { type: "category", data: cats, axisLabel: { interval: 0, fontSize: 11.5, lineHeight: 17, color: INK, fontFamily: FONT }, axisLine: { lineStyle: { color: "#b9c7bd" } }, axisTick: { show: false } };
      opt.series = [makeWfSeries(witems)];
      opt.tooltip.formatter = makeWfTip(witems);
    }

    polishOption(opt, cid);
    var inst = echarts.init(el, null, { renderer: "canvas", devicePixelRatio: currentDpr() });
    inst.setOption(opt);
    INST[cid] = inst;
    STATE[cid] = { unitMap: Object.assign({}, m.units || {}), mode: "default" };
  }

  function bindToolbars() {
    document.querySelectorAll("[data-chart-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-chart-btn");
        var act = btn.getAttribute("data-action");
        btn.parentElement.querySelectorAll("button").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var inst = INST[cid];
        if (!inst) return;
        var m = METAS[cid];

        if (cid === "fig1_overview") {
          if (act === "real") {
            var sr = JSON.parse(JSON.stringify(SPECS.fig1_overview_real_series));
            sr[2].markLine = SPECS.fig1_overview.series[2].markLine;
            themedSet(inst, { series: sr }, { replaceMerge: ["series"] });
          } else {
            themedSet(inst, { series: JSON.parse(JSON.stringify(SPECS.fig1_overview.series)) }, { replaceMerge: ["series"] });
          }
        } else if (cid === "fig4_cost_share") {
          if (act === "abs") {
            themedSet(inst, { yAxis: [{ max: null, axisLabel: { formatter: function (v) { return String(v); } } }], series: JSON.parse(JSON.stringify(SPECS.fig4_cost_share_abs_series)) }, { replaceMerge: ["series"] });
          } else {
            themedSet(inst, { yAxis: [{ min: 0, max: 100, axisLabel: { formatter: "{value}%" } }], series: JSON.parse(JSON.stringify(SPECS.fig4_cost_share.series)) }, { replaceMerge: ["series"] });
          }
        } else if (cid === "fig5b_lmdi") {
          var p = SPECS.fig5b_lmdi_presets[act];
          var witems = buildWfData(p);
          var cats = [p.y0 + "年\n人工成本", "用工数量\n变动效应", "综合日工价\n变动效应", p.y1 + "年\n人工成本"];
          inst.setOption({ xAxis: { data: cats }, series: [makeWfSeries(witems)] });
          inst.setOption({ tooltip: { formatter: makeWfTip(witems) } });
        } else if (cid === "fig7_material") {
          if (act === "share") {
            var ss = JSON.parse(JSON.stringify(SPECS.fig7_material_share_series));
            themedSet(inst, { yAxis: [{ axisLabel: { formatter: "{value}%" } }], series: ss }, { replaceMerge: ["series"] });
            STATE[cid].unitMap = { "化肥费占比": "%", "租赁作业费占比": "%", "机械作业费占比": "%", "种子费占比": "%", "农药费占比": "%" };
          } else {
            themedSet(inst, { yAxis: [{ axisLabel: { formatter: function (v) { return String(v); } } }], series: JSON.parse(JSON.stringify(SPECS.fig7_material.series)) }, { replaceMerge: ["series"] });
            STATE[cid].unitMap = Object.assign({}, m.units);
          }
        } else if (SPECS[cid + "_sets"]) {
          var sets = SPECS[cid + "_sets"];
          var sel = STATE[cid].sel || (STATE[cid].sel = sets.init.slice());
          var kv = act.split(":");
          sel[Number(kv[0])] = kv[1];
          var pack = sets.data[sel.join("|")];
          var um = {};
          var lines = pack.n.map(function (nm, i) {
            um[nm] = pack.u;
            return {
              name: nm, type: "line", z: 3, showSymbol: sets.symbol, symbol: "circle", symbolSize: 5.5, connectNulls: false,
              data: pack.v[i].map(function (v, j) { return [pack.y0 + j, v]; }),
              lineStyle: { width: sets.width, color: pack.c[i] }, itemStyle: { color: pack.c[i] }, emphasis: { focus: "series" }
            };
          });
          if (pack.zero) lines[0].markLine = JSON.parse(JSON.stringify(sets.zeroLine));
          STATE[cid].unitMap = um;
          themedSet(inst, { series: lines }, { replaceMerge: ["series"] });
        } else if (cid === "fig14d_rice_prov") {
          var ro = JSON.parse(JSON.stringify(SPECS.fig14d_rice_prov_modes[act]));
          ro.tooltip = Object.assign({}, ro.tooltip, { axisPointer: { type: "shadow" }, formatter: makeTooltip(m, cid) });
          ro.xAxis.axisLabel = Object.assign({}, ro.xAxis.axisLabel || {}, { formatter: function (v) { return String(v).replace(/,/g, ""); } });
          ro.series[0].label = Object.assign({}, ro.series[0].label || {}, { formatter: function (p) { return fnum(p.value, 0); } });
          themedSet(inst, ro, true);
        } else if (cid === "fig15a_us_cn_price") {
          var srp = JSON.parse(JSON.stringify(SPECS.fig15a_us_cn_price_modes[act]));
          themedSet(inst, { series: srp }, { replaceMerge: ["series"] });
          if (INST["fig15b_us_cn_cpr"]) {
            var src = JSON.parse(JSON.stringify(SPECS.fig15b_us_cn_cpr_modes[act]));
            themedSet(INST["fig15b_us_cn_cpr"], { series: src }, { replaceMerge: ["series"] });
            document.querySelectorAll('[data-chart-btn="fig15b_us_cn_cpr"]').forEach(function (b) {
              b.classList.toggle("active", b.getAttribute("data-action") === act);
            });
          }
        } else if (cid === "fig15b_us_cn_cpr") {
          var src2 = JSON.parse(JSON.stringify(SPECS.fig15b_us_cn_cpr_modes[act]));
          themedSet(inst, { series: src2 }, { replaceMerge: ["series"] });
          if (INST["fig15a_us_cn_price"]) {
            var srp2 = JSON.parse(JSON.stringify(SPECS.fig15a_us_cn_price_modes[act]));
            themedSet(INST["fig15a_us_cn_price"], { series: srp2 }, { replaceMerge: ["series"] });
            document.querySelectorAll('[data-chart-btn="fig15a_us_cn_price"]').forEach(function (b) {
              b.classList.toggle("active", b.getAttribute("data-action") === act);
            });
          }
        } else if (cid === "fig13_corn_region") {
          if (act === "scatter") {
            var so = JSON.parse(JSON.stringify(SPECS.fig13_corn_region_scatter));
            so.tooltip = { trigger: "item", backgroundColor: "rgba(255,252,247,0.97)", borderColor: LINE, textStyle: { color: INK, fontSize: 12, fontFamily: FONT }, formatter: makeTooltip(m, cid) };
            so.series[0].symbolSize = function (val) { return Math.max(11, Math.min(32, 8 + val[2] / 42)); };
            so.series[0].label = { show: true, fontSize: 10.5, color: INK, fontFamily: FONT, formatter: function (p) { return p.data.name; } };
            so.xAxis.axisLabel = { formatter: function (v) { return String(v); } };
            so.grid = Object.assign({}, so.grid || {}, { left: 78, right: 28, containLabel: true });
            if (so.yAxis) {
              so.yAxis.name = so.yAxis.name || "每亩净利润（元/亩）";
              so.yAxis.nameGap = 46;
              so.yAxis.nameLocation = "middle";
            }
            STATE[cid].scatterCorn = true;
            themedSet(inst, so, true);
          } else {
            STATE[cid].scatterCorn = false;
            var bo = JSON.parse(JSON.stringify(SPECS.fig13_corn_region));
            bo.tooltip = Object.assign({}, bo.tooltip, { formatter: makeTooltip(METAS[cid], cid) });
            bo.xAxis.axisLabel = { formatter: function (v) { return String(v); }, hideOverlap: true };
            bo.series[0].label = { show: true, fontSize: 10.5, color: INK, formatter: function (p) { return fnum(p.value, 0); } };
            themedSet(inst, bo, true);
          }
        }
      });
    });

    document.querySelectorAll("[data-zoom-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-zoom-btn");
        var y0 = Number(btn.getAttribute("data-y0"));
        btn.parentElement.querySelectorAll("button").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var m = METAS[cid] || {};
        if (m.isTimeCat) {
          var catArr = INST[cid].getOption().xAxis[0].data;
          var idx = catArr.indexOf(String(y0));
          INST[cid].setOption({ xAxis: { min: idx >= 0 ? idx : 0, max: catArr.length - 1 } });
        } else {
          INST[cid].setOption({ xAxis: { min: y0, max: 2025 } });
        }
      });
    });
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

  function resizeAll() {
    var next = currentDpr();
    var dprChanged = next !== DPR;
    DPR = next;
    Object.keys(INST).forEach(function (k) {
      try {
        if (dprChanged) {
          var el = INST[k].getDom();
          var opt = INST[k].getOption();
          INST[k].dispose();
          var inst = echarts.init(el, null, { renderer: "canvas", devicePixelRatio: DPR });
          inst.setOption(opt, true);
          INST[k] = inst;
        } else {
          INST[k].resize();
        }
      } catch (e) {}
    });
  }

  function initAll() {
    DPR = currentDpr();
    document.querySelectorAll("div.chart[data-cid]").forEach(function (el) {
      var cid = el.getAttribute("data-cid");
      try { initOne(cid); } catch (err) { window.__JS_ERRORS.push(cid + ": " + String(err)); }
    });
    try { bindToolbars(); } catch (err) { window.__JS_ERRORS.push("toolbar: " + String(err)); }
    try { setupSpy(); } catch (err) { window.__JS_ERRORS.push("spy: " + String(err)); }
    try {
      var bar = document.getElementById("read-progress");
      if (bar) {
        var upd = function () {
          var h = document.documentElement.scrollHeight - window.innerHeight;
          bar.style.width = (h > 0 ? Math.min(100, Math.max(0, window.scrollY / h * 100)) : 0) + "%";
        };
        window.addEventListener("scroll", upd, { passive: true });
        upd();
      }
    } catch (err) {}

    var rTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(rTimer);
      rTimer = setTimeout(resizeAll, 120);
    });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        clearTimeout(rTimer);
        rTimer = setTimeout(resizeAll, 150);
      });
      document.querySelectorAll("div.chart[data-cid]").forEach(function (el) { ro.observe(el); });
    }

    window.addEventListener("beforeprint", function () {
      document.querySelectorAll("details.app").forEach(function (d) { d.setAttribute("data-was-open", d.open ? "1" : "0"); d.open = true; });
      Object.keys(INST).forEach(function (k) { try { INST[k].resize(); } catch (e) {} });
    });
    window.addEventListener("afterprint", function () {
      document.querySelectorAll("details.app").forEach(function (d) { if (d.getAttribute("data-was-open") === "0") d.open = false; });
      Object.keys(INST).forEach(function (k) { try { INST[k].resize(); } catch (e) {} });
    });

    setTimeout(function () {
      var total = Object.keys(INST).length, ok = 0, canvasOk = 0;
      Object.keys(INST).forEach(function (k) {
        var inst = INST[k];
        var el = inst.getDom();
        var cvs = el.querySelectorAll("canvas");
        if (cvs.length && cvs[0].width > 100 && cvs[0].height > 100) canvasOk++;
        var opt = inst.getOption();
        if (opt && opt.series && opt.series.length && opt.series.some(function (s) { return s.data && s.data.length > 0; })) ok++;
      });
      var qa = { totalContainers: document.querySelectorAll("div.chart[data-cid]").length, initialized: total, seriesNonEmpty: ok, canvasSized: canvasOk, jsErrors: window.__JS_ERRORS };
      var qparams = new URLSearchParams(window.location.search);
      if (qparams.get("qa") === "1") {
        var btns = Array.prototype.slice.call(document.querySelectorAll("[data-chart-btn], [data-zoom-btn]"));
        var failedBtns = [];
        btns.forEach(function (b) {
          try {
            b.click();
            var cid = b.getAttribute("data-chart-btn") || b.getAttribute("data-zoom-btn");
            var inst = INST[cid];
            var opt = inst && inst.getOption();
            var hasData = opt && opt.series && opt.series.some(function (sr) { return sr.data && sr.data.length > 0 && sr.type; });
            if (!hasData) failedBtns.push((b.innerText || "") + "(empty series)");
          } catch (e) {
            failedBtns.push((b.innerText || "") + ":" + String(e));
          }
        });
        var overflow = [];
        document.querySelectorAll("body *").forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.width > 0 && (r.right > window.innerWidth + 2 || r.left < -2)) {
            overflow.push((el.tagName || "") + "." + String(el.className || "").slice(0, 40) + " left=" + Math.round(r.left) + " right=" + Math.round(r.right));
          }
        });
        qa.interactions = { testedButtons: btns.length, failedButtons: failedBtns, overflowCount: overflow.length, overflowSample: overflow.slice(0, 12), viewportWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth };
      }
      var tag = document.createElement("script");
      tag.id = "qa-result-json";
      tag.type = "application/json";
      tag.textContent = JSON.stringify(qa);
      document.body.appendChild(tag);

      var params = new URLSearchParams(window.location.search);
      var shot = params.get("shot");
      if (shot) {
        document.documentElement.style.scrollBehavior = "auto";
        var mode = params.get("mode");
        if (mode) { var mb = document.querySelector('[data-action="' + mode + '"]'); if (mb) mb.click(); }
        var target = document.getElementById(shot);
        if (target) {
          var jump = function () { target.scrollIntoView({ block: "start" }); };
          jump();
          setTimeout(jump, 200);
          setTimeout(jump, 450);
        }
      }
    }, 600);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(initAll, 50); });
  else setTimeout(initAll, 50);
})();

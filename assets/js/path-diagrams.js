// Local path diagrams for the metrics essays. No external requests.
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var markerSeq = 0;

  function el(name, attrs, parent) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (key) {
      node.setAttribute(key, attrs[key]);
    });
    if (parent) parent.appendChild(node);
    return node;
  }

  function resolveColor(fig, varName) {
    var probe = document.createElement("span");
    probe.style.position = "absolute";
    probe.style.color = "var(" + varName + ")";
    fig.appendChild(probe);
    var value = getComputedStyle(probe).color;
    fig.removeChild(probe);
    return value;
  }

  function colors(fig) {
    return {
      causal: resolveColor(fig, "--path-causal"),
      back: resolveColor(fig, "--path-back"),
      blocked: resolveColor(fig, "--path-blocked"),
      spurious: resolveColor(fig, "--path-spurious"),
      node: resolveColor(fig, "--path-node"),
      nodeStroke: resolveColor(fig, "--path-node-stroke"),
      box: resolveColor(fig, "--path-box"),
      boxStroke: resolveColor(fig, "--path-box-stroke")
    };
  }

  function markers(svg, palette) {
    var defs = el("defs", {}, svg);
    var prefix = "m" + (++markerSeq) + "-";
    var urls = {};
    Object.keys(palette).forEach(function (id) {
      var mid = prefix + id;
      var marker = el("marker", {
        id: mid,
        viewBox: "0 0 10 10",
        refX: "9.2",
        refY: "5",
        markerWidth: "9",
        markerHeight: "9",
        orient: "auto",
        markerUnits: "userSpaceOnUse"
      }, defs);
      el("path", { d: "M 0 1.1 L 10 5 L 0 8.9 Z", fill: palette[id] }, marker);
      urls[id] = "url(#" + mid + ")";
    });
    return urls;
  }

  function nodeSpec(label) {
    if (/[A-Za-z]/.test(label) && label.length > 2) {
      return { r: 28, size: 13 };
    }
    return { r: 22, size: 16 };
  }

  function drawBox(svg, palette, x, y, spec) {
    var box = spec.r + 12;
    el("rect", {
      x: x - box,
      y: y - box,
      width: box * 2,
      height: box * 2,
      rx: 8,
      fill: palette.box,
      stroke: palette.boxStroke,
      "stroke-width": "1.7"
    }, svg);
  }

  function drawNode(svg, palette, x, y, label, spec) {
    el("circle", {
      cx: x,
      cy: y,
      r: spec.r,
      fill: palette.node,
      stroke: palette.nodeStroke,
      "stroke-width": "1.6"
    }, svg);
    var text = el("text", {
      x: x,
      y: y,
      "text-anchor": "middle",
      "dominant-baseline": "central",
      "font-size": spec.size
    }, svg);
    text.textContent = label;
  }

  function arrow(svg, marks, palette, x1, y1, x2, y2, kind, r1, r2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    var sx = x1 + ux * r1;
    var sy = y1 + uy * r1;
    var ex = x2 - ux * (r2 + 9);
    var ey = y2 - uy * (r2 + 9);
    var color = palette[kind];
    var dashed = kind === "blocked" || kind === "spurious";
    el("line", {
      x1: sx,
      y1: sy,
      x2: ex,
      y2: ey,
      stroke: color,
      "stroke-width": kind === "blocked" ? "2" : "2.3",
      "stroke-dasharray": dashed ? "6 5" : "none",
      "stroke-linecap": "round",
      "marker-end": marks[kind]
    }, svg);
    if (kind === "blocked") {
      var midX = (sx + ex) / 2;
      var midY = (sy + ey) / 2;
      var px = -uy;
      var py = ux;
      el("line", {
        x1: midX - px * 8,
        y1: midY - py * 8,
        x2: midX + px * 8,
        y2: midY + py * 8,
        stroke: color,
        "stroke-width": "2.2",
        "stroke-linecap": "round"
      }, svg);
    }
  }

  function insetToward(px, py, qx, qy, d) {
    var dx = qx - px;
    var dy = qy - py;
    var dist = Math.hypot(dx, dy) || 1;
    return [px + (dx / dist) * d, py + (dy / dist) * d];
  }

  function curve(svg, marks, palette, x1, y1, x2, y2, side, kind, r1, r2) {
    var gap = kind === "spurious" ? 16 : 0;
    var s0x = x1;
    var s0y = y1 + (side === "above" ? -(r1 + gap) : r1);
    var e0x = x2;
    var e0y = y2 + (side === "above" ? -(r2 + gap) : r2);
    var cpx = (x1 + x2) / 2;
    var cpy = side === "above" ? Math.min(y1, y2) - 78 : Math.max(y1, y2) + 78;
    var start = insetToward(s0x, s0y, cpx, cpy, 2);
    var end = insetToward(e0x, e0y, cpx, cpy, kind === "spurious" ? 2 : 12);
    var color = palette[kind];
    var dashed = kind === "blocked" || kind === "spurious";
    el("path", {
      d: "M " + start[0] + " " + start[1] + " Q " + cpx + " " + cpy + " " + end[0] + " " + end[1],
      fill: "none",
      stroke: color,
      "stroke-width": "2.3",
      "stroke-dasharray": dashed ? "6 5" : "none",
      "stroke-linecap": "round",
      "marker-end": kind === "spurious" ? "none" : marks[kind]
    }, svg);
  }

  function controlled(fig) {
    var on = fig.querySelector('.path-toggle button[data-on="1"]');
    return on && on.getAttribute("aria-pressed") === "true";
  }

  function draw(fig) {
    var kind = fig.getAttribute("data-diagram");
    var stage = fig.querySelector(".path-stage");
    var on = controlled(fig);
    var palette = colors(fig);
    var labels = {
      talent: fig.getAttribute("data-talent") || "Talent",
      looks: fig.getAttribute("data-looks") || "Looks",
      star: fig.getAttribute("data-star") || "Star"
    };
    stage.innerHTML = "";
    var svg = el("svg", {
      viewBox: "0 0 480 230",
      role: "img",
      focusable: "false",
      "aria-hidden": "true"
    }, stage);
    var marks = markers(svg, {
      causal: palette.causal,
      back: palette.back,
      blocked: palette.blocked,
      spurious: palette.spurious
    });

    if (kind === "confounder") {
      var z = [240, 52];
      var x = [118, 176];
      var y = [362, 176];
      var spec = nodeSpec("Z");
      if (on) drawBox(svg, palette, z[0], z[1], spec);
      arrow(svg, marks, palette, z[0], z[1], x[0], x[1], on ? "blocked" : "back", spec.r, spec.r);
      arrow(svg, marks, palette, z[0], z[1], y[0], y[1], on ? "blocked" : "back", spec.r, spec.r);
      arrow(svg, marks, palette, x[0], x[1], y[0], y[1], "causal", spec.r, spec.r);
      drawNode(svg, palette, x[0], x[1], "X", spec);
      drawNode(svg, palette, y[0], y[1], "Y", spec);
      drawNode(svg, palette, z[0], z[1], "Z", spec);
    } else if (kind === "mediator") {
      var mx = [86, 96];
      var mz = [240, 96];
      var my = [394, 96];
      var mspec = nodeSpec("Z");
      if (on) drawBox(svg, palette, mz[0], mz[1], mspec);
      arrow(svg, marks, palette, mx[0], mx[1], mz[0], mz[1], on ? "blocked" : "causal", mspec.r, mspec.r);
      arrow(svg, marks, palette, mz[0], mz[1], my[0], my[1], on ? "blocked" : "causal", mspec.r, mspec.r);
      curve(svg, marks, palette, mx[0], mx[1], my[0], my[1], "below", "causal", mspec.r, mspec.r);
      drawNode(svg, palette, mx[0], mx[1], "X", mspec);
      drawNode(svg, palette, my[0], my[1], "Y", mspec);
      drawNode(svg, palette, mz[0], mz[1], "Z", mspec);
    } else {
      var top = nodeSpec(labels.talent);
      var mid = nodeSpec(labels.star);
      var a = [104, 68];
      var b = [376, 68];
      var c = [240, 178];
      if (on) drawBox(svg, palette, c[0], c[1], mid);
      arrow(svg, marks, palette, a[0], a[1], c[0], c[1], "causal", top.r, mid.r);
      arrow(svg, marks, palette, b[0], b[1], c[0], c[1], "causal", top.r, mid.r);
      if (on) {
        curve(svg, marks, palette, a[0], a[1], b[0], b[1], "above", "spurious", top.r, top.r);
      }
      drawNode(svg, palette, a[0], a[1], labels.talent, top);
      drawNode(svg, palette, b[0], b[1], labels.looks, top);
      drawNode(svg, palette, c[0], c[1], labels.star, mid);
    }

    var bbox = svg.getBBox();
    if (bbox.width > 0 && bbox.height > 0) {
      var padX = 36;
      var padY = 28;
      svg.setAttribute("viewBox", [
        bbox.x - padX,
        bbox.y - padY,
        bbox.width + padX * 2,
        bbox.height + padY * 2
      ].join(" "));
    }
  }

  function enhance(fig) {
    var group = fig.querySelector(".path-toggle");
    var caption = fig.querySelector(".path-caption");
    if (!group || !caption) return;
    var offText = caption.textContent;
    var onText = caption.getAttribute("data-on") || offText;
    group.addEventListener("click", function (event) {
      var btn = event.target.closest("button");
      if (!btn || !group.contains(btn)) return;
      var on = btn.getAttribute("data-on") === "1";
      group.querySelectorAll("button").forEach(function (button) {
        button.setAttribute("aria-pressed", button === btn ? "true" : "false");
      });
      caption.textContent = on ? onText : offText;
      draw(fig);
    });
    draw(fig);
    var img = fig.querySelector(".path-fallback");
    if (img) img.setAttribute("aria-hidden", "true");
    caption.setAttribute("aria-live", "polite");
  }

  document.querySelectorAll(".path-fig").forEach(function (fig) {
    try {
      enhance(fig);
      fig.classList.add("is-ready");
    } catch (err) {
      // Leave the static pair image in place.
    }
  });

  if (window.matchMedia) {
    var scheme = window.matchMedia("(prefers-color-scheme: dark)");
    var redraw = function () {
      document.querySelectorAll(".path-fig.is-ready").forEach(function (fig) {
        try {
          draw(fig);
        } catch (err) {}
      });
    };
    if (scheme.addEventListener) scheme.addEventListener("change", redraw);
  }
})();

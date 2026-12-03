// Local path diagrams for the metrics essays. No external requests.
// SVG is built once; toggling only flips .is-on. ViewBox is fixed per kind.
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var markerSeq = 0;
  var TIP = 3.6;
  var VIEW = {
    confounder: "0 0 420 130",
    mediator: "0 0 420 108",
    collider: "0 0 420 142"
  };

  function el(name, attrs, parent) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value == null || value === false) return;
      node.setAttribute(key, value);
    });
    if (parent) parent.appendChild(node);
    return node;
  }

  function labelGeom(label) {
    if (/^[A-Z]$/.test(label)) {
      return { kind: "circle", r: 16.5, size: 15 };
    }
    if (/^[\u4e00-\u9fff]+$/.test(label)) {
      var cjkW = label.length <= 2 ? 58 : 16 + label.length * 16;
      return { kind: "capsule", w: cjkW, h: 34, size: 15 };
    }
    var w = Math.max(58, Math.round(label.length * 13.5 * 0.7 + 24));
    return { kind: "capsule", w: w, h: 34, size: 13.5 };
  }

  function place(x, y, label) {
    var geom = labelGeom(label);
    geom.x = x;
    geom.y = y;
    geom.label = label;
    if (geom.kind === "circle") {
      geom.hw = geom.r;
      geom.hh = geom.r;
    } else {
      geom.hw = geom.w / 2;
      geom.hh = geom.h / 2;
    }
    return geom;
  }

  function stadiumExit(node, tx, ty, extra) {
    var dx = tx - node.x;
    var dy = ty - node.y;
    var len = Math.hypot(dx, dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    var r = node.h / 2;
    var half = (node.w - node.h) / 2;
    if (Math.abs(uy) > 1e-9) {
      var tEdge = r / Math.abs(uy);
      if (Math.abs(tEdge * ux) <= half + 1e-6) {
        return { x: node.x + ux * (tEdge + extra), y: node.y + uy * (tEdge + extra) };
      }
    }
    var cx = ux >= 0 ? half : -half;
    var dot = ux * cx;
    var disc = Math.max(dot * dot - (cx * cx - r * r), 0);
    var t = dot + Math.sqrt(disc);
    return { x: node.x + ux * (t + extra), y: node.y + uy * (t + extra) };
  }

  function exitPoint(node, tx, ty, extra) {
    extra = extra || 0;
    if (node.kind === "circle") {
      var dx = tx - node.x;
      var dy = ty - node.y;
      var len = Math.hypot(dx, dy) || 1;
      var t = node.r + extra;
      return { x: node.x + (dx / len) * t, y: node.y + (dy / len) * t };
    }
    return stadiumExit(node, tx, ty, extra);
  }

  function markers(svg, prefix) {
    var defs = el("defs", {}, svg);
    var urls = {};
    ["causal", "back", "blocked"].forEach(function (kind) {
      var id = prefix + kind;
      var marker = el("marker", {
        id: id,
        viewBox: "0 0 10 10",
        refX: "8.8",
        refY: "5",
        markerWidth: "6.2",
        markerHeight: "6.2",
        orient: "auto",
        markerUnits: "userSpaceOnUse"
      }, defs);
      el("path", {
        class: "path-tip is-" + kind,
        d: "M 0.4 1.7 L 10 5 L 0.4 8.3 Z",
        fill: "context-stroke"
      }, marker);
      urls[kind] = "url(#" + id + ")";
    });
    return urls;
  }

  function arrow(svg, marks, from, to, kind, state) {
    var start = exitPoint(from, to.x, to.y, 0);
    var end = exitPoint(to, from.x, from.y, TIP);
    var line = el("line", {
      class: "path-edge is-" + kind + (state ? " " + state : ""),
      x1: round(start.x),
      y1: round(start.y),
      x2: round(end.x),
      y2: round(end.y),
      "marker-end": marks[kind] || null
    }, svg);
    if (kind === "blocked") {
      var midX = (start.x + end.x) / 2;
      var midY = (start.y + end.y) / 2;
      var dx = end.x - start.x;
      var dy = end.y - start.y;
      var len = Math.hypot(dx, dy) || 1;
      var px = (-dy / len) * 5.6;
      var py = (dx / len) * 5.6;
      el("line", {
        class: "path-slash" + (state ? " " + state : ""),
        x1: round(midX - px),
        y1: round(midY - py),
        x2: round(midX + px),
        y2: round(midY + py)
      }, svg);
    }
    return line;
  }

  function curve(svg, marks, from, to, side, kind, state) {
    var bulge = side === "above" ? -38 : 64;
    var cpx = (from.x + to.x) / 2;
    var cpy = (side === "above" ? Math.min(from.y, to.y) : Math.max(from.y, to.y)) + bulge;
    var gap = kind === "spurious" ? 7 : 0;
    var hasHead = kind !== "spurious";
    var start = exitPoint(from, cpx, cpy, gap);
    var end = exitPoint(to, cpx, cpy, hasHead ? TIP : gap);
    el("path", {
      class: "path-edge is-" + kind + (state ? " " + state : ""),
      d:
        "M " + round(start.x) + " " + round(start.y) +
        " Q " + round(cpx) + " " + round(cpy) +
        " " + round(end.x) + " " + round(end.y),
      "marker-end": hasHead ? marks[kind] : null
    }, svg);
  }

  function drawBox(svg, node) {
    var pad = 13;
    var bw = (node.kind === "circle" ? node.r * 2 : node.w) + pad * 2;
    var bh = (node.kind === "circle" ? node.r * 2 : node.h) + pad * 2;
    el("rect", {
      class: "path-box",
      x: round(node.x - bw / 2),
      y: round(node.y - bh / 2),
      width: round(bw),
      height: round(bh),
      rx: "11"
    }, svg);
  }

  function drawNode(svg, node) {
    if (node.kind === "circle") {
      el("circle", {
        class: "path-node",
        cx: round(node.x),
        cy: round(node.y),
        r: node.r
      }, svg);
    } else {
      el("rect", {
        class: "path-node",
        x: round(node.x - node.w / 2),
        y: round(node.y - node.h / 2),
        width: node.w,
        height: node.h,
        rx: node.h / 2
      }, svg);
    }
    var text = el("text", {
      x: round(node.x),
      y: round(node.y),
      "text-anchor": "middle",
      "dominant-baseline": "central",
      "font-size": node.size,
      dy: node.kind === "circle" ? "-0.07em" : (/^[\u4e00-\u9fff]+$/.test(node.label) ? "0.1em" : "0")
    }, svg);
    text.textContent = node.label;
  }

  function round(n) {
    return Math.round(n * 100) / 100;
  }

  function layout(kind, labels) {
    if (kind === "confounder") {
      return {
        z: place(210, 39, "Z"),
        x: place(86, 100, "X"),
        y: place(334, 100, "Y")
      };
    }
    if (kind === "mediator") {
      return {
        x: place(64, 42, "X"),
        z: place(210, 42, "Z"),
        y: place(356, 42, "Y")
      };
    }
    return {
      a: place(102, 50, labels.talent),
      b: place(318, 50, labels.looks),
      c: place(210, 106, labels.star)
    };
  }

  function draw(fig) {
    var kind = fig.getAttribute("data-diagram");
    var stage = fig.querySelector(".path-stage");
    if (!stage || !VIEW[kind]) return;
    stage.innerHTML = "";
    var svg = el("svg", {
      viewBox: VIEW[kind],
      role: "img",
      focusable: "false",
      "aria-hidden": "true"
    }, stage);
    var prefix = "m" + (++markerSeq) + "-";
    var marks = markers(svg, prefix);
    var labels = {
      talent: fig.getAttribute("data-talent") || "Talent",
      looks: fig.getAttribute("data-looks") || "Looks",
      star: fig.getAttribute("data-star") || "Star"
    };
    var n = layout(kind, labels);

    if (kind === "confounder") {
      drawBox(svg, n.z);
      arrow(svg, marks, n.z, n.x, "back", "path-off");
      arrow(svg, marks, n.z, n.y, "back", "path-off");
      arrow(svg, marks, n.z, n.x, "blocked", "path-on");
      arrow(svg, marks, n.z, n.y, "blocked", "path-on");
      arrow(svg, marks, n.x, n.y, "causal");
      drawNode(svg, n.x);
      drawNode(svg, n.y);
      drawNode(svg, n.z);
    } else if (kind === "mediator") {
      drawBox(svg, n.z);
      arrow(svg, marks, n.x, n.z, "causal", "path-off");
      arrow(svg, marks, n.z, n.y, "causal", "path-off");
      arrow(svg, marks, n.x, n.z, "blocked", "path-on");
      arrow(svg, marks, n.z, n.y, "blocked", "path-on");
      curve(svg, marks, n.x, n.y, "below", "causal");
      drawNode(svg, n.x);
      drawNode(svg, n.y);
      drawNode(svg, n.z);
    } else {
      drawBox(svg, n.c);
      arrow(svg, marks, n.a, n.c, "causal");
      arrow(svg, marks, n.b, n.c, "causal");
      curve(svg, marks, n.a, n.b, "above", "spurious", "path-on");
      drawNode(svg, n.a);
      drawNode(svg, n.b);
      drawNode(svg, n.c);
    }
  }

  function splitCaption(fig) {
    var caption = fig.querySelector(".path-caption");
    if (!caption || caption.querySelector(".is-off")) return caption;
    var offText = caption.textContent.trim();
    var onText = (caption.getAttribute("data-on") || offText).trim();
    caption.removeAttribute("data-on");
    caption.textContent = "";
    var off = document.createElement("span");
    off.className = "is-off";
    off.textContent = offText;
    var on = document.createElement("span");
    on.className = "is-on";
    on.textContent = onText;
    on.setAttribute("aria-hidden", "true");
    caption.appendChild(off);
    caption.appendChild(on);
    caption.setAttribute("aria-live", "polite");
    return caption;
  }

  function setOn(fig, on) {
    var group = fig.querySelector(".path-toggle");
    group.querySelectorAll("button").forEach(function (button) {
      var isOn = button.getAttribute("data-on") === "1";
      button.setAttribute("aria-pressed", isOn === on ? "true" : "false");
    });
    fig.classList.toggle("is-on", on);
    var offP = fig.querySelector(".path-caption .is-off");
    var onP = fig.querySelector(".path-caption .is-on");
    if (offP && onP) {
      offP.setAttribute("aria-hidden", on ? "true" : "false");
      onP.setAttribute("aria-hidden", on ? "false" : "true");
    }
  }

  function enhance(fig) {
    var group = fig.querySelector(".path-toggle");
    if (!group || !fig.querySelector(".path-caption") || !fig.querySelector(".path-stage")) {
      return;
    }
    splitCaption(fig);
    group.addEventListener("click", function (event) {
      var btn = event.target.closest("button");
      if (!btn || !group.contains(btn)) return;
      setOn(fig, btn.getAttribute("data-on") === "1");
    });
    draw(fig);
    var pressed = group.querySelector('button[aria-pressed="true"]');
    setOn(fig, !!(pressed && pressed.getAttribute("data-on") === "1"));
    var img = fig.querySelector(".path-fallback");
    if (img) img.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".path-fig").forEach(function (fig) {
    try {
      enhance(fig);
      fig.classList.add("is-ready");
    } catch (err) {
      // Leave the static fallback in place.
    }
  });
})();

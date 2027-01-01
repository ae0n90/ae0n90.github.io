// Small, optional page behaviours: reading progress on essays, back-to-top,
// section reveal, and the current section in a page's table of contents.
// Everything here is progressive enhancement; pages read the same without it.
(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ticking = false;
  const onScroll = [];

  function schedule() {
    if (ticking) {
      return;
    }
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      onScroll.forEach(function (fn) {
        fn();
      });
    });
  }

  // Reading progress for long-form essays.
  const essay = document.querySelector(".essay");
  if (essay) {
    const bar = document.createElement("div");
    bar.className = "page-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    onScroll.push(function () {
      const rect = essay.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      bar.style.transform = "scaleX(" + done.toFixed(4) + ")";
    });
  }

  // Back to top, shown after the first screen.
  const toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", root.lang.indexOf("zh") === 0 ? "回到顶部" : "Back to top");
  toTop.textContent = "↑";
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
  document.body.appendChild(toTop);
  onScroll.push(function () {
    toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.9);
  });

  // Current section in the page's table of contents.
  const tocLinks = Array.from(document.querySelectorAll(".page-toc a[href^='#']"));
  const targets = tocLinks
    .map(function (link) {
      return document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1)));
    })
    .filter(Boolean);
  if (targets.length > 1) {
    onScroll.push(function () {
      let current = -1;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      targets.forEach(function (target, index) {
        if (target.getBoundingClientRect().top <= window.innerHeight * 0.35) {
          current = index;
        }
      });
      if (atEnd) {
        current = targets.length - 1;
      }
      tocLinks.forEach(function (link, index) {
        link.classList.toggle("is-current", index === current);
      });
    });
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  schedule();

  // Section reveal. Skipped when motion is reduced or the observer is missing,
  // and never applied to the essay body, which waits on math rendering.
  if (reduceMotion || !("IntersectionObserver" in window)) {
    return;
  }

  const blocks = Array.from(
    document.querySelectorAll(
      ".page-header, .hero-copy, .portrait, .home-grid article, .home-report .entry, " +
        ".pub-section, .funding-list, .project, .agpolicy-hero, .lecture-list > *"
    )
  );
  if (!blocks.length) {
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.04 }
  );

  let inView = 0;
  blocks.forEach(function (block) {
    block.setAttribute("data-reveal", "");
    if (block.getBoundingClientRect().top < window.innerHeight) {
      block.style.setProperty("--reveal-delay", Math.min(inView * 70, 280) + "ms");
      inView += 1;
    }
  });
  root.classList.add("reveal-ready");
  window.requestAnimationFrame(function () {
    blocks.forEach(function (block) {
      observer.observe(block);
    });
  });

  // Safety net: never leave content hidden if the observer does not fire.
  window.setTimeout(function () {
    blocks.forEach(function (block) {
      if (block.getBoundingClientRect().top < window.innerHeight) {
        block.classList.add("is-revealed");
      }
    });
  }, 1200);
})();

(function () {
  "use strict";

  var site = window.SITE;
  var project = window.PROJECT_PAGE || window.HYBRID_POWER;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function element(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function pending(value) {
    return value ? String(value) : "Pending";
  }

  if (site && site.name) {
    var brand = document.querySelector(".brand");
    if (brand) brand.textContent = site.name;
    var footerName = document.querySelector("[data-field='footer-name']");
    if (footerName) footerName.textContent = site.name;
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  setupHeader();
  setupMotion();
  if (project) {
    renderLinks(project);
    renderPhotos(project.photos);
    renderResults(project.results);
  }

  function setupHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function setupMotion() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".js-reveal"));
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    nodes.forEach(function (node) {
      node.classList.add("reveal");
    });
    void document.documentElement.offsetHeight;
    nodes.forEach(function (node) {
      node.classList.add("is-armed");
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    requestAnimationFrame(function () {
      nodes.forEach(function (node) {
        observer.observe(node);
      });
    });
  }

  function renderLinks(data) {
    var list = document.querySelector("[data-project-links]");
    if (!list) return;
    list.textContent = "";

    var items = [];
    if (data.github) {
      items.push({ label: "GitHub", href: data.github, text: data.github.replace(/^https?:\/\//, "") });
    }
    if (data.video) {
      items.push({ label: "Demo video", href: data.video, text: "Watch the demo" });
    }

    if (items.length === 0) {
      list.hidden = true;
      return;
    }

    list.hidden = false;
    items.forEach(function (item) {
      var li = element("li");
      var link = element("a", "project-resource");
      link.href = item.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      var label = element("span", "project-resource-label");
      label.textContent = item.label;
      var text = element("span", "project-resource-text");
      text.textContent = item.text;
      var arrow = element("span", "arrow");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "\u2192";
      var sr = element("span", "sr-only");
      sr.textContent = " (opens in a new tab)";
      link.appendChild(label);
      link.appendChild(text);
      link.appendChild(arrow);
      link.appendChild(sr);
      li.appendChild(link);
      list.appendChild(li);
    });
  }

  function renderPhotos(photos) {
    var gallery = document.querySelector("[data-project-photos]");
    if (!gallery) return;
    gallery.textContent = "";

    if (!Array.isArray(photos) || photos.length === 0) {
      gallery.hidden = true;
      return;
    }

    gallery.hidden = false;
    photos.forEach(function (photo) {
      if (!photo || !photo.src) return;
      var figure = element("figure", "project-photo");
      var image = document.createElement("img");
      image.src = photo.src;
      image.alt = photo.alt || "Project photo";
      image.decoding = "async";
      figure.appendChild(image);
      if (photo.caption) {
        var caption = element("figcaption");
        caption.textContent = photo.caption;
        figure.appendChild(caption);
      }
      gallery.appendChild(figure);
    });
  }

  function renderResults(rows) {
    var body = document.querySelector("[data-results-body]");
    if (!body || !Array.isArray(rows)) return;
    body.textContent = "";

    var simple = rows.length > 0 && rows[0] && Object.prototype.hasOwnProperty.call(rows[0], "result");

    rows.forEach(function (row) {
      var tr = document.createElement("tr");
      var values = simple
        ? [row.metric, pending(row.result), row.method || ""]
        : [row.metric, pending(row.without), pending(row.withSystem), pending(row.change), row.method || ""];
      var labels = simple
        ? ["Check", "Result", "How it will be checked"]
        : ["Metric", "Without system", "With system", "Change", "How it will be measured"];

      values.forEach(function (value, index) {
        var cell = document.createElement(index === 0 ? "th" : "td");
        if (index === 0) cell.scope = "row";
        cell.textContent = value;
        cell.setAttribute("data-label", labels[index]);
        if (simple) {
          if (!row.result && index === 1) cell.className = "is-pending";
        } else if (!row.without && index > 0 && index < 4) {
          cell.className = "is-pending";
        }
        tr.appendChild(cell);
      });
      body.appendChild(tr);
    });
  }
})();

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
  setupDrawingViewer();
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

  function setupDrawingViewer() {
    var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-drawing-open]"));
    if (!triggers.length) return;

    var viewer = element("div", "drawing-viewer");
    viewer.hidden = true;
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-modal", "true");
    viewer.setAttribute("aria-label", "Technical drawing");
    viewer.tabIndex = -1;

    var toolbar = element("div", "drawing-toolbar");
    var left = element("div", "drawing-toolbar-group");
    var right = element("div", "drawing-toolbar-group");

    var zoomOut = toolbarButton("Zoom out", "−");
    var zoomIn = toolbarButton("Zoom in", "+");
    var reset = toolbarButton("Fit drawing", "Fit");
    var fullSize = element("a");
    fullSize.textContent = "Full size";
    fullSize.target = "_blank";
    fullSize.rel = "noopener noreferrer";
    var closeBtn = toolbarButton("Close drawing", "Close");

    left.appendChild(zoomOut);
    left.appendChild(zoomIn);
    left.appendChild(reset);
    right.appendChild(fullSize);
    right.appendChild(closeBtn);
    toolbar.appendChild(left);
    toolbar.appendChild(right);

    var stage = element("div", "drawing-stage");
    var image = document.createElement("img");
    image.alt = "";
    image.draggable = false;
    stage.appendChild(image);

    viewer.appendChild(toolbar);
    viewer.appendChild(stage);
    document.body.appendChild(viewer);

    var scale = 1;
    var minScale = 0.2;
    var maxScale = 6;
    var tx = 0;
    var ty = 0;
    var pointers = {};
    var lastPan = null;
    var pinchStart = null;
    var lastTrigger = null;
    var moved = false;

    function toolbarButton(label, text) {
      var button = element("button");
      button.type = "button";
      button.setAttribute("aria-label", label);
      button.textContent = text;
      return button;
    }

    function applyTransform() {
      image.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + scale + ")";
    }

    function fitImage() {
      var stageBox = stage.getBoundingClientRect();
      var naturalW = image.naturalWidth || 3200;
      var naturalH = image.naturalHeight || 2000;
      var fit = Math.min(stageBox.width / naturalW, stageBox.height / naturalH);
      minScale = Math.max(fit * 0.5, 0.05);
      scale = fit;
      tx = (stageBox.width - naturalW * scale) / 2;
      ty = (stageBox.height - naturalH * scale) / 2;
      applyTransform();
    }

    function zoomAt(nextScale, clientX, clientY) {
      var stageBox = stage.getBoundingClientRect();
      var x = clientX - stageBox.left;
      var y = clientY - stageBox.top;
      var clamped = Math.min(maxScale, Math.max(minScale, nextScale));
      var ratio = clamped / scale;
      tx = x - (x - tx) * ratio;
      ty = y - (y - ty) * ratio;
      scale = clamped;
      applyTransform();
    }

    function zoomBy(factor) {
      var stageBox = stage.getBoundingClientRect();
      zoomAt(scale * factor, stageBox.left + stageBox.width / 2, stageBox.top + stageBox.height / 2);
    }

    function openViewer(trigger) {
      var source = trigger.querySelector("img");
      lastTrigger = trigger;
      image.src = trigger.getAttribute("href");
      image.alt = source ? source.alt : "Technical drawing";
      fullSize.href = trigger.getAttribute("href");
      viewer.hidden = false;
      document.body.classList.add("drawing-viewer-open");
      if (image.complete && image.naturalWidth) fitImage();
      else image.onload = fitImage;
      closeBtn.focus();
    }

    function closeViewer() {
      viewer.hidden = true;
      document.body.classList.remove("drawing-viewer-open");
      pointers = {};
      lastPan = null;
      pinchStart = null;
      stage.classList.remove("is-dragging");
      if (lastTrigger) lastTrigger.focus();
    }

    function pointerCount() {
      return Object.keys(pointers).length;
    }

    function pointerList() {
      return Object.keys(pointers).map(function (id) {
        return pointers[id];
      });
    }

    function distance(a, b) {
      var dx = a.x - b.x;
      var dy = a.y - b.y;
      return Math.sqrt(dx * dx + dy * dy);
    }

    function midpoint(a, b) {
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
          return;
        }
        event.preventDefault();
        openViewer(trigger);
      });
    });

    zoomIn.addEventListener("click", function () {
      zoomBy(1.25);
    });
    zoomOut.addEventListener("click", function () {
      zoomBy(0.8);
    });
    reset.addEventListener("click", fitImage);
    closeBtn.addEventListener("click", closeViewer);

    viewer.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeViewer();
        return;
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomBy(1.25);
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomBy(0.8);
      } else if (event.key === "0") {
        event.preventDefault();
        fitImage();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        tx += 48;
        applyTransform();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        tx -= 48;
        applyTransform();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        ty += 48;
        applyTransform();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        ty -= 48;
        applyTransform();
      } else if (event.key === "Tab") {
        var focusable = [zoomOut, zoomIn, reset, fullSize, closeBtn];
        var index = focusable.indexOf(document.activeElement);
        if (event.shiftKey) {
          if (index <= 0) {
            event.preventDefault();
            closeBtn.focus();
          }
        } else if (index === focusable.length - 1) {
          event.preventDefault();
          zoomOut.focus();
        }
      }
    });

    stage.addEventListener("wheel", function (event) {
      event.preventDefault();
      var factor = event.deltaY < 0 ? 1.12 : 0.89;
      zoomAt(scale * factor, event.clientX, event.clientY);
    }, { passive: false });

    stage.addEventListener("pointerdown", function (event) {
      stage.setPointerCapture(event.pointerId);
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      moved = false;
      if (pointerCount() === 1) {
        lastPan = { x: event.clientX, y: event.clientY };
        pinchStart = null;
        stage.classList.add("is-dragging");
      } else if (pointerCount() === 2) {
        var pair = pointerList();
        pinchStart = {
          distance: distance(pair[0], pair[1]),
          scale: scale,
          mid: midpoint(pair[0], pair[1]),
        };
        lastPan = null;
      }
    });

    stage.addEventListener("pointermove", function (event) {
      if (!pointers[event.pointerId]) return;
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };

      if (pointerCount() === 2 && pinchStart) {
        var pair = pointerList();
        var nextDistance = distance(pair[0], pair[1]);
        if (pinchStart.distance > 0) {
          var mid = midpoint(pair[0], pair[1]);
          zoomAt(pinchStart.scale * (nextDistance / pinchStart.distance), mid.x, mid.y);
          tx += mid.x - pinchStart.mid.x;
          ty += mid.y - pinchStart.mid.y;
          pinchStart.mid = mid;
          applyTransform();
        }
        moved = true;
        return;
      }

      if (pointerCount() === 1 && lastPan) {
        var dx = event.clientX - lastPan.x;
        var dy = event.clientY - lastPan.y;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
        tx += dx;
        ty += dy;
        lastPan = { x: event.clientX, y: event.clientY };
        applyTransform();
      }
    });

    function endPointer(event) {
      delete pointers[event.pointerId];
      if (pointerCount() < 2) pinchStart = null;
      if (pointerCount() === 1) {
        var remaining = pointerList()[0];
        lastPan = { x: remaining.x, y: remaining.y };
      } else {
        lastPan = null;
        stage.classList.remove("is-dragging");
      }
    }

    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);

    stage.addEventListener("dblclick", function (event) {
      if (moved) return;
      var stageBox = stage.getBoundingClientRect();
      var fit = Math.min(
        stageBox.width / (image.naturalWidth || 3200),
        stageBox.height / (image.naturalHeight || 2000)
      );
      if (scale > fit * 1.2) fitImage();
      else zoomAt(Math.min(maxScale, fit * 2.4), event.clientX, event.clientY);
    });

    window.addEventListener("resize", function () {
      if (!viewer.hidden) fitImage();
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

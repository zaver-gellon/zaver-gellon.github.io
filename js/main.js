(function () {
  "use strict";

  var site = window.SITE;
  var projects = window.PROJECTS;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function element(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function showError(message) {
    var main = document.querySelector("main");
    if (!main) return;
    var note = element("p", "load-error");
    note.textContent = message;
    main.prepend(note);
  }

  if (!site || !Array.isArray(projects)) {
    showError("Site data failed to load. Check data/site.js and data/projects.js.");
    return;
  }

  if (site.name) {
    document.title = site.name + " — Electrical Engineering";
    var brand = document.querySelector(".brand");
    if (brand) brand.textContent = site.name;
    var footerName = document.querySelector("[data-field='footer-name']");
    if (footerName) footerName.textContent = site.name;
  }

  var description = document.querySelector('meta[name="description"]');
  if (description && site.tagline) description.setAttribute("content", site.tagline);

  setText("[data-field='name']", site.name);
  setText("[data-field='tagline']", site.tagline);
  if (site.about) {
    setText("[data-field='about-lead']", site.about.lead);
    setText("[data-field='about-detail']", site.about.detail);
  }

  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  renderContact(site.contact);
  renderProjects(projects);
  setupNav();
  setupMotion();

  function setText(selector, value) {
    if (!value) return;
    var node = document.querySelector(selector);
    if (node) node.textContent = value;
  }

  function renderContact(items) {
    var list = document.querySelector("[data-contact]");
    if (!list || !Array.isArray(items)) return;
    list.textContent = "";

    items.forEach(function (item) {
      var li = element("li");
      var link = element("a", "contact-link");
      link.href = item.href || "#";

      var external = /^https?:\/\//i.test(link.href);
      if (external) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      var label = element("span", "contact-label");
      label.textContent = item.label || "Link";

      var text = element("span", "contact-text");
      text.textContent = item.text || item.href || "";

      var aside = element("span", "contact-aside");
      if (item.placeholder) {
        var note = element("span", "placeholder-note");
        note.textContent = "Placeholder";
        aside.appendChild(note);
      }
      var arrow = element("span", "arrow");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "\u2192";
      aside.appendChild(arrow);

      link.appendChild(label);
      link.appendChild(text);
      link.appendChild(aside);

      if (external) {
        var sr = element("span", "sr-only");
        sr.textContent = " (opens in a new tab)";
        link.appendChild(sr);
      }

      li.appendChild(link);
      list.appendChild(li);
    });
  }

  function renderProjects(items) {
    var grid = document.querySelector("[data-projects]");
    if (!grid) return;
    grid.textContent = "";
    grid.classList.toggle("is-single", items.length === 1);

    if (items.length === 0) {
      var empty = element("p", "empty-projects");
      empty.textContent = "No projects yet. Add one in data/projects.js.";
      grid.appendChild(empty);
      return;
    }

    items.forEach(function (project, index) {
      var card = element("article", "project-card js-reveal");

      var media = element("div", "project-media");
      var image = document.createElement("img");
      var source = project.image ? project.image : "images/placeholder.svg";
      image.src = source;
      image.alt = project.alt || (project.title ? project.title + " project image" : "Project image");
      image.decoding = "async";
      image.dataset.fallback = source === "images/placeholder.svg" ? "1" : "";
      image.addEventListener("error", function () {
        if (image.dataset.fallback === "1") return;
        image.dataset.fallback = "1";
        image.src = "images/placeholder.svg";
        image.alt = "Grayscale placeholder image";
      });
      media.appendChild(image);

      var indexLabel = element("p", "project-index");
      indexLabel.textContent = String(index + 1).padStart(2, "0");

      var title = element("h3", "project-title");
      title.textContent = project.title || "Untitled project";

      var description = element("p", "project-description");
      description.textContent = project.description || "";

      var link = element("a", "project-link");
      var destination = project.href || project.github || "https://github.com/zaver-gellon";
      link.href = destination;
      var external = /^https?:\/\//i.test(destination);
      if (external) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      var linkText = element("span");
      linkText.textContent = project.linkLabel || (project.href ? "View project" : "GitHub");
      var linkArrow = element("span", "arrow");
      linkArrow.setAttribute("aria-hidden", "true");
      linkArrow.textContent = "\u2192";
      var linkSr = element("span", "sr-only");
      linkSr.textContent =
        " for " +
        (project.title || "this project") +
        (external ? " (opens in a new tab)" : "");
      link.appendChild(linkText);
      link.appendChild(linkArrow);
      link.appendChild(linkSr);

      if (!reduceMotion) {
        card.style.transitionDelay = Math.min(index, 8) * 90 + "ms";
      }

      card.appendChild(media);
      card.appendChild(indexLabel);
      card.appendChild(title);
      card.appendChild(description);
      card.appendChild(link);
      grid.appendChild(card);
    });
  }

  function setupNav() {
    var header = document.querySelector(".site-header");
    if (header) {
      var onScroll = function () {
        header.classList.toggle("is-stuck", window.scrollY > 8);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    var links = Array.prototype.slice.call(
      document.querySelectorAll(".nav-links a[href^='#']")
    );
    var sections = links
      .map(function (link) {
        return document.querySelector(link.getAttribute("href"));
      })
      .filter(Boolean);
    var hero = document.querySelector("#hero");

    if (!("IntersectionObserver" in window)) return;

    var visible = new Set();
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });

        var current = null;
        sections.forEach(function (section) {
          if (visible.has(section.id)) current = section.id;
        });

        links.forEach(function (link) {
          if (current && link.getAttribute("href") === "#" + current) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );

    if (hero) spy.observe(hero);
    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  function setupMotion() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".js-reveal"));
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    var heroNodes = document.querySelectorAll(".hero .js-reveal");
    Array.prototype.forEach.call(heroNodes, function (node, index) {
      node.style.transitionDelay = index * 120 + "ms";
    });

    var contactList = document.querySelector(".contact-list");
    if (contactList) contactList.style.transitionDelay = "120ms";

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
      { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
    );

    requestAnimationFrame(function () {
      nodes.forEach(function (node) {
        observer.observe(node);
      });
    });

    window.setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll(".hero .js-reveal"), function (node) {
        node.classList.add("is-in");
      });
    }, 1600);
  }
})();

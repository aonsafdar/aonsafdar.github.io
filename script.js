(function () {
  var root = document.documentElement;
  var themeToggle = document.querySelector(".theme-toggle");
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem("theme", theme);
      } catch (e) {}
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  applyTheme(currentTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  var filters = document.querySelectorAll(".filter");
  var pubs = document.querySelectorAll(".pub");

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-filter");
      filters.forEach(function (other) {
        var active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", active ? "true" : "false");
      });
      pubs.forEach(function (pub) {
        var tags = (pub.getAttribute("data-tags") || "").split(/\s+/);
        var show = value === "all" || tags.indexOf(value) !== -1;
        pub.classList.toggle("is-hidden", !show);
      });
    });
  });

  function showToast(message) {
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 1800);
  }

  document.querySelectorAll(".copy-bib").forEach(function (button) {
    button.addEventListener("click", function () {
      var bib = button.getAttribute("data-bibtex") || "";
      var done = function () {
        button.classList.add("is-copied");
        button.textContent = "Copied";
        showToast("BibTeX copied");
        setTimeout(function () {
          button.classList.remove("is-copied");
          button.textContent = "Copy BibTeX";
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(bib).then(done).catch(function () {
          fallbackCopy(bib, done);
        });
      } else {
        fallbackCopy(bib, done);
      }
    });
  });

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {
      showToast("Copy failed");
    }
    document.body.removeChild(area);
  }

  var sectionIds = ["about", "education", "research", "publications", "experience", "teaching", "news"];
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.site-nav a[href^="#"]')
  );

  function setActiveNav() {
    var current = sectionIds[0];
    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) return;
      if (section.getBoundingClientRect().top <= 120) current = id;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + current);
    });
  }

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();
})();

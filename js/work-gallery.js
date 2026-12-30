/* =====================================================================
   Eletsa Software: draws the "Work" section from the list in js/work.js.

   This file and css/work.css are only fetched when that list has at
   least one entry. It makes:
   - the section, with each picture in a laptop or phone frame,
   - a "Work" link in the menu,
   - the large view that opens when you press a picture.
   ===================================================================== */

(function () {
  "use strict";

  var LABELS = ["Built for a client", "My own demonstration project"];
  var lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // An entry without one of the two labels, a picture or a description
  // of the picture is left out, so nothing unclear can ever show
  var entries = window.ELETSA_WORK.filter(function (entry) {
    var complete = entry.title && entry.line && entry.image && entry.alt && LABELS.indexOf(entry.label) >= 0;
    if (!complete) {
      console.warn("Work entry left out, something is missing or the label is not one of the two allowed:", entry.title);
    }
    return complete;
  });
  var before = document.getElementById("care");
  if (!entries.length || !before) {
    return;
  }

  // Small helper: make("p", "class-name", "text")
  function make(tag, className, text) {
    var element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text) { element.textContent = text; }
    return element;
  }


  /* THE PICTURE OR VIDEO ------------------------------------------------ */

  function media(entry) {
    var useVideo = entry.video && !lessMotion;
    var element = make(useVideo ? "video" : "img", "work-media");
    if (useVideo) {
      element.muted = true;
      element.loop = true;
      element.playsInline = true;
      element.preload = "none";
      element.poster = entry.image;
      element.src = entry.video;
      element.setAttribute("aria-label", entry.alt);
      whilePlaying.observe(element);
    } else {
      element.loading = "lazy";
      element.src = entry.image;
      element.alt = entry.alt;
    }
    element.width = entry.width || 1600;
    element.height = entry.height || 1000;
    return element;
  }

  // Videos load and play only while they can be seen
  var whilePlaying = new IntersectionObserver(function (changes) {
    changes.forEach(function (change) {
      if (change.isIntersecting) {
        var playing = change.target.play();
        if (playing) {
          playing.catch(function () { /* the still picture stays */ });
        }
      } else {
        change.target.pause();
      }
    });
  }, { threshold: 0.35 });

  function framed(entry) {
    var frame = make("span", "frame frame-" + (entry.frame === "phone" ? "phone" : "laptop"));
    var screen = make("span", "frame-screen");
    screen.appendChild(media(entry));
    frame.appendChild(screen);
    return frame;
  }


  /* THE SECTION --------------------------------------------------------- */

  var section = make("section", "section surface-paper work");
  section.id = "work";
  section.setAttribute("aria-labelledby", "work-title");
  section.innerHTML = '<div class="container"><div class="section-head"><h2 id="work-title">Things I have <em>built.</em></h2></div><ul class="work-list"></ul></div>';
  var list = section.querySelector(".work-list");

  entries.forEach(function (entry, index) {
    var item = make("li", "work-item");
    var button = make("button", "work-open");
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-label", "Open " + entry.title);
    button.appendChild(framed(entry));
    button.addEventListener("click", function () { open(index, button); });
    item.appendChild(button);
    item.appendChild(make("p", "work-label", entry.label));
    item.appendChild(make("h3", "", entry.title));
    item.appendChild(make("p", "work-line", entry.line));
    list.appendChild(item);
  });
  before.parentNode.insertBefore(section, before);

  // The menu link, after "Software"
  var after = document.querySelector('.nav-list a[href="#software"]');
  if (after) {
    var menuItem = make("li");
    var link = make("a", "", "Work");
    link.href = "#work";
    menuItem.appendChild(link);
    after.parentNode.after(menuItem);
    window.dispatchEvent(new Event("eletsa:menu"));
  }


  /* THE LARGE VIEW ------------------------------------------------------
     A <dialog>: the browser keeps keyboard focus inside it, closes it on
     Escape and gives focus back to the picture afterwards. */

  var dialog = make("dialog", "lightbox");
  dialog.setAttribute("aria-label", "Work");
  dialog.innerHTML =
    '<div class="lightbox-bar"><p class="lightbox-count" aria-live="polite"></p>' +
    '<button class="lightbox-close" type="button" aria-label="Close"></button></div>' +
    '<div class="lightbox-stage"></div>' +
    '<div class="lightbox-text"><p class="work-label"></p><h2></h2><p class="work-line"></p>' +
    '<div class="button-row"><a class="button" href="#contact">Start a project</a></div></div>' +
    '<div class="lightbox-steps"><button type="button" class="button button-outline" data-step="-1">Previous</button>' +
    '<button type="button" class="button button-outline" data-step="1">Next</button></div>';
  document.body.appendChild(dialog);

  var stage = dialog.querySelector(".lightbox-stage");
  var current = 0;
  var opener = null;

  function show(index) {
    current = (index + entries.length) % entries.length;
    var entry = entries[current];
    var row = dialog.querySelector(".button-row");
    var old = row.querySelector(".link-go");

    stage.textContent = "";
    stage.appendChild(framed(entry));
    dialog.querySelector(".lightbox-count").textContent = current + 1 + " of " + entries.length;
    dialog.querySelector(".work-label").textContent = entry.label;
    dialog.querySelector("h2").textContent = entry.title;
    dialog.querySelector(".work-line").textContent = entry.line;
    if (old) { old.remove(); }
    if (entry.link) {
      var live = make("a", "link-go", "See it live");
      live.href = entry.link;
      row.appendChild(live);
    }
    dialog.querySelector(".lightbox-steps").hidden = entries.length < 2;
  }

  // Grows the picture from where it was pressed, or shrinks it back
  function grow(backwards) {
    var from = opener.querySelector(".frame").getBoundingClientRect();
    var frame = stage.firstElementChild;
    var to = frame.getBoundingClientRect();
    var small = {
      transform: "translate(" + (from.left - to.left) + "px, " + (from.top - to.top) + "px) scale(" + from.width / to.width + ")"
    };
    var big = { transform: "none" };
    frame.style.transformOrigin = "0 0";
    return frame.animate(backwards ? [big, small] : [small, big], {
      duration: 320,
      easing: "cubic-bezier(0.2, 0.7, 0.2, 1)"
    });
  }

  function open(index, button) {
    opener = button;
    show(index);
    dialog.showModal();
    document.documentElement.classList.add("lightbox-open");
    dialog.animate({ opacity: [0, 1] }, { duration: 160 });
    if (!lessMotion) { grow(false); }
  }

  function close() {
    var done = function () { dialog.close(); };
    dialog.animate({ opacity: [1, 0] }, { duration: lessMotion ? 160 : 320, fill: "none" }).onfinish = done;
    // Only shrink back if this is still the picture that was pressed
    if (!lessMotion && list.children[current].contains(opener)) { grow(true); }
  }

  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("lightbox-open");
    stage.textContent = "";
    if (opener) { opener.focus({ preventScroll: true }); }
  });
  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("click", function (event) {
    var step = event.target.closest("[data-step]");
    if (step) {
      show(current + Number(step.dataset.step));
    } else if (event.target === dialog || event.target.closest(".lightbox-close")) {
      close();
    } else if (event.target.closest('a[href="#contact"]')) {
      opener = null;      // focus follows the link, not the picture
      dialog.close();
    }
  });
  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") { show(current + 1); }
    if (event.key === "ArrowLeft") { show(current - 1); }
  });

  // Swipe left or right
  var startX = 0;
  var startY = 0;
  stage.addEventListener("pointerdown", function (event) {
    startX = event.clientX;
    startY = event.clientY;
  });
  stage.addEventListener("pointerup", function (event) {
    var moved = event.clientX - startX;
    if (Math.abs(moved) > 40 && Math.abs(moved) > Math.abs(event.clientY - startY) && entries.length > 1) {
      show(current + (moved < 0 ? 1 : -1));
    }
  });
})();

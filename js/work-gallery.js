/* =====================================================================
   Eletsa Software: draws the "Work" section from the list in js/work.js.

   This file and css/work.css are only fetched when that list has at
   least one entry. It makes:
   - the section, with the projects grouped by package,
   - buttons that show one package at a time,
   - a "Work" link in the menu, and "See an example" on package cards,
   - the large view that opens when you press a picture.
   ===================================================================== */

(function () {
  "use strict";

  var TAG = "Built for a client";
  var lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The groups, in the order the packages have on the page.
  // topic: the enquiry button this group borrows from the page
  // prices: where this group's price is read from
  var GROUPS = [
    { key: "launch",    name: "Launch",          topic: "launch" },
    { key: "business",  name: "Business",        topic: "business" },
    { key: "signature", name: "Signature",       topic: "signature" },
    { key: "personal",  name: "Eletsa Personal", topic: "personal" },
    { key: "software",  name: "Custom software", topic: "discovery", prices: "#software .item-price" },
    { key: "care",      name: "Care",            topic: "care",      prices: ".care-plans .price" }
  ];

  // An entry only shows when it is complete and the client has agreed
  var entries = window.ELETSA_WORK.filter(function (entry) {
    var known = GROUPS.some(function (group) { return group.key === entry.package; });
    var complete = entry.title && entry.line && entry.image && entry.alt;
    if (!known || !complete || entry.clientAgreed !== true) {
      console.warn("Work entry left out. It needs a known package, clientAgreed: true, a title, a line, an image and alt text:", entry.title);
      return false;
    }
    return true;
  });
  var before = document.getElementById("add-ons");
  if (!entries.length || !before) {
    return;
  }

  // Only the groups that have something in them
  var groups = GROUPS.filter(function (group) {
    group.entries = entries.filter(function (entry) { return entry.package === group.key; });
    return group.entries.length > 0;
  });

  // Small helper: make("p", "class-name", "text")
  function make(tag, className, text) {
    var element = document.createElement(tag);
    if (className) { element.className = className; }
    if (text) { element.textContent = text; }
    return element;
  }


  /* BORROWED FROM THE PAGE ----------------------------------------------
     The price and the enquiry button are copied from the cards above, so
     they can never say something different. */

  function pageButton(group) {
    return document.querySelector('a[data-line][href="?topic=' + group.topic + '#contact"]');
  }

  function enquiryButton(group, className) {
    var button = pageButton(group).cloneNode(true);
    button.className = className;
    return button;
  }

  function priceOf(group) {
    var found = group.prices ?
      Array.prototype.slice.call(document.querySelectorAll(group.prices)) :
      [pageButton(group).closest(".package, .personal").querySelector(".price")];
    function amount(element) {
      return Number(element.textContent.replace(/\D/g, ""));
    }
    // Software and care have several prices: show the lowest, as "from"
    found.sort(function (a, b) { return amount(a) - amount(b); });
    var price = found[0].cloneNode(true);
    var tag = price.querySelector(".price-tag");
    price.className = "price";
    if (tag) { tag.remove(); }
    if (found.length > 1 && !/^\s*from/.test(price.textContent)) {
      price.prepend(make("small", "", "from"), " ");
    }
    return price;
  }


  /* THE PICTURE OR VIDEO ------------------------------------------------ */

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
    element.draggable = false;     // so a swipe with the mouse works too
    element.width = entry.width || 1600;
    element.height = entry.height || 1000;
    return element;
  }

  function framed(entry) {
    var frame = make("span", "frame frame-" + (entry.frame === "phone" ? "phone" : "laptop"));
    var screen = make("span", "frame-screen");
    screen.appendChild(media(entry));
    frame.appendChild(screen);
    return frame;
  }


  /* THE SECTION --------------------------------------------------------- */

  var section = make("section", "section surface-sand work");
  section.id = "work";
  section.setAttribute("aria-labelledby", "work-title");
  section.innerHTML = '<div class="container"><div class="section-head"><h2 id="work-title">Things I have <em>built.</em></h2></div></div>';
  var container = section.firstElementChild;

  groups.forEach(function (group) {
    var block = make("div", "work-group");
    var head = make("div", "work-group-head");
    var list = make("ul", "work-list");
    block.id = "work-" + group.key;
    head.appendChild(make("h3", "", group.name));
    head.appendChild(priceOf(group));
    head.appendChild(enquiryButton(group, "button button-outline"));

    group.entries.forEach(function (entry) {
      var item = make("li", "work-item");
      var button = make("button", "work-open");
      button.type = "button";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", "Open " + entry.title);
      button.appendChild(framed(entry));
      button.addEventListener("click", function () { open(entry); });
      entry.opener = button;
      item.appendChild(button);
      item.appendChild(make("p", "work-tag", TAG));
      item.appendChild(make("h4", "", entry.title));
      item.appendChild(make("p", "work-line", entry.line));
      list.appendChild(item);
    });
    block.appendChild(head);
    block.appendChild(list);
    container.appendChild(block);
    group.block = block;
    group.list = list;
  });


  /* SHOWING ONE PACKAGE AT A TIME --------------------------------------- */

  var showing = entries.slice();   // what the large view steps through
  var chips = null;

  function filter(key) {
    showing = [];
    groups.forEach(function (group) {
      group.block.hidden = key !== "all" && group.key !== key;
      if (!group.block.hidden) {
        showing = showing.concat(group.entries);
      }
    });
    if (chips) {
      Array.prototype.forEach.call(chips.children, function (chip) {
        chip.setAttribute("aria-pressed", String(chip.dataset.key === key));
      });
    }
  }

  // The pictures fade out and in. The headings hold prices, and prices
  // never fade, so they simply change in between.
  function fade(to) {
    return Promise.all(groups.map(function (group) {
      return group.list.animate({ opacity: [1 - to, to] }, { duration: 160, fill: "forwards" }).finished;
    }));
  }

  if (groups.length > 1) {
    chips = make("div", "work-chips");
    chips.setAttribute("role", "group");
    chips.setAttribute("aria-label", "Show work by package");
    [{ key: "all", name: "All" }].concat(groups).forEach(function (group) {
      var chip = make("button", "work-chip", group.name);
      chip.type = "button";
      chip.dataset.key = group.key;
      chips.appendChild(chip);
    });
    chips.addEventListener("click", function (event) {
      var chip = event.target.closest(".work-chip");
      if (!chip || chip.getAttribute("aria-pressed") === "true") {
        return;
      }
      chip.scrollIntoView({ inline: "center", block: "nearest", behavior: lessMotion ? "auto" : "smooth" });
      fade(0).then(function () {
        filter(chip.dataset.key);
        return fade(1);
      }).then(function () {
        groups.forEach(function (group) {
          group.list.getAnimations().forEach(function (animation) { animation.cancel(); });
        });
      });
    });
    container.insertBefore(chips, groups[0].block);
  }
  filter("all");
  before.parentNode.insertBefore(section, before);


  /* LINKS TO THE SECTION ------------------------------------------------ */

  // The menu link, after "Care"
  var after = document.querySelector('.nav-list a[href="#care"]');
  if (after) {
    var menuItem = make("li");
    var menuLink = make("a", "", "Work");
    menuLink.href = "#work";
    menuItem.appendChild(menuLink);
    after.parentNode.after(menuItem);
  }

  // "See an example" on each package that has one
  groups.forEach(function (group) {
    var link = make("a", "link-go example-link", "See an example");
    var button = pageButton(group);
    link.href = "#work-" + group.key;
    link.setAttribute("aria-label", "See an example of " + group.name);
    link.addEventListener("click", function () {
      filter("all");               // the group may be hidden by a filter
    });
    if (group.key === "software") {
      document.querySelector(".software-note").after(link);
    } else if (group.key === "care") {
      document.querySelector(".care-plans").after(link);
    } else {
      // The link and the button stay together at the bottom of the card
      var actions = make("div", "package-actions");
      button.before(actions);
      actions.append(link, button);
    }
  });

  window.dispatchEvent(new Event("eletsa:work"));


  /* THE LARGE VIEW ------------------------------------------------------
     A <dialog>: the browser keeps keyboard focus inside it, closes it on
     Escape and gives focus back to the picture afterwards. */

  var dialog = make("dialog", "lightbox");
  dialog.setAttribute("aria-label", "Work");
  dialog.innerHTML =
    '<div class="lightbox-bar"><p class="lightbox-count" aria-live="polite"></p>' +
    '<button class="lightbox-close" type="button" aria-label="Close"></button></div>' +
    '<div class="lightbox-stage"></div>' +
    '<div class="lightbox-text"><p class="work-tag"></p><h2></h2><p class="work-line"></p>' +
    '<div class="button-row"></div></div>' +
    '<div class="lightbox-steps"><button type="button" class="step-button" data-step="-1">Previous</button>' +
    '<button type="button" class="step-button" data-step="1">Next</button></div>';
  document.body.appendChild(dialog);

  var stage = dialog.querySelector(".lightbox-stage");
  var row = dialog.querySelector(".button-row");
  var current = 0;
  var opener = null;

  function show(index) {
    current = (index + showing.length) % showing.length;
    var entry = showing[current];
    var group = GROUPS.find(function (each) { return each.key === entry.package; });

    stage.textContent = "";
    stage.appendChild(framed(entry));
    dialog.querySelector(".lightbox-count").textContent = current + 1 + " of " + showing.length;
    dialog.querySelector(".work-tag").textContent = TAG;
    dialog.querySelector("h2").textContent = entry.title;
    dialog.querySelector(".work-line").textContent = entry.line;
    row.textContent = "";
    row.appendChild(enquiryButton(group, "button button-outline"));
    if (entry.link) {
      var live = make("a", "link-go", "See it live");
      live.href = entry.link;
      row.appendChild(live);
    }
    dialog.querySelector(".lightbox-steps").hidden = showing.length < 2;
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

  function open(entry) {
    opener = entry.opener;
    show(showing.indexOf(entry));
    dialog.showModal();
    document.documentElement.classList.add("lightbox-open");
    dialog.animate({ opacity: [0, 1] }, { duration: 160 });
    if (!lessMotion) { grow(false); }
  }

  function close() {
    dialog.animate({ opacity: [1, 0] }, { duration: lessMotion ? 160 : 320 }).onfinish = function () {
      dialog.close();
    };
    // Only shrink back if this is still the picture that was pressed
    if (!lessMotion && showing[current].opener === opener) { grow(true); }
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
    } else if (event.target.closest("a[data-line]")) {
      // Close at once. js/site.js then fills in the form and goes there.
      opener = null;
      document.documentElement.classList.remove("lightbox-open");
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
    if (Math.abs(moved) > 40 && Math.abs(moved) > Math.abs(event.clientY - startY) && showing.length > 1) {
      show(current + (moved < 0 ? 1 : -1));
    }
  });
})();

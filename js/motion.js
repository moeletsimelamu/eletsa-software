/* =====================================================================
   Eletsa Software: movement.

   Nothing here is needed to read or use the site. If this file is
   missing, everything simply shows at once.

   Each part checks the visitor's "reduce motion" setting. With it on,
   the soft fades stay, and everything that slides, loops or follows the
   mouse is left out. The matching styles are in css/styles.css,
   section 18.
   ===================================================================== */

(function () {
  "use strict";

  if (!("IntersectionObserver" in window)) {
    return;
  }

  var full = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  var mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var phone = window.matchMedia("(max-width: 47.99rem)").matches;
  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");
  var steps = document.querySelector(".steps");

  // One at a time with a breath in between, so a slow phone can answer a
  // tap while the page is still getting ready
  [setUpReveals, setUpPixelRows, setUpActiveLink, setUpScroll].forEach(function (job) {
    setTimeout(job, 0);
  });
  if (full) {
    setUpHeroTones();
  }
  if (full && mouse) {
    setUpHeroShift();
    setUpCursor();
  }


  /* Runs onEnter once, when the element comes into view */
  function onceSeen(elements, onEnter, margin) {
    var observer = new IntersectionObserver(function (entries) {
      var turn = 0;
      entries.forEach(function (entry) {
        // Already above the screen (after a jump): show it, no waiting
        var passed = entry.boundingClientRect.bottom < 0;
        if (entry.isIntersecting || passed) {
          observer.unobserve(entry.target);
          onEnter(entry.target, passed ? 0 : turn++);
        }
      });
    }, {
      // The big first number stretches the watched area far above the
      // screen, so nothing is missed when someone jumps down the page
      rootMargin: (margin || "0px 0px -8% 0px").replace("0px", "100000px")
    });
    elements.forEach(function (element) {
      observer.observe(element);
    });
  }


  /* REVEALS -------------------------------------------------------------
     Headings, paragraphs and the words in cards fade in once. Two rules:
     - never anything on the first screen,
     - never a price. Anything with a rand amount in it is left alone. */

  function setUpReveals() {
    var chosen = document.querySelectorAll([
      ".section-head h2", ".section-head p",
      ".package > *", ".personal > *", ".offer > *", ".package-notes li",
      ".item-text", ".software-list .link-go", ".software-note", ".discovery h3", ".discovery > p",
      ".care-plan > *", ".software-care-intro > *", ".software-care h4", ".software-care li",
      ".addon-group h3",
      ".steps h3", ".steps p", ".terms h3",
      ".questions .fold",
      ".sesotho span", ".about-me",
      ".notice > section", ".notice-end"
    ].join(","));

    var list = Array.prototype.filter.call(chosen, function (element) {
      var box = element.getBoundingClientRect();
      return box.top > window.innerHeight &&
        !/R\d/.test(element.textContent) &&
        !element.matches(".badge") &&
        !element.closest(".fold:not([open])") &&
        // On phones the cards arrive by swiping, which is enough movement
        !(phone && element.closest(".packages"));
    });

    // Measure everything first and change things after: the browser then
    // works out the layout once instead of twice
    var contact = document.querySelector(".contact");
    var contactBelow = contact && contact.getBoundingClientRect().top > window.innerHeight;

    reveal(list);

    // js/work-gallery.js adds the Work section when there is work to show
    window.addEventListener("eletsa:work", function () {
      reveal(Array.prototype.filter.call(document.querySelectorAll(".work h2, .work-item"), function (element) {
        return element.getBoundingClientRect().top > window.innerHeight;
      }));
    });

    // The closing band eases in as one piece
    if (contactBelow) {
      contact.classList.add("is-waiting");
      onceSeen([contact], function () {
        contact.classList.remove("is-waiting");
      }, "0px 0px -12% 0px");
    }
  }

  function reveal(list) {
    list.forEach(function (element) {
      element.classList.add("reveal");
    });

    onceSeen(list, function (element, turn) {
      // Cards beside each other start left to right
      var card = element.closest(".package, .care-plan");
      var place = card ? Array.prototype.indexOf.call(card.parentNode.children, card) * 2 : turn;
      element.style.setProperty("--wait", Math.min(place, 6) * 60 + "ms");
      element.classList.add("is-in");
      // Tidy up afterwards, so the element is back to normal
      setTimeout(function () {
        element.classList.remove("reveal", "is-in");
        element.style.removeProperty("--wait");
      }, 1200);
    });
  }


  /* THE ROWS OF BLOCKS fill in one block at a time */
  function setUpPixelRows() {
    if (!full) {
      return;
    }
    var rows = document.querySelectorAll(".pixel-row");
    rows.forEach(function (row) {
      row.classList.add("is-waiting");
    });
    onceSeen(rows, function (row) {
      row.classList.add("is-filled");
      row.classList.remove("is-waiting");
    }, "0px 0px -15% 0px");
  }


  /* THE MENU LINE under the link of the section you are in */
  function setUpActiveLink() {
    var list = document.querySelector(".nav-list");
    var links;
    function findLinks() {
      links = Array.prototype.filter.call(list.querySelectorAll('a[href^="#"]'), function (link) {
        return document.querySelector(link.getAttribute("href"));
      });
    }
    findLinks();
    if (!links.length) {
      return;
    }
    // js/work-gallery.js adds a "Work" link when there is work to show
    window.addEventListener("eletsa:work", function () {
      findLinks();
      move();
    });

    var line = document.createElement("span");
    line.className = "nav-line";
    line.setAttribute("aria-hidden", "true");
    list.appendChild(line);
    var active = null;

    function move() {
      line.classList.toggle("is-shown", Boolean(active));
      if (active) {
        var inset = 12; // the space beside the words in each link
        line.style.transform = "translateX(" + (active.offsetLeft + inset) + "px) scaleX(" +
          (active.offsetWidth - inset * 2) / 100 + ")";
      }
    }

    // The active section is the last one whose top has passed the middle
    // of the screen
    onScroll(function () {
      var now = null;
      links.forEach(function (link) {
        var top = document.querySelector(link.getAttribute("href")).getBoundingClientRect().top;
        if (top < window.innerHeight * 0.5) {
          now = link;
        }
      });
      if (now === active) {
        return;
      }
      if (active) {
        active.removeAttribute("aria-current");
      }
      active = now;
      if (active) {
        active.setAttribute("aria-current", "true");
      }
      move();
    });
    window.addEventListener("resize", move);
    document.fonts.ready.then(move);
  }


  /* THINGS THAT FOLLOW THE SCROLL: the header, the reading line and the
     timeline. All of them are worked out at most once per frame. */

  function onScroll(work) {
    onScroll.jobs = onScroll.jobs || [];
    onScroll.jobs.push(work);
    if (onScroll.jobs.length > 1) {
      return;
    }
    var waiting = false;
    function run() {
      waiting = false;
      onScroll.jobs.forEach(function (job) {
        job();
      });
    }
    function ask() {
      if (!waiting) {
        waiting = true;
        requestAnimationFrame(run);
      }
    }
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    ask();
  }

  function setUpScroll() {
    onScroll(function () {
      var length = document.documentElement.scrollHeight - window.innerHeight;
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      header.style.setProperty("--read", length > 0 ? Math.min(window.scrollY / length, 1).toFixed(4) : 0);
    });

    if (steps) {
      steps.classList.add("is-drawn");
      onScroll(function () {
        // The line is drawn down to this height on the screen
        var tip = window.innerHeight * 0.62;
        var all = Array.prototype.slice.call(steps.children);
        // Measure first, change after
        var sizes = all.map(function (step) {
          return { box: step.getBoundingClientRect(), number: step.firstElementChild.offsetHeight };
        });
        all.forEach(function (step, index) {
          var box = sizes[index].box;
          var number = sizes[index].number;
          var done = (tip - box.top - number) / (box.height - number);
          // Once drawn it stays drawn, also when you scroll back up
          done = Math.max(step.drawn || 0, Math.min(done, 1));
          if (box.top + number / 2 < tip) {
            step.classList.add("is-reached");
          }
          if (done !== step.drawn) {
            step.drawn = done;
            step.style.setProperty("--drawn", done.toFixed(3));
          }
        });
      });
    }

    // Browsers without scroll-driven animation in CSS
    if (full && mouse && !CSS.supports("animation-timeline: view()")) {
      var art = document.querySelector(".hero-art-wide");
      var word = document.querySelector(".sesotho i");
      if (art && word) {
        onScroll(function () {
          var middle = word.getBoundingClientRect().top + word.offsetHeight / 2;
          var place = Math.max(0, Math.min(middle / window.innerHeight, 1));
          art.style.transform = "translateY(" + Math.min(window.scrollY * 0.04, 24) + "px)";
          word.style.transform = "translateY(" + (place * 36 - 18) + "px)";
        });
      }
    }
  }


  /* HERO BLOCKS: every few seconds one block changes tone. It stops when
     the hero is off the screen or the tab is in the background. */
  function setUpHeroTones() {
    var tones = ["#CDBD9F", "#E3A93C", "#F8F4EC"];

    document.querySelectorAll(".hero-art").forEach(function (art) {
      var blocks = art.querySelectorAll("rect");
      var visible = false;
      var timer;
      var cover;

      function change() {
        var block = blocks[Math.floor(Math.random() * blocks.length)];
        var tone = tones[Math.floor(Math.random() * tones.length)];
        if (tone === block.getAttribute("fill")) {
          tone = tones[0] === tone ? tones[1] : tones[0];
        }
        if (cover) {
          cover.remove();
        }
        // A copy of the block in another colour, laid on top and faded in
        cover = block.cloneNode();
        cover.removeAttribute("style");
        cover.setAttribute("fill", tone);
        cover.setAttribute("class", "hero-tone");
        block.after(cover);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            cover.classList.add("is-on");
          });
        });
        setTimeout(function (old) {
          old.classList.remove("is-on");
        }, 2600, cover);
      }

      function update() {
        clearInterval(timer);
        if (visible && !document.hidden) {
          timer = setInterval(change, 4500);
        }
      }

      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        update();
      }).observe(art);
      document.addEventListener("visibilitychange", update);
    });
  }

  /* With a mouse, the blocks lean 2 to 4 pixels towards it */
  function setUpHeroShift() {
    var groups = document.querySelectorAll(".hero .hero-art-wide g");
    if (!groups.length) {
      return;
    }
    hero.addEventListener("pointermove", function (event) {
      var x = event.clientX / window.innerWidth - 0.5;
      var y = event.clientY / window.innerHeight - 0.5;
      groups.forEach(function (group, index) {
        var reach = (index + 2) * 2; // so at most 2, 3 and 4 pixels
        group.style.transform = "translate(" + (x * reach).toFixed(2) + "px, " + (y * reach).toFixed(2) + "px)";
      });
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      groups.forEach(function (group) {
        group.style.transform = "";
      });
    });
  }


  /* THE CURSOR RING: a small soft square that trails the mouse */
  function setUpCursor() {
    var ring = document.createElement("div");
    var label = document.createElement("span");
    var x = 0, y = 0, atX = 0, atY = 0;
    var frame = 0;
    var idle;

    ring.className = "cursor";
    ring.setAttribute("aria-hidden", "true");
    label.textContent = "Open";
    ring.appendChild(label);
    document.body.appendChild(ring);

    function hide() {
      ring.classList.remove("is-shown");
    }

    function follow() {
      atX += (x - atX) * 0.22;
      atY += (y - atY) * 0.22;
      ring.style.transform = "translate3d(" + atX.toFixed(1) + "px, " + atY.toFixed(1) + "px, 0)";
      frame = Math.abs(x - atX) + Math.abs(y - atY) > 0.3 ? requestAnimationFrame(follow) : 0;
    }

    document.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse") {
        return;
      }
      var target = event.target instanceof Element ? event.target : document.body;
      x = event.clientX;
      y = event.clientY;

      clearTimeout(idle);
      if (target.closest("input, select, textarea, label")) {
        hide();
        return;
      }
      if (!ring.classList.contains("is-shown")) {
        // Start where the mouse is, not where the ring was last seen
        atX = x;
        atY = y;
      }
      ring.classList.add("is-shown");
      ring.classList.toggle("is-over", Boolean(target.closest("a, button, summary")));
      ring.classList.toggle("is-open", Boolean(target.closest('a[href$=".pdf"]')));
      if (!frame) {
        frame = requestAnimationFrame(follow);
      }
      idle = setTimeout(hide, 900);
    }, { passive: true });

    // When the page scrolls, whatever is under the mouse changes
    window.addEventListener("scroll", hide, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
  }
})();

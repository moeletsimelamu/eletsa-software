/* =====================================================================
   Eletsa Software: the working parts of every page.

   Everything on the site can be read without this script. It adds:
   1. The phone menu.
   2. The "See what is included" toggles, closed on phones to begin with.
   3. The package row you swipe on phones.
   4. The "Message me" bar at the bottom of a phone screen.
   5. The "Start with..." and "Ask about..." buttons, which fill in the
      first part of the enquiry form.
   6. The "Copy email address" button.
   The enquiry form itself is in js/contact.js.
   Anything that only moves is in js/motion.js.
   ===================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var phone = window.matchMedia("(max-width: 47.99rem)");
  var lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  setUpMenu();
  setUpFolds();
  setUpPackageRow();
  setUpMessageBar();
  setUpTopicButtons();
  setUpCopyButton();


  /* 1. THE PHONE MENU ------------------------------------------------- */

  function setUpMenu() {
    var button = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-nav");
    if (!button || !nav) {
      return;
    }

    var word = button.querySelector(".menu-word");
    var wide = window.matchMedia("(min-width: 64rem)");

    // While the menu is open, the rest of the page cannot be used
    var behind = document.querySelectorAll("main, .site-footer, .skip-link, .message-bar, .brand");

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      root.classList.toggle("menu-open", open);
      button.setAttribute("aria-expanded", String(open));
      word.textContent = open ? "Close" : "Menu";
      behind.forEach(function (part) {
        part.inert = open;
      });
    }

    function isOpen() {
      return nav.classList.contains("is-open");
    }

    button.addEventListener("click", function () {
      setOpen(!isOpen());
    });

    // Choosing a link closes the menu, and the link then does its job
    nav.addEventListener("click", function (event) {
      if (isOpen() && event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!isOpen()) {
        return;
      }
      if (event.key === "Escape") {
        setOpen(false);
        button.focus();
      }
      // Tab goes round and round inside the menu
      if (event.key === "Tab") {
        var links = nav.querySelectorAll("a");
        var last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === button) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          button.focus();
        }
      }
    });

    // Turning a tablet sideways can make the screen wide enough for the
    // full menu
    wide.addEventListener("change", function () {
      setOpen(false);
    });

    // Coming back with the Back button should not show an open menu
    window.addEventListener("pagehide", function () {
      setOpen(false);
    });
  }


  /* 2. TOGGLES -------------------------------------------------------- */

  function setUpFolds() {
    var phoneFolds = document.querySelectorAll(".fold-phone");

    // Phones: closed, except the ones marked .fold-first.
    // Wider screens: all open.
    function arrange() {
      phoneFolds.forEach(function (fold) {
        fold.open = !phone.matches || fold.classList.contains("fold-first");
        var heading = fold.querySelector("summary.fold-heading");
        if (heading) {
          // On wide screens it is only a heading, so Tab skips it
          heading.tabIndex = phone.matches ? 0 : -1;
        }
      });
      root.classList.add("folds-ready");
    }

    arrange();
    phone.addEventListener("change", arrange);

    document.addEventListener("click", function (event) {
      var summary = event.target.closest(".fold > summary");
      if (!summary) {
        return;
      }
      event.preventDefault();

      var fold = summary.parentElement;
      var open = !fold.open || fold.classList.contains("is-closing");
      // The three package cards open together, so you can swipe across
      // and compare them
      var row = fold.closest(".packages");
      var folds = row ? row.querySelectorAll(".fold") : [fold];
      folds.forEach(function (each) {
        slide(each, open);
      });
    });
  }

  // Opens or closes one toggle, easing its height
  function slide(fold, open) {
    var body = fold.querySelector(".fold-body");
    var from = fold.open ? body.offsetHeight : 0;

    if (fold.sliding) {
      fold.sliding.cancel();
    }
    fold.classList.toggle("is-closing", !open);
    fold.open = true;

    var to = open ? body.scrollHeight : 0;
    var frames = lessMotion.matches
      ? { opacity: open ? [0, 1] : [1, 0] }
      : { height: [from + "px", to + "px"], opacity: open ? [0, 1] : [1, 0] };

    fold.sliding = body.animate(frames, {
      duration: lessMotion.matches ? 160 : 320,
      easing: "cubic-bezier(0.2, 0.7, 0.2, 1)"
    });
    fold.sliding.onfinish = function () {
      fold.open = open;
      fold.classList.remove("is-closing");
      fold.sliding = null;
    };
  }


  /* 3. THE PACKAGE ROW ------------------------------------------------ */

  function setUpPackageRow() {
    var row = document.querySelector(".packages");
    if (!row) {
      return;
    }

    var cards = Array.prototype.slice.call(row.children);
    var tabs = document.createElement("div");
    var current = -1;

    tabs.className = "package-tabs";
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Website packages");

    cards.forEach(function (card, index) {
      var tab = document.createElement("button");
      tab.type = "button";
      tab.textContent = card.querySelector("h3").textContent;
      tab.addEventListener("click", function () {
        goTo(index, lessMotion.matches ? "auto" : "smooth");
      });
      tabs.appendChild(tab);
    });
    row.parentNode.insertBefore(tabs, row);

    function goTo(index, behavior) {
      var card = cards[index];
      row.scrollTo({
        left: card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2,
        behavior: behavior
      });
    }

    // Marks the name of the card nearest the middle
    function mark() {
      var middle = row.scrollLeft + row.clientWidth / 2;
      var nearest = 0;
      cards.forEach(function (card, index) {
        var best = cards[nearest];
        if (Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle) <
            Math.abs(best.offsetLeft + best.offsetWidth / 2 - middle)) {
          nearest = index;
        }
      });
      if (nearest === current) {
        return;
      }
      current = nearest;
      Array.prototype.forEach.call(tabs.children, function (tab, index) {
        if (index === nearest) {
          tab.setAttribute("aria-current", "true");
        } else {
          tab.removeAttribute("aria-current");
        }
      });
    }

    // Open on the recommended package
    function start() {
      if (phone.matches) {
        goTo(cards.findIndex(function (card) {
          return card.querySelector(".badge");
        }), "auto");
        mark();
      }
    }

    row.addEventListener("scroll", mark, { passive: true });
    phone.addEventListener("change", start);
    start();
  }


  /* 4. THE "MESSAGE ME" BAR ------------------------------------------- */

  function setUpMessageBar() {
    var bar = document.querySelector(".message-bar");
    var hero = document.querySelector(".hero");
    var contact = document.getElementById("contact");
    if (!bar || !hero || !contact || !("IntersectionObserver" in window)) {
      return;
    }

    var heroSeen = true;
    var contactReached = false;
    bar.hidden = false;

    function update() {
      bar.classList.toggle("is-shown", !heroSeen && !contactReached);
    }

    new IntersectionObserver(function (entries) {
      heroSeen = entries[entries.length - 1].isIntersecting;
      update();
    }, { rootMargin: "-80px 0px 0px" }).observe(hero); // 80px: behind the header

    // "Reached" stays true for everything below the contact section too
    new IntersectionObserver(function (entries) {
      var entry = entries[entries.length - 1];
      contactReached = entry.isIntersecting || entry.boundingClientRect.top < 0;
      update();
    }).observe(contact);
  }


  /* 5. BUTTONS THAT FILL IN THE FORM ------------------------------------
     Each button is a link such as
       <a href="?topic=business#contact" data-need="Website"
          data-line="I'm interested in the Business website package.">
     data-need must match one of the choices in "What do you need?".
     The "Start with..." buttons also have data-package, which must match
     one of the choices in "Which package are you considering?". */

  function setUpTopicButtons() {
    var contact = document.getElementById("contact");
    var need = document.getElementById("enquiry-need");
    var packages = document.getElementById("enquiry-package");
    var message = document.getElementById("enquiry-message");
    var lastLine = "";
    if (!contact || !need || !packages || !message) {
      return;
    }

    function fillIn(link) {
      var line = link.dataset.line;
      var text = message.value;

      need.value = link.dataset.need;
      if (link.dataset.package) {
        packages.value = link.dataset.package;
      }
      // Tells js/contact.js to show the questions that go with this choice
      need.dispatchEvent(new Event("change"));

      // Swap the sentence from an earlier button for the new one, but
      // never touch anything the visitor has typed
      if (text.trim() === "") {
        message.value = line + "\n";
      } else if (lastLine && text.indexOf(lastLine) === 0) {
        message.value = line + text.slice(lastLine.length);
      }
      lastLine = line;
    }

    // Someone came from "Start with Business" and then picked another
    // package: the first line follows, but only if it is still exactly as
    // the button wrote it
    packages.addEventListener("change", function () {
      var link = document.querySelector('a[data-package="' + packages.value + '"]');
      var lines = message.value.split("\n");
      var fromPackageButton = Array.from(document.querySelectorAll("a[data-package]")).some(function (other) {
        return other.dataset.line === lastLine;
      });

      if (link && fromPackageButton && lines[0] === lastLine) {
        lines[0] = lastLine = link.dataset.line;
        message.value = lines.join("\n");
      }
    });

    document.addEventListener("click", function (event) {
      var link = event.target.closest("a[data-line]");
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      fillIn(link);

      // Changes the address without loading the page again, so the Back
      // button returns to the card the visitor was reading
      history.pushState(null, "", link.getAttribute("href"));
      contact.scrollIntoView();

      // With a mouse, the typing cursor is put in the message, or in the
      // first field for a website, because the message is then further down
      // the page. On a phone that would open the keyboard unasked, so only
      // the section is marked as the current place.
      if (window.matchMedia("(pointer: fine)").matches && need.value === "Website") {
        document.getElementById("enquiry-name").focus({ preventScroll: true });
      } else if (window.matchMedia("(pointer: fine)").matches) {
        message.focus({ preventScroll: true });
        message.setSelectionRange(message.value.length, message.value.length);
      } else {
        contact.tabIndex = -1;
        contact.focus({ preventScroll: true });
      }
    });

    // Someone opened a link such as eletsasoftware.co.za/?topic=business
    var topic = new URLSearchParams(location.search).get("topic");
    document.querySelectorAll("a[data-line]").forEach(function (link) {
      if (topic && link.getAttribute("href") === "?topic=" + topic + "#contact") {
        fillIn(link);
      }
    });
  }


  /* 6. COPY EMAIL ADDRESS --------------------------------------------- */

  function setUpCopyButton() {
    var button = document.querySelector(".copy-button");
    if (!button || !navigator.clipboard) {
      return;
    }

    // The address is read from the email link beside the button, so
    // there is only one place to change it
    var email = button.parentElement.querySelector('a[href^="mailto:"]').textContent.trim();
    var toast = document.createElement("div");
    var timer;

    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
    button.hidden = false;

    button.addEventListener("click", function () {
      navigator.clipboard.writeText(email).then(function () {
        toast.textContent = button.dataset.done;
        toast.classList.add("is-shown");
        clearTimeout(timer);
        timer = setTimeout(function () {
          toast.classList.remove("is-shown");
        }, 2200);
      }, function () {
        // Copying is blocked: the address is still there to select
      });
    });
  }
})();

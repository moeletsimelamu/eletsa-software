/* =====================================================================
   Eletsa Software: the mobile menu button.

   This is the only JavaScript on the site. Everything still works
   without it: if JavaScript is off, the menu links simply show as a
   list in the header instead of folding behind a "Menu" button.

   How it works:
   1. It adds the class "js" to the <html> element straight away. The
      CSS only folds the menu away when that class is there.
   2. Pressing the Menu button opens or closes the menu, and tells
      screen readers whether it is open (aria-expanded).
   3. Pressing Escape, or choosing a link, closes the menu again.
   ===================================================================== */

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  var button = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");

  if (!button || !nav) {
    return;
  }

  function openMenu() {
    nav.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    nav.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
  }

  button.addEventListener("click", function () {
    if (nav.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Escape closes the menu and puts keyboard focus back on the button
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      button.focus();
    }
  });

  // Choosing a link in the menu closes it
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });
});

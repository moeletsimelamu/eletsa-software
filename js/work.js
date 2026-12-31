/* =====================================================================
   Eletsa Software: the list of finished client work.

   While the list below is empty, the site shows no "Work" section, no
   menu link and no gap. Add the first entry and the section appears
   between "Website care" and "Add-ons".

   Real client work only: nothing made up, no demonstrations and no
   projects of my own.

   ---------------------------------------------------------------------
   WHAT EACH ENTRY HOLDS
   ---------------------------------------------------------------------
   package       What the client bought. It decides which group the
                 project goes in, so it must be true. One of:
                 "launch", "business", "signature", "personal",
                 "software" or "care".
   clientAgreed  true, without quotes, once the client has agreed in
                 writing to be shown. Anything else and the entry stays
                 hidden.
   title         The name of the project.
   line          One line that says what it is.
   frame         "laptop" or "phone": what the picture is shown in.
   image         The picture, for example in assets/work/. With a video,
                 this is the still picture people see first.
   width, height The picture's real size in pixels, without quotes.
   alt           What the picture shows, for people who cannot see it.
   video         Leave out if there is none. An .mp4 without sound,
                 5 to 15 seconds, under about 3 MB.
   link          Leave out if the project is not live. Also add the
                 address to ALLOWED_SCRIPT_LINKS in
                 scripts/check-prices.mjs, then run the check.

   Each entry goes between { and }, with a comma after every line and
   between entries. README.md explains it step by step under "Adding
   finished work". Prices are never typed here: the section reads them
   from the package cards on the page.
   ===================================================================== */

window.ELETSA_WORK = [];


/* You should not need to change anything below this line. The code that
   draws the section is only fetched when there is something to show. */
if (window.ELETSA_WORK.length > 0) {
  (function () {
    var styles = document.createElement("link");
    styles.rel = "stylesheet";
    styles.href = "css/work.css";
    document.head.appendChild(styles);

    styles.onload = function () {
      var script = document.createElement("script");
      script.src = "js/work-gallery.js";
      document.head.appendChild(script);
    };
  })();
}

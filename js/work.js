/* =====================================================================
   Eletsa Software: the list of finished work.

   While the list below is empty, the site shows no "Work" section, no
   menu link and no gap. Add the first entry and the section appears
   between "Custom software" and "Website care".

   ---------------------------------------------------------------------
   HOW TO ADD AN ENTRY
   ---------------------------------------------------------------------
   1. Put the picture (and video, if you have one) in assets/work/.
      Pictures: .webp or .jpg, about 1600 pixels wide for a laptop view
      or 800 for a phone view. Videos: .mp4 without sound, 5 to 15
      seconds, under about 3 MB.
   2. Copy the example below into the list, between [ and ], and change
      every value. Put a comma between entries.
   3. Only add real work, and only with the client's written permission.

     {
       title: "Name of the project",
       line: "One line that says what it is.",

       // One of these two, exactly as written. Nothing else is accepted:
       //   "Built for a client"
       //   "My own demonstration project"
       label: "Built for a client",

       frame: "laptop",                 // or "phone"
       image: "assets/work/name.webp",  // also the still picture for a video
       width: 1600,                     // the picture's real size in pixels
       height: 1000,
       alt: "What the picture shows, for people who cannot see it.",

       video: "assets/work/name.mp4",   // leave this line out if there is none
       link: "https://example.co.za/"   // leave this line out if it is not live
     }

   4. If you use "link", also add that address to ALLOWED_SCRIPT_LINKS in
      scripts/check-prices.mjs, then run the check.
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

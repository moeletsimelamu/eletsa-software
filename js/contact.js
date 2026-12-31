/* =====================================================================
   Eletsa Software: the enquiry form and the WhatsApp button in the
   contact section.

   ---------------------------------------------------------------------
   THE TWO SETTINGS YOU EDIT
   ---------------------------------------------------------------------
   WEB3FORMS_ACCESS_KEY: your access key from web3forms.com, between the
   quotes. While it still says PASTE_WEB3FORMS_ACCESS_KEY_HERE, the form
   stays hidden and visitors see the email and Instagram options only.
   The key is not a secret: Web3Forms designs it to sit in public pages.

   WHATSAPP_NUMBER: the business WhatsApp number, between the quotes.
   While it is empty, no WhatsApp button shows anywhere.
   ===================================================================== */

var WEB3FORMS_ACCESS_KEY = "22a0816b-37c2-4040-82f4-af13199b8541";

// Digits only, in international format: country code first, with no
// plus sign, no spaces and no leading zero. Leave it empty ("") until
// the number is live.
var WHATSAPP_NUMBER = "";


/* ---------------------------------------------------------------------
   You should not need to change anything below this line.

   How the form works:
   1. If the key above is filled in, the form is shown.
   2. On "Send enquiry", each required field is checked. A message
      appears under any field that needs fixing, and the cursor moves
      to the first one.
   3. The form is sent to Web3Forms in the background, so the page does
      not reload. The button is switched off while it sends, and says
      "Sending" and then "Sent".
   4. A thank-you message, or an error message with the email and
      Instagram links, appears under the button. Screen readers read it
      out. After a successful send the form is cleared.

   Package, add-ons and timing are optional extra questions. They show
   only for the answers to "What do you need?" that they belong to.
   --------------------------------------------------------------------- */

var WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
var KEY_PLACEHOLDER = "PASTE_WEB3FORMS_ACCESS_KEY_HERE";
var WHATSAPP_MESSAGE = "Hi Moeletsi, I'd like to talk about a project.";

setUpWhatsApp();
setUpEnquiryForm();


/* WhatsApp: adds a "Message me on WhatsApp" button as the first contact
   option, but only when WHATSAPP_NUMBER holds a number in the right
   format. Otherwise it adds nothing, so there is never a broken link. */
function setUpWhatsApp() {
  var list = document.querySelector(".contact-links");
  var number = WHATSAPP_NUMBER.trim();

  // 8 to 15 digits, not starting with 0 (the international format)
  if (!list || !/^[1-9][0-9]{7,14}$/.test(number)) {
    return;
  }

  var item = document.createElement("li");
  var label = document.createElement("span");
  var link = document.createElement("a");

  label.className = "contact-label";
  label.textContent = "WhatsApp";

  link.className = "button";
  link.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(WHATSAPP_MESSAGE);
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Message me on WhatsApp";

  item.appendChild(label);
  item.appendChild(link);
  list.insertBefore(item, list.firstElementChild);
}

function setUpEnquiryForm() {
  var form = document.getElementById("enquiry-form");
  var key = WEB3FORMS_ACCESS_KEY.trim();

  // No form on this page, or no key yet: leave the form hidden.
  if (!form || key === "" || key === KEY_PLACEHOLDER) {
    return;
  }

  form.elements.access_key.value = key;
  form.hidden = false;

  var status = document.getElementById("enquiry-status");
  var button = form.querySelector('button[type="submit"]');
  var buttonText = button.textContent;

  setUpExtraQuestions(form);

  // The required fields, and what to say when one is not right
  var checks = [
    { field: form.elements.name, empty: "Please enter your name." },
    {
      field: form.elements.email,
      empty: "Please enter your email address.",
      invalid: "Please enter a full email address, like name@example.com."
    },
    { field: form.elements.message, empty: "Please write a short message." }
  ];

  // Works out the error for one field ("" means the field is fine),
  // shows it under the field and marks the field for screen readers.
  function checkField(check) {
    var field = check.field;
    var message = "";

    if (field.value.trim() === "") {
      message = check.empty;
    } else if (check.invalid && !field.validity.valid) {
      message = check.invalid;
    }

    document.getElementById(field.id + "-error").textContent = message;
    if (message) {
      field.setAttribute("aria-invalid", "true");
    } else {
      field.removeAttribute("aria-invalid");
    }
    return message === "";
  }

  // Once a field has shown an error, clear it as soon as it is fixed
  checks.forEach(function (check) {
    check.field.addEventListener("input", function () {
      if (check.field.hasAttribute("aria-invalid")) {
        checkField(check);
      }
    });
  });

  // Puts one of the two prepared messages (from index.html) under the button
  function showStatus(templateId, kind) {
    var template = document.getElementById(templateId);
    status.textContent = "";
    status.className = "form-status form-status-" + kind;
    status.appendChild(template.content.cloneNode(true));
    // Does nothing when the message can already be seen
    status.scrollIntoView({ block: "nearest" });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    status.textContent = "";
    status.className = "form-status";

    var firstProblem = null;
    checks.forEach(function (check) {
      if (!checkField(check) && !firstProblem) {
        firstProblem = check.field;
      }
    });
    if (firstProblem) {
      firstProblem.focus();
      return;
    }

    var buttonHadFocus = document.activeElement === button;
    button.disabled = true;
    button.innerHTML = 'Sending <span class="sending-blocks" aria-hidden="true"><i></i><i></i><i></i></span>';

    var data = collectAnswers(form);

    fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(data)
    })
      .then(function (response) {
        return response.json().then(function (json) {
          return response.ok && json.success === true;
        });
      })
      .catch(function () {
        // No connection, or an answer that is not what Web3Forms sends
        return false;
      })
      .then(function (sent) {
        if (sent) {
          form.reset();
          // Puts the extra questions away again
          form.elements.need.dispatchEvent(new Event("change"));
          button.textContent = "Sent";
          setTimeout(readyAgain, 4000);
          showStatus("enquiry-sent", "success");
        } else {
          readyAgain();
          showStatus("enquiry-failed", "error");
        }

        function readyAgain() {
          button.disabled = false;
          button.textContent = buttonText;
          // Put keyboard focus back if switching the button off lost it
          if (buttonHadFocus && document.activeElement === document.body) {
            button.focus({ preventScroll: true });
          }
        }
      });
  });
}


/* The optional questions about package, add-ons and timing. Each one
   lists the answers it belongs to in data-for, in index.html. */
function setUpExtraQuestions(form) {
  var need = form.elements.need;
  var extras = form.querySelectorAll("[data-for]");

  addAddonChoices(form.querySelector(".addon-choices-list"));

  function update() {
    var anyShown = false;

    extras.forEach(function (extra) {
      var show = extra.dataset.for.split("|").indexOf(need.value) !== -1;
      extra.hidden = !show;
      // A control that is switched off is never sent
      (extra.querySelector("select") || extra).disabled = !show;
      anyShown = anyShown || show;
    });

    // Keeps the Send button in view while the form is longer
    form.classList.toggle("is-longer", anyShown);
  }

  need.addEventListener("change", update);
  update();
}

/* One tick box for each add-on. The names are read from the "Add what you
   need" section of the page, without the small note and the price. */
function addAddonChoices(list) {
  document.querySelectorAll("#add-ons .addon-name").forEach(function (item) {
    var name = item.firstChild.textContent.trim();
    var label = document.createElement("label");
    var box = document.createElement("input");

    box.type = "checkbox";
    box.name = "Add-ons";
    box.value = name;

    label.className = "addon-choice";
    label.appendChild(box);
    label.appendChild(document.createTextNode(name));
    list.appendChild(label);
  });
}

/* Everything the form sends. The ticked add-ons become one line, such as
   "Extra page, Business email". An extra question that was left empty is
   left out, so the enquiry email has no blank lines. */
function collectAnswers(form) {
  var answers = new FormData(form);
  var data = Object.fromEntries(answers);

  if (answers.has("Add-ons")) {
    data["Add-ons"] = answers.getAll("Add-ons").join(", ");
  }
  ["Package", "Timing"].forEach(function (name) {
    if (data[name] === "") {
      delete data[name];
    }
  });
  return data;
}

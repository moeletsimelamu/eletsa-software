/* =====================================================================
   Eletsa Software: the enquiry form in the contact section.

   ---------------------------------------------------------------------
   THE SETTING YOU EDIT
   ---------------------------------------------------------------------
   WEB3FORMS_ACCESS_KEY: your access key from web3forms.com, between the
   quotes. While it still says PASTE_WEB3FORMS_ACCESS_KEY_HERE, the form
   stays hidden and visitors see the email and Instagram options only.
   The key is not a secret: Web3Forms designs it to sit in public pages.
   ===================================================================== */

var WEB3FORMS_ACCESS_KEY = "PASTE_WEB3FORMS_ACCESS_KEY_HERE";


/* ---------------------------------------------------------------------
   You should not need to change anything below this line.

   How the form works:
   1. If the key above is filled in, the form is shown.
   2. On "Send enquiry", each required field is checked. A message
      appears under any field that needs fixing, and the cursor moves
      to the first one.
   3. The form is sent to Web3Forms in the background, so the page does
      not reload. The button is switched off while it sends.
   4. A thank-you message, or an error message with the email and
      Instagram links, appears under the button. Screen readers read it
      out. After a successful send the form is cleared.
   --------------------------------------------------------------------- */

var WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
var KEY_PLACEHOLDER = "PASTE_WEB3FORMS_ACCESS_KEY_HERE";

setUpEnquiryForm();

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
    button.textContent = "Sending…";

    var data = Object.fromEntries(new FormData(form));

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
        button.disabled = false;
        button.textContent = buttonText;
        if (buttonHadFocus) {
          button.focus();
        }

        if (sent) {
          form.reset();
          showStatus("enquiry-sent", "success");
        } else {
          showStatus("enquiry-failed", "error");
        }
      });
  });
}

// Excellence In Auto-Repair — page interactions
(function () {
  "use strict";

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- sticky header shadow ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile navigation ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-open");
  }

  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("nav-open", open);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1120) closeNav();
    });
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- appointment form ---------- */
  var form = document.getElementById("appointmentForm");
  var formBody = document.getElementById("formBody");
  var formSuccess = document.getElementById("formSuccess");
  var summary = document.getElementById("requestSummary");
  var editButton = document.getElementById("editRequest");
  var successTitle = document.getElementById("successTitle");
  var successCopy = document.getElementById("successCopy");
  var dayInput = document.getElementById("preferredDay");

  var serviceNames = {
    brake: "Brake & Rotor Repair",
    diagnostics: "Engine Diagnostics & Tune-Ups",
    oil: "Oil Changes & Preventative Maintenance",
    suspension: "Suspension, Shocks & Struts",
    electrical: "Battery, Starter & Electrical Systems",
    hvac: "Heating, A/C & Cooling Systems",
    exhaust: "Exhaust & Transmission Service",
    other: "Other / Not sure"
  };

  function pad(n) { return String(n).padStart(2, "0"); }
  function localISO(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }
  function parseDay(value) {
    var parts = String(value).split("-");
    if (parts.length !== 3) return null;
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  if (dayInput) {
    var today = new Date();
    dayInput.min = localISO(today);
  }

  function fieldWrap(input) { return input ? input.closest(".field") : null; }

  function setError(input, message) {
    var wrap = fieldWrap(input);
    if (!wrap) return;
    var error = wrap.querySelector(".field-error");
    wrap.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    if (error) error.textContent = message;
  }

  function clearError(input) {
    var wrap = fieldWrap(input);
    if (!wrap) return;
    wrap.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    var error = wrap.querySelector(".field-error");
    if (error) error.textContent = "";
  }

  var fieldIds = ["fullName", "phone", "vehicle", "service", "preferredDay"];

  function validateField(input) {
    if (!input) return true;
    var value = input.value.trim();

    if (!value) {
      var labels = {
        fullName: "Please enter your full name.",
        phone: "Please enter your phone number.",
        vehicle: "Please enter your vehicle year, make, and model.",
        service: "Please choose the service you need.",
        preferredDay: "Please choose a preferred day."
      };
      setError(input, labels[input.id] || "This field is required.");
      return false;
    }

    if (input.id === "phone") {
      var digits = value.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) {
        setError(input, "Please enter a valid phone number, including area code.");
        return false;
      }
    }

    if (input.id === "vehicle" && value.length < 3) {
      setError(input, "Please include the year, make, or model of your vehicle.");
      return false;
    }

    if (input.id === "preferredDay") {
      var chosen = parseDay(value);
      if (!chosen || isNaN(chosen.getTime())) {
        setError(input, "Please choose a valid day.");
        return false;
      }
      var startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      if (chosen < startOfToday) {
        setError(input, "Please choose today or a future day.");
        return false;
      }
      var weekday = chosen.getDay();
      if (weekday === 0 || weekday === 6) {
        setError(input, "We are closed Saturday and Sunday. Please pick a weekday.");
        return false;
      }
    }

    clearError(input);
    return true;
  }

  if (form) {
    fieldIds.forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      var eventName = input.tagName === "SELECT" || input.type === "date" ? "change" : "input";
      input.addEventListener(eventName, function () {
        if (fieldWrap(input) && fieldWrap(input).classList.contains("is-invalid")) validateField(input);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalid = null;
      fieldIds.forEach(function (id) {
        var input = document.getElementById(id);
        if (!input) return;
        var valid = validateField(input);
        if (!valid && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var name = document.getElementById("fullName").value.trim();
      var phone = document.getElementById("phone").value.trim();
      var vehicle = document.getElementById("vehicle").value.trim();
      var service = document.getElementById("service").value;
      var day = parseDay(document.getElementById("preferredDay").value);
      var dayText = day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
      var firstName = name.split(/\s+/)[0];

      var rows = [
        ["Name", name],
        ["Phone", phone],
        ["Vehicle", vehicle],
        ["Service", serviceNames[service] || service],
        ["Preferred day", dayText]
      ];

      if (summary) {
        summary.textContent = "";
        rows.forEach(function (row) {
          var dt = document.createElement("dt");
          dt.textContent = row[0];
          var dd = document.createElement("dd");
          dd.textContent = row[1];
          summary.appendChild(dt);
          summary.appendChild(dd);
        });
      }

      if (successCopy) {
        successCopy.textContent = "Thanks, " + firstName + ". Your details are ready. Call our shop to confirm your drop-off time and we'll take it from there.";
      }

      if (formBody) formBody.hidden = true;
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.focus({ preventScroll: true });
        formSuccess.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
    });
  }

  if (editButton) {
    editButton.addEventListener("click", function () {
      if (formSuccess) formSuccess.hidden = true;
      if (formBody) formBody.hidden = false;
      if (form) form.reset();
      fieldIds.forEach(function (id) {
        var input = document.getElementById(id);
        if (input) clearError(input);
      });
      var nameInput = document.getElementById("fullName");
      if (nameInput) nameInput.focus();
    });
  }

  /* ---------- footer map loads on click ---------- */
  var mapFrame = document.getElementById("mapFrame");
  var mapLoad = document.getElementById("mapLoad");
  var mapEmbed = document.getElementById("mapEmbed");
  if (mapFrame && mapLoad && mapEmbed) {
    mapLoad.addEventListener("click", function () {
      var src = mapEmbed.getAttribute("data-src");
      if (src && !mapEmbed.getAttribute("src")) mapEmbed.setAttribute("src", src);
      mapFrame.classList.add("is-loaded");
    });
  }

  /* ---------- service card links prefill the dropdown ---------- */
  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      var select = document.getElementById("service");
      if (!select) return;
      var value = link.getAttribute("data-service");
      if (serviceNames[value]) select.value = value;

      if (formSuccess && !formSuccess.hidden) {
        formSuccess.hidden = true;
        if (formBody) formBody.hidden = false;
      }
      var wrap = fieldWrap(select);
      if (wrap && wrap.classList.contains("is-invalid")) validateField(select);
    });
  });
})();

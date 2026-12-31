(function () {
  "use strict";
  const config = window.ARM_SITE_CONFIG || {};
  const email = typeof config.contactEmail === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail) ? config.contactEmail : "info@armtechnologies.ltd";
  const endpoint = String(config.enquiryEndpoint || "").trim();
  let formEndpoint = "";
  if (endpoint && /^\/(?!\/)/.test(endpoint)) formEndpoint = endpoint;
  document.querySelectorAll("[data-contact-email]").forEach(link => {
    link.href = "mailto:" + email;
    link.textContent = email + " ↗";
  });

  const nav = document.getElementById("main-nav");
  const toggle = document.querySelector(".menu-toggle");
  function closeMenu() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    window.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById("enquiry-form");
  if (!form) return;
  const service = document.getElementById("service");
  // Service-page calls to action link to a safe, whitelisted service slug.
  const serviceSlugs = {
    "ai-solutions": "AI solutions", "custom-software": "Custom software",
    "business-automation": "Business automation", "data-analytics": "Data & analytics",
    "cloud-integrations": "Cloud & integrations", "technology-delivery": "Technology delivery"
  };
  const slug = new URLSearchParams(window.location.search || "").get("service");
  if (service && Object.prototype.hasOwnProperty.call(serviceSlugs, slug)) service.value = serviceSlugs[slug];

  document.querySelectorAll("[data-service]").forEach(link => link.addEventListener("click", () => {
    if (service) service.value = link.dataset.service;
  }));
  const button = document.getElementById("enquiry-button");
  const note = document.getElementById("form-note");
  const status = document.getElementById("form-status");
  button.disabled = false;
  if (formEndpoint) {
    button.textContent = "Send enquiry ↗";
    note.textContent = "We'll use your details only to respond to your enquiry.";
  }
  function announce(message, error) {
    status.hidden = false;
    status.textContent = message;
    status.classList.toggle("error", Boolean(error));
  }
  function mailto(data) {
    const subject = "Website enquiry" + (data.service ? " – " + data.service : "");
    const message = [
      "Hello A.R.M Technologies,", "", data.message, "",
      "Name: " + data.name, "Email: " + data.email,
      "Company: " + (data.company || "Not specified"),
      "Service: " + (data.service || "Not specified")
    ].join("\n");
    return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message);
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const raw = new FormData(form);
    const data = {name: String(raw.get("name") || "").trim(), email: String(raw.get("email") || "").trim(), company: String(raw.get("company") || "").trim(), service: String(raw.get("service") || "").trim(), message: String(raw.get("message") || "").trim(), consent: raw.get("consent") === "on"};
    if (!data.name || !data.email || !data.message || !data.consent) { announce("Please complete the required fields.", true); return; }
    if (!formEndpoint) {
      announce("Your email draft is ready. Please review and send it in your email app. If no app opens, email us directly at " + email + ".", false);
      window.location.href = mailto(data);
      return;
    }
    button.disabled = true;
    try {
      const result = await fetch(formEndpoint, {method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data),credentials:"same-origin",signal:AbortSignal.timeout(15000)});
      if (!result.ok) throw new Error("Enquiry rejected");
      const response = await result.json();
      if (response.success !== true) throw new Error("Enquiry not confirmed");
      announce("Thank you. Your enquiry has been received.", false);
      form.reset();
    } catch (_) {
      announce("We couldn't confirm your enquiry was received. Please try again or email " + email + " directly.", true);
    } finally { button.disabled = false; }
  });
})();

import { pages, siteContent } from "../../content/index.js";
import { gsap, reduceMotion, revealToggleActions } from "../shared/motion.js";
import { initialIntroElementSet } from "../shared/initial-content.js";

const { contact } = siteContent;
const validation = pages.contact.validation;
const contactFieldReveals = new WeakMap();

if (!reduceMotion) {
  document.querySelectorAll("[data-contact-field]").forEach((item) => {
    if (initialIntroElementSet.has(item)) return;
    const reveal = gsap.from(item, {
      y: 28,
      opacity: 0,
      duration: 0.65,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 88%",
        toggleActions: revealToggleActions,
      },
    });
    contactFieldReveals.set(item, reveal);
  });
}

document.addEventListener("focusin", (event) => {
  const target = event.target instanceof Element
    ? event.target.closest("[data-contact-field]")
    : null;
  if (!(target instanceof HTMLElement)) return;
  const reveal = contactFieldReveals.get(target);
  reveal?.scrollTrigger?.kill();
  reveal?.kill();
  gsap.killTweensOf(target);
  gsap.set(target, { clearProps: "opacity,visibility,transform" });
});

const enquiryForm = document.querySelector(".project-enquiry-form");
if (enquiryForm instanceof HTMLFormElement) {
  const requiredFields = Array.from(enquiryForm.querySelectorAll("input[required], textarea[required]"));
  const requiredMessages = {
    name: validation.nameRequired,
    email: validation.emailRequired,
    message: validation.messageRequired,
  };
  const validateField = (field) => {
    const error = enquiryForm.querySelector(`[data-field-error="${field.name}"]`);
    if (!(error instanceof HTMLElement)) {
      throw new Error(`Missing validation message for the ${field.name} field.`);
    }

    const value = field.value.trim();
    let message = "";
    if (!value) {
      message = requiredMessages[field.name];
    } else if (field instanceof HTMLInputElement && field.type === "email" && field.validity.typeMismatch) {
      message = validation.emailInvalid;
    }

    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !message;
  };

  requiredFields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });

  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const firstInvalidField = requiredFields.find((field) => !validateField(field));
    if (firstInvalidField) {
      const status = enquiryForm.querySelector(".form-status");
      if (status instanceof HTMLElement) status.textContent = "";
      firstInvalidField.focus();
      return;
    }

    const fields = new FormData(enquiryForm);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const company = String(fields.get("company") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    const body = [
      `${contact.enquiryBodyLabels.name} ${name}`,
      `${contact.enquiryBodyLabels.email} ${email}`,
      company ? `${contact.enquiryBodyLabels.company} ${company}` : "",
      "",
      message,
    ].filter((line, index) => line || index === 3).join("\n");
    const status = enquiryForm.querySelector(".form-status");
    if (status) status.textContent = contact.enquiryStatus;
    const subject = `${contact.enquirySubjectPrefix} ${name}`;
    window.location.href = `mailto:${siteContent.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

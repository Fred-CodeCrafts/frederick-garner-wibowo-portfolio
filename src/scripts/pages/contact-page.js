import { siteContent } from "../../content/index.js";
import { gsap, reduceMotion, revealToggleActions } from "../shared/motion.js";
import { initialIntroElementSet } from "../shared/initial-content.js";

const { contact } = siteContent;

if (!reduceMotion) {
  document.querySelectorAll("[data-contact-field]").forEach((item) => {
    if (initialIntroElementSet.has(item)) return;
    gsap.from(item, {
      y: 28,
      autoAlpha: 0,
      duration: 0.65,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 88%",
        toggleActions: revealToggleActions,
      },
    });
  });
}

const enquiryForm = document.querySelector(".project-enquiry-form");
if (enquiryForm instanceof HTMLFormElement) {
  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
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

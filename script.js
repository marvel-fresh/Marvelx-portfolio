document.documentElement.classList.add("has-js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector(".form-status");
const currentYear = document.querySelector("#current-year");
const caseStudyDialog = document.querySelector(".case-study-dialog");

const copyEmailButton = document.querySelector("[data-copy-email]");
const copyToast = document.querySelector(".copy-toast");
let copyToastTimer;

if (copyEmailButton && copyToast) {
  copyEmailButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyEmailButton.dataset.copyEmail);
      copyToast.textContent = "Email copied to clipboard.";
    } catch {
      copyToast.textContent = "Copy unavailable. You can select the email address shown here.";
    }
    copyToast.classList.add("is-visible");
    window.clearTimeout(copyToastTimer);
    copyToastTimer = window.setTimeout(() => {
      copyToast.classList.remove("is-visible");
      copyToast.textContent = "";
    }, 4000);
  });
}

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

if (menuToggle && siteNav) {
  const closeMenu = (returnFocus = false) => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
    if (returnFocus) {
      menuToggle.focus();
    }
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });

  siteNav.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (link) {
      closeMenu();
      const target = document.getElementById(link.hash.slice(1));
      if (target instanceof HTMLElement) {
        target.focus({ preventScroll: true });
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (siteNav.classList.contains("is-open")) {
        closeMenu(true);
      }
      if (caseStudyDialog instanceof HTMLDialogElement && caseStudyDialog.open) {
        caseStudyDialog.close();
      }
    }
  });
}

if (siteNav && "IntersectionObserver" in window) {
  const sectionLinks = [...siteNav.querySelectorAll('a[href^="#"]')];
  const sections = sectionLinks
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter((section) => section instanceof HTMLElement);
  const activeZoneTop = Math.round(window.innerHeight * 0.3);
  const activeZoneBottom = Math.round(window.innerHeight * 0.6);

  const navigationObserver = new IntersectionObserver(
    (entries) => {
      const currentSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort(
          (first, second) =>
            Math.abs(first.boundingClientRect.top - window.innerHeight * 0.35) -
            Math.abs(second.boundingClientRect.top - window.innerHeight * 0.35),
        )[0];

      if (!currentSection) {
        return;
      }

      const currentHash = `#${currentSection.target.id}`;
      sectionLinks.forEach((link) => {
        if (link.hash === currentHash) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    {
      rootMargin: `-${activeZoneTop}px 0px -${activeZoneBottom}px 0px`,
      threshold: 0,
    },
  );

  sections.forEach((section) => navigationObserver.observe(section));
}

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const recipient = contactForm.dataset.recipient;

    if (!recipient) {
      formStatus.textContent = "Email delivery is not configured. Please contact me by email instead.";
      return;
    }

    const formData = new FormData(contactForm);
    const name = String(formData.get("name")).trim();
    const email = String(formData.get("email")).trim();
    const message = String(formData.get("message")).trim();
    const subject = `Portfolio inquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    formStatus.textContent =
      "Your email app should open with the message. Review and send it there; this site does not send or store it.";
  });
}

const revealItems = document.querySelectorAll(".reveal");

if (reduceMotion.matches || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

if (caseStudyDialog instanceof HTMLDialogElement) {
  const caseStudyFields = {
    title: caseStudyDialog.querySelector("[data-case-title]"),
    category: caseStudyDialog.querySelector("[data-case-category]"),
    status: caseStudyDialog.querySelector("[data-case-status]"),
    overview: caseStudyDialog.querySelector("[data-case-overview]"),
    problem: caseStudyDialog.querySelector("[data-case-problem]"),
    solution: caseStudyDialog.querySelector("[data-case-solution]"),
    role: caseStudyDialog.querySelector("[data-case-role]"),
    stack: caseStudyDialog.querySelector("[data-case-stack]"),
    challenges: caseStudyDialog.querySelector("[data-case-challenges]"),
    statusNote: caseStudyDialog.querySelector("[data-case-status-note]"),
    features: caseStudyDialog.querySelector("[data-case-features]"),
    preview: caseStudyDialog.querySelector("[data-case-preview]"),
    caption: caseStudyDialog.querySelector("[data-case-caption]"),
  };
  const closeButton = caseStudyDialog.querySelector(".case-study__close");
  let activeCaseTrigger = null;

  document.querySelectorAll(".project-card__open").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".project-card");
      if (!card || !caseStudyDialog.isConnected) {
        return;
      }

      activeCaseTrigger = button;
      caseStudyFields.title.textContent = card.dataset.caseTitle;
      caseStudyFields.category.textContent = card.querySelector(".project__category").textContent.trim();
      caseStudyFields.status.textContent = card.querySelector(".project-status").textContent.trim();
      caseStudyFields.overview.textContent = card.querySelector(".project__summary").textContent.trim();
      caseStudyFields.problem.textContent = card.dataset.caseProblem;
      caseStudyFields.solution.textContent = card.dataset.caseSolution;
      caseStudyFields.role.textContent = card.dataset.caseRole;
      caseStudyFields.stack.textContent = card.dataset.caseStack;
      caseStudyFields.challenges.textContent = card.dataset.caseChallenges;
      caseStudyFields.statusNote.textContent = card.querySelector(".project-status").textContent.trim();

      const features = card.dataset.caseFeatures.split("|");
      caseStudyFields.features.replaceChildren(
        ...features.map((feature) => {
          const item = document.createElement("li");
          item.textContent = feature;
          return item;
        }),
      );
      const sourceFigure = card.querySelector(".project__media");
      const sourceImage = sourceFigure.querySelector("img");
      const previewContent = sourceImage
        ? sourceImage.cloneNode(true)
        : sourceFigure.querySelector(".concept-sheet").cloneNode(true);
      caseStudyFields.preview.replaceChildren(previewContent);
      caseStudyFields.caption.textContent = sourceFigure.querySelector("figcaption").textContent.trim();

      caseStudyDialog.showModal();
    });
  });

  closeButton.addEventListener("click", () => caseStudyDialog.close());
  caseStudyDialog.addEventListener("click", (event) => {
    if (event.target === caseStudyDialog) {
      caseStudyDialog.close();
    }
  });
  caseStudyDialog.addEventListener("close", () => {
    if (activeCaseTrigger instanceof HTMLElement) {
      activeCaseTrigger.focus();
      activeCaseTrigger = null;
    }
  });
}

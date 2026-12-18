document.documentElement.classList.add("has-js");

// Small, locally drawn icons keep the skill tags readable without external assets.
const skillIconPaths = {
  React: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  TypeScript: '<path d="M4 4h16v16H4z"/><path d="M7 9h7m-3.5 0v8m7-7c-3-2-5 2-2 3s3 4-1 4"/>',
  JavaScript: '<path d="M4 4h16v16H4z"/><path d="M10 9v6c0 3-4 3-4 0m12-5c-3-2-5 2-2 3s3 4-1 4"/>',
  HTML5: '<path d="M5 3h14l-1.5 16L12 21l-5.5-2z"/><path d="m9 8 1 7 2 1 3-1 .5-4H10"/>',
  CSS3: '<path d="M5 3h14l-1.5 16L12 21l-5.5-2z"/><path d="M9 8h7l-1 7-3 1-3-1m1-4h5"/>',
  "Node.js": '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="M9 9v6c0 2-3 2-3 0m6-1c2 3 6 0 3-2s-3-4 1-3"/>',
  PostgreSQL: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v11c0 4 16 4 16 0V6M4 11c0 4 16 4 16 0"/>',
  "Drizzle ORM": '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v11c0 4 16 4 16 0V6M4 11c0 4 16 4 16 0"/>',
  Git: '<path d="m12 2 10 10-10 10L2 12z"/><path d="m8 7 8 8m-4-4v6"/><circle cx="8" cy="7" r="1.5"/><circle cx="16" cy="15" r="1.5"/>',
  GitHub: '<circle cx="7" cy="5" r="2"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="6" r="2"/><path d="M7 7v10m11-9c0 5-11 3-11 8"/>',
  "Visual Studio Code": '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-3 16"/>',
  "REST APIs": '<path d="M8 7 3 12l5 5m8-10 5 5-5 5m-3-13-2 16"/>',
  "API Integrations": '<path d="M8 8h8v8H8zM3 12h5m8 0h5M12 3v5m0 8v5"/>',
  "UI/UX": '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18m-12 0v11"/>',
  CapCut: '<path d="m4 6 16 12M4 18 20 6M4 6h16M4 18h16"/>',
  Vercel: '<path d="m12 4 10 16H2z"/>'
};

const defaultSkillIcon = '<path d="M4 19h16M7 16v-5m5 5V5m5 11V8"/>';
document.querySelectorAll(".skill-list li").forEach((item) => {
  const label = item.textContent.trim();
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("class", "skill-icon");
  icon.innerHTML = skillIconPaths[label] || defaultSkillIcon;
  item.prepend(icon);
});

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

const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const themeLabel = document.querySelector("[data-theme-label]");
const currentPage = window.location.pathname.split("/").pop() || "index.html";
const savedTheme = localStorage.getItem("hard-theme");
const initialTheme = savedTheme || "dark";
const brand = document.querySelector(".brand");
const companyDialog = document.querySelector("[data-company-dialog]");
const mobileLayout = window.matchMedia("(max-width: 1120px)");

applyTheme(initialTheme);

if (brand && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      brand.classList.add("is-intro");
      window.setTimeout(() => brand.classList.remove("is-intro"), 2200);
    });
  });
}

if (companyDialog) {
  document.querySelectorAll("[data-company-open]").forEach((button) => {
    button.addEventListener("click", () => {
      setNavigationOpen(false);
      companyDialog.showModal();
    });
  });

  companyDialog.addEventListener("click", (event) => {
    if (event.target !== companyDialog) return;
    const rect = companyDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      companyDialog.close();
    }
  });
}

document.querySelectorAll(".site-nav a").forEach((link) => {
  const href = link.getAttribute("href");
  if (href === currentPage) {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  }
});

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    setNavigationOpen(!nav.classList.contains("is-open"));
  });
  mobileLayout.addEventListener("change", () => setNavigationOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setNavigationOpen(false);
      navToggle.focus();
    }
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("hard-theme", nextTheme);
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(() => applyTheme(nextTheme));
    } else {
      applyTheme(nextTheme);
    }
  });
}

document.querySelectorAll("[data-request-form]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const note = form.querySelector("[data-form-note]");
    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    const apiUrl = window.CUSTOMER_BOT_API_URL || "/api/customer-requests";

    payload.page = window.location.href;

    if (submitButton) {
      submitButton.disabled = true;
    }

    if (note) {
      note.textContent = "Отправляем заявку...";
      note.dataset.state = "pending";
    }

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      form.reset();
      if (note) {
        note.textContent = "Заявка отправлена. Мы скоро свяжемся с вами.";
        note.dataset.state = "success";
      }
    } catch (error) {
      console.error("Unable to send customer request", error);
      if (note) {
        note.textContent = "Не удалось отправить заявку. Позвоните нам или попробуйте еще раз.";
        note.dataset.state = "error";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
});

function setNavigationOpen(isOpen) {
  if (!navToggle || !nav) return;
  nav.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  document.body.classList.toggle("nav-open", isOpen);
  document.documentElement.classList.toggle("nav-open", isOpen);
}

function applyTheme(theme) {
  const normalizedTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = normalizedTheme;

  if (themeToggle) {
    const isDark = normalizedTheme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("title", isDark ? "Включить светлую тему" : "Включить темную тему");
  }

  if (themeLabel) {
    themeLabel.textContent = normalizedTheme === "dark" ? "Темная" : "Светлая";
  }
}

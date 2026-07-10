const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const revealElements = document.querySelectorAll(".reveal");
const parallaxElements = document.querySelectorAll("[data-parallax]");
const counters = document.querySelectorAll("[data-counter]");
const bookingForm = document.getElementById("booking-form");
const formStatus = document.getElementById("form-status");
const toast = document.getElementById("toast");

function setupMobileNav() {
  if (!navToggle || !siteNav) {
    return;
  }

  const closeMenu = () => {
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) {
      closeMenu();
    }
  });
}

function setupScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((element) => observer.observe(element));
}

function setupParallax() {
  if (!parallaxElements.length) {
    return;
  }

  const onScroll = () => {
    const offset = window.scrollY;
    parallaxElements.forEach((element) => {
      const speed = 0.045;
      element.style.transform = `translateY(${offset * speed}px)`;
    });
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function animateCounters() {
  counters.forEach((counter) => {
    const target = Number(counter.dataset.counter || 0);
    const duration = 1400;
    const start = performance.now();

    const tick = (time) => {
      const progress = Math.min((time - start) / duration, 1);
      const value = Math.floor(target * (0.15 + progress * 0.85));
      counter.textContent = Intl.NumberFormat("ru-RU").format(progress >= 1 ? target : value);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        counter.textContent = Intl.NumberFormat("ru-RU").format(target);
      }
    };

    requestAnimationFrame(tick);
  });
}

function maskPhone(input) {
  const digits = input.value.replace(/\D/g, "").slice(0, 11);
  let formatted = "+7 ";

  if (digits.length > 1) {
    formatted += `(${digits.slice(1, 4)}`;
  }
  if (digits.length >= 4) {
    formatted += `) ${digits.slice(4, 7)}`;
  }
  if (digits.length >= 7) {
    formatted += `-${digits.slice(7, 9)}`;
  }
  if (digits.length >= 9) {
    formatted += `-${digits.slice(9, 11)}`;
  }

  input.value = formatted.replace(/\s+$/, "");
}

function sanitizeName(value) {
  return value
    .replace(/[^A-Za-zА-Яа-яЁё\s-]/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/-{2,}/g, "-")
    .trimStart();
}

function isValidName(value) {
  return /^[A-Za-zА-Яа-яЁё]+(?:[ -][A-Za-zА-Яа-яЁё]+)*$/.test(value.trim());
}

function showToast(message, type = "success") {
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.dataset.type = type;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2500);
}

function validateForm() {
  if (!bookingForm) {
    return;
  }

  const fields = {
    name: bookingForm.querySelector("#name"),
    phone: bookingForm.querySelector("#phone"),
    email: bookingForm.querySelector("#email"),
    program: bookingForm.querySelector("#program")
  };

  const clearState = () => {
    Object.values(fields).forEach((field) => field.classList.remove("is-invalid"));
    formStatus.textContent = "";
  };

  bookingForm.addEventListener("input", (event) => {
    const target = event.target;
    if (target === fields.name) {
      const cleaned = sanitizeName(fields.name.value);
      if (cleaned !== fields.name.value) {
        fields.name.value = cleaned;
      }
    }
    if (target === fields.phone) {
      maskPhone(fields.phone);
    }
    target.classList.remove("is-invalid");
    formStatus.textContent = "";
  });

  fields.name.addEventListener("beforeinput", (event) => {
    if (event.data && /\d/.test(event.data)) {
      event.preventDefault();
    }
  });

  fields.name.addEventListener("paste", (event) => {
    event.preventDefault();
    const pastedText = event.clipboardData.getData("text");
    const cleaned = sanitizeName(pastedText);
    const start = fields.name.selectionStart ?? fields.name.value.length;
    const end = fields.name.selectionEnd ?? fields.name.value.length;
    const nextValue = `${fields.name.value.slice(0, start)}${cleaned}${fields.name.value.slice(end)}`;
    fields.name.value = sanitizeName(nextValue);
  });

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearState();

    const errors = [];
    const nameValue = fields.name.value.trim();
    const phoneValue = fields.phone.value.trim();
    const emailValue = fields.email.value.trim();
    const programValue = fields.program.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;

    if (!isValidName(nameValue)) {
      errors.push([fields.name, "Имя может содержать только буквы, пробелы и дефисы."]);
    }
    if (!phonePattern.test(phoneValue)) {
      errors.push([fields.phone, "Введите телефон полностью"]);
    }
    if (!emailPattern.test(emailValue)) {
      errors.push([fields.email, "Введите корректный email"]);
    }
    if (!programValue) {
      errors.push([fields.program, "Выберите программу"]);
    }

    if (errors.length) {
      const [firstField, message] = errors[0];
      errors.forEach(([field]) => field.classList.add("is-invalid"));
      firstField.focus();
      formStatus.textContent = message;
      formStatus.style.color = "var(--accent-2)";
      return;
    }

    bookingForm.reset();
    formStatus.textContent = "Заявка отправлена. Мы свяжемся с вами в ближайшее время.";
    formStatus.style.color = "var(--accent)";
    showToast("Заявка успешно отправлена");
  });
}

setupMobileNav();
setupScrollReveal();
setupParallax();
animateCounters();
validateForm();

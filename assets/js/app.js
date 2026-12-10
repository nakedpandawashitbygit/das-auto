(function () {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  root.classList.add("js");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, ctx) => (ctx || doc).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || doc).querySelectorAll(sel));

  /* ------------------------------------------------------------------
     Header
     ------------------------------------------------------------------ */
  const header = $("#header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------ */
  const burger = $("#burger");
  const menu = $("#mobileMenu");
  let menuOpen = false;
  let menuTimer;

  const setMenu = (open) => {
    if (!burger || !menu) return;
    menuOpen = open;
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    doc.body.classList.toggle("is-locked", open);
    window.clearTimeout(menuTimer);

    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add("is-open"));
    } else {
      menu.classList.remove("is-open");
      menuTimer = window.setTimeout(() => {
        if (!menuOpen) menu.hidden = true;
      }, 350);
    }
  };

  if (burger) {
    burger.addEventListener("click", () => setMenu(!menuOpen));
  }

  if (menu) {
    $$("a", menu).forEach((link) =>
      link.addEventListener("click", () => setMenu(false))
    );
  }

  /* ------------------------------------------------------------------
     Hero slides
     ------------------------------------------------------------------ */
  const slides = $$(".hero__slide");
  if (slides.length > 1 && !prefersReduced) {
    let current = 0;
    window.setInterval(() => {
      if (doc.hidden) return;
      slides[current].classList.remove("is-active");
      current = (current + 1) % slides.length;
      slides[current].classList.add("is-active");
    }, 7000);
  }

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  const revealItems = $$(".reveal");
  if (revealItems.length && "IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     Active nav link
     ------------------------------------------------------------------ */
  const navLinks = $$(".nav__link");
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? doc.querySelector(id) : null;
    })
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const spyTargets = sections.concat(
      $$("#booking").filter((el) => !sections.includes(el))
    );
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = navLinks.find(
            (link) => link.getAttribute("href") === "#" + entry.target.id
          );
          navLinks.forEach((link) =>
            link.classList.toggle("is-active", link === match)
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    spyTargets.forEach((section) => spy.observe(section));
  }

  /* ------------------------------------------------------------------
     Service modal
     ------------------------------------------------------------------ */
  const modal = $("#serviceModal");
  const template = $("#serviceData");
  const serviceMap = {};

  if (template) {
    $$("[data-key]", template.content).forEach((node) => {
      serviceMap[node.dataset.key] = {
        title: node.dataset.title,
        img: node.dataset.img,
        text: node.textContent.trim(),
      };
    });
  }

  const openService = (key) => {
    const data = serviceMap[key];
    if (!data || !modal) return;

    $("#modalTitle").textContent = data.title;
    $("#modalText").textContent = data.text;
    const img = $("#modalImg");
    img.src = data.img;
    img.alt = data.title;

    if (typeof modal.showModal === "function") {
      modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    doc.body.classList.add("is-locked");
  };

  const closeModal = () => {
    if (!modal) return;
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
    doc.body.classList.remove("is-locked");
  };

  $$("[data-service]").forEach((btn) =>
    btn.addEventListener("click", () => openService(btn.dataset.service))
  );

  if (modal) {
    $$("[data-close]", modal).forEach((el) =>
      el.addEventListener("click", closeModal)
    );
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
    modal.addEventListener("close", () =>
      doc.body.classList.remove("is-locked")
    );
  }

  /* ------------------------------------------------------------------
     Gallery lightbox
     ------------------------------------------------------------------ */
  const galleryItems = $$(".gallery__item");
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxCounter = $("#lightboxCounter");
  let lightboxIndex = 0;

  const showPhoto = (index) => {
    if (!lightboxItems.length) return;
    lightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
    const full = lightboxItems[lightboxIndex].dataset.full;
    lightboxImg.src = full;
    lightboxImg.alt = "Автосервис D.A.S — фото " + (lightboxIndex + 1);
    if (lightboxCounter) {
      lightboxCounter.textContent =
        lightboxIndex + 1 + " / " + lightboxItems.length;
    }
  };

  const lightboxItems = galleryItems;

  const openLightbox = (index) => {
    if (!lightbox) return;
    showPhoto(index);
    lightbox.hidden = false;
    doc.body.classList.add("is-locked");
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    doc.body.classList.remove("is-locked");
  };

  lightboxItems.forEach((item, index) =>
    item.addEventListener("click", () => openLightbox(index))
  );

  if (lightbox) {
    $$("[data-lightbox-close]", lightbox).forEach((el) =>
      el.addEventListener("click", closeLightbox)
    );
    $$("[data-lightbox-prev]", lightbox).forEach((el) =>
      el.addEventListener("click", () => showPhoto(lightboxIndex - 1))
    );
    $$("[data-lightbox-next]", lightbox).forEach((el) =>
      el.addEventListener("click", () => showPhoto(lightboxIndex + 1))
    );
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------
     Keyboard
     ------------------------------------------------------------------ */
  doc.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      setMenu(false);
      return;
    }
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "ArrowLeft") showPhoto(lightboxIndex - 1);
    if (event.key === "ArrowRight") showPhoto(lightboxIndex + 1);
  });

  /* ------------------------------------------------------------------
     Phone mask
     ------------------------------------------------------------------ */
  const phoneInput = $("#phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      const digits = phoneInput.value.replace(/\D/g, "").replace(/^8/, "7");
      let out = "+7";
      if (digits.length > 1) out += " (" + digits.slice(1, 4);
      if (digits.length >= 4) out += ") " + digits.slice(4, 7);
      if (digits.length >= 7) out += "-" + digits.slice(7, 9);
      if (digits.length >= 9) out += "-" + digits.slice(9, 11);
      phoneInput.value = out;
    });
  }

  /* ------------------------------------------------------------------
     Booking form
     ------------------------------------------------------------------ */
  const form = $("#bookingForm");
  const status = $("#formStatus");

  // Укажите URL приёмника заявок (например, ваш Telegram-бот или Formspree).
  // Пока пусто — форма откроет почтовую программу с готовым письмом.
  const FORM_ENDPOINT = "";

  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status" + (type ? " is-" + type : "");
  };

  const validate = () => {
    const name = $("#name");
    const phone = $("#phone");
    const consent = $("#consent");
    const errors = [];

    [name, phone].forEach((input) => input.classList.remove("is-invalid"));

    if (name.value.trim().length < 2) {
      name.classList.add("is-invalid");
      errors.push(name);
    }

    const digits = phone.value.replace(/\D/g, "");
    if (digits.length < 11) {
      phone.classList.add("is-invalid");
      errors.push(phone);
    }

    if (consent && !consent.checked) {
      errors.push(consent);
    }

    if (errors.length) {
      errors[0].focus();
      setStatus(
        "Проверьте, пожалуйста, имя, телефон и согласие на обработку данных.",
        "error"
      );
      return false;
    }

    return true;
  };

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!validate()) return;

      const submit = $("button[type=submit]", form);
      const data = {
        name: $("#name").value.trim(),
        phone: $("#phone").value.trim(),
        service: $("#service").value,
        comment: $("#comment").value.trim(),
        page: window.location.href,
      };

      if (!FORM_ENDPOINT) {
        const subject = encodeURIComponent(
          "Заявка с сайта" + (data.service ? ": " + data.service : "")
        );
        const body = encodeURIComponent(
          "Имя: " + data.name + "\n" +
          "Телефон: " + data.phone + "\n" +
          "Услуга: " + (data.service || "не выбрана") + "\n" +
          "Комментарий: " + (data.comment || "—")
        );
        window.location.href =
          "mailto:das-auto_samara@mail.ru?subject=" + subject + "&body=" + body;
        setStatus(
          "Открываем почтовую программу. Если она не открылась — позвоните нам: +7 (906) 345-67-88.",
          "success"
        );
        return;
      }

      submit.disabled = true;
      setStatus("Отправляем заявку…");

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error("Bad response");

        form.reset();
        setStatus(
          "Спасибо! Заявка отправлена — перезвоним в ближайшее время.",
          "success"
        );
      } catch (error) {
        setStatus(
          "Не получилось отправить заявку. Позвоните нам: +7 (906) 345-67-88.",
          "error"
        );
      } finally {
        submit.disabled = false;
      }
    });
  }

  /* ------------------------------------------------------------------
     Misc
     ------------------------------------------------------------------ */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

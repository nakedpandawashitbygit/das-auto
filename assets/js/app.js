(function () {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  root.classList.add("js");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const CONFIG = Object.assign(
    {
      leadEndpoint: "",
      email: "das-auto_samara@mail.ru",
    },
    window.DAS_CONFIG || {}
  );

  const $ = (sel, ctx) => (ctx || doc).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || doc).querySelectorAll(sel));

  /* ------------------------------------------------------------------
     Блокировка прокрутки (меню, модалки, лайтбокс)
     ------------------------------------------------------------------ */
  const menu = $("#mobileMenu");
  const lightbox = $("#lightbox");
  const serviceModal = $("#serviceModal");
  const callbackModal = $("#callbackModal");
  let menuOpen = false;

  const syncScrollLock = () => {
    const locked =
      menuOpen ||
      (serviceModal && serviceModal.open) ||
      (callbackModal && callbackModal.open) ||
      (lightbox && !lightbox.hidden);
    doc.body.classList.toggle("is-locked", Boolean(locked));
  };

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
     Мобильное меню
     ------------------------------------------------------------------ */
  const burger = $("#burger");
  let menuTimer;

  const setMenu = (open) => {
    if (!burger || !menu) return;
    menuOpen = open;
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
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
    syncScrollLock();
  };

  if (burger) burger.addEventListener("click", () => setMenu(!menuOpen));
  if (menu) {
    $$("a", menu).forEach((link) =>
      link.addEventListener("click", () => setMenu(false))
    );
  }

  /* ------------------------------------------------------------------
     Hero-слайдер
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
     Появление блоков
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
     Активный пункт меню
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
     Модалка услуги
     ------------------------------------------------------------------ */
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
    if (!data || !serviceModal) return;

    $("#modalTitle").textContent = data.title;
    $("#modalText").textContent = data.text;
    const img = $("#modalImg");
    img.src = data.img;
    img.alt = data.title;

    if (typeof serviceModal.showModal === "function") serviceModal.showModal();
    else serviceModal.setAttribute("open", "");
    syncScrollLock();
  };

  const closeService = () => {
    if (!serviceModal) return;
    if (typeof serviceModal.close === "function") serviceModal.close();
    else serviceModal.removeAttribute("open");
    syncScrollLock();
  };

  $$("[data-service]").forEach((btn) =>
    btn.addEventListener("click", () => openService(btn.dataset.service))
  );

  if (serviceModal) {
    $$("[data-close]", serviceModal).forEach((el) =>
      el.addEventListener("click", closeService)
    );
    serviceModal.addEventListener("click", (event) => {
      if (event.target === serviceModal) closeService();
    });
    serviceModal.addEventListener("close", syncScrollLock);
  }

  /* ------------------------------------------------------------------
     Модалка обратного звонка
     ------------------------------------------------------------------ */
  const openCallback = () => {
    if (!callbackModal) return;
    if (typeof callbackModal.showModal === "function") callbackModal.showModal();
    else callbackModal.setAttribute("open", "");
    syncScrollLock();
    const phone = $("#cbPhone");
    if (phone && !phone.value) window.setTimeout(() => phone.focus(), 60);
  };

  const closeCallback = () => {
    if (!callbackModal) return;
    if (typeof callbackModal.close === "function") callbackModal.close();
    else callbackModal.removeAttribute("open");
    syncScrollLock();
  };

  $$("[data-callback]").forEach((btn) =>
    btn.addEventListener("click", openCallback)
  );

  if (callbackModal) {
    $$("[data-callback-close]", callbackModal).forEach((el) =>
      el.addEventListener("click", closeCallback)
    );
    callbackModal.addEventListener("click", (event) => {
      if (event.target === callbackModal) closeCallback();
    });
    callbackModal.addEventListener("close", syncScrollLock);
  }

  /* ------------------------------------------------------------------
     Лайтбокс галереи
     ------------------------------------------------------------------ */
  const galleryItems = $$(".gallery__item");
  const lightboxImg = $("#lightboxImg");
  const lightboxCounter = $("#lightboxCounter");
  let lightboxIndex = 0;

  const showPhoto = (index) => {
    if (!galleryItems.length) return;
    lightboxIndex = (index + galleryItems.length) % galleryItems.length;
    const full = galleryItems[lightboxIndex].dataset.full;
    lightboxImg.src = full;
    lightboxImg.alt = "Автосервис D.A.S — фото " + (lightboxIndex + 1);
    if (lightboxCounter) {
      lightboxCounter.textContent = lightboxIndex + 1 + " / " + galleryItems.length;
    }
  };

  const openLightbox = (index) => {
    if (!lightbox) return;
    showPhoto(index);
    lightbox.hidden = false;
    syncScrollLock();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    syncScrollLock();
  };

  galleryItems.forEach((item, index) =>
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
     Клавиатура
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
     Маска телефона
     ------------------------------------------------------------------ */
  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, "").replace(/^8/, "7");
    let out = "+7";
    if (digits.length > 1) out += " (" + digits.slice(1, 4);
    if (digits.length >= 4) out += ") " + digits.slice(4, 7);
    if (digits.length >= 7) out += "-" + digits.slice(7, 9);
    if (digits.length >= 9) out += "-" + digits.slice(9, 11);
    return out;
  };

  $$("input[data-phone]").forEach((input) => {
    input.addEventListener("input", () => {
      input.value = formatPhone(input.value);
    });
  });

  /* ------------------------------------------------------------------
     Отправка заявок
     ------------------------------------------------------------------ */
  const setStatus = (el, message, type) => {
    if (!el) return;
    el.textContent = message;
    el.className = "form-status" + (type ? " is-" + type : "");
  };

  const sendLead = async (payload) => {
    if (CONFIG.leadEndpoint) {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(CONFIG.leadEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        return "sent";
      } finally {
        window.clearTimeout(timer);
      }
    }

    const subject = encodeURIComponent(
      (payload.type === "callback" ? "Обратный звонок" : "Заявка с сайта") +
        (payload.service ? ": " + payload.service : "")
    );
    const body = encodeURIComponent(
      "Имя: " + (payload.name || "—") + "\n" +
        "Телефон: " + payload.phone + "\n" +
        "Услуга: " + (payload.service || "не выбрана") + "\n" +
        "Комментарий: " + (payload.comment || "—")
    );
    window.location.href =
      "mailto:" + CONFIG.email + "?subject=" + subject + "&body=" + body;
    return "mailto";
  };

  const leadPayload = (fields, type) => ({
    type: type,
    name: (fields.name && fields.name.value.trim()) || "",
    phone: fields.phone.value.trim(),
    service: (fields.service && fields.service.value) || "",
    comment: (fields.comment && fields.comment.value.trim()) || "",
    page: window.location.href,
    company: (fields.company && fields.company.value) || "",
  });

  const isPhoneValid = (value) => value.replace(/\D/g, "").length >= 11;

  /* --- Форма записи --- */
  const form = $("#bookingForm");
  const status = $("#formStatus");

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = $("#name");
      const phone = $("#phone");
      const consent = $("#consent");
      const errors = [];

      [name, phone].forEach((input) => input.classList.remove("is-invalid"));

      if (name.value.trim().length < 2) {
        name.classList.add("is-invalid");
        errors.push(name);
      }
      if (!isPhoneValid(phone.value)) {
        phone.classList.add("is-invalid");
        errors.push(phone);
      }
      if (consent && !consent.checked) errors.push(consent);

      if (errors.length) {
        errors[0].focus();
        setStatus(status, "Проверьте, пожалуйста, имя, телефон и согласие на обработку данных.", "error");
        return;
      }

      const submit = $("button[type=submit]", form);
      submit.disabled = true;
      submit.setAttribute("aria-busy", "true");
      setStatus(status, "Отправляем заявку…");

      try {
        const result = await sendLead(
          leadPayload(
            {
              name,
              phone,
              service: $("#service"),
              comment: $("#comment"),
              company: $("#company"),
            },
            "booking"
          )
        );
        form.reset();
        setStatus(
          status,
          result === "mailto"
            ? "Открываем почтовую программу. Если она не открылась — позвоните нам: +7 (906) 345-67-88."
            : "Спасибо! Заявка отправлена — перезвоним в ближайшее время.",
          "success"
        );
      } catch (error) {
        setStatus(status, "Не получилось отправить заявку. Позвоните нам: +7 (906) 345-67-88.", "error");
      } finally {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
      }
    });
  }

  /* --- Форма обратного звонка --- */
  const cbForm = $("#callbackForm");
  const cbStatus = $("#callbackStatus");

  if (cbForm) {
    cbForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const phone = $("#cbPhone");
      const consent = $("#cbConsent");
      const errors = [];

      phone.classList.remove("is-invalid");
      if (!isPhoneValid(phone.value)) {
        phone.classList.add("is-invalid");
        errors.push(phone);
      }
      if (consent && !consent.checked) errors.push(consent);

      if (errors.length) {
        errors[0].focus();
        setStatus(cbStatus, "Проверьте телефон и согласие на обработку данных.", "error");
        return;
      }

      const submit = $("button[type=submit]", cbForm);
      submit.disabled = true;
      submit.setAttribute("aria-busy", "true");
      setStatus(cbStatus, "Отправляем…");

      try {
        const result = await sendLead(
          leadPayload(
            { name: $("#cbName"), phone, company: $("#cbCompany") },
            "callback"
          )
        );
        cbForm.reset();
        setStatus(
          cbStatus,
          result === "mailto"
            ? "Открываем почту. Если она не открылась — позвоните: +7 (906) 345-67-88."
            : "Спасибо! Перезвоним в ближайшее время.",
          "success"
        );
        if (result === "sent") window.setTimeout(closeCallback, 2200);
      } catch (error) {
        setStatus(cbStatus, "Не получилось отправить. Позвоните: +7 (906) 345-67-88.", "error");
      } finally {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
      }
    });
  }

  /* ------------------------------------------------------------------
     Год в подвале
     ------------------------------------------------------------------ */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

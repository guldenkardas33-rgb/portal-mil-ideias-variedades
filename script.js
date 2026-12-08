/* ============================================================
   MIL IDEIAS E VARIEDADES — script.js
   Interatividade | Vanilla JS | Zero dependências
   ============================================================ */

(function () {
  "use strict";

  /* ============================================================
     CONFIGURAÇÕES
     ============================================================ */
  const CONFIG = {
    whatsappNumber: "555474710840", // confirme o DDD se necessário
    whatsappBase: "https://wa.me/",
    headerScrollOffset: 20,
  };

  /* ============================================================
     1. UTILITÁRIOS
     ============================================================ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const debounce = (fn, delay = 200) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), delay);
    };
  };

  const buildWhatsAppUrl = (message) => {
    const encoded = encodeURIComponent(message);
    return `${CONFIG.whatsappBase}${CONFIG.whatsappNumber}?text=${encoded}`;
  };

  /* ============================================================
     2. HEADER — SOMBRA AO ROLAR
     ============================================================ */
  const initHeaderScroll = () => {
    const header = $("#header");
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > CONFIG.headerScrollOffset);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  };

  /* ============================================================
     3. MENU MOBILE
     ============================================================ */
  const initMobileMenu = () => {
    const toggle = $("#menuToggle");
    const nav = $(".nav");
    const navLinks = $$(".nav__link");
    if (!toggle || !nav) return;

    const open = () => {
      nav.classList.add("is-open");
      document.body.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
    };

    const close = () => {
      nav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
    };

    toggle.addEventListener("click", () => {
      nav.classList.contains("is-open") ? close() : open();
    });

    // Fecha ao clicar em um link
    navLinks.forEach((link) => link.addEventListener("click", close));

    // Fecha com ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) close();
    });

    // Fecha ao clicar fora
    document.addEventListener("click", (e) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        close();
      }
    });
  };

  /* ============================================================
     4. BUSCA EXPANSÍVEL
     ============================================================ */
  const initSearchToggle = () => {
    const toggle = $("#searchToggle");
    const bar = $("#searchBar");
    const input = $("#searchInput");
    if (!toggle || !bar) return;

    const openSearch = () => {
      bar.classList.add("is-open");
      bar.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      setTimeout(() => input && input.focus(), 260);
    };

    const closeSearch = () => {
      bar.classList.remove("is-open");
      bar.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      bar.classList.contains("is-open") ? closeSearch() : openSearch();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && bar.classList.contains("is-open")) closeSearch();
    });

    // Busca "ao vivo" enquanto digita (filtra produtos por texto)
    if (input) {
      input.addEventListener("input", debounce((e) => {
        const term = e.target.value.toLowerCase().trim();
        const cards = $$(".product-card");

        cards.forEach((card) => {
          const text = card.textContent.toLowerCase();
          const match = term === "" || text.includes(term);
          card.style.display = match ? "" : "none";
        });

        // Reativa filtro "Todos" quando busca limpa
        if (term === "") {
          $$(".filter-btn").forEach((b) => b.classList.remove("is-active"));
          const allBtn = $('.filter-btn[data-filter="all"]');
          if (allBtn) allBtn.classList.add("is-active");
        }
      }, 250));
    }
  };

  /* ============================================================
     5. FILTRO DE PRODUTOS
     ============================================================ */
  const initProductFilter = () => {
    const buttons = $$(".filter-btn");
    const cards = $$(".product-card");
    const empty = $("#productsEmpty");
    if (!buttons.length || !cards.length) return;

    const applyFilter = (category) => {
      let visible = 0;

      cards.forEach((card) => {
        const match = category === "all" || card.dataset.category === category;
        card.style.display = match ? "" : "none";
        if (match) visible++;
      });

      if (empty) empty.hidden = visible > 0;
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        applyFilter(btn.dataset.filter);
      });
    });
  };

  /* ============================================================
     6. CONSULTA DE PRODUTO VIA WHATSAPP
     ============================================================ */
  const initProductWhatsApp = () => {
    const buttons = $$("[data-whatsapp-product]");
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const product = btn.getAttribute("data-whatsapp-product");
        const message = `Olá! Vim pelo site e me interessei pelo produto: *${product}*. Poderia me dar mais informações?`;
        window.open(buildWhatsAppUrl(message), "_blank", "noopener");
      });
    });
  };

  /* ============================================================
     7. CATEGORIAS → FILTRAR PRODUTOS
     ============================================================ */
  const initCategoryCards = () => {
    const cards = $$(".category-card");
    if (!cards.length) return;

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const category = card.dataset.category;

        // Ativa filtro correspondente, se existir
        const filterBtn = $(`.filter-btn[data-filter="${category}"]`);
        if (filterBtn) {
          filterBtn.click();
        } else {
          // Se não houver filtro correspondente, mostra mensagem via WhatsApp
          const label = card.querySelector("h3")?.textContent || "essa categoria";
          const msg = `Olá! Vim pelo site e gostaria de saber mais sobre a categoria "${label}".`;
          window.open(buildWhatsAppUrl(msg), "_blank", "noopener");
          return;
        }

        // Scroll suave até a vitrine
        const target = $("#produtos");
        if (target) {
          const offset = 90;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: "smooth" });
        }
      });
    });
  };

  /* ============================================================
     8. SCROLL REVEAL (IntersectionObserver)
     ============================================================ */
  const initScrollReveal = () => {
    const elements = $$(".section__header, .category-card, .product-card, .testimonial, .about__media, .about__content, .contact-item, .policy");
    if (!elements.length) return;

    // Se o navegador não suportar, deixa tudo visível
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    elements.forEach((el) => el.classList.add("reveal"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add("is-visible");
            }, index * 60);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  };

  /* ============================================================
     9. LINK ATIVO NO MENU CONFORME SCROLL
     ============================================================ */
  const initActiveNavOnScroll = () => {
    const sections = $$("main section[id]");
    const links = $$(".nav__link");
    if (!sections.length || !links.length) return;

    const setActive = () => {
      const scrollPos = window.scrollY + 120;
      let currentId = "";

      sections.forEach((sec) => {
        if (scrollPos >= sec.offsetTop) currentId = sec.id;
      });

      links.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("is-active", isActive);
      });
    };

    window.addEventListener("scroll", debounce(setActive, 80), { passive: true });
    setActive();
  };

  /* ============================================================
     10. ANO AUTOMÁTICO NO FOOTER
     ============================================================ */
  const initFooterYear = () => {
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  };

  /* ============================================================
     11. SMOOTH SCROLL PARA LINKS INTERNOS
     ============================================================ */
  const initSmoothScroll = () => {
    const links = $$('a[href^="#"]:not([href="#"])');
    if (!links.length) return;

    links.forEach((link) => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href").slice(1);
        const target = document.getElementById(targetId);
        if (!target) return;

        e.preventDefault();
        const offset = 90;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: "smooth" });

        // Atualiza URL sem recarregar
        if (history.pushState) {
          history.pushState(null, "", `#${targetId}`);
        }
      });
    });
  };

  /* ============================================================
     12. WHATSAPP FLOAT — microfeedback ao clicar
     ============================================================ */
  const initWhatsAppFloat = () => {
    const float = $(".whatsapp-float");
    if (!float) return;

    float.addEventListener("click", () => {
      float.style.transform = "scale(0.92)";
      setTimeout(() => {
        float.style.transform = "";
      }, 180);
    });
  };

  /* ============================================================
     INICIALIZAÇÃO
     ============================================================ */
  const init = () => {
    initHeaderScroll();
    initMobileMenu();
    initSearchToggle();
    initProductFilter();
    initProductWhatsApp();
    initCategoryCards();
    initScrollReveal();
    initActiveNavOnScroll();
    initFooterYear();
    initSmoothScroll();
    initWhatsAppFloat();

    // Log discreto (remova em produção se quiser)
    console.log(
      "%c🛍️ Mil Ideias e Variedades",
      "background:#FF6B35;color:#fff;padding:6px 12px;border-radius:6px;font-weight:700;font-size:12px;"
    );
    console.log(
      "%cSite carregado com sucesso. Dúvidas? Fale conosco no WhatsApp!",
      "color:#00B894;font-size:11px;"
    );
  };

  // Aguarda DOM pronto
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

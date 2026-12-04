const WHATSAPP_NUMBER = "905000000000";

const nav = document.querySelector(".nav");
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");

const syncBurgerExpanded = () => {
  const open = supportsPopover
    ? navLinks.matches(":popover-open")
    : navLinks.classList.contains("open");
  burger.setAttribute("aria-expanded", String(open));
  burger.classList.toggle("open", open);
  nav.classList.toggle("menu-open", open);
};

const closeMenu = () => {
  if (supportsPopover && typeof navLinks.hidePopover === "function") {
    if (navLinks.matches(":popover-open")) navLinks.hidePopover();
  } else {
    navLinks.classList.remove("open");
  }
  syncBurgerExpanded();
};

const setupNav = () => {
  const mq = window.matchMedia("(min-width: 861px)");

  const applyLayout = () => {
    const wide = mq.matches;
    nav.classList.toggle("is-wide", wide);

    if (supportsPopover) {
      if (wide) {
        if (navLinks.matches(":popover-open")) navLinks.hidePopover();
        navLinks.removeAttribute("popover");
      } else {
        navLinks.setAttribute("popover", "auto");
      }
    }

    if (wide) navLinks.classList.remove("open");
    syncBurgerExpanded();
  };

  applyLayout();
  mq.addEventListener("change", applyLayout);

  if (supportsPopover) {
    burger.setAttribute("popovertarget", "navLinks");
    burger.setAttribute("popovertargetaction", "toggle");
    navLinks.addEventListener("toggle", (e) => {
      if (e.newState === "closed" || e.newState === "open") syncBurgerExpanded();
    });
  } else {
    burger.addEventListener("click", () => {
      if (mq.matches) return;
      navLinks.classList.toggle("open");
      syncBurgerExpanded();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target) && navLinks.classList.contains("open")) closeMenu();
    });
  }

  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
};

setupNav();

window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 40);
}, { passive: true });

/* Tabs: selection follows focus; manual roving tabindex (focusgroup fallback) */
const tablist = document.querySelector('[role="tablist"]');
const tabs = [...tablist.querySelectorAll('[role="tab"]')];
const panels = tabs.map((tab) => document.getElementById(tab.dataset.panel));

const selectTab = (selected, { focus = false } = {}) => {
  tabs.forEach((tab, i) => {
    const on = tab === selected;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    const panel = panels[i];
    if (on) {
      panel.removeAttribute("hidden");
      panel.tabIndex = 0;
    } else {
      panel.setAttribute("hidden", "until-found");
      panel.removeAttribute("tabindex");
    }
  });
  if (focus) selected.focus();
  try {
    selected.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
  } catch {
    selected.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
};

tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTab(tab, { focus: true }));
  tab.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(tab);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    selectTab(tabs[next], { focus: true });
  });
});

panels.forEach((panel, i) => {
  panel.addEventListener("beforematch", () => selectTab(tabs[i]));
});

document.querySelectorAll(".faq-list details").forEach((d) => {
  d.addEventListener("toggle", () => {
    if (!d.open) return;
    document.querySelectorAll(".faq-list details").forEach((o) => { if (o !== d) o.open = false; });
  });
});

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReduced) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((el, i) => {
    if (el.classList.contains("step")) el.style.transitionDelay = `${(i % 4) * 0.12}s`;
    observer.observe(el);
  });
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
}

const typeLabels = { cocuk: "Çocuk (3–11 yaş)", ergen: "Ergen (12–18 yaş)", ebeveyn: "Ebeveyn Danışmanlığı" };

document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const typeKey = String(data.get("type") || "");
  const text = [
    "Merhaba, randevu talebi oluşturmak istiyorum.",
    `Ad Soyad: ${data.get("name")}`,
    `Telefon: ${data.get("phone")}`,
    `Danışan: ${typeLabels[typeKey] || typeKey}`,
    data.get("message") ? `Mesaj: ${data.get("message")}` : "",
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
});

document.getElementById("year").textContent = new Date().getFullYear();

const sectionIds = ["anasayfa", "hakkimda", "hizmetler", "oyun", "surec", "sss", "iletisim"];
const navAnchors = [...navLinks.querySelectorAll('a[href^="#"]')];

const setCurrentNav = () => {
  const y = window.scrollY + 140;
  let current = sectionIds[0];
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el && el.offsetTop <= y) current = id;
  }
  navAnchors.forEach((a) => {
    const match = a.getAttribute("href") === `#${current}`;
    if (match) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
};

window.addEventListener("scroll", setCurrentNav, { passive: true });
setCurrentNav();

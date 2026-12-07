(() => {
  "use strict";

  const targets = new Map();
  let active = null;

  function clearSelection() {
    if (!active) return;
    active.item.classList.remove("is-active");
    active.link.removeAttribute("aria-current");
    active.target.classList.remove("is-highlighted");
    active.callout.hidden = true;
    active.activeText.replaceChildren();
    active = null;
  }

  function select(entry, { scroll = true, updateHash = true } = {}) {
    const { item, link, target, callout, activeText } = entry;
    if (active !== entry) {
      clearSelection();
      active = entry;
      item.classList.add("is-active");
      link.setAttribute("aria-current", "location");
      target.classList.add("is-highlighted");
      const label = document.createElement("strong");
      label.textContent = link.textContent;
      callout.hidden = false;
      activeText.replaceChildren(label, item.querySelector("p").textContent);
    }
    if (updateHash) history.replaceState(history.state, "", "#" + target.id);
    if (scroll) target.scrollIntoView({ block: "center", inline: "center" });
  }

  for (const exhibit of document.querySelectorAll(".redesigned-exhibit")) {
    const callout = exhibit.querySelector(".diagram-selected");
    const activeText = callout.querySelector(".diagram-selection");
    callout.querySelector(".diagram-clear").addEventListener("click", () => {
      const { link } = active;
      clearSelection();
      history.replaceState(history.state, "", "#" + exhibit.id);
      link.focus();
    });

    for (const link of exhibit.querySelectorAll(".figure-reading a[data-reading-target]")) {
      const target = document.getElementById(link.dataset.readingTarget);
      const entry = { link, target, item: link.closest("li"), callout, activeText };
      targets.set(target.id, entry);
      if (target instanceof SVGElement) {
        target.classList.add("svg-interactive");
        target.addEventListener("click", () => select(entry, { scroll: false }));
      }
    }
  }

  for (const link of document.querySelectorAll("a[data-reading-target]")) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const entry = targets.get(link.dataset.readingTarget);
      if (!entry) return;
      event.preventDefault();
      if (link !== entry.link && location.hash !== link.hash) {
        history.pushState(history.state, "", link.hash);
      }
      select(entry, { updateHash: link === entry.link });
    });
  }

  document.documentElement.classList.add("has-reading-controls");
  function syncFromHash() {
    const entry = targets.get(location.hash.slice(1));
    if (entry) select(entry, { updateHash: false });
    else clearSelection();
  }
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();

  const desktopJump = document.querySelector(".desktop-jump");
  const navLinks = desktopJump ? Array.from(desktopJump.querySelectorAll("a[href^='#']")) : [];
  if (navLinks.length > 0) {
    if (typeof CSS !== "undefined" && CSS.supports("scroll-target-group: auto")) {
      const syncAriaCurrent = () => {
        const currentLink = desktopJump.querySelector("a:target-current") || navLinks[0];
        for (const link of navLinks) {
          if (link === currentLink) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      };
      syncAriaCurrent();
      document.addEventListener("scrollend", syncAriaCurrent, { passive: true });
      window.addEventListener("hashchange", syncAriaCurrent);
    } else if ("IntersectionObserver" in window) {
      const linkById = new Map(navLinks.map(link => [link.hash.slice(1), link]));
      let activeLink = navLinks[0];
      const setCurrent = next => {
        if (!next || next === activeLink) return;
        activeLink.classList.remove("is-current");
        activeLink.removeAttribute("aria-current");
        next.classList.add("is-current");
        next.setAttribute("aria-current", "location");
        activeLink = next;
      };
      activeLink.classList.add("is-current");
      activeLink.setAttribute("aria-current", "location");
      const observer = new IntersectionObserver(entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setCurrent(linkById.get(visible[0].target.id));
      }, { rootMargin: "-12% 0px -70% 0px", threshold: 0 });
      for (const id of linkById.keys()) {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      }
    }
  }
})();

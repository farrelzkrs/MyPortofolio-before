document.addEventListener("DOMContentLoaded", () => {
    const navbar = document.querySelector(".custom-navbar");
    const navLinks = document.querySelectorAll(".custom-navbar .nav-link");
    const mobileNavLinks = document.querySelectorAll(".mobile-bottom-nav .mobile-nav-link");
    const allSectionLinks = [...navLinks, ...mobileNavLinks];
    const sections = Array.from(document.querySelectorAll("section[id]"));
    const navCollapse = document.getElementById("navbarNav");

    // Navbar scroll effect & scrollspy
    function updateScrollState() {
        if (window.scrollY > 30) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }

        const offset = navbar.offsetHeight + 80;
        let currentId = sections[0]?.id || "home";
        for (const section of sections) {
            const rect = section.getBoundingClientRect();
            if (rect.top <= offset && rect.bottom > offset) {
                currentId = section.id;
                break;
            }
        }

        allSectionLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
        });
    }

    window.addEventListener("scroll", updateScrollState, { passive: true });
    updateScrollState();

    // Smooth scroll and auto-close mobile menu
    allSectionLinks.forEach((link) => {
        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (!href || !href.startsWith("#")) return;
            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - navbar.offsetHeight + 4;
            window.scrollTo({ top, behavior: "smooth" });

            if (navCollapse && navCollapse.classList.contains("show")) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) bsCollapse.hide();
            }
        });
    });

    // Reveal sections once in viewport
    const fadeSections = document.querySelectorAll(".fade-section");
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );
        fadeSections.forEach((sec) => observer.observe(sec));
    } else {
        fadeSections.forEach((sec) => sec.classList.add("visible"));
    }

    // Skill Category Filter
    const skillFilterBtns = document.querySelectorAll("[data-skill-filter]");
    const skillItems = document.querySelectorAll("[data-skill-category]");

    function applySkillFilter(filter) {
        skillFilterBtns.forEach((b) => {
            b.classList.toggle("active", b.getAttribute("data-skill-filter") === filter);
        });
        skillItems.forEach((item) => {
            const cat = item.getAttribute("data-skill-category");
            const visible = filter === "all" || cat === filter;
            item.classList.toggle("d-none", !visible);
        });
    }

    skillFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            applySkillFilter(btn.getAttribute("data-skill-filter") || "soft");
        });
    });

    const initialSkillBtn = document.querySelector("[data-skill-filter].active");
    applySkillFilter(initialSkillBtn?.getAttribute("data-skill-filter") || "soft");

    // Project Category Filter
    const projectFilterBtns = document.querySelectorAll("[data-project-filter]");
    const projectItems = document.querySelectorAll("[data-project-category]");

    projectFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const filter = btn.getAttribute("data-project-filter");
            projectFilterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            projectItems.forEach((item) => {
                const cat = item.getAttribute("data-project-category");
                const visible = filter === "all" || cat === filter;
                item.classList.toggle("d-none", !visible);
            });
        });
    });

    // Project Detail Modal
    const projectModalEl = document.getElementById("projectDetailModal");
    if (projectModalEl) {
        const modal = new bootstrap.Modal(projectModalEl);
        const modalTitle = document.getElementById("modalProjectTitle");
        const modalType = document.getElementById("modalProjectType");
        const modalImg = document.getElementById("modalProjectImg");
        const modalDesc = document.getElementById("modalProjectDesc");
        const modalStack = document.getElementById("modalProjectStack");
        const modalLink = document.getElementById("modalProjectLink");

        document.querySelectorAll("[data-open-project]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const card = btn.closest(".project-card");
                if (!card) return;

                modalTitle.textContent = card.dataset.title || "";
                modalType.textContent = card.dataset.type || "";
                modalImg.src = card.dataset.img || "";
                modalImg.alt = card.dataset.title || "Project preview";
                modalDesc.textContent = card.dataset.desc || "";
                modalLink.href = card.dataset.url || "#";

                const techs = (card.dataset.tech || "").split(",").map((t) => t.trim()).filter(Boolean);
                modalStack.innerHTML = "";
                techs.forEach((tech) => {
                    const span = document.createElement("span");
                    span.className = "tech-badge";
                    span.textContent = tech;
                    modalStack.appendChild(span);
                });

                modal.show();
            });
        });
    }

    // Copy to clipboard helper with toast
    const toastEl = document.getElementById("copyToast");
    const toastMsg = document.getElementById("copyToastMsg");
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl || !toastMsg) return;
        toastMsg.textContent = message;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove("show");
        }, 2500);
    }

    document.querySelectorAll("[data-copy]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const value = btn.getAttribute("data-copy");
            const label = btn.getAttribute("data-copy-label") || "Teks";
            if (!value) return;
            try {
                await navigator.clipboard.writeText(value);
                showToast(`${label} disalin: ${value}`);
            } catch {
                showToast(`Silakan salin manual: ${value}`);
            }
        });
    });
});

/**
 * Shoonyansh Engineering & Technology — Progressive Enhancement Interactions
 * - Accessible mobile navigation drawer
 * - Keyboard dropdown toggles & Escape dismissal
 * - Contact RFQ pre-fill & validation
 * - SEO-safe IntersectionObserver scroll reveal (never hides above-the-fold LCP)
 * - Interactive dot-connected journey slider (buttons, keyboard, swipe, auto-advance)
 */
(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile Drawer Toggle, Accordion Submenu & Auto-Reset */
  var siteHeader = document.querySelector(".site-header");
  var menuToggle = document.getElementById("mobile-menu-toggle");
  var mobileDrawer = document.getElementById("mobile-nav-drawer");

  if (siteHeader && siteHeader.classList.contains("site-header--hero")) {
    var syncHeroHeader = function () {
      if (window.scrollY > 2 || window.scrollY < 0) {
        siteHeader.classList.add("is-scrolled");
      } else {
        siteHeader.classList.remove("is-scrolled");
      }
    };
    syncHeroHeader();
    window.addEventListener("scroll", syncHeroHeader, { passive: true });
  }

  function setMobileDrawerState(open) {
    if (!menuToggle || !mobileDrawer) return;
    if (open) {
      mobileDrawer.removeAttribute("hidden");
      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Close navigation menu");
      menuToggle.innerHTML =
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';
    } else {
      mobileDrawer.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      menuToggle.innerHTML =
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    }
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setMobileDrawerState(mobileDrawer.hasAttribute("hidden"));
    });

    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileDrawerState(false);
      });
    });

    mobileDrawer.querySelectorAll("[data-mobile-submenu]").forEach(function (btn) {
      var targetId = btn.getAttribute("aria-controls");
      var submenu = targetId ? document.getElementById(targetId) : null;
      if (!submenu) return;
      btn.addEventListener("click", function (event) {
        event.stopPropagation();
        var willOpen = submenu.hasAttribute("hidden");
        if (willOpen) {
          submenu.removeAttribute("hidden");
          btn.setAttribute("aria-expanded", "true");
        } else {
          submenu.setAttribute("hidden", "");
          btn.setAttribute("aria-expanded", "false");
        }
      });
    });

    document.addEventListener("click", function (event) {
      if (
        !mobileDrawer.hasAttribute("hidden") &&
        siteHeader &&
        !siteHeader.contains(event.target) &&
        event.target.isConnected !== false
      ) {
        setMobileDrawerState(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileDrawer.hasAttribute("hidden")) {
        setMobileDrawerState(false);
        menuToggle.focus();
      }
    });

    if (window.matchMedia) {
      var desktopQuery = window.matchMedia("(min-width: 1024px)");
      var handleDesktopChange = function (e) {
        if (e.matches && !mobileDrawer.hasAttribute("hidden")) {
          setMobileDrawerState(false);
        }
      };
      if (desktopQuery.addEventListener) {
        desktopQuery.addEventListener("change", handleDesktopChange);
      } else if (desktopQuery.addListener) {
        desktopQuery.addListener(handleDesktopChange);
      }
    }
  }

  /* Desktop Dropdown Keyboard & Touch Support */
  var dropdownItems = document.querySelectorAll("[data-dropdown]");
  function alignMegaCaret(item) {
    var megaCard = item.querySelector(".mega-card");
    var trigger = item.querySelector("button[aria-expanded]");
    if (!megaCard || !trigger) return;
    var triggerRect = trigger.getBoundingClientRect();
    var cardRect = megaCard.getBoundingClientRect();
    if (!cardRect.width) return;
    var offset = triggerRect.left + triggerRect.width / 2 - cardRect.left;
    megaCard.style.setProperty("--mega-caret-left", Math.round(offset) + "px");
  }

  dropdownItems.forEach(function (item) {
    var trigger = item.querySelector("button[aria-expanded]");
    if (!trigger) return;

    item.addEventListener("mouseenter", function () {
      alignMegaCaret(item);
    });

    trigger.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      dropdownItems.forEach(function (other) {
        other.classList.remove("is-open");
        var otherBtn = other.querySelector("button[aria-expanded]");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        alignMegaCaret(item);
      } else {
        trigger.blur();
      }
    });
  });

  document.addEventListener("click", function (event) {
    dropdownItems.forEach(function (item) {
      if (!item.contains(event.target)) {
        item.classList.remove("is-open");
        var btn = item.querySelector("button[aria-expanded]");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      dropdownItems.forEach(function (item) {
        item.classList.remove("is-open");
        var btn = item.querySelector("button[aria-expanded]");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    }
  });

  /* Contact RFQ Form Pre-fill & Validation */
  var contactForm = document.getElementById("project-inquiry-form");
  var formStatus = document.getElementById("form-status-message");
  var serviceSelect = document.getElementById("service-scope");

  if (serviceSelect && window.URLSearchParams) {
    var params = new URLSearchParams(window.location.search);
    var preselected = params.get("service");
    var companyMap = {
      "pride-automation": "electrical-solutions",
      "sapionet": "iot-solutions",
      "suffix-digital": "web-mobile-apps"
    };
    var mapped = preselected || companyMap[params.get("company") || ""];
    if (mapped) {
      serviceSelect.value = mapped;
    }
  }

  if (contactForm && formStatus) {
    var submitButton = contactForm.querySelector('button[type="submit"]');
    var submitLabel = submitButton ? submitButton.querySelector("span") : null;
    var defaultSubmitText = submitLabel ? submitLabel.textContent : "Submit Engineering Inquiry";

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var requiredFields = contactForm.querySelectorAll("[required]");
      var firstInvalid = null;

      requiredFields.forEach(function (field) {
        var valid = field.value.trim().length > 0 && field.checkValidity();
        field.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        formStatus.hidden = false;
        formStatus.className = "form-status form-status--error";
        formStatus.textContent = "Please complete all required fields with a valid business email before submitting.";
        firstInvalid.focus();
        return;
      }

      var fullName = ((contactForm.querySelector("#full-name") || {}).value || "").trim();
      var company = ((contactForm.querySelector("#company-name") || {}).value || "").trim();
      var email = ((contactForm.querySelector("#work-email") || {}).value || "").trim();
      var service = ((contactForm.querySelector("#service-scope") || {}).value || "").trim();
      var brief = ((contactForm.querySelector("#project-brief") || {}).value || "").trim();
      var botcheck = Boolean((contactForm.querySelector('input[name="botcheck"]') || {}).checked);
      var accessKey = ((contactForm.querySelector('input[name="access_key"]') || {}).value || "").trim();
      var customAction = (contactForm.getAttribute("action") || "").trim();
      var isFormspree = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]+$/.test(customAction);
      var hasWeb3Key = Boolean(accessKey) && accessKey !== "YOUR_WEB3FORMS_ACCESS_KEY";

      if (!isFormspree && !hasWeb3Key) {
        formStatus.hidden = false;
        formStatus.className = "form-status form-status--error";
        formStatus.textContent =
          "Direct form delivery is awaiting an access key. Please email info@shoonyansh.com or call +91-77688 00333 directly.";
        return;
      }

      var endpoint = isFormspree ? customAction : "https://api.web3forms.com/submit";
      var payload = isFormspree
        ? {
          fullName: fullName,
          company: company,
          email: email,
          service: service,
          brief: brief,
          _replyto: email,
          _subject: "New Engineering Inquiry from " + fullName
        }
        : {
          access_key: accessKey,
          subject: ((contactForm.querySelector('input[name="subject"]') || {}).value || "New Engineering Inquiry — Shoonyansh"),
          from_name: ((contactForm.querySelector('input[name="from_name"]') || {}).value || "Shoonyansh Website"),
          replyto: email,
          name: fullName,
          company: company,
          email: email,
          service: service,
          message: brief,
          botcheck: botcheck
        };

      if (submitButton) submitButton.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending Inquiry...";
      formStatus.hidden = false;
      formStatus.className = "form-status";
      formStatus.textContent = "Sending your project inquiry...";

      window
        .fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        })
        .then(function (response) {
          return response.json().catch(function () {
            return {};
          }).then(function (data) {
            if (!response.ok || (data && data.success === false)) {
              throw new Error((data && data.message) || "Submission failed");
            }
            return data;
          });
        })
        .then(function () {
          formStatus.hidden = false;
          formStatus.className = "form-status form-status--success";
          formStatus.textContent =
            "Thank you, " +
            fullName +
            ". Your " +
            service +
            " inquiry has been sent to info@shoonyansh.com. Our engineering team will respond shortly.";
          contactForm.reset();
        })
        .catch(function () {
          formStatus.hidden = false;
          formStatus.className = "form-status form-status--error";
          formStatus.textContent =
            "Unable to send right now. Please email info@shoonyansh.com or call +91-77688 00333 directly.";
        })
        .finally(function () {
          if (submitButton) submitButton.disabled = false;
          if (submitLabel) submitLabel.textContent = defaultSubmitText;
        });
    });
  }

  /* SEO-Safe Progressive Scroll Reveal (only elements below initial fold) */
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealTargets = document.querySelectorAll(
      ".cap-carousel, .guides-shell, .group-card, .journal-card, .mv-card, .value-card, .card-interactive, .check-item, .boxed-grid__item, .phase-row, .job-node, .about-collage"
    );

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );

    revealTargets.forEach(function (el, index) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.94) {
        el.classList.add("reveal-on-scroll");
        el.style.setProperty("--reveal-delay", (index % 3) * 70 + "ms");
        revealObserver.observe(el);
      }
    });
  }

  /* 3D Capability Flip Card Controls + Single-Row Horizontal Sliding Carousel */
  var flipCards = document.querySelectorAll("[data-flip-card]");
  var capCarousel = document.querySelector("[data-cap-carousel]");

  function setFlipState(card, shouldFlip) {
    card.classList.toggle("is-flipped", shouldFlip);
    var hintBtn = card.querySelector("[data-flip-trigger]");
    if (hintBtn) {
      hintBtn.setAttribute("aria-expanded", shouldFlip ? "true" : "false");
    }
  }

  function closeAllFlipped() {
    flipCards.forEach(function (card) {
      setFlipState(card, false);
    });
  }

  if (flipCards.length > 0) {
    flipCards.forEach(function (card) {
      var frontFace = card.querySelector(".cap-flip__face--front");
      var backFace = card.querySelector(".cap-flip__face--back");
      var hintBtn = card.querySelector("[data-flip-trigger]");
      var closeBtn = card.querySelector("[data-flip-close]");

      if (frontFace) {
        frontFace.addEventListener("click", function (event) {
          if (event.target.closest("a")) return;
          flipCards.forEach(function (other) {
            if (other !== card) setFlipState(other, false);
          });
          setFlipState(card, !card.classList.contains("is-flipped"));
        });
      }

      if (closeBtn) {
        closeBtn.addEventListener("click", function (event) {
          event.stopPropagation();
          setFlipState(card, false);
          if (hintBtn) hintBtn.focus();
        });
      }

      if (backFace) {
        backFace.addEventListener("focusin", function () {
          setFlipState(card, true);
        });
      }
    });

    document.addEventListener("click", function (event) {
      flipCards.forEach(function (card) {
        if (!card.contains(event.target) && card.classList.contains("is-flipped")) {
          setFlipState(card, false);
        }
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeAllFlipped();
      }
    });
  }

  if (capCarousel) {
    var viewport = capCarousel.querySelector("[data-cap-viewport]");
    var track = capCarousel.querySelector("[data-cap-track]");
    var slides = Array.prototype.slice.call(capCarousel.querySelectorAll(".cap-flip"));
    var dotsContainer = capCarousel.querySelector("[data-cap-dots]");
    var prevBtn = capCarousel.querySelector("[data-cap-prev]");
    var nextBtn = capCarousel.querySelector("[data-cap-next]");

    if (viewport && track && slides.length > 0) {
      var currentIndex = 0;
      var autoTimer = null;
      var isHovering = false;
      var touchStartX = null;
      var lastMaxIndex = -1;

      function getVisibleCount() {
        var cardW = slides[0].offsetWidth;
        if (!cardW) return 1;
        return Math.max(1, Math.min(slides.length, Math.round(viewport.clientWidth / cardW)));
      }

      function getMaxIndex() {
        return Math.max(0, slides.length - getVisibleCount());
      }

      function renderDots(maxIndex) {
        if (!dotsContainer || lastMaxIndex === maxIndex) return;
        lastMaxIndex = maxIndex;
        dotsContainer.innerHTML = "";
        for (var i = 0; i <= maxIndex; i += 1) {
          (function (idx) {
            var dot = document.createElement("button");
            dot.type = "button";
            dot.className = "cap-dot";
            dot.setAttribute("aria-label", "View capabilities starting at card " + (idx + 1));
            dot.addEventListener("click", function () {
              goToSlide(idx, true);
              startAuto();
            });
            dotsContainer.appendChild(dot);
          })(i);
        }
      }

      function syncUI() {
        var visible = getVisibleCount();
        var maxIndex = Math.max(0, slides.length - visible);
        currentIndex = Math.min(currentIndex, maxIndex);
        renderDots(maxIndex);

        var offset = slides[currentIndex].offsetLeft - slides[0].offsetLeft;
        track.style.transform = "translateX(-" + offset + "px)";

        if (dotsContainer) {
          var dots = dotsContainer.querySelectorAll(".cap-dot");
          dots.forEach(function (dot, idx) {
            var active = idx === currentIndex;
            dot.classList.toggle("is-active", active);
            dot.setAttribute("aria-current", active ? "true" : "false");
          });
        }
      }

      function goToSlide(index, resetFlipped) {
        var maxIndex = getMaxIndex();
        var span = maxIndex + 1;
        currentIndex = ((index % span) + span) % span;
        if (resetFlipped) closeAllFlipped();
        syncUI();
      }

      function canAutoAdvance() {
        return (
          !prefersReducedMotion &&
          !isHovering &&
          !track.contains(document.activeElement) &&
          !capCarousel.querySelector(".cap-flip.is-flipped")
        );
      }

      function startAuto() {
        if (autoTimer) clearInterval(autoTimer);
        if (prefersReducedMotion) return;
        autoTimer = setInterval(function () {
          if (canAutoAdvance()) {
            goToSlide(currentIndex + 1, false);
          }
        }, 4200);
      }

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          goToSlide(currentIndex - 1, true);
          startAuto();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          goToSlide(currentIndex + 1, true);
          startAuto();
        });
      }

      capCarousel.addEventListener("mouseenter", function () {
        isHovering = true;
      });
      capCarousel.addEventListener("mouseleave", function () {
        isHovering = false;
      });

      viewport.addEventListener(
        "touchstart",
        function (event) {
          touchStartX = event.changedTouches[0].clientX;
        },
        { passive: true }
      );

      viewport.addEventListener(
        "touchend",
        function (event) {
          if (touchStartX === null) return;
          var dx = event.changedTouches[0].clientX - touchStartX;
          touchStartX = null;
          if (Math.abs(dx) > 40) {
            goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1, true);
            startAuto();
          }
        },
        { passive: true }
      );

      window.addEventListener("resize", syncUI);
      syncUI();
      startAuto();
    }
  }

  /* Interactive 3D Mouse Parallax for Reusable Service Hero Stages */
  var parallaxStages = document.querySelectorAll("[data-parallax-stage]");
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (parallaxStages.length > 0 && !prefersReducedMotion && finePointer) {
    parallaxStages.forEach(function (stage) {
      var targetX = 0;
      var targetY = 0;
      var currentX = 0;
      var currentY = 0;
      var rafId = null;

      function tick() {
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;

        var rx = 4 - currentY * 7;
        var ry = -5 + currentX * 8;
        stage.style.setProperty("--rx", rx.toFixed(2) + "deg");
        stage.style.setProperty("--ry", ry.toFixed(2) + "deg");
        stage.style.setProperty("--px", (currentX * 10).toFixed(1) + "px");
        stage.style.setProperty("--py", (currentY * 8).toFixed(1) + "px");

        if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      }

      function scheduleTick() {
        if (!rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      }

      stage.addEventListener("mousemove", function (event) {
        var rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
        targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
        scheduleTick();
      });

      stage.addEventListener("mouseleave", function () {
        targetX = 0;
        targetY = 0;
        scheduleTick();
      });
    });
  }

  /* Careers Role Description Toggle ("View More" / "View Less") */
  document.addEventListener("click", function (event) {
    var button = event.target && event.target.closest ? event.target.closest("[data-job-toggle]") : null;
    if (!button) return;

    var targetId = button.getAttribute("aria-controls");
    var panel = targetId ? document.getElementById(targetId) : null;
    if (!panel) return;

    var willOpen = panel.hasAttribute("hidden");
    var label = button.querySelector("span");
    if (willOpen) {
      panel.removeAttribute("hidden");
      button.setAttribute("aria-expanded", "true");
      if (label) label.textContent = "View Less";
    } else {
      panel.setAttribute("hidden", "");
      button.setAttribute("aria-expanded", "false");
      if (label) label.textContent = "View More";
    }
  });

  /* Animated Organization Metric Counters */
  var metricNodes = document.querySelectorAll("[data-count-target]");

  function formatMetricValue(val, pad, suffix) {
    var text = String(val);
    while (text.length < pad) {
      text = "0" + text;
    }
    return text + suffix;
  }

  function animateMetricNode(el, delay) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";

    var target = parseInt(el.getAttribute("data-count-target"), 10);
    if (isNaN(target)) return;
    var pad = parseInt(el.getAttribute("data-count-pad") || "0", 10);
    var suffix = el.getAttribute("data-count-suffix") || "";
    var duration = 1000;

    el.textContent = formatMetricValue(0, pad, suffix);

    window.setTimeout(function () {
      var startTime = null;
      function step(now) {
        if (!startTime) startTime = now;
        var elapsed = now - startTime;
        var progress = Math.min(1, elapsed / duration);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = Math.round(target * eased);
        el.textContent = formatMetricValue(current, pad, suffix);

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = formatMetricValue(target, pad, suffix);
          el.classList.add("is-counted");
        }
      }
      window.requestAnimationFrame(step);
    }, delay);
  }

  if (metricNodes.length > 0 && !prefersReducedMotion && "requestAnimationFrame" in window) {
    if ("IntersectionObserver" in window) {
      var metricObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var idx = Array.prototype.indexOf.call(metricNodes, entry.target);
              animateMetricNode(entry.target, Math.max(0, idx) * 90);
              metricObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );

      metricNodes.forEach(function (node) {
        metricObserver.observe(node);
      });
    } else {
      metricNodes.forEach(function (node, idx) {
        animateMetricNode(node, idx * 90);
      });
    }
  }

  /* 3D Perspective Portfolio Showcase */
  var portfolioShowcases = document.querySelectorAll("[data-portfolio-3d]");
  portfolioShowcases.forEach(function (root) {
    var stage = root.querySelector("[data-portfolio-stage]");
    var track = root.querySelector("[data-portfolio-track]");
    var cards = Array.prototype.slice.call(root.querySelectorAll(".portfolio-3d-card"));
    var dotsHost = root.querySelector("[data-portfolio-dots]");

    if (!stage || !track || cards.length === 0) return;

    var total = cards.length;
    var active = 0;
    var dots = [];
    var autoTimer = null;
    var isDragging = false;
    var pauseUntil = 0;
    var AUTO_INTERVAL_MS = 3500;

    function normalizeOffset(index, centerIdx) {
      var raw = (index - centerIdx + total) % total;
      var half = Math.floor(total / 2);
      if (raw > half) raw -= total;
      return raw;
    }

    function syncStageHeight() {
      var maxH = 0;
      cards.forEach(function (card) {
        if (card.offsetHeight > maxH) maxH = card.offsetHeight;
      });
      if (maxH > 0) {
        track.style.height = Math.ceil(maxH * 1.1) + 48 + "px";
      }
    }

    function syncFocusability() {
      cards.forEach(function (card, idx) {
        var isCenter = idx === active;
        card.setAttribute("aria-hidden", isCenter ? "false" : "true");
        card.querySelectorAll("a, button").forEach(function (el) {
          if (isCenter) {
            el.removeAttribute("tabindex");
          } else {
            el.setAttribute("tabindex", "-1");
          }
        });
      });
    }

    function render(instant) {
      cards.forEach(function (card, idx) {
        var prevPos = card.hasAttribute("data-pos") ? parseInt(card.getAttribute("data-pos"), 10) : null;
        var pos = normalizeOffset(idx, active);
        var wrappedAcrossBack = !instant && prevPos !== null && Math.abs(pos - prevPos) > 3;

        if (wrappedAcrossBack || instant) {
          card.style.transition = "none";
        }
        card.setAttribute("data-pos", String(pos));
        if (idx !== active && card.classList.contains("is-specs-open")) {
          card.classList.remove("is-specs-open");
          card.querySelectorAll("[data-specs-toggle]").forEach(function (b) {
            b.setAttribute("aria-expanded", "false");
          });
        }
        if (wrappedAcrossBack || instant) {
          void card.offsetWidth;
          window.requestAnimationFrame(function () {
            card.style.transition = "";
          });
        }
      });

      dots.forEach(function (dot, idx) {
        var isAct = idx === active;
        dot.classList.toggle("is-active", isAct);
        dot.setAttribute("aria-current", isAct ? "true" : "false");
      });

      syncFocusability();
    }

    function hasKeyboardFocus() {
      try {
        return !!stage.querySelector("a:focus-visible, button:focus-visible");
      } catch (e) {
        return false;
      }
    }

    function canAutoAdvance() {
      return (
        !prefersReducedMotion &&
        !isDragging &&
        !document.hidden &&
        Date.now() >= pauseUntil &&
        !hasKeyboardFocus() &&
        !root.querySelector(".portfolio-3d-card[data-pos='0']:hover, .portfolio-3d-card.is-specs-open")
      );
    }

    function startAuto() {
      if (autoTimer) window.clearInterval(autoTimer);
      if (prefersReducedMotion) return;
      autoTimer = window.setInterval(function () {
        if (canAutoAdvance()) {
          active = (active + 1) % total;
          render(false);
        }
      }, AUTO_INTERVAL_MS);
    }

    function goTo(index, fromUser) {
      active = ((index % total) + total) % total;
      render(false);
      if (fromUser) {
        startAuto();
      }
    }

    if (dotsHost) {
      dotsHost.innerHTML = "";
      cards.forEach(function (_, idx) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "portfolio-3d-dot" + (idx === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", "View project " + (idx + 1));
        dot.addEventListener("click", function () {
          goTo(idx, true);
        });
        dotsHost.appendChild(dot);
        dots.push(dot);
      });
    }

    root.classList.add("is-3d-ready");
    track.classList.remove("grid-2");

    cards.forEach(function (card, idx) {
      card.addEventListener("click", function (event) {
        if (idx !== active) {
          event.preventDefault();
          goTo(idx, true);
          return;
        }
        if (
          !event.target.closest("a, button") &&
          window.matchMedia &&
          window.matchMedia("(hover: none)").matches
        ) {
          var willOpen = !card.classList.contains("is-specs-open");
          card.classList.toggle("is-specs-open", willOpen);
          card.querySelectorAll("[data-specs-toggle]").forEach(function (b) {
            b.setAttribute("aria-expanded", willOpen ? "true" : "false");
          });
        }
      });

      card.querySelectorAll("[data-specs-toggle]").forEach(function (specBtn) {
        specBtn.addEventListener("click", function (event) {
          event.stopPropagation();
          if (idx !== active) {
            goTo(idx, true);
            return;
          }
          var willOpen = !card.classList.contains("is-specs-open");
          card.classList.toggle("is-specs-open", willOpen);
          card.querySelectorAll("[data-specs-toggle]").forEach(function (b) {
            b.setAttribute("aria-expanded", willOpen ? "true" : "false");
          });
        });
      });
    });

    stage.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(active - 1, true);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(active + 1, true);
      }
    });

    var dragStartX = null;
    var dragStartY = null;

    track.addEventListener(
      "pointerdown",
      function (event) {
        if (event.target.closest("a, button")) return;
        isDragging = true;
        dragStartX = event.clientX;
        dragStartY = event.clientY;
      },
      { passive: true }
    );

    track.addEventListener(
      "pointerup",
      function (event) {
        isDragging = false;
        if (dragStartX === null) return;
        var dx = event.clientX - dragStartX;
        var dy = event.clientY - dragStartY;
        dragStartX = null;
        dragStartY = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          goTo(dx < 0 ? active + 1 : active - 1, true);
        }
      },
      { passive: true }
    );

    track.addEventListener(
      "pointercancel",
      function () {
        isDragging = false;
        dragStartX = null;
        dragStartY = null;
      },
      { passive: true }
    );

    root.querySelectorAll("[data-screen-viewer]").forEach(function (viewer) {
      var imgs = viewer.querySelectorAll("[data-screen-img]");
      var btns = viewer.querySelectorAll("[data-screen-btn]");
      btns.forEach(function (btn) {
        btn.addEventListener("click", function (event) {
          event.stopPropagation();
          pauseUntil = Date.now() + 7000;
          var targetId = btn.getAttribute("data-screen-btn");
          imgs.forEach(function (img) {
            img.classList.toggle("is-active", img.getAttribute("data-screen-img") === targetId);
          });
          btns.forEach(function (b) {
            b.classList.toggle("is-active", b.getAttribute("data-screen-btn") === targetId);
          });
        });
      });
    });

    if (window.location.hash) {
      var hashId = window.location.hash.slice(1);
      var hashIdx = cards.findIndex(function (card) {
        return card.id === hashId;
      });
      if (hashIdx >= 0) active = hashIdx;
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (autoTimer) window.clearInterval(autoTimer);
        autoTimer = null;
      } else {
        startAuto();
      }
    });

    syncStageHeight();
    render(true);
    startAuto();
    window.addEventListener("resize", syncStageHeight);
    window.addEventListener("load", syncStageHeight);
  });

  /* PrideCircuit Store Advertising Card & Bottom-Right Trigger Tab */
  var promoRoots = document.querySelectorAll("[data-pride-promo]");
  promoRoots.forEach(function (root) {
    var card = root.querySelector(".pride-promo-card");
    var toggleBtn = root.querySelector("[data-promo-toggle]");
    var closeBtn = root.querySelector("[data-promo-close]");
    if (!card || !toggleBtn) return;

    var hideTimer = null;

    function setPromoOpen(open, restoreFocus) {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }

      root.classList.toggle("is-card-open", open);
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");

      if (open) {
        card.removeAttribute("hidden");
        window.requestAnimationFrame(function () {
          card.classList.add("is-open");
        });
      } else {
        card.classList.remove("is-open");
        if (restoreFocus && card.contains(document.activeElement)) {
          toggleBtn.focus();
        }
        if (prefersReducedMotion) {
          card.setAttribute("hidden", "");
        } else {
          hideTimer = window.setTimeout(function () {
            card.setAttribute("hidden", "");
          }, 280);
        }
      }
    }

    toggleBtn.addEventListener("click", function () {
      var isCurrentlyOpen = !card.hasAttribute("hidden") && card.classList.contains("is-open");
      setPromoOpen(!isCurrentlyOpen, false);
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setPromoOpen(false, true);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !card.hasAttribute("hidden")) {
        setPromoOpen(false, true);
      }
    });
  });

  /* Technical Guides Carousel Dots & Responsive Slide Track */
  var guideCarousels = document.querySelectorAll("[data-guides-carousel]");
  guideCarousels.forEach(function (root) {
    var track = root.querySelector("[data-guides-track]");
    var dots = Array.prototype.slice.call(root.querySelectorAll("[data-guide-dot]"));
    var cards = track ? Array.prototype.slice.call(track.querySelectorAll(".guide-card")) : [];
    if (!track || !cards.length || !dots.length) return;

    var activeIndex = 0;
    var touchStartX = 0;

    function getVisibleCount() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 640) return 2;
      return 1;
    }

    function applyGuideSlide(nextIdx) {
      var count = cards.length;
      activeIndex = ((nextIdx % count) + count) % count;

      var visible = getVisibleCount();
      var maxStart = Math.max(0, count - visible);
      var offsetIndex = Math.min(activeIndex, maxStart);

      var cardWidth = cards[0].getBoundingClientRect().width;
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap) || 18;
      var shift = offsetIndex * (cardWidth + gap);

      track.style.transform = "translate3d(" + (-shift) + "px, 0, 0)";

      dots.forEach(function (dot, idx) {
        var isCurrent = idx === activeIndex;
        dot.classList.toggle("is-active", isCurrent);
        dot.setAttribute("aria-selected", isCurrent ? "true" : "false");
      });

      cards.forEach(function (card, idx) {
        card.classList.toggle("is-active-guide", activeIndex > maxStart && idx === activeIndex);
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () {
        applyGuideSlide(idx);
      });

      dot.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          var nextRight = (idx + 1) % dots.length;
          applyGuideSlide(nextRight);
          dots[nextRight].focus();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          var nextLeft = (idx - 1 + dots.length) % dots.length;
          applyGuideSlide(nextLeft);
          dots[nextLeft].focus();
        }
      });
    });

    track.addEventListener("touchstart", function (event) {
      if (event.touches && event.touches[0]) {
        touchStartX = event.touches[0].clientX;
      }
    }, { passive: true });

    track.addEventListener("touchend", function (event) {
      if (!event.changedTouches || !event.changedTouches[0]) return;
      var dx = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        applyGuideSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    }, { passive: true });

    applyGuideSlide(0);
    window.addEventListener("resize", function () {
      applyGuideSlide(activeIndex);
    });
  });

  /* Client Testimonials Continuous Infinite Marquee */
  document.querySelectorAll("[data-testimonials-slider]").forEach(function (slider) {
    var track = slider.querySelector("[data-testimonials-track]");
    if (!track || track.getAttribute("data-marquee-ready") === "true") return;

    var originals = Array.prototype.slice.call(track.querySelectorAll(".testimonial-card"));
    if (!originals.length) return;

    originals.forEach(function (card) {
      var clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });

    track.setAttribute("data-marquee-ready", "true");
  });

  /* Footer Google Maps Embed — repaint cleanly after viewport/orientation changes */
  document.querySelectorAll(".footer-map__frame").forEach(function (frame) {
    var iframe = frame.querySelector("iframe");
    if (!iframe) return;

    var baseSrc = iframe.getAttribute("src") || "";
    var lastWidth = 0;
    var resizeTimer = null;

    function recommitIframe() {
      iframe.style.width = "calc(100% - 1px)";
      window.requestAnimationFrame(function () {
        iframe.style.width = "100%";
      });
    }

    iframe.addEventListener("load", function () {
      frame.classList.add("is-loaded");
      recommitIframe();
    });

    function handleWidthChange() {
      var w = Math.round(frame.getBoundingClientRect().width);
      if (w <= 0) return;
      if (lastWidth === 0) {
        lastWidth = w;
        return;
      }
      if (Math.abs(w - lastWidth) > 40) {
        lastWidth = w;
        recommitIframe();
        if (baseSrc) {
          iframe.src = baseSrc;
        }
      }
    }

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(handleWidthChange, 220);
      });
      ro.observe(frame);
    } else {
      window.addEventListener("resize", function () {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(handleWidthChange, 220);
      });
    }
  });
})();

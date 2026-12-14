/**
 * Shoonyansh Dynamic Careers Renderer & Shared Data Store
 * Renders career openings from window.SHOONYANSH_CAREERS (or an active
 * browser preview draft saved from /careers/admin/).
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var DRAFT_STORAGE_KEY = "shoonyansh_careers_draft_v1";

  var ICON_SPECS = {
    location: {
      strokeWidth: "2",
      paths: [
        "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
      ],
      circles: [{ cx: "12", cy: "10", r: "3" }]
    },
    clock: {
      strokeWidth: "2",
      paths: ["M12 7v5l3 2"],
      circles: [{ cx: "12", cy: "12", r: "9" }]
    },
    calendar: {
      strokeWidth: "2",
      rects: [{ x: "3", y: "4", width: "18", height: "17", rx: "2" }],
      paths: ["M8 2v4M16 2v4M3 10h18"]
    },
    arrow: {
      strokeWidth: "2.2",
      paths: ["M5 12h14M13 5l7 7-7 7"]
    },
    chevron: {
      strokeWidth: "2.2",
      paths: ["M6 9l6 6 6-6"]
    }
  };

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function createIconSvg(name) {
    var spec = ICON_SPECS[name];
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", spec ? spec.strokeWidth : "2");
    svg.setAttribute("aria-hidden", "true");
    if (!spec) return svg;

    (spec.rects || []).forEach(function (r) {
      var rect = document.createElementNS(SVG_NS, "rect");
      rect.setAttribute("x", r.x);
      rect.setAttribute("y", r.y);
      rect.setAttribute("width", r.width);
      rect.setAttribute("height", r.height);
      rect.setAttribute("rx", r.rx);
      svg.appendChild(rect);
    });

    (spec.circles || []).forEach(function (c) {
      var circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("cx", c.cx);
      circle.setAttribute("cy", c.cy);
      circle.setAttribute("r", c.r);
      svg.appendChild(circle);
    });

    (spec.paths || []).forEach(function (d) {
      var path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });

    return svg;
  }

  function normalizeStringArray(value) {
    if (!Array.isArray(value)) return [];
    return value
      .map(function (item) {
        return typeof item === "string" ? item.trim() : "";
      })
      .filter(Boolean);
  }

  function padCode(code, index) {
    var cleaned = typeof code === "string" ? code.trim() : String(code || "").trim();
    if (cleaned) return cleaned;
    var num = index + 1;
    return num < 10 ? "0" + num : String(num);
  }

  function slugify(value, fallback) {
    var base = String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return base || fallback || "role";
  }

  function normalizeJob(raw, index) {
    var source = raw && typeof raw === "object" ? raw : {};
    var code = padCode(source.code, index);
    var title = String(source.title || "").trim() || "Open Position";
    var email = String(source.applyEmail || "").trim();
    var validEmail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ? email : "info@shoonyansh.com";
    var subject = String(source.applySubject || "").trim() || "Application for " + title + " - [Your Name]";

    var normalized = {
      id: slugify(source.id || title, "role-" + code),
      code: code,
      title: title,
      department: String(source.department || "ENGINEERING").trim().toUpperCase(),
      unit: String(source.unit || "Shoonyansh").trim() || "Shoonyansh",
      accent: source.accent === "orange" ? "orange" : "cobalt",
      location: String(source.location || "Hinjewadi, Pune").trim(),
      type: String(source.type || "Full-Time").trim(),
      experience: String(source.experience || "0-3 Years").trim(),
      summary: String(source.summary || "").trim(),
      chips: normalizeStringArray(source.chips),
      applyEmail: validEmail,
      applySubject: subject,
      overview: String(source.overview || "").trim(),
      responsibilities: normalizeStringArray(source.responsibilities),
      requirements: normalizeStringArray(source.requirements),
      offers: normalizeStringArray(source.offers),
      active: source.active !== false
    };

    if (typeof source._docId === "string" && source._docId.trim()) {
      normalized._docId = source._docId.trim();
    }

    return normalized;
  }

  function cloneJobs(list) {
    if (!Array.isArray(list)) return [];
    return list.map(function (item, idx) {
      return normalizeJob(item, idx);
    });
  }

  function getPublishedJobs() {
    return Array.isArray(window.SHOONYANSH_CAREERS) ? cloneJobs(window.SHOONYANSH_CAREERS) : [];
  }

  function readDraftJobs() {
    try {
      var raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? cloneJobs(parsed) : null;
    } catch (e) {
      return null;
    }
  }

  function saveDraftJobs(jobs) {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(cloneJobs(jobs)));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearDraftJobs() {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (e) {
      // Ignore storage errors
    }
  }

  function getEffectiveJobs() {
    var draft = readDraftJobs();
    if (draft !== null) {
      return { jobs: draft, isDraft: true };
    }
    return { jobs: getPublishedJobs(), isDraft: false };
  }

  function createMetaPill(iconName, label) {
    var pill = createEl("span", "job-meta-pill");
    pill.appendChild(createIconSvg(iconName));
    pill.appendChild(createEl("span", "", label));
    return pill;
  }

  function createDetailsListBlock(heading, items) {
    var block = createEl("div", "job-details__block");
    block.appendChild(createEl("h4", "job-details__heading", heading));
    var list = createEl("ul", "job-details__list");
    items.forEach(function (item) {
      list.appendChild(createEl("li", "", item));
    });
    block.appendChild(list);
    return block;
  }

  function buildJobNode(rawJob, index, options) {
    var opts = options || {};
    var job = normalizeJob(rawJob, index);
    var detailId = (opts.idPrefix || "job-details-") + job.id + "-" + (index + 1);
    var li = createEl("li", job.accent === "orange" ? "job-node job-node--accent" : "job-node");

    var dot = createEl("span", "job-node__dot", job.code);
    dot.setAttribute("aria-hidden", "true");
    li.appendChild(dot);

    var article = createEl("article", "job-card");

    var top = createEl("div", "job-card__top");
    var badges = createEl("div", "job-card__badges");
    badges.appendChild(createEl("span", "job-badge", job.department));
    badges.appendChild(createEl("span", "job-unit", job.unit));
    top.appendChild(badges);

    var metaPills = createEl("div", "job-meta-pills");
    if (job.location) metaPills.appendChild(createMetaPill("location", job.location));
    if (job.type) metaPills.appendChild(createMetaPill("clock", job.type));
    if (job.experience) metaPills.appendChild(createMetaPill("calendar", job.experience));
    top.appendChild(metaPills);
    article.appendChild(top);

    var titleWrap = createEl("div", "stack-xs");
    titleWrap.appendChild(createEl("h3", "job-card__title", job.title));
    if (job.summary) {
      titleWrap.appendChild(createEl("p", "text-body-md text-muted measure", job.summary));
    }
    article.appendChild(titleWrap);

    var foot = createEl("div", "job-card__foot");
    var chipList = createEl("div", "chip-list");
    job.chips.forEach(function (chipLabel, chipIdx) {
      chipList.appendChild(createEl("span", chipIdx === 0 ? "chip chip--tint" : "chip", chipLabel));
    });
    foot.appendChild(chipList);

    var actions = createEl("div", "job-card__actions");
    var applyLink = createEl("a", "job-card__apply");
    applyLink.setAttribute(
      "href",
      "mailto:" + job.applyEmail + "?subject=" + encodeURIComponent(job.applySubject)
    );
    applyLink.appendChild(createEl("span", "", "Submit Your CV"));
    applyLink.appendChild(createIconSvg("arrow"));
    actions.appendChild(applyLink);

    var hasDetails =
      Boolean(job.overview) ||
      job.responsibilities.length > 0 ||
      job.requirements.length > 0 ||
      job.offers.length > 0;

    if (hasDetails) {
      var moreBtn = createEl("button", "job-card__more");
      moreBtn.type = "button";
      moreBtn.setAttribute("data-job-toggle", "");
      moreBtn.setAttribute("aria-expanded", opts.expanded ? "true" : "false");
      moreBtn.setAttribute("aria-controls", detailId);
      moreBtn.appendChild(createEl("span", "", opts.expanded ? "View Less" : "View More"));
      moreBtn.appendChild(createIconSvg("chevron"));
      actions.appendChild(moreBtn);
    }

    foot.appendChild(actions);
    article.appendChild(foot);

    if (hasDetails) {
      var details = createEl("div", "job-details");
      details.id = detailId;
      if (!opts.expanded) {
        details.setAttribute("hidden", "");
      }

      if (job.overview) {
        var overviewBlock = createEl("div", "job-details__block");
        overviewBlock.appendChild(createEl("h4", "job-details__heading", "Role Overview"));
        overviewBlock.appendChild(createEl("p", "text-body-sm text-muted", job.overview));
        details.appendChild(overviewBlock);
      }

      if (job.responsibilities.length > 0 || job.requirements.length > 0) {
        var grid = createEl("div", "job-details__grid");
        if (job.responsibilities.length > 0) {
          grid.appendChild(createDetailsListBlock("Key Responsibilities", job.responsibilities));
        }
        if (job.requirements.length > 0) {
          grid.appendChild(createDetailsListBlock("Requirements", job.requirements));
        }
        details.appendChild(grid);
      }

      if (job.offers.length > 0) {
        details.appendChild(createDetailsListBlock("What We Offer", job.offers));
      }

      article.appendChild(details);
    }

    li.appendChild(article);
    return li;
  }

  function renderJobList(container, jobs, options) {
    if (!container) return;
    container.textContent = "";

    if (!Array.isArray(jobs) || jobs.length === 0) {
      var emptyItem = createEl("li", "careers-empty");
      var card = createEl("div", "careers-empty__card stack-sm");
      card.appendChild(createEl("h3", "text-title-md text-carbon", "No Open Roles Listed Currently"));
      card.appendChild(
        createEl(
          "p",
          "text-body-md text-muted measure",
          "We welcome applications from embedded, electronics, industrial automation, and software engineers year-round. Send your CV directly to info@shoonyansh.com."
        )
      );
      emptyItem.appendChild(card);
      container.appendChild(emptyItem);
      return;
    }

    jobs.forEach(function (job, idx) {
      container.appendChild(buildJobNode(job, idx, options));
    });
  }

  function buildCareersJsonContent(jobs) {
    return JSON.stringify(cloneJobs(jobs), null, 2) + "\n";
  }

  function buildCareersJsContent(jobs) {
    return (
      "/**\n" +
      " * Shoonyansh Career Opportunities Data\n" +
      " * Managed dynamically via /careers/admin/ and rendered on /careers/.\n" +
      " */\n" +
      "window.SHOONYANSH_CAREERS = " +
      JSON.stringify(cloneJobs(jobs), null, 2) +
      ";\n"
    );
  }

  function parseImportedCareers(rawText) {
    var trimmed = String(rawText || "").trim();
    if (!trimmed) {
      throw new Error("Empty file content.");
    }

    var jsonText = trimmed;
    if (!trimmed.startsWith("[")) {
      var match = trimmed.match(/window\.SHOONYANSH_CAREERS\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
      if (!match) {
        throw new Error("Expected a JSON array or a careers.js file defining window.SHOONYANSH_CAREERS.");
      }
      jsonText = match[1];
    }

    var parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) {
      throw new Error("Career data must be an array of job objects.");
    }
    return cloneJobs(parsed);
  }

  function initPublicCareersPage() {
    var listEl = document.querySelector("[data-careers-list]");
    if (!listEl) return;

    var manageLink = document.querySelector("[data-careers-manage-link]");

    if (manageLink && window.URLSearchParams) {
      var params = new URLSearchParams(window.location.search);
      var showManage = params.get("admin") === "1" || params.get("manage") === "1";
      manageLink.hidden = !showManage;
    }

    renderJobList(listEl, getPublishedJobs(), { idPrefix: "job-details-" });

    function loadLiveFromFirebase(firebaseApi) {
      if (!firebaseApi || typeof firebaseApi.fetchCareers !== "function") return;
      firebaseApi
        .fetchCareers()
        .then(function (firebaseJobs) {
          if (!Array.isArray(firebaseJobs) || firebaseJobs.length === 0) {
            return;
          }
          var visibleJobs = firebaseJobs.filter(function (job) {
            return job.active !== false;
          });
          renderJobList(listEl, visibleJobs, { idPrefix: "job-details-" });
        })
        .catch(function () {
          // Keep static fallback from assets/data/careers.js if Firestore is unavailable
        });
    }

    if (window.ShoonyanshFirebase) {
      loadLiveFromFirebase(window.ShoonyanshFirebase);
    } else {
      window.addEventListener(
        "shoonyansh:firebase-ready",
        function (event) {
          loadLiveFromFirebase(event.detail || window.ShoonyanshFirebase);
        },
        { once: true }
      );
    }
  }

  window.ShoonyanshCareers = {
    DRAFT_STORAGE_KEY: DRAFT_STORAGE_KEY,
    cloneJobs: cloneJobs,
    normalizeJob: normalizeJob,
    slugify: slugify,
    getPublishedJobs: getPublishedJobs,
    readDraftJobs: readDraftJobs,
    saveDraftJobs: saveDraftJobs,
    clearDraftJobs: clearDraftJobs,
    getEffectiveJobs: getEffectiveJobs,
    buildJobNode: buildJobNode,
    renderJobList: renderJobList,
    buildCareersJsonContent: buildCareersJsonContent,
    buildCareersJsContent: buildCareersJsContent,
    parseImportedCareers: parseImportedCareers
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPublicCareersPage);
  } else {
    initPublicCareersPage();
  }
})();


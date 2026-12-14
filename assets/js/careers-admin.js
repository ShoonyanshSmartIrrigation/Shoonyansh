/**
 * Shoonyansh HR Career Opportunities Manager
 * Authenticated against Firebase Authentication and backed by Cloud Firestore.
 */
(function () {
  "use strict";

  var DEFAULT_OFFERS = [
    "Opportunity to work across diverse high-tech domains",
    "Leadership team with deep industry experience",
    "Performance-driven culture with room for growth",
    "Flexible work environment and collaborative team"
  ];

  function parseLines(text) {
    return String(text || "")
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(Boolean);
  }

  function parseCommaTags(text) {
    return String(text || "")
      .split(",")
      .map(function (tag) {
        return tag.trim();
      })
      .filter(Boolean);
  }

  function nextCodeFor(jobs) {
    var num = jobs.length + 1;
    return num < 10 ? "0" + num : String(num);
  }

  function stripCodeSuffix(title, code) {
    var cleanTitle = String(title || "").trim();
    if (!code) return cleanTitle;
    var suffixPattern = new RegExp("\\s*(?:\u2013|-)\\s*" + code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$");
    return cleanTitle.replace(suffixPattern, "").trim();
  }

  function formatFirebaseError(err) {
    var code = err && err.code ? String(err.code) : "";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
      return "Incorrect email or password. Make sure this user exists in Firebase Authentication.";
    }
    if (code === "auth/operation-not-allowed") {
      return "Email/Password sign-in is disabled in Firebase Console -> Authentication -> Sign-in method.";
    }
    if (code === "auth/too-many-requests") {
      return "Too many login attempts. Please wait a moment and try again.";
    }
    if (code === "permission-denied") {
      return "Permission denied by Firestore Rules. Confirm your signed-in email matches the Firestore write rule.";
    }
    if (code === "unavailable" || code === "network-request-failed") {
      return "Unable to reach Firebase. Check your internet connection or verify Firestore Database is created.";
    }
    return (err && err.message) || "Firebase request failed.";
  }

  function initAdminStudio() {
    var careersApi = window.ShoonyanshCareers;
    var authGate = document.getElementById("hr-auth-gate");
    var authForm = document.getElementById("hr-auth-form");
    var emailAuthInput = document.getElementById("hr-email");
    var authInput = document.getElementById("hr-passcode");
    var authToggleBtn = document.getElementById("hr-pass-toggle");
    var authSignInBtn = document.getElementById("btn-hr-signin");
    var authStatus = document.getElementById("hr-auth-status");
    var signOutBtn = document.getElementById("btn-hr-signout");
    var workspace = document.getElementById("hr-workspace");

    if (!careersApi || !authGate || !authForm || !workspace) return;

    var queueCountBadge = document.getElementById("queue-count-badge");
    var feedbackBox = document.getElementById("studio-feedback");
    var queueContainer = document.getElementById("admin-jobs-queue");
    var previewList = document.getElementById("admin-live-preview");

    var editorForm = document.getElementById("career-editor-form");
    var editorHeading = document.getElementById("editor-form-heading");
    var editIndexInput = document.getElementById("job-edit-index");
    var titleInput = document.getElementById("job-title");
    var codeInput = document.getElementById("job-code");
    var appendCodeCheck = document.getElementById("job-append-code");
    var deptInput = document.getElementById("job-department");
    var unitInput = document.getElementById("job-unit");
    var locationInput = document.getElementById("job-location");
    var typeInput = document.getElementById("job-type");
    var expInput = document.getElementById("job-experience");
    var accentInput = document.getElementById("job-accent");
    var emailInput = document.getElementById("job-email");
    var chipsInput = document.getElementById("job-chips");
    var summaryInput = document.getElementById("job-summary");
    var overviewInput = document.getElementById("job-overview");
    var respInput = document.getElementById("job-responsibilities");
    var reqInput = document.getElementById("job-requirements");
    var offersInput = document.getElementById("job-offers");
    var activeCheck = document.getElementById("job-active");
    var saveBtn = document.getElementById("btn-save-role");
    var cancelEditBtn = document.getElementById("btn-cancel-edit");
    var newRoleBtn = document.getElementById("btn-new-role");

    var jobs = [];
    var previewIndex = 0;
    var isBusy = false;

    function getFirebaseApi() {
      return window.ShoonyanshFirebase || null;
    }

    function showAuthStatus(message, isError) {
      authStatus.hidden = false;
      authStatus.className = isError ? "form-status form-status--error" : "form-status form-status--success";
      authStatus.textContent = message;
    }

    function showStudioFeedback(message, isError) {
      if (!feedbackBox) return;
      feedbackBox.hidden = false;
      feedbackBox.className = isError ? "form-status form-status--error" : "form-status form-status--success";
      feedbackBox.textContent = message;
    }

    function setBusy(busy, label) {
      isBusy = busy;
      if (saveBtn) {
        saveBtn.disabled = busy;
        if (label) {
          saveBtn.textContent = label;
        } else {
          var isEditing = Number(editIndexInput.value) >= 0;
          saveBtn.textContent = isEditing ? "Save Opening Changes" : "Post Career Opportunity";
        }
      }
    }

    function readFormDraftJob() {
      var editIdx = Number(editIndexInput.value);
      var code = String(codeInput.value || "").trim() || nextCodeFor(jobs);
      var baseTitle = String(titleInput.value || "").trim() || "New Engineering Role";
      var fullTitle = baseTitle;
      if (appendCodeCheck && appendCodeCheck.checked && code) {
        var stripped = stripCodeSuffix(baseTitle, code);
        fullTitle = stripped + " \u2013 " + code;
      }

      var rawTitleForSubject = stripCodeSuffix(fullTitle, code) || fullTitle;
      var existing = editIdx >= 0 && jobs[editIdx] ? jobs[editIdx] : null;

      return careersApi.normalizeJob(
        {
          _docId: existing && existing._docId ? existing._docId : "",
          id: careersApi.slugify(rawTitleForSubject, "role-" + code),
          code: code,
          title: fullTitle,
          department: deptInput.value || "ENGINEERING",
          unit: unitInput.value || "Shoonyansh",
          accent: accentInput.value === "orange" ? "orange" : "cobalt",
          location: locationInput.value || "Hinjewadi, Pune",
          type: typeInput.value || "Full-Time",
          experience: expInput.value || "1-3 Years",
          summary: summaryInput.value || "Join our engineering team in Hinjewadi, Pune.",
          chips: parseCommaTags(chipsInput.value),
          applyEmail: emailInput.value || "info@shoonyansh.com",
          applySubject: "Application for " + rawTitleForSubject + " - [Your Name]",
          overview: overviewInput.value,
          responsibilities: parseLines(respInput.value),
          requirements: parseLines(reqInput.value),
          offers: parseLines(offersInput.value),
          active: activeCheck ? activeCheck.checked : true
        },
        editIdx >= 0 ? editIdx : jobs.length
      );
    }

    function renderLivePreview() {
      var editIdx = Number(editIndexInput.value);
      var hasTypedTitle = Boolean(String(titleInput.value || "").trim());
      var targetJob = hasTypedTitle || editIdx >= 0 ? readFormDraftJob() : jobs[previewIndex] || null;
      var targetIdx = editIdx >= 0 ? editIdx : hasTypedTitle ? jobs.length : previewIndex;

      if (!targetJob) {
        careersApi.renderJobList(previewList, [], { idPrefix: "preview-details-" });
        return;
      }

      previewList.textContent = "";
      previewList.appendChild(
        careersApi.buildJobNode(targetJob, targetIdx, {
          idPrefix: "preview-details-",
          expanded: false
        })
      );
    }

    function resetEditorForm() {
      editorForm.reset();
      editIndexInput.value = "-1";
      editorHeading.textContent = "Post New Career Opportunity";
      saveBtn.textContent = "Post Career Opportunity";
      cancelEditBtn.hidden = true;
      codeInput.value = nextCodeFor(jobs);
      appendCodeCheck.checked = true;
      if (activeCheck) activeCheck.checked = true;
      unitInput.value = "Shoonyansh";
      locationInput.value = "Hinjewadi, Pune";
      typeInput.value = "Full-Time";
      emailInput.value = "info@shoonyansh.com";
      accentInput.value = jobs.length % 2 === 1 ? "orange" : "cobalt";
      offersInput.value = DEFAULT_OFFERS.join("\n");
      editorForm.querySelectorAll("[aria-invalid]").forEach(function (el) {
        el.removeAttribute("aria-invalid");
      });
      renderLivePreview();
    }

    function loadJobIntoEditor(idx) {
      var job = jobs[idx];
      if (!job) return;
      editIndexInput.value = String(idx);
      editorHeading.textContent = "Edit Opening #" + job.code;
      saveBtn.textContent = "Save Opening Changes";
      cancelEditBtn.hidden = false;

      var cleanTitle = stripCodeSuffix(job.title, job.code);
      appendCodeCheck.checked = cleanTitle !== job.title;
      titleInput.value = cleanTitle;
      codeInput.value = job.code;
      deptInput.value = job.department;
      unitInput.value = job.unit;
      locationInput.value = job.location;
      typeInput.value = job.type;
      expInput.value = job.experience;
      accentInput.value = job.accent;
      emailInput.value = job.applyEmail;
      chipsInput.value = job.chips.join(", ");
      summaryInput.value = job.summary;
      overviewInput.value = job.overview;
      respInput.value = job.responsibilities.join("\n");
      reqInput.value = job.requirements.join("\n");
      offersInput.value = job.offers.length ? job.offers.join("\n") : DEFAULT_OFFERS.join("\n");
      if (activeCheck) activeCheck.checked = job.active !== false;

      previewIndex = idx;
      renderLivePreview();
      titleInput.focus();
    }

    function renumberSequentialCodes(list) {
      return list.map(function (job, idx) {
        var nextCode = idx + 1 < 10 ? "0" + (idx + 1) : String(idx + 1);
        var stripped = stripCodeSuffix(job.title, job.code);
        var updatedTitle = stripped !== job.title ? stripped + " \u2013 " + nextCode : job.title;
        return careersApi.normalizeJob(
          Object.assign({}, job, { code: nextCode, title: updatedTitle }),
          idx
        );
      });
    }

    function createActionBtn(label, actionName, idx, className) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = className || "btn btn--secondary btn--xs";
      btn.setAttribute("data-queue-action", actionName);
      btn.setAttribute("data-index", String(idx));
      btn.textContent = label;
      return btn;
    }

    function renderWorkspaceState() {
      var countLabel = jobs.length + (jobs.length === 1 ? " Role" : " Roles");
      queueCountBadge.textContent = countLabel;

      queueContainer.textContent = "";
      if (jobs.length === 0) {
        var emptyWrap = document.createElement("div");
        emptyWrap.className = "stack-sm";

        var emptyMsg = document.createElement("p");
        emptyMsg.className = "text-body-sm text-muted";
        emptyMsg.textContent = "No openings stored in Firestore yet. Post a new opening on the left or import the default 2 roles.";
        emptyWrap.appendChild(emptyMsg);

        var seedBtn = document.createElement("button");
        seedBtn.type = "button";
        seedBtn.className = "btn btn--secondary btn--sm";
        seedBtn.id = "btn-seed-defaults";
        seedBtn.textContent = "Import Default 2 Openings to Firebase";
        seedBtn.addEventListener("click", handleSeedDefaults);
        emptyWrap.appendChild(seedBtn);

        queueContainer.appendChild(emptyWrap);
      } else {
        jobs.forEach(function (job, idx) {
          var row = document.createElement("div");
          row.className = "career-queue-item";

          var info = document.createElement("div");
          info.className = "career-queue-item__info";

          var heading = document.createElement("div");
          heading.className = "career-queue-item__title";
          heading.textContent = "#" + job.code + " · " + job.title + (job.active === false ? " (Hidden)" : "");

          var meta = document.createElement("div");
          meta.className = "career-queue-item__meta";
          meta.textContent = [job.department, job.location, job.type, job.experience].filter(Boolean).join(" • ");

          info.appendChild(heading);
          info.appendChild(meta);

          var controls = document.createElement("div");
          controls.className = "career-queue-item__controls";

          if (idx > 0) {
            controls.appendChild(createActionBtn("Up", "up", idx));
          }
          if (idx < jobs.length - 1) {
            controls.appendChild(createActionBtn("Down", "down", idx));
          }
          controls.appendChild(createActionBtn("Edit", "edit", idx));
          controls.appendChild(createActionBtn("Duplicate", "duplicate", idx));
          controls.appendChild(createActionBtn("Delete", "delete", idx, "btn btn--danger-outline btn--xs"));

          row.appendChild(info);
          row.appendChild(controls);
          queueContainer.appendChild(row);
        });
      }

      renderLivePreview();
    }

    function loadJobsFromFirebase() {
      var firebaseApi = getFirebaseApi();
      if (!firebaseApi) return Promise.resolve();

      queueContainer.textContent = "";
      var loadingNote = document.createElement("p");
      loadingNote.className = "text-body-sm text-muted";
      loadingNote.textContent = "Loading career openings from Firebase...";
      queueContainer.appendChild(loadingNote);

      return firebaseApi
        .fetchCareers()
        .then(function (remoteJobs) {
          jobs = careersApi.cloneJobs(remoteJobs);
          if (previewIndex >= jobs.length) previewIndex = 0;
          resetEditorForm();
          renderWorkspaceState();
        })
        .catch(function (err) {
          queueContainer.textContent = "";
          showStudioFeedback(formatFirebaseError(err), true);
        });
    }

    function handleSeedDefaults() {
      var firebaseApi = getFirebaseApi();
      var seedBtn = document.getElementById("btn-seed-defaults");
      if (!firebaseApi) return;

      var defaults = careersApi.getPublishedJobs();
      if (!defaults.length) return;

      if (seedBtn) {
        seedBtn.disabled = true;
        seedBtn.textContent = "Importing...";
      }

      firebaseApi
        .seedDefaultCareers(defaults)
        .then(function () {
          showStudioFeedback("Imported " + defaults.length + " default openings into Firebase Firestore.", false);
          return loadJobsFromFirebase();
        })
        .catch(function (err) {
          if (seedBtn) {
            seedBtn.disabled = false;
            seedBtn.textContent = "Import Default 2 Openings to Firebase";
          }
          showStudioFeedback(formatFirebaseError(err), true);
        });
    }

    if (authToggleBtn && authInput) {
      authToggleBtn.addEventListener("click", function () {
        var isHidden = authInput.type === "password";
        authInput.type = isHidden ? "text" : "password";
        authToggleBtn.textContent = isHidden ? "Hide" : "Show";
        authToggleBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
      });
    }

    authForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var firebaseApi = getFirebaseApi();
      if (!firebaseApi) {
        showAuthStatus("Firebase SDK could not load. Serve this site over HTTP/HTTPS (e.g., npx serve . or live domain) rather than file://.", true);
        return;
      }

      var email = emailAuthInput ? emailAuthInput.value.trim() : "";
      var password = authInput ? authInput.value : "";
      if (!email || !password) {
        showAuthStatus("Enter both HR email and password.", true);
        return;
      }

      if (authSignInBtn) {
        authSignInBtn.disabled = true;
        authSignInBtn.textContent = "Signing In...";
      }

      firebaseApi
        .signInHr(email, password)
        .then(function () {
          authStatus.hidden = true;
          if (authInput) authInput.value = "";
        })
        .catch(function (err) {
          showAuthStatus(formatFirebaseError(err), true);
        })
        .finally(function () {
          if (authSignInBtn) {
            authSignInBtn.disabled = false;
            authSignInBtn.textContent = "Sign In to Career Manager";
          }
        });
    });

    if (signOutBtn) {
      signOutBtn.addEventListener("click", function () {
        var firebaseApi = getFirebaseApi();
        if (firebaseApi) {
          firebaseApi.signOutHr();
        }
      });
    }

    editorForm.addEventListener("input", renderLivePreview);
    editorForm.addEventListener("change", renderLivePreview);

    editorForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (isBusy) return;

      var firebaseApi = getFirebaseApi();
      if (!firebaseApi) {
        showStudioFeedback("Firebase connection unavailable.", true);
        return;
      }

      var requiredFields = editorForm.querySelectorAll("[required]");
      var firstInvalid = null;

      requiredFields.forEach(function (field) {
        var valid = field.value.trim().length > 0 && field.checkValidity();
        field.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        showStudioFeedback("Please complete all required fields highlighted in red.", true);
        firstInvalid.focus();
        return;
      }

      var newJob = readFormDraftJob();
      var editIdx = Number(editIndexInput.value);
      var isEditing = editIdx >= 0 && editIdx < jobs.length && jobs[editIdx] && jobs[editIdx]._docId;

      setBusy(true, isEditing ? "Saving..." : "Publishing...");

      var writePromise = isEditing
        ? firebaseApi.updateCareer(jobs[editIdx]._docId, newJob, editIdx)
        : firebaseApi.createCareer(newJob, jobs.length);

      writePromise
        .then(function () {
          previewIndex = isEditing ? editIdx : jobs.length;
          showStudioFeedback(
            isEditing
              ? "Updated \"" + newJob.title + "\" in Firebase live database."
              : "Published \"" + newJob.title + "\" to Firebase live database.",
            false
          );
          return loadJobsFromFirebase();
        })
        .catch(function (err) {
          showStudioFeedback(formatFirebaseError(err), true);
        })
        .finally(function () {
          setBusy(false);
        });
    });

    queueContainer.addEventListener("click", function (event) {
      if (isBusy) return;
      var btn = event.target && event.target.closest ? event.target.closest("[data-queue-action]") : null;
      if (!btn) return;

      var firebaseApi = getFirebaseApi();
      if (!firebaseApi) return;

      var action = btn.getAttribute("data-queue-action");
      var idx = Number(btn.getAttribute("data-index"));
      if (isNaN(idx) || idx < 0 || idx >= jobs.length) return;

      if (action === "edit") {
        loadJobIntoEditor(idx);
        return;
      }

      if (action === "up" || action === "down") {
        var delta = action === "up" ? -1 : 1;
        var swapIdx = idx + delta;
        if (swapIdx < 0 || swapIdx >= jobs.length) return;
        var movedList = jobs.slice();
        var tmpJob = movedList[swapIdx];
        movedList[swapIdx] = movedList[idx];
        movedList[idx] = tmpJob;
        var reorderedList = renumberSequentialCodes(movedList);
        setBusy(true, "Reordering...");
        firebaseApi
          .syncCareersOrder(reorderedList)
          .then(function () {
            showStudioFeedback("Updated opening order in Firebase.", false);
            return loadJobsFromFirebase();
          })
          .catch(function (err) {
            showStudioFeedback(formatFirebaseError(err), true);
          })
          .finally(function () {
            setBusy(false);
          });
        return;
      }

      if (action === "duplicate") {
        var clone = Object.assign({}, jobs[idx]);
        var nextNum = nextCodeFor(jobs);
        delete clone._docId;
        clone.code = nextNum;
        clone.title = stripCodeSuffix(clone.title, jobs[idx].code) + " (Copy) \u2013 " + nextNum;
        setBusy(true, "Duplicating...");
        firebaseApi
          .createCareer(clone, jobs.length)
          .then(function () {
            showStudioFeedback("Duplicated opening in Firebase. You can customize it in the editor.", false);
            return loadJobsFromFirebase().then(function () {
              if (jobs.length > 0) {
                loadJobIntoEditor(jobs.length - 1);
              }
            });
          })
          .catch(function (err) {
            showStudioFeedback(formatFirebaseError(err), true);
          })
          .finally(function () {
            setBusy(false);
          });
        return;
      }

      if (action === "delete") {
        var removed = jobs[idx];
        var remaining = renumberSequentialCodes(
          jobs.filter(function (_, itemIdx) {
            return itemIdx !== idx;
          })
        );
        previewIndex = 0;
        setBusy(true, "Deleting...");
        firebaseApi
          .deleteCareerAndSync(removed._docId, remaining)
          .then(function () {
            showStudioFeedback("Deleted \"" + removed.title + "\" from Firebase.", false);
            return loadJobsFromFirebase();
          })
          .catch(function (err) {
            showStudioFeedback(formatFirebaseError(err), true);
          })
          .finally(function () {
            setBusy(false);
          });
      }
    });

    if (newRoleBtn) {
      newRoleBtn.addEventListener("click", function () {
        resetEditorForm();
        showStudioFeedback("Cleared form for a new career opportunity.", false);
      });
    }

    if (cancelEditBtn) {
      cancelEditBtn.addEventListener("click", resetEditorForm);
    }

    function attachAuthWatcher(firebaseApi) {
      firebaseApi.subscribeAuth(function (user) {
        var signedIn = Boolean(user);
        authGate.hidden = signedIn;
        workspace.hidden = !signedIn;
        if (signOutBtn) signOutBtn.hidden = !signedIn;

        if (signedIn) {
          loadJobsFromFirebase();
        }
      });
    }

    if (window.location && window.location.protocol === "file:") {
      showAuthStatus("Open this HR portal via http://localhost (npx serve .) or your deployed site — browser security blocks ES module Firebase scripts over file://.", true);
    }

    if (getFirebaseApi()) {
      attachAuthWatcher(getFirebaseApi());
    } else {
      window.addEventListener(
        "shoonyansh:firebase-ready",
        function (event) {
          attachAuthWatcher(event.detail || getFirebaseApi());
        },
        { once: true }
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAdminStudio);
  } else {
    initAdminStudio();
  }
})();

/* Practice records live in the shared browser database. Dataset membership is independent of attempts. */
(() => {
  "use strict";
  const problems = window.PlacementProblems || [];
  const bySlug = new Map(problems.map((p) => [p.slug, p]));
  const topics = [
    ...new Set(
      problems
        .filter((p) => ["A", "B"].includes(p.category))
        .map((p) => p.topic),
    ),
  ];
  const categoryNames = {
    A: "Both roadmaps",
    B: "NeetCode remaining",
    C: "Interview 150 extras",
    History: "Personal history",
  };
  const statuses = [
    "Not Started",
    "Attempted",
    "Solved",
    "Needs Revision",
    "Mastered",
  ];
  const companyBase =
    "https://github.com/liquidslr/leetcode-company-wise-problems/blob/2b71796266751b4736a7ef180efb6847879166ee/";
  const sources = {
    nc: "https://neetcode.io/practice/practice/neetcode150",
    lc: "https://leetcode.com/studyplan/top-interview-150/",
    profile: "https://leetcode.com/u/spch27/",
  };
  const intervals = [1, 3, 7, 14, 30];
  const filters = {
    search: "",
    topic: "",
    difficulty: "",
    category: "",
    company: "",
    status: "",
    review: "",
    limit: 20,
  };

  function el(tag, value, cls) {
    const n = document.createElement(tag);
    if (value != null) n.textContent = value;
    if (cls) n.className = cls;
    return n;
  }
  function link(label, href) {
    const a = el("a", label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }
  function btn(label, click, cls = "btn") {
    const b = el("button", label, cls);
    b.type = "button";
    b.onclick = click;
    return b;
  }
  function select(items, value) {
    const s = el("select");
    for (const item of items) {
      const [val, label] = Array.isArray(item) ? item : [item, item];
      const o = el("option", label);
      o.value = val;
      s.append(o);
    }
    s.value = value;
    return s;
  }
  function field(name, input) {
    const label = el("label", null, "dsa-label");
    label.append(el("span", name), input);
    return label;
  }
  function input(type, value = "") {
    const i = el("input");
    i.type = type;
    i.value = value;
    return i;
  }
  function area(value, placeholder, required = false) {
    const a = el("textarea");
    a.rows = 2;
    a.maxLength = 4000;
    a.value = value || "";
    a.placeholder = placeholder;
    a.required = required;
    return a;
  }
  function fold(title) {
    const d = el("details", null, "dsa-fold");
    d.append(el("summary", title));
    return d;
  }
  function dateAfter(day, offset) {
    const dt = new Date(day + "T12:00:00Z");
    dt.setUTCDate(dt.getUTCDate() + offset);
    return dt.toISOString().slice(0, 10);
  }
  function historyFor(p, entry = {}) {
    return !!(p.priorDate || entry.imported);
  }
  function statusFor(entry = {}) {
    return entry.status || "Not Started";
  }
  function nextOutcome(old, attempt) {
    const success = attempt.result === "Independent";
    const solid = success && attempt.confidence >= 3;
    const isNewDay = old.attempts?.at(-1)?.date !== attempt.date;
    const reachedDue = !old.revisionDate || attempt.date >= old.revisionDate;
    let step = 0;
    if (solid && old.attempts?.length) {
      step = Number(old.step || 0);
      if (
        isNewDay &&
        reachedDue &&
        old.attempts.at(-1).result === "Independent"
      )
        step = Math.min(step + 1, intervals.length - 1);
    }
    let status = success
      ? "Solved"
      : attempt.result === "Unfinished"
        ? "Attempted"
        : "Needs Revision";
    if (success && !solid) status = "Needs Revision";
    if (solid && step >= 3 && attempt.confidence >= 4) status = "Mastered";
    const scheduled =
      solid && old.revisionDate && !reachedDue
        ? old.revisionDate
        : dateAfter(attempt.date, intervals[step]);
    return { step, status, revisionDate: attempt.override || scheduled };
  }
  const builtinCount = problems.length;
  function loadPersonal(records) {
    // Rebuild this small private extension when a backup is restored or a list is imported.
    for (const item of problems.splice(builtinCount)) bySlug.delete(item.slug);
    for (const [slug, entry] of Object.entries(records)) {
      if (
        !entry.personalTitle ||
        bySlug.has(slug) ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
      )
        continue;
      const item = {
        slug,
        title: entry.personalTitle,
        topic: "Personal collection",
        category: "History",
        difficulty: "Unrated",
        companies: [],
      };
      problems.push(item);
      bySlug.set(slug, item);
    }
  }
  function candidates(ctx) {
    const records = ctx.state.dsa || {},
      today = ctx.date();
    const stageCounts = Object.values(records).filter(
      (r) => r?.attempts?.length,
    ).length;
    const rotation = stageCounts % 5;
    const lane = rotation === 3 ? "B" : rotation === 4 ? "C" : "A";
    const currentWeekDay = Math.floor(
      Date.parse(today + "T00:00:00Z") / 86400000,
    );
    return problems
      .map((p, i) => {
        const entry = records[p.slug] || {};
        const done = (entry.attempts || []).some((a) => a.date === today);
        const due = entry.revisionDate || "";
        const weakness = entry.attempts?.length
          ? Math.max(0, 5 - (entry.confidence || 3))
          : 0;
        const prior = historyFor(p, entry);
        const stage = topics.indexOf(p.topic);
        const detail =
          (due && due <= today
            ? "Scheduled revision"
            : prior
              ? "Previously accepted"
              : categoryNames[p.category]) +
          " · " +
          p.difficulty;
        let priority =
          (p.category === lane ? 30 : 10) + (p.difficulty === "Medium" ? 6 : 0);
        if (prior && rotation === 0) priority += 8;
        if (due && due <= today) priority += 100 + weakness;
        if (p.category === "History") priority -= 12;
        return {
          id: "dsa:" + p.slug,
          title: p.title,
          detail,
          category: "dsa",
          route: "dsa",
          ref: p.slug,
          weakness,
          due,
          stage: Math.max(stage, 0),
          priority,
          done,
          order:
            (i - (currentWeekDay % problems.length) + problems.length) %
            problems.length,
          next: !!(due && due > today),
        };
      })
      .filter((x) => !x.done && !x.next)
      .sort(
        (a, b) =>
          b.priority - a.priority ||
          a.due.localeCompare(b.due) ||
          a.order - b.order,
      );
  }
  function style() {
    if (document.getElementById("dsa-components-style")) return;
    const css = el("style");
    css.id = "dsa-components-style";
    css.textContent = `
      .dsa-module {max-width:58rem;width:100%;min-width:0}
      .dsa-module > * + * {margin-top:1rem}
      .dsa-module .dsa-grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.85rem}
      .dsa-module .dsa-label {display:grid;gap:.4rem;font-size:.9rem;min-width:0}
      .dsa-module :is(input,select,textarea){width:100%;max-width:100%;min-width:0;font:inherit}
      .dsa-module textarea{resize:vertical}
      .dsa-module .dsa-fold{padding:.75rem 0}
      .dsa-module summary{cursor:pointer;padding:.55rem 0;font-weight:600}
      .dsa-module details[open] > summary{margin-bottom:.6rem}
      .dsa-module .dsa-problem{display:flex;align-items:center;justify-content:space-between;gap:1rem;text-align:left;width:100%;padding:.85rem .3rem;border:0;border-bottom:1px solid #727b813f;border-radius:0;background:transparent;color:inherit;cursor:pointer}
      .dsa-module .dsa-problem:hover{background:#757d8312}
      .dsa-module .dsa-problem strong,.dsa-module .dsa-problem small{display:block}
      .dsa-module .dsa-problem small{font-size:.84rem;margin-top:.2rem;opacity:.75}
      .dsa-module .dsa-meta{display:flex;gap:.4rem 1rem;align-items:center;flex-wrap:wrap}
      .dsa-module .dsa-stat{font-size:.9rem;opacity:.83}
      .dsa-module :is(.dsa-meta,.dsa-grid,.dsa-fold) + *{margin-top:.8rem}
      .dsa-module .dsa-linkbar{display:flex;gap:.5rem 1rem;flex-wrap:wrap}
      .dsa-module .dsa-form{display:grid;gap:1rem}
      .dsa-module .dsa-form :is(input,select,textarea){padding:.72rem}
      .dsa-module .dsa-alert{font-size:.95rem}
      .dsa-module .dsa-statbox{display:flex;align-items:center;flex-wrap:wrap;gap:.6rem 1.4rem}
      .dsa-module .dsa-history{border-bottom:1px solid #727b8140;padding:.7rem 0;overflow-wrap:anywhere}
      .dsa-module .dsa-history p{white-space:pre-wrap}
      .dsa-module .dsa-history small{display:block}
      .dsa-module .dsa-inline{display:flex;gap:.65rem;align-items:center;flex-wrap:wrap}
      .dsa-module .dsa-inline a{word-break:break-word}
      .dsa-module .dsa-list-title{margin:0;font-size:1.25rem}
      .dsa-module button,.dsa-module input,.dsa-module select{min-height:44px}
      .dsa-module .dsa-statbox strong{font-size:1.4rem;margin-right:.25rem}
    `;
    document.head.append(css);
  }
  function sourceDetails() {
    const d = fold("How questions were selected");
    d.append(
      el(
        "p",
        "The intersection contains problems on both NeetCode 150 and LeetCode Top Interview 150, matched by problem URL. The other two groups complete those roadmaps. Personal history also includes recent accepts outside the roadmaps.",
      ),
    );
    const links = el("div", null, "dsa-linkbar");
    links.append(
      link("NeetCode 150", sources.nc),
      link("Top Interview 150", sources.lc),
      link("Recent public accepts", sources.profile),
    );
    d.append(
      links,
      el(
        "p",
        "Company labels indicate membership in public, community-compiled company lists. Open an individual problem to inspect its sources. Campus rounds and question frequency are unverified.",
        "muted",
      ),
    );
    return d;
  }
  function importHistory(ctx, refresh) {
    const d = fold("Add more of my solved problems");
    d.append(
      el(
        "p",
        "Paste one solved title, slug or LeetCode problem URL per line. A problem URL also adds a personal entry when it is outside the library. Matching entries gain a prior-accept label. Your practice scores and revision dates come from logged attempts.",
      ),
    );
    const a = area("", "Subsets II\nhttps://leetcode.com/problems/car-fleet/");
    a.maxLength = 60000;
    const msg = el("p", null, "dsa-alert");
    msg.setAttribute("role", "status");
    d.append(
      field("Accepted problems", a),
      btn("Import solved list", async () => {
        const normalize = (val) =>
          val
            .trim()
            .toLowerCase()
            .replace(/^\d+\.\s*/, "")
            .replace(/[^a-z0-9]+/g, "");
        const lookup = new Map();
        for (const p of problems) {
          lookup.set(normalize(p.title), p);
          lookup.set(normalize(p.slug), p);
        }
        let count = 0;
        const missing = [];
        const hits = new Set();
        for (const raw of a.value
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)) {
          const slug = raw.match(/leetcode\.com\/problems\/([a-z0-9-]+)/i)?.[1];
          let p = lookup.get(normalize(slug || raw));
          if (!p && slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            const label = slug
              .split("-")
              .map((word) => word[0].toUpperCase() + word.slice(1))
              .join(" ");
            ctx.state.dsa[slug] = {
              ...ctx.state.dsa[slug],
              personalTitle: label,
            };
            loadPersonal(ctx.state.dsa);
            p = bySlug.get(slug);
          }
          if (!p) {
            missing.push(raw);
            continue;
          }
          hits.add(p.slug);
        }
        for (const slug of hits) {
          const entry = ctx.state.dsa[slug] || {};
          if (!entry.imported && !bySlug.get(slug).priorDate) {
            ctx.state.dsa[slug] = { ...entry, imported: true };
            count++;
          }
        }
        await ctx.save();
        refresh();
        msg.textContent =
          hits.size || missing.length
            ? count +
              " prior accepts added. " +
              hits.size +
              " matched." +
              (missing.length
                ? " Outside this bank: " +
                  missing.slice(0, 5).join(", ") +
                  (missing.length > 5
                    ? " and " + (missing.length - 5) + " more."
                    : ".")
                : "")
            : "Paste at least one title or problem link.";
      }),
      msg,
    );
    return d;
  }
  function library(panel, ctx) {
    const records = ctx.state.dsa,
      main = el("section", null, "panel");
    const search = input("search", filters.search);
    search.placeholder = "Search problems or topics";
    main.append(
      el("h2", "Practice library", "dsa-list-title"),
      field("Search", search),
    );
    const more = fold("Filters"),
      grid = el("div", null, "dsa-grid");
    more.append(grid);
    main.append(more);
    const kinds = Object.entries(categoryNames);
    const items = [
      [
        "topic",
        "Topic",
        "All topics",
        [...new Set(problems.map((p) => p.topic))],
      ],
      [
        "difficulty",
        "Difficulty",
        "All difficulties",
        ["Easy", "Medium", "Hard"],
      ],
      ["category", "Roadmap", "All roadmaps", kinds],
      [
        "company",
        "Community company list",
        "All companies",
        [...new Set(problems.flatMap((p) => p.companies))].sort(),
      ],
      ["status", "Practice status", "Any status", statuses],
      [
        "review",
        "Revision",
        "All problems",
        [
          ["due", "Due now"],
          ["prior", "Previously accepted"],
        ],
      ],
    ];
    const controls = {};
    for (const [key, title, all, opts] of items) {
      const s = select([["", all], ...opts], filters[key]);
      controls[key] = s;
      s.onchange = () => {
        filters[key] = s.value;
        filters.limit = 20;
        refresh();
      };
      grid.append(field(title, s));
    }
    const reset = btn("Reset filters", () => {
      for (const key of Object.keys(controls)) {
        filters[key] = "";
        controls[key].value = "";
      }
      filters.search = "";
      search.value = "";
      filters.limit = 20;
      refresh();
    });
    more.append(reset);
    search.oninput = () => {
      filters.search = search.value;
      filters.limit = 20;
      refresh();
    };
    const count = el("p", null, "dsa-stat");
    count.setAttribute("aria-live", "polite");
    const list = el("div"),
      footer = el("div");
    main.append(count, list, footer);
    panel.append(main, importHistory(ctx, refresh), sourceDetails());
    function refresh() {
      const today = ctx.date(),
        q = filters.search.trim().toLowerCase();
      const found = problems
        .filter((p) => {
          const entry = records[p.slug] || {};
          return (
            (!q ||
              (p.title + " " + p.slug + " " + p.topic)
                .toLowerCase()
                .includes(q)) &&
            ["topic", "difficulty", "category"].every(
              (k) => !filters[k] || p[k] === filters[k],
            ) &&
            (!filters.company || p.companies.includes(filters.company)) &&
            (!filters.status || filters.status === statusFor(entry)) &&
            (filters.review !== "due" ||
              (entry.revisionDate && entry.revisionDate <= today)) &&
            (filters.review !== "prior" || historyFor(p, entry))
          );
        })
        .sort((a, b) => a.category.localeCompare(b.category));
      count.textContent = found.length + " matching problems";
      list.replaceChildren();
      footer.replaceChildren();
      if (!found.length)
        list.append(el("p", "Try a broader filter or a shorter search."));
      for (const p of found.slice(0, filters.limit)) {
        const entry = records[p.slug] || {},
          row = btn("", () => ctx.go("dsa", p.slug), "dsa-problem");
        const text = el("div");
        text.append(
          el("strong", p.title),
          el(
            "small",
            p.topic +
              " · " +
              p.difficulty +
              (historyFor(p, entry) ? " · Prior accept" : ""),
          ),
        );
        const info = el(
          "small",
          entry.revisionDate && entry.revisionDate <= today
            ? "Due"
            : entry.status || categoryNames[p.category],
        );
        row.append(text, info);
        list.append(row);
      }
      if (found.length > filters.limit)
        footer.append(
          btn("Show more problems", () => {
            filters.limit += 20;
            refresh();
          }),
        );
    }
    refresh();
  }
  function problemDetails(panel, ctx, p) {
    const entry = ctx.state.dsa[p.slug] || {},
      logs = entry.attempts || [];
    panel.append(btn("Practice library", () => ctx.go("dsa")));
    const summary = el("section", null, "panel");
    summary.append(
      el("h2", p.title),
      el(
        "p",
        p.topic + " · " + p.difficulty + " · " + categoryNames[p.category],
        "muted",
      ),
    );
    const c = el("div", null, "dsa-meta");
    c.append(
      el("span", statusFor(entry)),
      el(
        "span",
        logs.length + " logged attempt" + (logs.length === 1 ? "" : "s"),
      ),
    );
    if (historyFor(p, entry))
      c.append(
        el("span", "Prior accept" + (p.priorDate ? " · " + p.priorDate : "")),
      );
    if (entry.revisionDate)
      c.append(el("span", "Next revision · " + entry.revisionDate));
    summary.append(
      c,
      link(
        "Open problem on LeetCode",
        "https://leetcode.com/problems/" + p.slug + "/",
      ),
    );
    const d = fold("Sources and company lists"),
      src = el("div", null, "dsa-linkbar");
    if (["A", "B"].includes(p.category))
      src.append(link("NeetCode 150", sources.nc));
    if (["A", "C"].includes(p.category))
      src.append(link("Top Interview 150", sources.lc));
    if (p.priorDate)
      src.append(link("spch27 public activity", sources.profile));
    d.append(
      src,
      el(
        "p",
        p.companies.length
          ? "Community datasets listing this problem, checked December 2026."
          : "No associated company list in this snapshot.",
        "muted",
      ),
    );
    const companyLinks = el("div", null, "dsa-linkbar");
    for (const name of p.companies)
      companyLinks.append(
        link(name, companyBase + encodeURIComponent(name) + "/5.%20All.csv"),
      );
    d.append(companyLinks);
    summary.append(d);
    panel.append(summary);

    const form = el("form", null, "panel dsa-form");
    form.append(
      el(
        "h3",
        logs.length || historyFor(p, entry)
          ? "Log a re-solve"
          : "Log an attempt",
      ),
    );
    const process = fold("Practice method");
    process.append(
      el(
        "p",
        "Restate the problem and constraints. Trace a brute-force approach, identify the pattern, then derive and implement an optimized solution independently. Check complexity, test edge cases, and record what you learned.",
      ),
    );
    form.append(process);
    const grid = el("div", null, "dsa-grid");
    const when = input("date", ctx.date());
    when.required = true;
    when.max = ctx.date();
    when.min = logs.at(-1)?.date || "2000-01-01";
    const mins = input("number");
    mins.required = true;
    mins.min = 1;
    mins.max = 1440;
    mins.placeholder = "e.g. 25";
    const result = select(
      [
        ["", "Choose a result"],
        "Independent",
        "Used a hint",
        "Read solution",
        "Unfinished",
      ],
      "",
    );
    result.required = true;
    const confidence = select(
      [
        ["", "Choose confidence"],
        ["1", "1 · Cannot explain yet"],
        ["2", "2 · Needed guidance"],
        ["3", "3 · Can explain"],
        ["4", "4 · Can re-derive"],
        ["5", "5 · Can teach it"],
      ],
      "",
    );
    confidence.required = true;
    grid.append(
      field("Attempt date", when),
      field("Minutes spent", mins),
      field("Result", result),
      field("Confidence", confidence),
    );
    form.append(grid);
    const approach = area(
      "",
      "What unlocked the problem, or where did you get stuck?",
      true,
    );
    form.append(field("Approach or sticking point", approach));
    const optional = fold("Complexity, notes and next revision"),
      optionalGrid = el("div", null, "dsa-grid");
    const time = input("text"),
      space = input("text"),
      notes = area(entry.notes, "An edge case or reminder for next time");
    time.placeholder = "e.g. O(n log n)";
    space.placeholder = "e.g. O(n)";
    time.maxLength = 150;
    space.maxLength = 150;
    const override = input("date");
    override.min = dateAfter(when.value, 1);
    when.oninput = () => {
      override.min = when.value ? dateAfter(when.value, 1) : "";
    };
    optionalGrid.append(
      field("Time complexity", time),
      field("Space complexity", space),
    );
    optional.append(
      optionalGrid,
      field("Personal notes", notes),
      field("Custom revision date (optional)", override),
      el(
        "small",
        "Automatic intervals progress through 1, 3, 7, 14 and 30 days after independent recalls. Hinted and unfinished attempts return in one day.",
      ),
    );
    form.append(optional);
    const submit = el("button", "Save attempt", "btn primary");
    submit.type = "submit";
    form.append(submit);
    form.onsubmit = async (ev) => {
      ev.preventDefault();
      if (submit.disabled || !form.reportValidity()) return;
      if (!approach.value.trim()) {
        approach.setCustomValidity("Add your approach or sticking point.");
        approach.reportValidity();
        approach.setCustomValidity("");
        return;
      }
      const at = {
        id:
          crypto.randomUUID?.() ||
          Date.now() + "-" + Math.random().toString(36).slice(2),
        date: when.value,
        minutes: Number(mins.value),
        result: result.value,
        confidence: Number(confidence.value),
        approach: approach.value.trim(),
        timeComplexity: time.value.trim(),
        spaceComplexity: space.value.trim(),
        notes: notes.value.trim(),
        override: override.value,
      };
      const latest = ctx.state.dsa[p.slug] || {},
        prev = latest.attempts || [];
      if (prev.length && prev.at(-1).date > at.date) {
        when.min = prev.at(-1).date;
        when.reportValidity();
        return;
      }
      const next = nextOutcome(latest, at);
      submit.disabled = true;
      ctx.state.dsa[p.slug] = {
        ...latest,
        ...next,
        confidence: at.confidence,
        notes: at.notes,
        attempts: [...prev, at],
      };
      const kind =
        at.result === "Independent"
          ? prev.some((a) => a.result === "Independent") ||
            historyFor(p, latest)
            ? "revision"
            : "solve"
          : "attempt";
      await ctx.record({
        id: at.id,
        date: at.date,
        category: "dsa",
        title: p.title,
        minutes: at.minutes,
        kind,
        confidence: at.confidence,
        ref: p.slug,
      });
      ctx.render();
    };
    panel.append(form);
    if (logs.length) {
      const h = el("section", null, "panel");
      h.append(el("h3", "Attempt history"));
      for (const at of [...logs].reverse()) {
        const row = el("article", null, "dsa-history");
        row.append(
          el("strong", at.result + " · " + at.date),
          el("small", at.minutes + " min · Confidence " + at.confidence + "/5"),
          el("p", at.approach),
        );
        if (at.timeComplexity || at.spaceComplexity)
          row.append(
            el(
              "small",
              "Time " +
                (at.timeComplexity || "—") +
                " · Space " +
                (at.spaceComplexity || "—"),
            ),
          );
        if (at.notes) row.append(el("p", at.notes));
        h.append(row);
      }
      panel.append(h);
    }
  }
  function render(root, ctx) {
    style();
    ctx.state.dsa ||= {};
    const panel = el("div", null, "dsa-module");
    root.replaceChildren(panel);
    if (ctx.ref && bySlug.has(ctx.ref))
      problemDetails(panel, ctx, bySlug.get(ctx.ref));
    else library(panel, ctx);
  }
  window.DSA = {
    problems,
    topics,
    render,
    candidates,
    nextOutcome,
    statusFor,
    loadPersonal,
  };
})();

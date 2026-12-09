(() => {
  "use strict";
  const routes = {
    today: "Today",
    roadmap: "Roadmap",
    dsa: "DSA practice",
    design: "System design",
    core: "Core CS",
    dev: "Development",
    interview: "Resume & interviews",
    revision: "Revision",
    progress: "Progress",
    manual: "Field Manual",
    settings: "Settings",
  };
  const descriptions = {
    roadmap: "Choose a path and practise the next skill.",
    dsa: "Solve, explain and revisit your coding problems.",
    design: "Build a design you can implement and defend.",
    core: "Recall the concept before opening your notes.",
    dev: "Practise React and FastAPI through small builds.",
    interview: "Rehearse with your own projects and evidence.",
    revision: "Return to work that is ready for another attempt.",
    progress: "Your practice record and weekly review.",
    manual: "Your strategy, study rules and lesson library.",
    settings: "Study defaults and device backups.",
  };
  const icons = {
    today: "M3 9l9-6 9 6v11H3z M9 20v-7h6v7",
    roadmap: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16",
    dsa: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16",
    design: "M4 4h6v6H4z M14 14h6v6h-6z M4 14h6v6H4z M7 10v4m0-2h10v2",
    core: "M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z M12 7v14",
    dev: "M3 4h18v16H3z M3 8h18m-15 5 2 2-2 2m5 0h5",
    interview: "M3 4h18v13H9l-5 4v-4H3z M7 9h10m-10 4h6",
    revision: "M3 11a9 9 0 1 1 2 7M3 4v7h7m2-5v6l4 2",
    progress: "M4 3v17h17 M8 16v-4m5 4V8m5 8V5",
    manual: "M5 3h14v18H6a2 2 0 0 1-2-2V5z M8 3v14m-3 0h14",
    settings: "M3 7h4m4 0h10M3 17h10m4 0h4 M7 4v6m10 4v6",
    menu: "M3 6h18M3 12h18M3 18h18",
    time: "M12 2a10 10 0 1 0 .1 0M12 6v6l4 2",
    edit: "M4 20l4-1L20 7l-3-3L5 16z",
    check: "M5 12l4 4L19 6",
  };
  const $ = (s) => document.querySelector(s);
  function el(tag, txt, cls) {
    const n = document.createElement(tag);
    if (txt != null) n.textContent = txt;
    if (cls) n.className = cls;
    return n;
  }
  function icon(name) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
      path = document.createElementNS(n.namespaceURI, "path");
    n.setAttribute("viewBox", "0 0 24 24");
    n.setAttribute("class", "icon");
    n.setAttribute("aria-hidden", "true");
    path.setAttribute("d", icons[name] || icons.core);
    n.append(path);
    return n;
  }
  function div(cls, ...children) {
    const n = el("div", null, cls);
    n.append(...children.filter(Boolean));
    return n;
  }
  function btn(label, fn, cls = "btn") {
    const n = el("button", label, cls);
    n.type = "button";
    n.onclick = fn;
    return n;
  }
  function link(label, url, cls) {
    const n = el("a", label, cls);
    n.href = url;
    return n;
  }
  function field(label, control) {
    const l = el("label", label);
    l.append(control);
    return l;
  }
  function input(type, value, min, max) {
    const n = el("input");
    n.type = type;
    n.value = value ?? "";
    if (min != null) n.min = min;
    if (max != null) n.max = max;
    return n;
  }
  function select(options, value) {
    const n = el("select");
    options.forEach(([key, label]) => {
      const o = el("option", label);
      o.value = key;
      n.append(o);
    });
    n.value = value;
    return n;
  }
  function date(d = new Date()) {
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function shift(key, num) {
    const d = new Date(key + "T12:00:00");
    d.setDate(d.getDate() + num);
    return date(d);
  }
  function weekStart(key) {
    return shift(key, -((new Date(key + "T12:00:00").getDay() + 6) % 7));
  }
  const pretty = (
    key,
    opt = { weekday: "long", month: "long", day: "numeric" },
  ) => new Date(key + "T12:00:00").toLocaleDateString(undefined, opt);
  let state,
    route = "today",
    ref = "",
    timer,
    writeError = false;
  const ctx = {
    get state() {
      return state;
    },
    date,
    save,
    record,
    go,
    render,
    el,
    get ref() {
      return ref;
    },
    get route() {
      return route;
    },
  };
  function toast(msg, sticky = false) {
    clearTimeout(timer);
    $("#message").textContent = msg;
    if (!sticky)
      timer = setTimeout(() => {
        if (!writeError) $("#message").textContent = "";
      }, 3500);
  }
  function save() {
    return StudioDB.save(state).catch((e) => {
      writeError = true;
      toast(e.message, true);
      return false;
    });
  }
  function all(key = date()) {
    const planningContext = { state, date: () => key };
    return [
      ...DSA.candidates(planningContext),
      ...Learning.candidates(planningContext),
      ...Interview.candidates(planningContext),
    ].filter((x) => x && x.title && x.ref);
  }
  function go(r, v = "") {
    const hash = "#/" + r + (v ? "/" + encodeURIComponent(v) : "");
    if (location.hash === hash) render();
    else location.hash = hash;
  }
  function record(data) {
    if (state.activity.some((e) => e.id === data.id)) return save();
    const key = date(),
      entry = {
        ...data,
        id: String(data.id || crypto.randomUUID()),
        date: data.date || key,
        minutes: Math.max(0, Number(data.minutes) || 0),
      };
    state.activity.push(entry);
    const plan = state.days[entry.date];
    const task = plan?.tasks.find(
      (t) =>
        !t.done && t.ref === String(entry.ref) && t.category === entry.category,
    );
    if (task) task.done = entry.id;
    const done = plan?.tasks.length && plan.tasks.every((t) => t.done);
    const pending = save();
    toast(
      done
        ? "Daily plan complete. Your practice is saved."
        : "Practice recorded.",
    );
    return pending;
  }
  function eligible(c) {
    return (
      state.manual.subjects.includes(c.category) &&
      (!["design", "core", "dev"].includes(c.category) ||
        Number(c.stage || 1) <= state.manual.stage)
    );
  }
  function makePlan(key, minutes) {
    if (minutes === 0) return { tasks: [], minutes, breaks: 0, rest: true };
    const events = state.activity.filter((e) => e.date <= key),
      monday = weekStart(key),
      week = events.filter((e) => e.date >= monday);
    const doneRefs = new Set(
      events.filter((e) => e.date === key).map((e) => e.category + "|" + e.ref),
    );
    const pool = all(key).filter(
      (c) => eligible(c) && !doneRefs.has(c.category + "|" + c.ref),
    );
    const chosen = [],
      count = minutes <= 24 ? 1 : minutes < 75 ? 2 : 3;
    const since = shift(key, -2),
      prev = state.days[shift(key, -1)];
    const recent = events.filter((e) => e.date >= since);
    function weight(c) {
      const due = c.due && c.due <= key,
        previous = recent.filter((e) => e.category === c.category).length;
      const categoryGoal =
        c.category === "interview" &&
        week.filter((e) => e.kind === "mock").length < state.manual.weeklyMocks;
      const similarMock = recent.findLast(
        (e) =>
          e.kind === "mock" &&
          Number.isFinite(e.score) &&
          e.score < 65 &&
          e.ref === c.category,
      );
      return (
        (state.manual.pin === c.category + "|" + c.ref ? 120 : 0) +
        (due ? 65 : 0) +
        Math.min(5, Number(c.weakness) || 0) * 5 +
        (state.manual.focus === c.category ? 20 : 0) +
        (c.category === "dsa" ? 16 : 0) +
        (categoryGoal ? 4 : 0) +
        (similarMock ? 10 : 0) -
        previous * 5 +
        (prev?.tasks.some(
          (t) => !t.done && t.ref === c.ref && t.category === c.category,
        )
          ? -3
          : 0)
      );
    }
    const weekday = new Date(key + "T12:00:00").getDay(),
      rotation = [
        "interview",
        "dsa",
        "core",
        "design",
        "interview",
        "design",
        "dev",
      ];
    pool.sort(
      (a, b) =>
        weight(b) +
        (b.category === rotation[weekday] ? 8 : 0) -
        (weight(a) + (a.category === rotation[weekday] ? 8 : 0)),
    );
    for (const c of pool) {
      if (chosen.some((t) => t.category === c.category)) continue;
      chosen.push({ ...c, done: false });
      if (chosen.length === count) break;
    }
    const breaks = Math.min(chosen.length - 1, Math.floor(minutes / 40)) * 5;
    const productive = minutes - Math.max(0, breaks);
    const weights = chosen.map((c) =>
      c.category === "interview" ? 1 : c.category === "dsa" ? 2.5 : 2,
    );
    const sum = weights.reduce((a, b) => a + b, 0);
    let left = productive;
    chosen.forEach((t, i) => {
      t.minutes =
        i === chosen.length - 1
          ? left
          : Math.max(1, Math.floor((productive * weights[i]) / sum));
      left -= t.minutes;
    });
    return { minutes, tasks: chosen, breaks: Math.max(0, breaks), rest: false };
  }
  function planFor(key) {
    return state.days[key] ?? makePlan(key, state.settings.minutes);
  }
  function dayPlan() {
    const k = date();
    if (!state.days[k]) {
      state.days[k] = planFor(k);
      save();
    }
    return state.days[k];
  }
  function replan(minutes) {
    const k = date(),
      old = state.days[k],
      finished = old?.tasks.filter((t) => t.done) || [],
      used = finished.reduce(
        (s, t) =>
          s +
          (state.activity.find((e) => e.id === t.done)?.minutes ?? t.minutes),
        0,
      );
    const plan = makePlan(k, Math.max(0, minutes - used));
    const remaining = plan.tasks
      .filter(
        (n) =>
          !finished.some((t) => t.category === n.category && t.ref === n.ref),
      )
      .slice(0, 3 - finished.length);
    state.days[k] = {
      ...old,
      ...plan,
      breaks: remaining.length ? plan.breaks : 0,
      minutes,
      tasks: [...finished, ...remaining],
      rest: minutes === 0 && !finished.length,
    };
    save();
    render();
  }
  function heading(title, subtitle, kicker) {
    const block = div("");
    if (kicker) block.append(el("div", kicker, "kicker"));
    block.append(el("h1", title));
    if (subtitle) block.append(el("p", subtitle, "muted"));
    return div("heading", block);
  }
  function panel(title, ...nodes) {
    return div("panel", el("h2", title), ...nodes);
  }
  function openDialog(...nodes) {
    const dlg = $("#editor");
    dlg.querySelector(".dialog-body").replaceChildren(
      div(
        "stack",
        ...nodes,
        btn("Close", () => dlg.close()),
      ),
    );
    dlg.showModal();
  }
  function navAnchor(id) {
    const a = link("", "#/" + id, "nav-link" + (id === route ? " active" : ""));
    a.append(icon(id), el("span", routes[id]));
    if (id === route) a.setAttribute("aria-current", "page");
    a.onclick = () => $("#menu").close();
    return a;
  }
  function brand(cls = "") {
    const a = link("", "#/today", "brand " + cls);
    const img = el("img");
    img.src = "mark.svg";
    img.alt = "";
    a.append(img, el("span", "Placement Studio"));
    return a;
  }
  function nav() {
    const nav = el("nav");
    [
      ["Workspace", ["today", "roadmap", "dsa", "revision"]],
      ["Study", ["design", "core", "dev", "interview"]],
      ["Personal", ["progress", "manual", "settings"]],
    ].forEach(([title, ids]) =>
      nav.append(el("div", title, "nav-section"), ...ids.map(navAnchor)),
    );
    return nav;
  }
  function chrome() {
    $("#rail").replaceChildren(
      brand(),
      nav(),
      div(
        "rail-foot",
        el("b", "Shiva’s workspace"),
        el("div", "Campus placement prep"),
      ),
    );
    $("#all-nav").replaceChildren(nav());
    $("#top").replaceChildren(
      brand("top-brand"),
      div(
        "crumb",
        el("span", "Workspace"),
        el("span", "/"),
        el("strong", routes[route]),
      ),
      el("span", "SP", "avatar"),
    );
    const more = btn("More", () => $("#menu").showModal());
    more.prepend(icon("menu"));
    if (!["today", "dsa", "revision"].includes(route))
      more.className = "active";
    $("#mobile").replaceChildren(
      ...["today", "dsa", "revision"].map(navAnchor),
      more,
    );
  }
  function tune() {
    const plan = dayPlan(),
      n = input("number", plan.minutes, 0, 480),
      presets = div("chips");
    [
      ["Rest", 0],
      ["Light", 45],
      ["Normal", 110],
      ["High focus", 195],
    ].forEach(([l, v]) =>
      presets.append(
        btn(l, () => {
          n.value = v;
        }),
      ),
    );
    openDialog(
      el("h2", "Time for today"),
      el(
        "p",
        "Choose the time available around college. Completed work stays in your plan.",
        "muted",
      ),
      presets,
      field("Available minutes", n),
      btn(
        "Update today",
        () => {
          if (!n.reportValidity() || !n.value) return;
          $("#editor").close();
          replan(+n.value);
        },
        "primary",
      ),
    );
  }
  function ring(n, total) {
    const holder = div("ring");
    holder.setAttribute("role", "img");
    holder.setAttribute(
      "aria-label",
      n + " of " + total + " priorities complete",
    );
    const ns = "http://www.w3.org/2000/svg",
      s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 100 100");
    [false, true].forEach((fill) => {
      const c = document.createElementNS(ns, "circle");
      for (const [k, v] of Object.entries({
        cx: 50,
        cy: 50,
        r: 44,
        class: fill ? "fill" : "track",
      }))
        c.setAttribute(k, v);
      if (fill) {
        c.setAttribute("stroke-dasharray", "276.46");
        c.setAttribute(
          "stroke-dashoffset",
          276.46 * (1 - (total ? n / total : 0)),
        );
        if (!n) c.style.opacity = 0;
      }
      s.append(c);
    });
    holder.append(
      s,
      div("ring-text", el("b", n + "/" + total), el("small", "complete")),
    );
    return holder;
  }
  function weekCard() {
    const k = date(),
      m = weekStart(k),
      w = div("week");
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const key = shift(m, i),
        on = state.activity.some((e) => e.date === key);
      if (on) count++;
      const day = div(
        "day" + (on ? " on" : "") + (key === k ? " current" : ""),
        el("span", pretty(key, { weekday: "short" })),
        el("i"),
      );
      day.title = key + (on ? " • Practised" : "");
      w.append(day);
    }
    return div(
      "week-card",
      el("h2", "This week"),
      w,
      el(
        "small",
        count + " of " + state.manual.weekly + " planned practice days",
      ),
    );
  }
  function taskRow(t) {
    const b = btn("", () => go(t.route, t.ref), "task");
    b.append(
      div("glyph " + t.category, icon(t.done ? "check" : t.category)),
      div(
        "",
        el("small", routes[t.category] || t.category),
        el("strong", t.title),
      ),
      el("span", t.done ? "Done" : t.minutes + " min", "trailing"),
    );
    return b;
  }
  function tomorrowSection(key) {
    const plan = planFor(key);
    const section = el("section", null, "panel tomorrow");
    const title = el("h2", "Tomorrow’s plan");
    title.id = "tomorrow-heading";
    section.setAttribute("aria-labelledby", title.id);
    section.append(
      title,
      el(
        "p",
        pretty(key) +
          " · " +
          (plan.rest ? "Rest day" : plan.minutes + " min planned"),
        "muted",
      ),
    );
    if (plan.tasks.length) {
      const list = el("ol", null, "tomorrow-tasks");
      for (const task of plan.tasks) {
        const item = el("li");
        item.append(
          div("", el("small", routes[task.category]), el("strong", task.title)),
          el("span", task.minutes + " min", "duration"),
        );
        list.append(item);
      }
      section.append(list);
      section.append(
        el(
          "small",
          (plan.breaks ? plan.breaks + " min of breaks included. " : "") +
            "Updates as you practise today.",
        ),
      );
    } else {
      section.append(
        el(
          "p",
          plan.rest
            ? "No practice scheduled."
            : "No eligible tasks for this day.",
        ),
      );
    }
    return section;
  }
  function reflect(plan) {
    const a = el("textarea"),
      b = el("textarea");
    a.value = plan.learning || "";
    b.value = plan.improvement || "";
    openDialog(
      el("h2", "Daily reflection"),
      el(
        "p",
        plan.tasks.filter((t) => t.done).length +
          " completed · " +
          plan.tasks.filter((t) => !t.done).length +
          " open",
        "muted",
      ),
      field("One thing I learned", a),
      field("One improvement for next time", b),
      el(
        "p",
        "Tomorrow’s suggested start: " +
          (planFor(shift(date(), 1)).tasks[0]?.title ||
            "Choose your availability") +
          ".",
        "muted",
      ),
      btn(
        "Save reflection",
        () => {
          plan.learning = a.value;
          plan.improvement = b.value;
          save();
          $("#editor").close();
          toast("Reflection saved.");
        },
        "primary",
      ),
    );
  }
  function today(root) {
    const k = date(),
      plan = dayPlan(),
      complete = plan.tasks.filter((t) => t.done).length,
      next = plan.tasks.find((t) => !t.done),
      h = new Date().getHours();
    root.append(
      heading(
        "Good " +
          (h < 12 ? "morning" : h < 18 ? "afternoon" : "evening") +
          ", Shiva.",
        "",
        pretty(k),
      ),
      div(
        "hero-layout",
        div(
          "hero" + (complete && !next ? " celebrate" : ""),
          div(
            "hero-content",
            el("div", "Daily goal", "kicker"),
            el("h2", plan.rest ? "Rest day" : plan.minutes + " minutes"),
            el(
              "p",
              plan.rest
                ? "Make room for rest."
                : plan.tasks.length +
                    (plan.tasks.length === 1 ? " priority" : " priorities") +
                    (plan.breaks ? " · " + plan.breaks + " min of breaks" : ""),
            ),
            btn("Adjust time", tune, "edit"),
          ),
          ring(complete, plan.tasks.length),
        ),
        weekCard(),
      ),
    );
    if (next) {
      const n = div(
        "next page-section",
        div(
          "",
          el("div", "Next action", "kicker"),
          el("h2", next.title),
          el(
            "p",
            (routes[next.category] || next.category) +
              " · " +
              next.minutes +
              " min",
            "muted",
          ),
        ),
        btn("Start practice", () => go(next.route, next.ref), "primary"),
      );
      root.append(n);
    } else
      root.append(
        div(
          "next page-section",
          div(
            "",
            el(
              "h2",
              plan.rest
                ? "A lighter day is part of the plan."
                : complete
                  ? "Daily plan complete"
                  : "Choose your next topic",
            ),
            el(
              "p",
              complete
                ? "Take a moment to capture what clicked."
                : "You can adjust today’s minutes or explore the roadmap.",
              "muted",
            ),
          ),
          btn(
            complete ? "Reflect" : "Open roadmap",
            () => (complete ? reflect(plan) : go("roadmap")),
            "primary",
          ),
        ),
      );
    if (plan.tasks.length)
      root.append(
        el("h2", "Today’s priorities", "section-title"),
        div("task-list", ...plan.tasks.map(taskRow)),
      );
    if (complete && next)
      root.append(
        btn("Daily reflection", () => reflect(plan), "edit page-section"),
      );
    root.append(tomorrowSection(shift(k, 1)));
  }

  function manual(root) {
    const m = state.manual,
      goal = el("textarea"),
      notes = el("textarea");
    goal.value = m.goal;
    notes.value = m.notes;
    const focus = select(
      [
        ["balanced", "Balanced rotation"],
        ...Object.keys(routes)
          .filter((k) =>
            ["dsa", "design", "core", "dev", "interview"].includes(k),
          )
          .map((k) => [k, routes[k]]),
      ],
      m.focus,
    );
    const stage = select(
      [
        ["1", "1 · Foundations"],
        ["2", "2 · Single-system design"],
        ["3", "3 · Distributed building blocks"],
        ["4", "4 · Design under constraints"],
      ],
      m.stage,
    );
    const weekly = input("number", m.weekly, 1, 7),
      mocks = input("number", m.weeklyMocks, 0, 7);
    const group = div("row"),
      checks = {};
    for (const k of StudioDB.defaults().manual.subjects) {
      const control = input("checkbox", "");
      control.checked = m.subjects.includes(k);
      checks[k] = control;
      const l = el("label", null, "toggle");
      l.append(control, el("span", routes[k]));
      group.append(l);
    }
    const candidates = all(),
      pin = select(
        [
          ["", "Use planner recommendation"],
          ...candidates.map((c) => [c.category + "|" + c.ref, c.title]),
        ],
        m.pin || "",
      );
    const form = el("form", null, "panel stack");
    form.append(
      el("h2", "Preparation strategy"),
      field("Long-term goal", goal),
      div(
        "fields",
        field("Priority track", focus),
        field("Current learning stage", stage),
        field("Practice days per week", weekly),
        field("Mocks per week", mocks),
      ),
      el("h3", "Include in daily plans"),
      group,
      field("Preferred next task", pin),
      field("Personal study notes", notes),
      el(
        "small",
        "The planner uses the selected tracks, stage, weekly targets and preferred task. Your notes stay available for reference.",
      ),
    );
    const commit = el("button", "Save strategy", "primary");
    form.append(commit);
    form.onsubmit = (e) => {
      e.preventDefault();
      const subjects = Object.keys(checks).filter((k) => checks[k].checked);
      if (!subjects.length || !goal.value.trim()) {
        toast("Add a goal and select at least one track.");
        return;
      }
      Object.assign(m, {
        goal: goal.value.trim(),
        notes: notes.value,
        focus: focus.value,
        stage: Number(stage.value),
        stageName: stage.selectedOptions[0].textContent,
        weekly: Math.max(1, +weekly.value),
        weeklyMocks: +mocks.value,
        subjects,
        pin: pin.value,
      });
      if (state.days[date()]) replan(state.days[date()].minutes);
      else save();
      toast("Strategy and daily priorities updated.");
    };
    root.append(form);
    const library = panel(
      "Lesson library",
      el(
        "p",
        "Your original 28 sheets, interactive diagrams, interview questions and mixed quiz.",
        "muted",
      ),
      div(
        "row",
        link("Open Field Manual", "../#/", "btn"),
        link("Pattern matrix", "../#/matrix", "btn"),
        link("Mixed quiz", "../#/drill", "btn"),
      ),
    );
    root.append(
      library,
      panel(
        "Placement references",
        div(
          "row",
          link(
            "JIIT campus tracker",
            "https://jiitplacements.duckdns.org/",
            "sheet-link",
          ),
          link(
            "LeetCode profile",
            "https://leetcode.com/u/spch27/",
            "sheet-link",
          ),
          link(
            "Graduate OA guidance",
            "https://www.amazon.jobs/content/en/how-we-hire/university/sde-oa",
            "sheet-link",
          ),
        ),
      ),
    );
  }
  function reviewQueue() {
    const q = [];
    for (const p of DSA.problems) {
      const entry = state.dsa[p.slug];
      if (entry?.revisionDate)
        q.push({
          date: entry.revisionDate,
          route: "dsa",
          ref: p.slug,
          title: p.title,
          confidence: entry.confidence,
        });
    }
    for (const u of Learning.units) {
      const e = state.learning[u.id];
      if (e?.due)
        q.push({
          date: e.due,
          route: u.category,
          ref: u.id,
          title: e.title || u.title,
          confidence: e.confidence,
        });
    }
    for (const c of Interview.candidates(ctx))
      if (c.due)
        q.push({ date: c.due, route: c.route, ref: c.ref, title: c.title });
    return q.sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.confidence || 3) - (b.confidence || 3),
    );
  }
  function revision(root) {
    const q = reviewQueue(),
      now = date();
    for (const [title, items, empty] of [
      [
        "Ready to revisit",
        q.filter((i) => i.date <= now),
        "You’re up to date. Your next reviews will appear here.",
      ],
      [
        "Coming up",
        q.filter((i) => i.date > now),
        "Log a practice session to schedule your first review.",
      ],
    ]) {
      const p = panel(title);
      if (!items.length) p.append(el("p", empty, "muted"));
      else
        for (const i of items) {
          const b = btn("", () => go(i.route, i.ref), "task");
          b.append(
            div("glyph " + i.route, icon(i.route)),
            div(
              "",
              el("strong", i.title),
              el(
                "small",
                pretty(i.date, { month: "short", day: "numeric" }) +
                  " · " +
                  routes[i.route],
              ),
            ),
          );
          p.append(b);
        }
      root.append(p);
    }
  }
  function progress(root) {
    const k = date(),
      a = state.activity,
      base = weekStart(k),
      w = a.filter((e) => e.date >= base && e.date <= k),
      active = new Set(a.map((e) => e.date)),
      dsa = DSA.problems;
    const solved = (p) =>
        state.dsa[p.slug]?.attempts?.some((v) => v.result === "Independent"),
      nc = dsa.filter((p) => ["A", "B"].includes(p.category)),
      placement = dsa.filter((p) => ["A", "C"].includes(p.category)),
      mocks = state.interview.sessions || [],
      done = nc.filter(solved).length;
    const xp = a.reduce(
      (s, e) =>
        s +
        (e.kind === "study" || e.kind === "attempt"
          ? 3
          : e.kind === "mock" ||
              e.kind === "implementation" ||
              e.kind === "case study"
            ? 16
            : e.kind === "revision"
              ? 12
              : 10),
      0,
    );
    function metrics(data) {
      return div(
        "metrics",
        ...data.map(([v, l]) =>
          div("", el("strong", String(v), "metric"), el("small", l)),
        ),
      );
    }
    root.append(
      panel(
        "This week",
        metrics([
          [
            w.filter((e) => e.kind === "solve").length,
            "New independent solves",
          ],
          [w.filter((e) => e.kind === "revision").length, "Revisions"],
          [
            (w.reduce((s, e) => s + e.minutes, 0) / 60).toFixed(1),
            "Study hours",
          ],
          [
            w.filter((e) => e.kind === "mock" || e.kind === "resume").length,
            "Interviews",
          ],
        ]),
      ),
    );
    const totals = new Map();
    for (const day of active) {
      const start = weekStart(day);
      totals.set(start, (totals.get(start) || 0) + 1);
    }
    let best = 0,
      run = 0,
      previous = null;
    for (const [start, days] of [...totals].sort(([a], [b]) =>
      a.localeCompare(b),
    )) {
      if (days >= state.manual.weekly) {
        run = previous && shift(previous, 7) === start ? run + 1 : 1;
        best = Math.max(best, run);
        previous = start;
      }
    }
    const heat = div("heat");
    for (let i = 55; i >= 0; i--) {
      const d = shift(k, -i),
        n = a.filter((e) => e.date === d).length;
      const cell = el("span", null, n > 1 ? "more" : n ? "on" : "");
      cell.title = d + " · " + n + " entries";
      cell.setAttribute("aria-label", cell.title);
      heat.append(cell);
    }
    root.append(
      panel(
        "Practice days",
        heat,
        el(
          "small",
          "Past eight weeks · " +
            active.size +
            " recorded days overall · Level " +
            (Math.floor(xp / 100) + 1) +
            " · " +
            xp +
            " XP",
        ),
        el(
          "small",
          "Best run at your current weekly goal: " +
            best +
            " week" +
            (best === 1 ? "" : "s"),
        ),
      ),
    );
    const groups = ["dsa", "design", "core", "dev", "interview"];
    const evidence = w.filter(
        (e) => Number.isFinite(e.confidence) && e.kind !== "study",
      ),
      strength = groups
        .map((key) => {
          const es = evidence.filter((e) => e.category === key);
          return {
            key,
            avg: es.length
              ? es.reduce((s, e) => s + e.confidence, 0) / es.length
              : 0,
          };
        })
        .filter((x) => x.avg)
        .sort((a, b) => b.avg - a.avg);
    const weekPanel = panel("Weekly review");
    const rows = [
      ["Design work", w.filter((e) => e.category === "design").length],
      [
        "Core CS recalls or reviews",
        w.filter(
          (e) =>
            e.category === "core" && ["revision", "recall"].includes(e.kind),
        ).length,
      ],
      ["Development exercises", w.filter((e) => e.category === "dev").length],
      [
        "Résumé practice",
        w.filter((e) => e.ref === "resume" || e.ref === "project").length,
      ],
      [
        "Topics practised",
        new Set(w.filter((e) => e.category !== "dsa").map((e) => e.ref)).size,
      ],
      [
        "Latest mock score",
        mocks.filter((s) => s.date >= base).at(-1)?.score ?? "—",
      ],
    ];
    for (const [l, v] of rows)
      weekPanel.append(div("row spread", el("span", l), el("b", String(v))));
    if (strength.length)
      weekPanel.append(
        el(
          "p",
          "Highest self-rated confidence: " +
            routes[strength[0].key] +
            (strength.length > 1
              ? ". Lowest: " + routes[strength.at(-1).key] + "."
              : "."),
          "muted",
        ),
      );
    const recs = reviewQueue()
      .filter((i) => i.date <= shift(k, 7))
      .slice(0, 1)
      .map((i) => "Revisit " + i.title + ".");
    if (mocks.length && mocks.at(-1).improvement)
      recs.push(
        "Rehearse your last interview improvement: " + mocks.at(-1).improvement,
      );
    else recs.push("Practise one 10-minute interview.");
    if (recs.length < 2)
      recs.push(
        "Solve one unseen problem and record the first sticking point.",
      );
    const list = el("ul");
    recs.forEach((t) => list.append(el("li", t)));
    weekPanel.append(el("h3", "Next week"), list);
    root.append(weekPanel);
    root.append(
      panel(
        "Practice and mastery",
        metrics([
          [done + "/150", "NeetCode independent solves"],
          [
            placement.filter(solved).length + "/" + placement.length,
            "Interview 150 independent solves",
          ],
          [
            Object.values(state.dsa).filter((e) => e.status === "Mastered")
              .length,
            "Mastered in spaced practice",
          ],
          [reviewQueue().filter((i) => i.date <= k).length, "Ready to revisit"],
        ]),
        el(
          "small",
          "These figures use work logged in this studio. Imported acceptance history is available in DSA practice.",
        ),
      ),
    );
    const subjects = panel("Skills demonstrated");
    for (const type of ["lld", "hld", "core", "dev"]) {
      const units = Learning.units.filter(
        (u) => u.type === type || u.category === type,
      );
      subjects.append(
        div(
          "row spread",
          el(
            "span",
            {
              lld: "Low-level design",
              hld: "High-level design",
              core: "Core CS",
              dev: "React & FastAPI",
            }[type],
          ),
          el(
            "b",
            units.filter((u) =>
              state.learning[u.id]?.sessions?.some((v) => v.kind !== "study"),
            ).length +
              " / " +
              units.length,
          ),
        ),
      );
    }
    root.append(subjects);
    const milestones = [
      [10, 25, 50, 100].map((n) => [
        dsa.filter(solved).length >= n,
        n + " DSA solves",
      ]),
      [
        [done === 150, "NeetCode 150"],
        [
          nc
            .filter((p) => p.topic === "Graphs")
            .every((p) => state.dsa[p.slug]?.status === "Mastered"),
          "Graphs mastery",
        ],
        [
          a.some((e) => e.category === "design" && e.kind === "implementation"),
          "First LLD implementation",
        ],
        [a.some((e) => e.kind === "case study"), "First HLD case study"],
        [active.size >= 7, "7 practice days"],
        [active.size >= 30, "30 practice days"],
        [mocks.length >= 10, "10 mock interviews"],
      ],
    ].flat();
    const earned = milestones.filter(([ok]) => ok);
    root.append(
      panel(
        "Milestones",
        earned.length
          ? div("chips", ...earned.map(([, v]) => el("span", v, "tag")))
          : el(
              "p",
              "Your first recorded solves, designs and practice days count toward milestones.",
              "muted",
            ),
      ),
    );
    const last = panel("Recent practice");
    if (!a.length)
      last.append(el("p", "Saved sessions will appear here.", "muted"));
    else
      [...a]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 20)
        .forEach((e) =>
          last.append(
            div(
              "row spread",
              el("strong", e.title),
              el("small", e.date + " · " + e.minutes + " min"),
            ),
          ),
        );
    root.append(last);
  }
  function backup() {
    const legacy = {};
    try {
      for (const k of Object.keys(localStorage))
        if (k.startsWith("prep:")) legacy[k] = localStorage.getItem(k);
    } catch {}
    const blob = new Blob(
      [
        JSON.stringify(
          { app: "Placement Studio", version: 1, state, fieldManual: legacy },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const a = link("", URL.createObjectURL(blob));
    a.download = "placement-studio-" + date() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function settings(root) {
    const mins = input("number", state.settings.minutes, 0, 480),
      form = el("form", null, "panel stack"),
      presets = div("row");
    for (const [n, v] of [
      ["Light", 45],
      ["Normal", 110],
      ["High focus", 195],
    ])
      presets.append(btn(n, () => (mins.value = v)));
    form.append(
      el("h2", "Default availability"),
      presets,
      field("Minutes on a typical study day", mins),
      el("button", "Save default", "primary"),
    );
    mins.required = true;
    form.onsubmit = (e) => {
      e.preventDefault();
      state.settings.minutes = +mins.value;
      save();
      toast("Default saved for future days.");
    };
    const upload = input("file", "");
    upload.accept = ".json,application/json";
    upload.onchange = async () => {
      const file = upload.files[0];
      if (!file) return;
      try {
        if (file.size > 25e6) throw Error("Choose a backup under 25 MB.");
        const data = JSON.parse(await file.text());
        if (data.app !== "Placement Studio" || data.version !== 1)
          throw Error("Choose a Placement Studio backup.");
        const restored = StudioDB.validate(data.state);
        openDialog(
          el("h2", "Restore this backup?"),
          el(
            "p",
            "This replaces this device’s studio with " +
              restored.activity.length +
              " recorded sessions. You can export your current data first.",
          ),
          btn("Export current data", backup),
          btn(
            "Restore backup",
            async () => {
              const old = state;
              state = restored;
              if ((await save()) === false) {
                state = old;
                return;
              }
              for (const [key, val] of Object.entries(data.fieldManual || {})) {
                if (key.startsWith("prep:") && typeof val === "string")
                  localStorage.setItem(key, val);
              }
              $("#editor").close();
              render();
              toast("Backup restored.");
            },
            "primary",
          ),
        );
      } catch (e) {
        toast(e.message || "Could not read backup.", true);
      } finally {
        upload.value = "";
      }
    };
    root.append(
      form,
      panel(
        "Device backups",
        el(
          "p",
          "Your attempts, notes and mock history live in this browser’s database. Export a backup before clearing browser data, or restore it on another device.",
          "muted",
        ),
        btn("Export backup", backup),
        field("Import a backup", upload),
      ),
      panel(
        "Use on your phone",
        el(
          "p",
          "Open this site in Safari or Chrome. In the browser menu, choose Add to Home Screen or Install app when available. Open lesson sheets online once to read them offline.",
          "muted",
        ),
      ),
    );
  }
  function render() {
    DSA.loadPersonal(state.dsa);
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    route = Object.hasOwn(routes, parts[0]) ? parts[0] : "today";
    try {
      ref = decodeURIComponent(parts.slice(1).join("/"));
    } catch {
      ref = "";
    }
    chrome();
    const root = $("#workspace");
    root.replaceChildren();
    document.title = routes[route] + " · Placement Studio";
    try {
      if (route === "today") {
        today(root);
        return;
      }
      root.append(heading(routes[route], descriptions[route]));
      const body = div("stack");
      root.append(body);
      if (route === "dsa") DSA.render(body, ctx);
      else if (route === "interview") Interview.render(body, ctx);
      else if (["roadmap", "design", "core", "dev"].includes(route))
        Learning.render(body, ctx, route);
      else ({ revision, progress, manual, settings })[route](body);
    } catch (err) {
      console.error(err);
      root.append(
        panel(
          "This view could not open",
          el("p", "Your saved work is still available in Settings."),
          link("Open Settings", "#/settings", "btn"),
        ),
      );
    }
  }
  $("#close-menu").onclick = () => $("#menu").close();
  window.addEventListener("hashchange", () => {
    if (!state) return;
    render();
    window.scrollTo(0, 0);
    $("#workspace").focus({ preventScroll: true });
  });
  let currentDay = date();
  function refreshDay() {
    if (
      !document.hidden &&
      state &&
      date() !== currentDay &&
      !document.querySelector("dialog[open]")
    ) {
      currentDay = date();
      if (route === "today") render();
    }
  }
  function scheduleMidnightRefresh() {
    const next = new Date();
    next.setHours(24, 0, 0, 0);
    setTimeout(
      () => {
        refreshDay();
        scheduleMidnightRefresh();
      },
      Math.max(1, next.getTime() - Date.now() + 50),
    );
  }
  document.addEventListener("visibilitychange", refreshDay);
  document.addEventListener("close", refreshDay, true);
  scheduleMidnightRefresh();
  StudioDB.open()
    .then((s) => {
      state = s;
      render();
      if ("serviceWorker" in navigator)
        navigator.serviceWorker.register("../sw.js").catch(() => {});
    })
    .catch(() => {
      const root = $("#workspace");
      root.replaceChildren(
        panel(
          "Device storage is unavailable",
          el(
            "p",
            "Open in a regular browser tab with site storage enabled, then reload.",
          ),
          btn("Try again", () => location.reload()),
        ),
      );
    });
})();

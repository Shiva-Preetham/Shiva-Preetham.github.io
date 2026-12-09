/* Learning workspaces use the shared application store; pasted evidence is rendered as text. */
(() => {
  "use strict";
  const units = window.LearningUnits;
  const unitById = new Map(units.map((unit) => [unit.id, unit]));
  const names = {
    design: "System design",
    core: "Core CS",
    dev: "Development skills",
  };
  const stages = [
    "Foundations",
    "Single-system design",
    "Distributed building blocks",
    "Design under constraints",
  ];
  const revisions = [1, 3, 7, 14, 30];
  const filters = {
    core: "All subjects",
    design: "All subjects",
    dev: "All subjects",
  };
  const lldFields = [
    [
      "needs",
      "Requirements",
      "List the users, operations, invariants, latency or concurrency needs and exclusions.",
    ],
    [
      "model",
      "Classes and relationships",
      "Write a class diagram in text or Mermaid. Mark interfaces, ownership and cardinality.",
    ],
    [
      "patterns",
      "Patterns and alternatives",
      "Which pattern earns its place? What would a simpler implementation look like?",
    ],
    [
      "code",
      "Implementation",
      "Paste your core implementation or a repository link and describe your entry point.",
    ],
    [
      "tests",
      "Tests and results",
      "Give inputs, expected outcomes, and actual results for the main flow and failure cases.",
    ],
    [
      "trade",
      "Design trade-offs",
      "Which future change is cheap, and which one would require a redesign?",
    ],
  ];
  const hldFields = [
    [
      "needs",
      "Requirements and constraints",
      "Define users, key operations, scope, and measurable service requirements.",
    ],
    [
      "scale",
      "Scale estimate",
      "State assumptions. Estimate peak requests, storage or bandwidth where it changes your design.",
    ],
    [
      "api",
      "API contracts",
      "Show request, response, identity, error and retry behavior for one critical endpoint.",
    ],
    [
      "data",
      "Data model",
      "List entities, keys, invariants, and the reads and writes they serve.",
    ],
    [
      "model",
      "Architecture diagram",
      "Sketch the flow with plain text or Mermaid and label synchronous and asynchronous steps.",
    ],
    [
      "limits",
      "Bottlenecks and scaling",
      "Identify the first limit, evidence that would reveal it, and one scaling change.",
    ],
    [
      "trade",
      "Trade-offs",
      "Defend an alternative you rejected under your requirements.",
    ],
    [
      "failure",
      "Failure scenarios",
      "Trace one partial failure and describe recovery, monitoring and remaining uncertainty.",
    ],
  ];
  const reviewed = (entry = {}) =>
    (entry.sessions || []).filter((s) => s.kind !== "study");
  const evidenceFor = (state, id) => state.learning?.[id] || {};
  const eligible = (unit, state) =>
    unit.prerequisites.every(
      (id) => reviewed(evidenceFor(state, id)).length > 0,
    );
  const dueNow = (entry, today) => !!entry.due && entry.due <= today;
  const after = (day, n) => {
    const d = new Date(day + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  function node(tag, text, css) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (css) element.className = css;
    return element;
  }
  function button(text, onClick, css = "btn") {
    const b = node("button", text, css);
    b.type = "button";
    b.onclick = onClick;
    return b;
  }
  function panel() {
    return node("section", undefined, "panel stack");
  }
  function details(title) {
    const d = node("details", undefined, "panel");
    d.append(node("summary", title));
    return d;
  }
  function option(value, label) {
    const o = node("option", label);
    o.value = value;
    return o;
  }
  function field(name, input) {
    const label = node("label", undefined, "stack");
    label.append(node("span", name), input);
    return label;
  }
  function notice(form, message) {
    const status = node("p", message, "muted");
    status.setAttribute("role", "status");
    form.append(status);
  }
  function titleOf(ctx, unit) {
    return evidenceFor(ctx.state, unit.id).title || unit.title;
  }
  function statusOf(ctx, unit) {
    const data = evidenceFor(ctx.state, unit.id);
    if (dueNow(data, ctx.date())) return "Ready to revisit";
    if (reviewed(data).length) return "Recalled · " + data.confidence + "/5";
    if (data.sessions?.length) return "Studied";
    if (data.draft && Object.values(data.draft).some(Boolean)) return "Draft";
    return eligible(unit, ctx.state) ? "Open" : "Later stage";
  }
  function candidates(ctx) {
    return units
      .filter((unit) => eligible(unit, ctx.state))
      .map((unit) => {
        const entry = evidenceFor(ctx.state, unit.id);
        const attempts = reviewed(entry);
        const due = entry.due || "";
        return {
          id: unit.id,
          ref: unit.id,
          title: titleOf(ctx, unit),
          detail: entry.prompt || unit.prompt,
          route: unit.category,
          category: unit.category,
          stage: unit.stage,
          due,
          weakness: attempts.length ? Math.max(0, 5 - entry.confidence) : 0,
          done: attempts.length > 0 && !dueNow(entry, ctx.date()),
        };
      })
      .filter((item) => !item.done)
      .sort(
        (a, b) =>
          Number(!!b.due) - Number(!!a.due) ||
          b.weakness - a.weakness ||
          a.stage - b.stage,
      );
  }
  function itemButton(ctx, unit) {
    const item = button(
      "",
      () => ctx.go(unit.category, unit.id),
      "btn learning-item",
    );
    item.append(
      node("span", titleOf(ctx, unit)),
      node("small", statusOf(ctx, unit), "muted"),
    );
    return item;
  }
  function roadmap(root, ctx) {
    const start = panel();
    start.append(
      node("h2", "Choose a track"),
      node(
        "p",
        "Use your daily plan for a short session, or choose a chapter to practise at your own pace.",
        "muted",
      ),
    );
    const menu = node("div", undefined, "row");
    [["dsa", "DSA"], ...Object.entries(names)].forEach(([route, label]) =>
      menu.append(button(label, () => ctx.go(route))),
    );
    start.append(menu);
    root.append(start);
    stages.forEach((title, i) => {
      const section = details("Stage " + (i + 1) + " · " + title);
      if (i === 0) section.open = true;
      const summary = [
        "Build a request path, a data model and an object model. Practise the core CS and development tracks alongside these foundations.",
        "Apply the foundations to a machine-coding project or a single-service design. Write down a test or a failure scenario.",
        "Explore coordination and failure after recalling the API, storage and capacity foundations.",
        "Design under load. Compare alternatives, trace a failure and defend the recovery path.",
      ][i];
      section.append(node("p", summary, "muted"));
      const sectionUnits = units.filter((u) => u.stage === i + 1);
      const groups = [...new Set(sectionUnits.map((u) => u.group))];
      groups.forEach((group) => {
        const members = sectionUnits.filter((u) => u.group === group);
        const entry =
          members.find(
            (u) =>
              eligible(u, ctx.state) &&
              !reviewed(evidenceFor(ctx.state, u.id)).length,
          ) || members[0];
        const row = node("div", undefined, "row");
        const done = members.filter(
          (u) => reviewed(evidenceFor(ctx.state, u.id)).length,
        ).length;
        row.append(
          button(group, () => ctx.go(entry.category, entry.id)),
          node("small", done + " / " + members.length + " practised", "muted"),
        );
        section.append(row);
      });
      root.append(section);
    });
  }
  function catalogue(root, ctx, route) {
    const subjects = units.filter((u) => u.category === route);
    const header = panel();
    header.append(node("h2", names[route] + " practice"));
    header.append(
      node(
        "p",
        {
          design:
            "Start with objects, APIs and storage. Each case has a design notebook and a reference chapter.",
          core: "Answer from memory, compare your reasoning, then record what you can explain.",
          dev: "Build a small working example and save the test or observation that shows what you learned.",
        }[route],
        "muted",
      ),
    );
    const select = node("select");
    ["All subjects", ...new Set(subjects.map((u) => u.group))].forEach((name) =>
      select.append(option(name, name)),
    );
    select.value = filters[route];
    select.onchange = () => {
      filters[route] = select.value;
      ctx.render();
    };
    header.append(field("Subject", select));
    if (route === "core")
      header.append(button("React and FastAPI practice", () => ctx.go("dev")));
    root.append(header);
    const groups = [...new Set(subjects.map((u) => u.group))];
    for (const group of groups.filter(
      (g) => filters[route] === "All subjects" || filters[route] === g,
    )) {
      const groupUnits = subjects.filter((u) => u.group === group);
      const reviewedCount = groupUnits.filter(
        (u) => reviewed(evidenceFor(ctx.state, u.id)).length,
      ).length;
      const drawer = details(
        group + " · " + reviewedCount + "/" + groupUnits.length,
      );
      drawer.open = filters[route] !== "All subjects" || groups[0] === group;
      const list = node("div", undefined, "stack");
      groupUnits.forEach((unit) => list.append(itemButton(ctx, unit)));
      drawer.append(list);
      root.append(drawer);
    }
  }
  function workspace(root, ctx, unit) {
    const store = (ctx.state.learning ||= {});
    const entry = (store[unit.id] ||= {});
    const draft = (entry.draft ||= {});
    const head = panel();
    const nav = node("div", undefined, "row");
    nav.append(
      button("All " + names[unit.category], () => ctx.go(unit.category)),
    );
    const source = node("a", "Open reference chapter", "btn");
    source.href = "../#/p/" + unit.sheet;
    source.target = "_blank";
    source.rel = "noopener";
    nav.append(source);
    head.append(
      nav,
      node("small", unit.group + " · Stage " + unit.stage, "muted"),
      node("h2", titleOf(ctx, unit)),
      node("p", entry.prompt || unit.prompt),
    );
    if (entry.due)
      head.append(node("small", "Next review · " + entry.due, "muted"));
    const missing = unit.prerequisites.filter(
      (id) => !reviewed(evidenceFor(ctx.state, id)).length,
    );
    if (missing.length) {
      const pre = node("div", undefined, "stack");
      pre.append(node("small", "Recommended foundations", "muted"));
      const links = node("div", undefined, "row");
      missing.forEach((id) =>
        links.append(
          button(titleOf(ctx, unitById.get(id)), () =>
            ctx.go(unit.category, id),
          ),
        ),
      );
      pre.append(links);
      head.append(pre);
    }
    root.append(head);
    const project = unit.type === "lld" || unit.type === "hld";
    const sheets =
      unit.type === "lld" ? lldFields : unit.type === "hld" ? hldFields : [];
    if (project) {
      const workspace = panel();
      workspace.append(
        node("h2", "Design notebook"),
        node(
          "p",
          "Capture a rough design, then revisit it after testing your assumptions. Entries save as you type.",
          "muted",
        ),
      );
      for (const [key, label, placeholder] of sheets) {
        const d = node("details");
        d.append(node("summary", label));
        const area = node("textarea");
        area.rows = 4;
        area.placeholder = placeholder;
        area.setAttribute("aria-label", label);
        area.value = draft[key] || "";
        area.oninput = () => {
          draft[key] = area.value;
          ctx.save();
        };
        d.append(area);
        workspace.append(d);
      }
      root.append(workspace);
    }
    const form = node("form", undefined, "panel stack");
    form.append(
      node("h2", unit.type === "exercise" ? "Exercise log" : "Practice log"),
    );
    const answer = node("textarea");
    answer.rows = 4;
    answer.maxLength = 16000;
    answer.required = true;
    answer.placeholder =
      unit.type === "exercise"
        ? "What did you build and how did you test it?"
        : "What can you explain or demonstrate without the chapter?";
    answer.value = draft.answer || "";
    answer.oninput = () => {
      draft.answer = answer.value;
      ctx.save();
    };
    form.append(field("Your answer or evidence", answer));
    const compare = node("details");
    compare.append(
      node("summary", "Check your reasoning"),
      node("p", entry.check || unit.check, "muted"),
    );
    form.append(compare);
    const settings = node("div", undefined, "fields");
    const kind = node("select");
    const kinds = [
      ["recall", "Explained from memory"],
      ["study", "Studied the chapter"],
      ["revision", "Revisited prior work"],
    ];
    if (unit.type === "lld" || unit.type === "exercise")
      kinds.unshift(["implementation", "Implemented and tested"]);
    if (unit.type === "hld") kinds.unshift(["case study", "Defended a design"]);
    kinds.forEach(([k, v]) => kind.append(option(k, v)));
    if (draft.kind) kind.value = draft.kind;
    kind.onchange = () => {
      draft.kind = kind.value;
      ctx.save();
    };
    const confidence = node("select");
    [
      "1 · Needed guidance",
      "2 · Partial recall",
      "3 · Explained the idea",
      "4 · Handled follow-ups",
      "5 · Independent transfer",
    ].forEach((label, i) => confidence.append(option(String(i + 1), label)));
    confidence.value = String(draft.confidence || entry.confidence || 3);
    confidence.onchange = () => {
      draft.confidence = Number(confidence.value);
      ctx.save();
    };
    const mins = node("input");
    mins.type = "number";
    mins.min = "1";
    mins.max = "1440";
    mins.step = "1";
    mins.required = true;
    mins.inputMode = "numeric";
    mins.placeholder = "Minutes";
    mins.value = draft.minutes || "";
    mins.oninput = () => {
      draft.minutes = mins.value;
      ctx.save();
    };
    settings.append(
      field("Session type", kind),
      field("Self-rated confidence", confidence),
      field("Minutes practised", mins),
    );
    form.append(settings);
    const submit = node("button", "Save practice session", "btn primary");
    submit.type = "submit";
    form.append(submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (!answer.value.trim()) {
        answer.setCustomValidity("Add what you tried or learned.");
        answer.reportValidity();
        answer.setCustomValidity("");
        return;
      }
      const confidenceValue = Number(confidence.value),
        minutes = Number(mins.value);
      if (
        !Number.isInteger(minutes) ||
        minutes < 1 ||
        minutes > 1440 ||
        !Number.isInteger(confidenceValue) ||
        confidenceValue < 1 ||
        confidenceValue > 5
      )
        return;
      submit.disabled = true;
      const date = ctx.date();
      const attempts = reviewed(entry);
      const prior = attempts[attempts.length - 1];
      const lastStep = Number(prior?.step) || 0;
      const step =
        kind.value === "study" || confidenceValue <= 2
          ? 0
          : !prior || prior.confidence <= 2
            ? 0
            : prior.date === date || confidenceValue === 3
              ? lastStep
              : Math.min(lastStep + 1, revisions.length - 1);
      const interval =
        kind.value === "study" || confidenceValue <= 2 ? 1 : revisions[step];
      const id =
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : unit.id +
            "-" +
            Date.now() +
            "-" +
            Math.random().toString(36).slice(2);
      const session = {
        id,
        date,
        kind: kind.value,
        minutes,
        confidence: confidenceValue,
        evidence: answer.value.trim(),
        step,
      };
      if (project)
        session.notebook = Object.fromEntries(
          sheets.map(([key]) => [key, draft[key] || ""]),
        );
      (entry.sessions ||= []).push(session);
      entry.lastDate = date;
      if (kind.value !== "study" || !attempts.length)
        entry.confidence = confidenceValue;
      entry.due = after(date, interval);
      draft.answer = "";
      draft.minutes = "";
      ctx.record({
        id,
        category: unit.category,
        title: titleOf(ctx, unit),
        minutes,
        kind: kind.value,
        confidence: confidenceValue,
        ref: unit.id,
      });
      ctx.render();
    };
    root.append(form);
    if (entry.sessions?.length) {
      const history = details("Practice history · " + entry.sessions.length);
      const latest = entry.sessions[entry.sessions.length - 1];
      history.append(
        node(
          "p",
          "Latest entry · " +
            latest.date +
            " · " +
            latest.confidence +
            "/5 confidence",
          "muted",
        ),
      );
      for (const session of [...entry.sessions].reverse()) {
        const d = node("details");
        d.append(
          node(
            "summary",
            session.date +
              " · " +
              session.kind +
              " · " +
              session.minutes +
              " min",
          ),
          node("p", session.evidence),
        );
        if (session.notebook)
          for (const [key, label] of sheets)
            if (session.notebook[key])
              d.append(node("strong", label), node("p", session.notebook[key]));
        history.append(d);
      }
      root.append(history);
    }
    const customize = details("Edit this exercise");
    const edit = node("form", undefined, "stack");
    const title = node("input");
    title.value = titleOf(ctx, unit);
    title.required = true;
    title.maxLength = 120;
    const prompt = node("textarea");
    prompt.value = entry.prompt || unit.prompt;
    prompt.required = true;
    prompt.maxLength = 4000;
    const check = node("textarea");
    check.value = entry.check || unit.check;
    check.required = true;
    check.maxLength = 4000;
    const editButton = node("button", "Save changes", "btn");
    editButton.type = "submit";
    edit.append(
      field("Title", title),
      field("Practice prompt", prompt),
      field("Self-check", check),
      editButton,
    );
    edit.onsubmit = (e) => {
      e.preventDefault();
      if (!edit.reportValidity()) return;
      const values = [title, prompt, check].map((input) => input.value.trim());
      if (values.some((v) => !v)) {
        notice(edit, "Enter a title, practice prompt and self-check.");
        return;
      }
      [entry.title, entry.prompt, entry.check] = values;
      ctx.save();
      ctx.render();
    };
    customize.append(edit);
    root.append(customize);
  }
  function render(root, ctx, route) {
    if (route === "roadmap") {
      roadmap(root, ctx);
      return;
    }
    const unit = unitById.get(ctx.ref);
    if (unit && unit.category === route) {
      workspace(root, ctx, unit);
      return;
    }
    if (names[route]) catalogue(root, ctx, route);
  }
  window.Learning = { units, candidates, render };
})();

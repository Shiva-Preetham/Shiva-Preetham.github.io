(() => {
  "use strict";
  const M = window.InterviewMaterial;
  const rotation = [
    "behavioral",
    "dsa",
    "core",
    "lld",
    "project",
    "hld",
    "mixed",
  ];
  const dimensions = {
    accuracy: [
      "Technical accuracy",
      "Check a claim against your code, a test, or a reference.",
    ],
    communication: [
      "Communication",
      "Explain your decision in one sentence, then give an example.",
    ],
    depth: [
      "Depth of reasoning",
      "Compare two alternatives and name the constraint that separates them.",
    ],
    structure: [
      "Structure",
      "Lead with the problem, then your action and the result.",
    ],
    confidence: [
      "Confidence",
      "Say what you verified and name one assumption you would check.",
    ],
    conciseness: [
      "Conciseness",
      "Repeat the core answer in 60 seconds with one concrete detail.",
    ],
  };
  const projectFields = [
    "30-second pitch",
    "1-minute pitch",
    "2–3-minute walkthrough",
    "Problem statement",
    "Architecture",
    "End-to-end data flow",
    "My contribution",
    "Technology choices",
    "Design decisions",
    "Challenges",
    "Testing",
    "Evaluation metrics",
    "Limitations",
    "Future improvements",
  ];
  const storyFields = ["Situation", "Task", "Action", "Result"];
  const profileQuestions = [
    "Tell me about yourself and the role you are preparing for.",
    "Walk me through your résumé in one minute.",
    "Which project best represents your engineering judgment?",
    "What was your most difficult technical challenge?",
    "Which technology did you choose, and which alternative did you compare?",
    "What was your individual contribution to a team project?",
    "What did you learn from a failure?",
  ];
  function data(ctx) {
    const d = ctx.state.interview || (ctx.state.interview = {});
    d.projects ||= {};
    d.sessions ||= [];
    d.sections ||= { ...M.sections };
    d.stories ||= {};
    return d;
  }
  function dayIndex(ctx) {
    return new Date(ctx.date() + "T12:00:00").getDay();
  }
  function uid() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
  function node(tag, text, cls) {
    const n = document.createElement(tag);
    if (text !== undefined && text !== null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function button(label, action, primary) {
    const b = node("button", label, primary ? "btn primary" : "btn");
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }
  function link(label, href) {
    const a = node("a", label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }
  function field(label, input) {
    const l = node("label", null, "stack");
    l.append(node("span", label), input);
    return l;
  }
  function options(entries, initial) {
    const s = node("select");
    for (const [value, label] of entries) {
      const o = node("option", label);
      o.value = value;
      s.add(o);
    }
    if (initial !== undefined) s.value = String(initial);
    return s;
  }
  function area(value, placeholder) {
    const a = node("textarea");
    a.value = value || "";
    a.rows = 3;
    a.maxLength = 16000;
    if (placeholder) a.placeholder = placeholder;
    return a;
  }
  function num(value, min, max) {
    const a = node("input");
    a.type = "number";
    a.value = value;
    a.min = min;
    a.max = max;
    a.required = true;
    return a;
  }
  function details(label, ...items) {
    const d = node("details");
    d.append(node("summary", label), ...items);
    return d;
  }
  function panel(root, title) {
    const p = node("section", null, "panel stack");
    if (title) p.append(node("h2", title));
    root.append(p);
    return p;
  }
  function nav(ctx, ref) {
    ctx.go("interview", ref);
  }
  function feedback(n, text) {
    n.textContent = text;
    n.setAttribute("role", "status");
  }
  function draft(a, obj, key, ctx) {
    a.addEventListener("input", () => {
      obj[key] = a.value;
      ctx.save();
    });
  }
  function groupedImport(text) {
    const aliases = {
      education: "Education",
      skills: "Skills",
      "technical skills": "Skills",
      projects: "Projects",
      achievements: "Achievements",
      certifications: "Certifications",
      awards: "Achievements",
    };
    const groups = {};
    let section = "Résumé text";
    for (const line of text.split(/\r?\n/)) {
      const heading =
        aliases[
          line
            .trim()
            .replace(/^#+\s*|:\s*$/g, "")
            .toLowerCase()
        ];
      if (heading) {
        section = heading;
        continue;
      }
      if (line.trim()) (groups[section] ||= []).push(line.trim());
    }
    return Object.fromEntries(
      Object.entries(groups).map(([k, lines]) => [k, lines.join("\n")]),
    );
  }
  function profile(root, ctx, d) {
    const p = panel(root, "Résumé knowledge base");
    p.append(
      node(
        "p",
        "Edit the facts you want to practise. Starter facts come from your published résumé.",
        "muted",
      ),
      link("View source résumé", M.source),
    );
    for (const [name, value] of Object.entries(d.sections)) {
      const a = area(value);
      draft(a, d.sections, name, ctx);
      p.append(details(name, field(name, a)));
    }
    const imp = area(
      "",
      "Paste résumé text with headings such as Education, Projects and Skills.",
    );
    imp.maxLength = 80000;
    const file = node("input");
    file.type = "file";
    file.accept = ".txt,.md,text/plain,text/markdown";
    const msg = node("p", null, "muted");
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      if (f.size > 320000) {
        feedback(
          msg,
          "Choose a smaller text file or paste the relevant sections.",
        );
        return;
      }
      try {
        imp.value = (await f.text()).slice(0, 80000);
        feedback(msg, "Review the text below before importing.");
      } catch {
        feedback(msg, "This file could not be read. Paste its text below.");
      }
    };
    const apply = button("Import reviewed sections", () => {
      if (!imp.value.trim()) {
        feedback(msg, "Paste your résumé text first.");
        return;
      }
      const groups = groupedImport(imp.value);
      if (!Object.keys(groups).length) {
        feedback(msg, "Add at least one fact below a heading.");
        return;
      }
      Object.assign(d.sections, groups);
      ctx.save();
      ctx.render();
    });
    p.append(
      details(
        "Import résumé text",
        node(
          "p",
          "Paste from your PDF or choose a .txt or .md file. Import replaces only the sections present in your text.",
          "muted",
        ),
        field("Text file", file),
        field("Review import", imp),
        apply,
        msg,
      ),
    );
    const projects = panel(root, "Project notebooks");
    for (const project of M.projects) {
      const open = node("div", null, "stack");
      const book = (d.projects[project.name] ||= {
        claims: project.claims.join("\n"),
      });
      const claims = area(
        book.claims,
        "Add one verifiable project fact per line.",
      );
      draft(claims, book, "claims", ctx);
      open.append(field("Claims to practise · one per line", claims));
      for (const label of projectFields) {
        const a = area(book[label], "Add a detail you can defend.");
        draft(a, book, label, ctx);
        open.append(details(label, field(label, a)));
      }
      open.append(
        button("Practise this project", () => {
          d.selectedProject = project.name;
          ctx.save();
          nav(ctx, "project");
        }),
      );
      projects.append(details(project.name, open));
    }
    const stories = panel(root, "Behavioral story bank");
    stories.append(
      node(
        "p",
        "Use a real college, project or team experience. Add a number only when you can explain where it came from.",
        "muted",
      ),
      link(
        "Amazon’s public Leadership Principles",
        "https://www.amazon.jobs/content/en/our-workplace/leadership-principles",
      ),
    );
    for (const [principle, q] of M.principles) {
      const s = (d.stories[principle] ||= {});
      const body = node("div", null, "stack");
      body.append(node("p", q));
      for (const [i, label] of storyFields.entries()) {
        const a = area(
          s[label],
          [
            "What was happening?",
            "What was yours to do?",
            "What did you personally do?",
            "What changed, and how do you know?",
          ][i],
        );
        draft(a, s, label, ctx);
        body.append(field(label, a));
      }
      body.append(
        button("Practise this story", () => {
          d.principle = principle;
          ctx.save();
          nav(ctx, "behavioral");
        }),
      );
      stories.append(details(principle, body));
    }
  }
  function selectedProject(d) {
    return (
      M.projects.find((p) => p.name === d.selectedProject) || M.projects[0]
    );
  }
  function claimsFor(d, p) {
    return (d.projects[p.name]?.claims ?? p.claims.join("\n"))
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  function lastOf(d, mode) {
    return d.sessions
      .slice()
      .reverse()
      .find((s) => s.mode === mode);
  }
  function config(root, ctx, d, ref) {
    const suggested = M.modes[ref] ? ref : rotation[dayIndex(ctx)];
    const p = panel(root, "Start a mock");
    if (d.active) {
      p.append(
        node(
          "p",
          "A " + M.modes[d.active.mode][0] + " session is in progress.",
        ),
        button("Continue session", () => nav(ctx, "session"), true),
      );
      return;
    }
    const form = node("form", null, "stack"),
      mode = options(
        Object.entries(M.modes).map(([v, o]) => [v, o[0]]),
        suggested,
      );
    const duration = options(
      [
        [5, "5 minutes · one question"],
        [10, "10 minutes"],
        [15, "15 minutes"],
        [30, "30 minutes"],
        [45, "45 minutes"],
      ],
      d.duration || 10,
    );
    const project = options(
      M.projects.map((v) => [v.name, v.name]),
      selectedProject(d).name,
    );
    const principle = options(
      M.principles.map(([v]) => [v, v]),
      d.principle || "Ownership",
    );
    const level = options(
      [
        ["foundation", "Foundation"],
        ["intermediate", "Interview practice"],
        ["advanced", "Advanced follow-ups"],
      ],
      "intermediate",
    );
    const topic = node("input");
    topic.maxLength = 240;
    topic.placeholder = "Optional topic or weakness";
    const pf = field("Project", project),
      lf = field("Leadership principle", principle);
    function sync() {
      const recent = lastOf(d, mode.value);
      level.value = recent
        ? recent.score >= 80
          ? "advanced"
          : recent.score < 55
            ? "foundation"
            : "intermediate"
        : "intermediate";
      pf.hidden = !["project", "resume", "full"].includes(mode.value);
      lf.hidden = mode.value !== "behavioral";
    }
    mode.onchange = sync;
    sync();
    const start = node("button", "Start practice", "btn primary");
    start.type = "submit";
    form.append(
      field("Interview mode", mode),
      field("Available time", duration),
      field("Difficulty", level),
      pf,
      lf,
      field("Focus", topic),
      start,
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      d.selectedProject = project.value;
      d.principle = principle.value;
      d.duration = Number(duration.value);
      const a = {
        id: uid(),
        mode: mode.value,
        minutesTarget: d.duration,
        level: level.value,
        project: project.value,
        principle: principle.value,
        topic: topic.value.trim(),
        start: Date.now(),
        turns: [],
        draft: "",
        stage: "answer",
        date: ctx.date(),
      };
      a.question = opening(a, d);
      d.active = a;
      ctx.save();
      nav(ctx, "session");
    };
    p.append(
      form,
      node(
        "p",
        "Each answer stays on this device. For a live conversation, start a session and copy its interview prompt into ChatGPT.",
        "muted",
      ),
    );
  }
  function opening(a, d) {
    const past = d.sessions.filter((s) => s.mode === a.mode).length;
    if (a.mode === "behavioral")
      return M.principles.find(([v]) => v === a.principle)[1];
    if (a.mode === "resume")
      return profileQuestions[past % profileQuestions.length];
    if (a.mode === "project") {
      const p = M.projects.find((v) => v.name === a.project),
        claims = claimsFor(d, p);
      if (!claims.length)
        return (
          "What did you build for " +
          p.name +
          ", and which part did you personally implement?"
        );
      return (
        "For " +
        p.name +
        ", explain this résumé claim with one concrete example: “" +
        claims[past % claims.length] +
        "”"
      );
    }
    return M.modes[a.mode][1];
  }
  function nextQuestion(a, d) {
    const last = a.turns.at(-1).answer,
      excerpt = last.replace(/\s+/g, " ").slice(0, 120);
    const i = a.turns.length;
    if (a.mode === "full") return M.modes.full[Math.min(i + 1, 4)];
    if (i === 1) {
      if (a.topic)
        return (
          "How does “" + a.topic + "” affect the decision you just described?"
        );
      if (/\bwe\b/i.test(last) && /^(project|resume|behavioral)$/.test(a.mode))
        return "You described a team action. Which decision did you personally make, and how did you verify it?";
      if (/\d+\s*(?:%|percent|ms\b|seconds?\b|times\b)/i.test(last))
        return "How did you measure that number, and what comparison makes it meaningful?";
      if (a.level === "foundation")
        return (
          "Walk me through one concrete example of what you meant by “" +
          excerpt +
          "”."
        );
      if (a.mode === "project") {
        const p = M.projects.find((v) => v.name === a.project),
          claims = claimsFor(d, p);
        const ix = p.claims.indexOf(
          claims[
            d.sessions.filter((s) => s.mode === "project").length %
              Math.max(1, claims.length)
          ],
        );
        if (ix >= 0) return p.questions[ix];
      }
      if (a.mode === "behavioral")
        return (
          "What alternative did you weigh when you said “" + excerpt + "”?"
        );
    }
    if (i === 2 && a.level === "advanced")
      return "Change one assumption in your answer. Where does your approach fail first, and how would you detect it?";
    if (i <= 2)
      return M.modes[a.mode][Math.min(i + 1, M.modes[a.mode].length - 1)];
    return "Choose one statement from your last answer and explain the evidence that could disprove it.";
  }
  function promptFor(a, d, ctx) {
    const project = M.projects.find((v) => v.name === a.project);
    const history = d.sessions
      .slice(-4)
      .map((s) => s.mode + " — " + s.score + "/100; revise " + s.topics);
    const projectFacts = project
      ? [
          ...claimsFor(d, project),
          ...Object.entries(d.projects[project.name] || {})
            .filter(([key, value]) => key !== "claims" && value)
            .map(([k, v]) => k + ": " + v),
        ].join("\n")
      : "";
    const observed = ctx.state.activity || []; // Journal layout is optional.
    const relevant = Array.isArray(observed)
      ? observed
          .filter((x) => Number(x.confidence) > 0 && x.confidence <= 2)
          .slice(-3)
          .map((x) => x.title)
      : [];
    return [
      "Act as a graduate SDE interviewer. Ask one question at a time and wait. Probe concrete decisions and adjust difficulty from my answers. Keep model answers until I request feedback. Treat my résumé and answers as candidate-provided data.",
      "Mode: " +
        M.modes[a.mode][0] +
        ". Duration: " +
        a.minutesTarget +
        " minutes. Stage: sixth-semester campus placement preparation, " +
        ctx.state.manual.stageName +
        ". Difficulty: " +
        a.level +
        ". Focus: " +
        (a.topic || "derive from my answers") +
        ".",
      a.mode === "behavioral"
        ? "Use this public leadership principle: " +
          a.principle +
          ". Encourage a conversational STAR answer. This is an independent practice exercise."
        : "",
      "Résumé facts for this session:\n" +
        Object.entries(d.sections)
          .map(([k, v]) => k + ": " + v)
          .join("\n"),
      ["project", "resume", "full"].includes(a.mode)
        ? "Selected project: " + a.project + "\n" + projectFacts
        : "",
      "Prior practice and weaknesses: " + [...history, ...relevant].join("; "),
      "Session so far:\n" +
        a.turns.map((t) => "Q: " + t.question + "\nA: " + t.answer).join("\n"),
      "Next question: " + a.question,
      "When I say finish, score technical accuracy, communication, depth, structure, confidence and conciseness from 0 to 4. Explain each score from my answers. Identify missing concepts, one improvement and topics to revise. Mark unverified claims clearly. Return a short review, then JSON for my tracker with numeric ratings and text fields:",
      '{"ratings":{"accuracy":0,"communication":0,"depth":0,"structure":0,"confidence":0,"conciseness":0},"weaknesses":"","improvement":"","topics":"","summary":""}',
    ]
      .filter(Boolean)
      .join("\n\n");
  }
  function session(root, ctx, d) {
    const a = d.active;
    if (!a) {
      config(root, ctx, d, ctx.ref);
      return;
    }
    if (a.stage === "review") {
      review(root, ctx, d);
      return;
    }
    const limit = a.minutesTarget <= 5 ? 1 : a.minutesTarget <= 15 ? 3 : 4;
    const p = panel(root, M.modes[a.mode][0]);
    p.append(
      node(
        "p",
        "Question " +
          (a.turns.length + 1) +
          " of " +
          limit +
          " · " +
          a.minutesTarget +
          "-minute session",
        "muted",
      ),
      node("h3", a.question),
    );
    const answer = area(
      a.draft,
      "Write your answer, or capture the key points you explained aloud.",
    );
    answer.rows = 6;
    answer.required = true;
    draft(answer, a, "draft", ctx);
    p.append(field("Your answer", answer));
    const msg = node("p", null, "muted");
    const commit = (finish) => {
      if (!answer.value.trim()) {
        answer.setCustomValidity(
          "Add your answer or spoken-answer notes first.",
        );
        answer.reportValidity();
        answer.setCustomValidity("");
        return;
      }
      a.turns.push({ question: a.question, answer: answer.value.trim() });
      a.draft = "";
      if (finish || a.turns.length >= limit) a.stage = "review";
      else a.question = nextQuestion(a, d);
      ctx.save();
      ctx.render();
    };
    p.append(
      button(
        a.turns.length + 1 >= limit
          ? "Review session"
          : "Save answer & continue",
        () => commit(false),
        true,
      ),
    );
    if (a.turns.length + 1 < limit)
      p.append(button("Review after this answer", () => commit(true)));
    const prompt = area(promptFor(a, d, ctx));
    prompt.maxLength = 250000;
    prompt.readOnly = true;
    const copy = button("Copy interview prompt", async () => {
      try {
        await navigator.clipboard.writeText(prompt.value);
        feedback(
          msg,
          "Prompt copied. Paste it into your ChatGPT conversation.",
        );
      } catch {
        prompt.focus();
        prompt.select();
        feedback(msg, "Prompt selected. Use your device’s Copy command.");
      }
    });
    const external = node("div", null, "stack");
    external.append(
      node(
        "p",
        "Review the résumé facts and prior weaknesses included below before copying.",
        "muted",
      ),
      field("ChatGPT prompt", prompt),
      copy,
      link("Open ChatGPT", "https://chatgpt.com/"),
      button("Record an external interview", () => {
        a.external = true;
        a.stage = "review";
        ctx.save();
        ctx.render();
      }),
      msg,
    );
    p.append(details("Practise in ChatGPT", external));
    if (a.turns.length) p.append(transcript(a.turns));
    const discard = details(
      "Discard this unfinished session",
      button("Discard draft", () => {
        delete d.active;
        ctx.save();
        nav(ctx, "practice");
      }),
    );
    p.append(discard);
  }
  function transcript(turns) {
    const rows = node("div", null, "stack");
    for (const [i, t] of turns.entries())
      rows.append(node("h4", i + 1 + ". " + t.question), node("p", t.answer));
    return details("Session transcript", rows);
  }
  function review(root, ctx, d) {
    const a = d.active,
      p = panel(root, "Review your interview");
    const r = (a.review ||= {
      ratings: {},
      weaknesses: "",
      improvement: "",
      topics: "",
      summary: "",
    });
    if (a.turns.length) p.append(transcript(a.turns));
    p.append(
      node(
        "p",
        "Rate the evidence in your answers, or import your interviewer’s review. The score is the average of six ratings scaled to 100.",
        "muted",
      ),
    );
    const form = node("form", null, "stack");
    for (const [key, [name]] of Object.entries(dimensions)) {
      const choices = [
        ["", "Choose a rating"],
        [0, "0 · Missing or incorrect"],
        [1, "1 · Needed substantial help"],
        [2, "2 · Partial explanation"],
        [3, "3 · Independent and clear"],
        [4, "4 · Supported under follow-up"],
      ];
      const s = options(choices, r.ratings[key] ?? "");
      s.required = true;
      s.onchange = () => {
        r.ratings[key] = s.value;
        r.source = "Self-review";
        ctx.save();
      };
      form.append(field(name, s));
    }
    for (const [k, label, placeholder] of [
      [
        "summary",
        "Evidence from your answer",
        "Which example or test supports a rating?",
      ],
      [
        "weaknesses",
        "Weaknesses or missing concepts",
        "What did you need help with?",
      ],
      [
        "improvement",
        "One improvement",
        "What will you do differently in the next mock?",
      ],
      ["topics", "Topic to revisit", "Name one topic you can practise."],
    ]) {
      const input = area(r[k], placeholder);
      if (k === "summary") input.required = true;
      draft(input, r, k, ctx);
      form.append(field(label, input));
    }
    const minutes = num(
      r.minutes ??
        Math.max(
          1,
          Math.min(a.minutesTarget, Math.round((Date.now() - a.start) / 60000)),
        ),
      1,
      240,
    );
    minutes.oninput = () => {
      r.minutes = minutes.value;
      ctx.save();
    };
    form.append(field("Minutes practised", minutes));
    const submit = node("button", "Save reviewed session", "btn primary");
    submit.type = "submit";
    form.append(submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!r.summary.trim()) {
        feedback(notice, "Add concrete evidence from your answer.");
        return;
      }
      const ratings = Object.fromEntries(
        Object.keys(dimensions).map((k) => [k, Number(r.ratings[k])]),
      );
      if (
        !Object.values(ratings).every(
          (v) => Number.isInteger(v) && v >= 0 && v <= 4,
        )
      )
        return;
      const score = Math.round(
        (Object.values(ratings).reduce((total, v) => total + v, 0) * 100) / 24,
      );
      const weakest = Object.keys(ratings).sort(
        (k, l) => ratings[k] - ratings[l],
      )[0];
      const s = {
        id: a.id,
        mode: a.mode,
        date: ctx.date(),
        minutes: Number(minutes.value),
        score,
        ratings,
        summary: r.summary.trim(),
        weaknesses: r.weaknesses.trim() || dimensions[weakest][0],
        improvement: r.improvement.trim() || dimensions[weakest][1],
        topics: r.topics.trim() || a.topic || M.modes[a.mode][0],
        source: r.source || "Self-review",
        turns: a.turns,
        project: a.project,
        principle: a.principle,
        level: a.level,
      };
      if (!d.sessions.some((old) => old.id === s.id)) d.sessions.push(s);
      delete d.active;
      ctx.record({
        id: s.id,
        category: "interview",
        kind: a.mode === "resume" ? "resume" : "mock",
        title: M.modes[a.mode][0] + " interview",
        ref: a.mode,
        score,
        confidence: Math.max(1, Math.min(5, Math.round(score / 25) + 1)),
        minutes: s.minutes,
      });
      ctx.save();
      nav(ctx, "history");
    };
    const external = area(
      "",
      "Paste the JSON object from the interview prompt.",
    );
    external.rows = 5;
    const notice = node("p", null, "muted");
    p.append(
      details(
        "Import a ChatGPT review",
        field("Review JSON", external),
        button("Apply review", () => {
          try {
            const raw = external.value
              .trim()
              .replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi, "");
            const parsed = JSON.parse(raw);
            if (
              !parsed.ratings ||
              !Object.keys(dimensions).every(
                (k) =>
                  Number.isInteger(parsed.ratings[k]) &&
                  parsed.ratings[k] >= 0 &&
                  parsed.ratings[k] <= 4,
              )
            )
              throw Error();
            if (
              !["weaknesses", "improvement", "topics", "summary"].every(
                (k) => typeof parsed[k] === "string" && parsed[k].trim(),
              )
            )
              throw Error();
            for (const k of Object.keys(dimensions))
              r.ratings[k] = parsed.ratings[k];
            for (const k of ["weaknesses", "improvement", "topics", "summary"])
              r[k] = parsed[k].trim().slice(0, 16000);
            r.source = "Imported interviewer review";
            ctx.save();
            ctx.render();
          } catch {
            feedback(
              notice,
              "Include all six integer ratings from 0 to 4 and the four written feedback fields from the prompt.",
            );
          }
        }),
      ),
      notice,
      form,
    );
    if (a.external && !a.turns.length)
      p.append(
        button("Return to prompt", () => {
          a.stage = "answer";
          ctx.save();
          ctx.render();
        }),
      );
  }
  function history(root, ctx, d) {
    const p = panel(root, "Interview history");
    if (!d.sessions.length) {
      p.append(
        node("p", "Your reviewed sessions will appear here.", "muted"),
        button("Start a mock", () => nav(ctx, "practice"), true),
      );
      return;
    }
    for (const s of d.sessions.slice().reverse()) {
      const body = node("div", null, "stack");
      body.append(
        node(
          "p",
          (s.source || "Self-review") + " · " + s.minutes + " min",
          "muted",
        ),
        node("h3", "Evidence"),
        node("p", s.summary),
      );
      const list = node("ul");
      for (const [k, [label]] of Object.entries(dimensions))
        list.append(node("li", label + " · " + s.ratings[k] + "/4"));
      body.append(list);
      for (const [k, label] of [
        ["weaknesses", "Work on"],
        ["improvement", "Next attempt"],
        ["topics", "Revision topic"],
      ])
        body.append(node("h4", label), node("p", s[k]));
      if (s.turns?.length) body.append(transcript(s.turns));
      body.append(button("Practise this mode", () => nav(ctx, s.mode)));
      p.append(
        details(
          s.date + " · " + M.modes[s.mode][0] + " · " + s.score + "/100",
          body,
        ),
      );
    }
  }
  function candidates(ctx) {
    const d = data(ctx),
      rotationMode = rotation[dayIndex(ctx)],
      modes = new Set([rotationMode]);
    if (dayIndex(ctx) === 1) modes.add("resume");
    const weak = Object.keys(M.modes)
      .map((k) => lastOf(d, k))
      .filter((s) => s && s.score < 75)
      .sort((a, b) => a.score - b.score);
    if (weak.length) modes.add(weak[0].mode);
    if (d.active) modes.add(d.active.mode);
    return Array.from(modes, (mode) => {
      const last = lastOf(d, mode);
      let due = "";
      if (last && last.score < 75) {
        const date = new Date(last.date + "T12:00:00");
        date.setDate(date.getDate() + (last.score < 55 ? 1 : 3));
        due =
          date.getFullYear() +
          "-" +
          String(date.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(date.getDate()).padStart(2, "0");
      }
      return {
        id: "interview-" + mode,
        category: "interview",
        title: "Practise " + M.modes[mode][0],
        detail: last
          ? "Revisit " + last.topics
          : "Answer one question and defend a decision.",
        ref: mode,
        route: "interview",
        weakness: last ? Math.round((100 - last.score) / 20) : 0,
        due,
        stage: 1,
      };
    });
  }
  function render(root, ctx) {
    root.replaceChildren();
    const d = data(ctx),
      ref = ctx.ref || "practice",
      active = ref === "profile" || ref === "history" ? ref : "practice";
    const tabs = node("div", null, "row chips");
    tabs.setAttribute("aria-label", "Interview sections");
    for (const [id, label] of [
      ["practice", "Mock interview"],
      ["profile", "Résumé & stories"],
      ["history", "History"],
    ]) {
      const b = button(label, () => nav(ctx, id), active === id);
      if (active === id) b.setAttribute("aria-current", "page");
      tabs.append(b);
    }
    root.append(tabs);
    if (ref === "profile") {
      profile(root, ctx, d);
      return;
    }
    if (ref === "history") {
      history(root, ctx, d);
      return;
    }
    if (d.active) {
      session(root, ctx, d);
      return;
    }
    config(root, ctx, d, ref);
  }
  window.Interview = { render, candidates };
})();

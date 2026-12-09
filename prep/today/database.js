/* One atomic snapshot keeps the attempt, review schedule and today's credit together. */
window.StudioDB = (() => {
  let db,
    revision = 0,
    writer = Promise.resolve();
  const defaults = () => ({
    schema: 1,
    manual: {
      goal: "Prepare for campus and product-company SDE interviews in C++.",
      focus: "balanced",
      subjects: ["dsa", "design", "core", "dev", "interview"],
      weekly: 4,
      stage: 1,
      weeklyMocks: 1,
      notes:
        "Practise unfamiliar questions, explain choices aloud and review misses. Start design with requirements and a working implementation.",
      stageName: "Foundations",
      rotation: ["dsa", "core", "design", "interview", "dev"],
    },
    settings: { mode: "Normal", minutes: 110 },
    days: {},
    activity: [],
    dsa: {},
    learning: {},
    interview: {},
  });
  async function open() {
    const result = await new Promise((resolve, reject) => {
      const req = indexedDB.open("placement-studio", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("workspace");
      req.onerror = () => reject(req.error);
      req.onblocked = () =>
        reject(
          new Error("Close another open copy of the workspace and retry."),
        );
      req.onsuccess = () => resolve(req.result);
    });
    db = result;
    db.onversionchange = () => db.close();
    const row = await new Promise((resolve, reject) => {
      const r = db
        .transaction("workspace")
        .objectStore("workspace")
        .get("current");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    revision = row?.revision || 0;
    return row?.state || defaults();
  }
  function save(state) {
    const snapshot = structuredClone(state);
    const job = writer.then(
      () =>
        new Promise((resolve, reject) => {
          const tx = db.transaction("workspace", "readwrite"),
            store = tx.objectStore("workspace"),
            check = store.get("current");
          let conflict = false;
          check.onsuccess = () => {
            if ((check.result?.revision || 0) !== revision) {
              conflict = true;
              tx.abort();
              return;
            }
            store.put({ revision: revision + 1, state: snapshot }, "current");
          };
          tx.oncomplete = () => {
            revision++;
            resolve();
          };
          tx.onabort = () =>
            reject(
              new Error(
                conflict
                  ? "Another tab saved progress. Export your current work, then reload this tab."
                  : "Saving failed. Export a backup before closing this page.",
              ),
            );
          tx.onerror = () => {};
        }),
    );
    writer = job.catch(() => {});
    return job;
  }
  function validate(s) {
    const obj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
    const dateKey = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k);
    const collection = (entries, validator) =>
      Array.isArray(entries) && entries.every(validator);
    const sessions = (entry, validator) =>
      obj(entry) &&
      (entry.sessions === undefined || collection(entry.sessions, validator));
    const basicRecord = (e) =>
      obj(e) &&
      typeof e.id === "string" &&
      dateKey(e.date) &&
      Number.isFinite(e.minutes) &&
      e.minutes >= 0;
    const practice = (e) =>
      basicRecord(e) &&
      typeof e.kind === "string" &&
      Number.isInteger(e.confidence);
    const score = (e) =>
      basicRecord(e) &&
      typeof e.mode === "string" &&
      obj(e.ratings) &&
      Number.isFinite(e.score);
    const settingsValid =
      s &&
      obj(s.settings) &&
      Number.isInteger(s.settings.minutes) &&
      s.settings.minutes >= 0 &&
      s.settings.minutes <= 480;
    const valid =
      s &&
      s.schema === 1 &&
      settingsValid &&
      ["manual", "days", "dsa", "learning", "interview"].every((k) =>
        obj(s[k]),
      ) &&
      collection(s.manual.subjects, (k) =>
        defaults().manual.subjects.includes(k),
      ) &&
      s.manual.subjects.length > 0 &&
      Number.isInteger(s.manual.stage) &&
      s.manual.stage >= 1 &&
      s.manual.stage <= 4 &&
      Number.isInteger(s.manual.weekly) &&
      s.manual.weekly >= 1 &&
      s.manual.weekly <= 7 &&
      collection(
        s.activity,
        (e) =>
          basicRecord(e) &&
          typeof e.title === "string" &&
          typeof e.category === "string",
      ) &&
      Object.entries(s.days).every(
        ([key, day]) =>
          dateKey(key) &&
          obj(day) &&
          Number.isFinite(day.minutes) &&
          collection(
            day.tasks,
            (t) =>
              obj(t) &&
              typeof t.title === "string" &&
              typeof t.ref === "string" &&
              typeof t.category === "string",
          ),
      ) &&
      Object.values(s.dsa).every(
        (e) =>
          obj(e) &&
          (e.attempts === undefined ||
            collection(
              e.attempts,
              (a) => basicRecord(a) && typeof a.result === "string",
            )),
      ) &&
      Object.values(s.learning).every((e) => sessions(e, practice)) &&
      sessions(s.interview, score) &&
      (!s.interview.active ||
        (obj(s.interview.active) &&
          typeof s.interview.active.mode === "string" &&
          Array.isArray(s.interview.active.turns)));
    if (!valid) throw Error("Choose a valid Placement Studio backup.");
    return s;
  }
  return { open, save, validate, defaults };
})();

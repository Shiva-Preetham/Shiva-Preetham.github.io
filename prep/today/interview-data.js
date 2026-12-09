/* Public résumé facts. Project ownership details and practice answers stay in the learner's journal. */
window.InterviewMaterial = {
  source:
    "https://shiva-preetham.github.io/assets/Shiva_Preetham_Chelimila_Resume.pdf",
  sections: {
    Education: "B.Tech in Computer Science and Engineering, JIIT (2024–2028).",
    Skills:
      "C++, Python, SQL, JavaScript, TypeScript, React, FastAPI, SQLAlchemy, pytest, GitHub Actions, PyTorch and scikit-learn.",
    Projects:
      "SaveFlow, MarketLens Intelligence, MalariaVision, Multi-Modal Claim Evidence Verifier.",
    Achievements:
      "HackerRank Orchestrate — rank 227 of 1,773. Rank 1 in JIIT admission counseling. 300+ LeetCode problems solved.",
    Certifications:
      "Machine Learning Specialization (Stanford Online / Coursera), Financial Markets with Honors (Yale / Coursera), Scalable Data Science and Solid State Physics (NPTEL).",
  },
  projects: [
    {
      name: "SaveFlow",
      claims: [
        "The PayPal sandbox app evaluates a subscriber cancellation and selects an offer permitted by merchant policy.",
        "PayPal webhook handling verifies signatures and deduplicates on event ID.",
        "The résumé reports zero policy violations across 50 evaluation cases and 35 offline unit and API tests.",
      ],
      questions: [
        "Trace a cancellation from the React interface through FastAPI to a merchant-approved offer.",
        "What happens when two deliveries of the same PayPal event overlap?",
        "Which policy boundaries did the 50 evaluation cases cover? Which behavior still needs testing?",
      ],
    },
    {
      name: "MarketLens Intelligence",
      claims: [
        "The app persists watchlists with FastAPI and SQLAlchemy and presents analytics in a JavaScript dashboard.",
        "A per-stock Random Forest and XGBoost ensemble predicts five-day price direction.",
        "Portfolio analysis includes drawdown and holdings import from screenshots and structured files.",
      ],
      questions: [
        "Trace a watchlist update from the dashboard to storage and back.",
        "How did you separate training and evaluation dates for the five-day target?",
        "How does the holdings importer handle an uncertain reading from a screenshot?",
      ],
    },
    {
      name: "MalariaVision",
      claims: [
        "A four-person course team developed a blood-smear image processing and classification project.",
        "The pipeline uses classical preprocessing and a MobileNetV2 classifier exported to ONNX.",
        "The résumé reports 96.3% recall on a held-out set of 4,144 images.",
      ],
      questions: [
        "Which part of the four-person project did you implement yourself?",
        "Trace an image through preprocessing and inference. Which output did you personally validate?",
        "How was the held-out set formed, and what does the reported recall tell you about missed cases?",
      ],
    },
    {
      name: "Multi-Modal Claim Evidence Verifier",
      claims: [
        "Per-image analysis feeds a second synthesis pass and a deterministic rule layer.",
        "The résumé reports 20 correct claim-status predictions on a held-out set of 20.",
        "The project uses rate-limited execution and backoff for provider limits.",
      ],
      questions: [
        "Follow one damage claim through both passes. What is the contract between them?",
        "Which failure cases might the 20 held-out claim-status examples miss?",
        "What does the system do when the model provider remains unavailable?",
      ],
    },
  ],
  modes: {
    dsa: [
      "DSA",
      "Explain how you would return the most frequent k values in a stream. What assumptions do you need?",
      "Which input breaks your simplest approach?",
      "How does your complexity change if k is close to n?",
    ],
    core: [
      "Core CS",
      "Two requests update the same database row. Describe one outcome you must prevent.",
      "Walk through a concrete interleaving that produces the wrong outcome.",
      "Which isolation or locking choice solves your example? What does it cost?",
    ],
    resume: [
      "Résumé",
      "Give me a one-minute walkthrough of your résumé for a graduate software engineering role.",
      "What evidence from your own work supports your strongest claim?",
      "Which gap are you working on and how are you measuring improvement?",
    ],
    project: [
      "Project deep dive",
      "Introduce the problem your project solves.",
      "Where is the most fragile boundary in the implementation?",
      "Describe the smallest experiment that would change your design decision.",
    ],
    lld: [
      "Low-level design",
      "Model a parking lot that supports several vehicle sizes and charges on exit. Clarify one requirement first.",
      "Which object owns allocation and how would you test it without a real clock?",
      "Two entrances request the last spot together. Where does your design arbitrate?",
    ],
    hld: [
      "High-level design",
      "Design a notification service for a campus portal. Begin by narrowing the requirements.",
      "Which data must survive a worker restart?",
      "What would you measure to distinguish a backlog from a slow downstream provider?",
    ],
    react: [
      "React",
      "An older search response overwrites newer results in a React view. Walk me through the lifecycle.",
      "How would you reproduce the response ordering reliably in a component test?",
      "What changes when the component unmounts during the request?",
    ],
    fastapi: [
      "FastAPI",
      "Design a FastAPI endpoint that creates an order. Describe validation and database session ownership.",
      "What happens if the client retries after the write has committed?",
      "How would you test the failure path independently of an external service?",
    ],
    behavioral: [
      "Behavioral",
      "Describe a decision you personally owned.",
      "What alternative did you seriously consider?",
      "What evidence tells you how your decision turned out?",
    ],
    mixed: [
      "Mixed technical",
      "A React form sometimes creates duplicate records through a FastAPI endpoint. Where would you investigate first?",
      "Which guarantee belongs in the database?",
      "How would you demonstrate the fix under simultaneous requests?",
    ],
    full: [
      "Full placement simulation",
      "Give a short introduction and choose one project you can defend in depth.",
      "Design a way to find the first repeated ID in a large event stream.",
      "Explain how two simultaneous writers affect your design.",
      "Describe a disagreement about a technical choice. What did you personally do?",
    ],
  },
  principles: [
    [
      "Customer Obsession",
      "Describe a time that user feedback made you change a technical decision.",
    ],
    [
      "Ownership",
      "Describe an unresolved problem that you took responsibility for.",
    ],
    [
      "Invent and Simplify",
      "What did you remove from a design to make it easier to use or maintain?",
    ],
    [
      "Are Right, A Lot",
      "When did another person's evidence change your judgment?",
    ],
    [
      "Learn and Be Curious",
      "Tell me about a tool you learned to solve a specific problem.",
    ],
    [
      "Hire and Develop the Best",
      "Describe a time you helped a teammate become independent.",
    ],
    [
      "Insist on the Highest Standards",
      "Which quality issue did you find, and how did you prevent a repeat?",
    ],
    [
      "Think Big",
      "What assumption did you challenge to expand the impact of a project?",
    ],
    [
      "Bias for Action",
      "When did you make a reversible decision with incomplete information?",
    ],
    ["Frugality", "How did a cost or time constraint change what you built?"],
    [
      "Earn Trust",
      "Describe a mistake you communicated to someone who depended on your work.",
    ],
    [
      "Dive Deep",
      "When did the data disagree with your initial explanation of a bug?",
    ],
    [
      "Have Backbone; Disagree and Commit",
      "When did you disagree with a team decision and then help deliver it?",
    ],
    [
      "Deliver Results",
      "What did you deliver under a deadline, and how did you verify the result?",
    ],
    [
      "Strive to Be Earth’s Best Employer",
      "How did you help someone feel included in a team decision?",
    ],
    [
      "Success and Scale Bring Broad Responsibility",
      "Which consequence for people outside your team changed your design?",
    ],
  ],
};

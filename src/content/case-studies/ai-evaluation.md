---
title: AI application evaluation and continuous learning
hook: "The correction that caused new errors"
summary: A release process for AI features. Each change is scored against real cases, blocked if it makes something worse, and watched after launch, with failures turned into new tests.
industry: Software and platform teams with AI in production
status: proposed
order: 7
shape: loop
caption: "Each change goes round through the same tests. A person reviews what fails."
label: A person reviews
stack: [Python, Azure AI Foundry, GitHub Actions, SQL, Power BI]
diagram:
  columns: [Change, Test set, Scoring, Gate, Release, Follow-up]
  nodes:
    change: { label: New prompt or model, col: 0, row: 0 }
    cases: { label: Evaluation cases, col: 1, row: 0 }
    score: { label: Checks and judges, col: 2, row: 0 }
    gate: { label: Release gate, col: 3, row: 0 }
    small: { label: Small rollout, col: 4, row: 0 }
    live: { label: Live monitoring, col: 5, row: 0 }
    block: { label: Release blocked, col: 4, row: 1 }
    review: { label: Reviewer labels it, col: 5, row: 1, person: true }
  routes:
    - name: A change that improves things
      steps:
        - { at: change, text: "Someone proposes a shorter prompt and a cheaper model." }
        - { at: cases, text: "The change runs on real, anonymized cases grouped by task." }
        - { at: score, text: "Code checks format, figures and citations. A judge model scores the rest." }
        - { at: gate, text: "Every group has to hold its score. An average is not enough." }
        - { at: small, text: "A small share of traffic gets the new version first." }
        - { at: live, text: "The same scores are tracked on live samples, with cost and speed." }
    - name: A change that breaks something
      steps:
        - { at: change, text: "A prompt edit fixes one complaint." }
        - { at: cases, text: "The same cases run against the edited version." }
        - { at: score, text: "Answers about refunds now leave out the time limit." }
        - { at: gate, text: "The overall score rises, but one critical group falls." }
        - { at: block, text: "The release stops, and the failing cases are listed." }
        - { at: review, text: "A reviewer confirms the failure and adds it to the permanent test set." }
---

## Industry context

Teams are putting language models into support, finance and operations. The code around the model is tested. The model's behaviour often is not.

## Business challenge

A prompt edit fixes one answer and breaks others that nobody was looking at. Then the provider updates the model. Without a test set, no one can say whether this week's version is better than last week's.

## Existing process

A few people try their favourite questions before each release and decide by feel. Users report the problems, and each one is fixed on its own.

## Proposed architecture

Live traffic is sampled, anonymized and labelled to build an evaluation set. Every change to a prompt, model or data source runs against it. A gate compares the result with the current version, group by group. What passes goes to a small share of traffic first, and failures found in production become permanent test cases.

## Technical implementation

- **Cases from production.** They are grouped by task and by known type of failure, so a score can be read at that level.
- **Cheap checks first.** Format, citations and figures are verified in code. A judge model handles only what rules cannot.
- **Judges are tested as well.** A judge is compared with human labels and used only where the two agree often enough.
- **A gate for each group.** A gain overall cannot hide a loss in a critical group.

## Business value

Releases speed up because arguments about quality can be settled with evidence. Switching to a cheaper model becomes a cost decision with known consequences. Useful measures are regressions caught before and after release, time from a reported failure to a new test, and cost per evaluated change.

## Security and governance

Production samples are masked before they enter the test set, and access to raw conversations is limited and logged. The evaluation record shows who approved each release and on what evidence. That helps with documentation duties under rules such as the EU AI Act.

## Lessons learned

- A small set of well-chosen cases is worth more than a large generated one.
- Write the failing test before the fix. The test stays useful long after the fix is forgotten.
- Hold back some cases that nobody tunes against. Otherwise the score improves and the product does not.

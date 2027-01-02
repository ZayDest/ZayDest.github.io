---
title: Enterprise data governance and historical data management
hook: "Why last year’s report changed overnight"
summary: Keeping every version of key business records with the dates they applied, so a report can be reproduced as it was and the reason for a change can be found.
industry: Organizations whose structure, clients or regions change often
status: proposed
order: 8
shape: shells
caption: "Every version of a record is kept. The maroon tab marks the one a person decides on."
label: A person decides
stack: [Microsoft Fabric, Delta Lake, PySpark, SQL, Microsoft Purview, Power BI]
diagram:
  columns: [Source change, Detection, Validation, History, Use, Who gets it]
  nodes:
    source: { label: HR and CRM records, col: 0, row: 0 }
    diff: { label: Change detection, col: 1, row: 0 }
    check: { label: Date checks, col: 2, row: 0 }
    history: { label: Type 2 history, col: 3, row: 0 }
    view: { label: Point-in-time view, col: 4, row: 0 }
    reader: { label: Report readers, col: 5, row: 0 }
    conflict: { label: Conflicting record, col: 3, row: 1 }
    steward: { label: Data owner decides, col: 5, row: 1, person: true }
  routes:
    - name: A routine change
      steps:
        - { at: source, text: "An employee moves from audit to advisory on 1 April." }
        - { at: diff, text: "A hash of the tracked fields differs from the stored version." }
        - { at: check, text: "The new dates do not overlap with the old ones or leave a gap." }
        - { at: history, text: "The audit row closes on 31 March, and a new advisory row opens." }
        - { at: view, text: "March hours stay with audit. April hours go to advisory." }
        - { at: reader, text: "Last year’s report still shows last year’s structure." }
    - name: Two systems disagree
      steps:
        - { at: source, text: "HR says the move happened on 1 April. The CRM says 15 April." }
        - { at: diff, text: "Both changes are detected in the same load." }
        - { at: check, text: "The two versions would overlap for a fortnight." }
        - { at: conflict, text: "The record is held with both dates and their sources." }
        - { at: steward, text: "The owner of that field chooses, and the choice is kept with the record." }
---

## Industry context

People change departments. Clients merge and get renamed. Regions are redrawn. Each of these changes how past results are grouped.

## Business challenge

Run last year's report today and it gives a different answer, because the old department was overwritten with the new one. Nobody edited the report, so nobody can explain the difference.

## Existing process

Dimension tables hold current values only. When history matters, someone goes looking for an old export. It is rarely clear who owns a given field.

## Proposed architecture

Type 2 dimensions keep a row for every version of a record, with the dates it was valid. Facts join to the version that applied on the transaction date. Reports then offer two views: as things were at the time, and restated to today's structure. Each governed field has a named owner, and conflicting updates go to them.

## Technical implementation

- **Hash comparison.** Tracked fields are hashed for each row. When the hash changes, the current version closes and a new one opens.
- **Surrogate keys.** Facts point to a version of a customer or employee, so the link survives later changes.
- **Late arrivals.** A change that turns up late is inserted at its effective date, and the affected facts are re-pointed.
- **Tests on every load.** One current row per business key, no overlapping dates and no gaps.

## Business value

Someone who asks the same question twice gets the same figure, and reorganizations stop breaking trend lines. Useful measures are the share of restatements that can be explained, the number of unresolved ownership conflicts, and the time it takes to answer "why did this change?"

## Security and governance

Only fields with a reporting need are tracked, because the history of personal data is still personal data. Retention and erasure rules apply to old versions too. Access follows the current structure, so someone who moves team does not keep their old view.

## Lessons learned

- Choose which fields deserve history. Tracking everything makes tables larger and questions harder.
- Ask which view people want before building. "As it was" and "as it is now" are both right, and mixing them in one chart is where confusion starts.
- Store the load date and the effective date. They answer different questions.

---
title: Enterprise data platform modernization on Microsoft Fabric
hook: "Two revenue numbers that both look correct"
summary: Replacing a web of scheduled extracts with one governed lakehouse, so every report reads the same tables and a failed load is visible before anyone opens a dashboard.
industry: Professional services and other project-based businesses
status: proposed
order: 1
shape: layers
caption: "Records as received, cleaned and ready to report. The maroon one waits for its owner."
label: Data owner decides
stack: [Microsoft Fabric, OneLake, Data Factory pipelines, PySpark, Delta Lake, Direct Lake, Power BI, Microsoft Purview]
diagram:
  columns: [Sources, Ingestion, Raw layer, Checks, Outcome, Who acts]
  nodes:
    erp: { label: Finance and ERP, col: 0, row: 0 }
    crm: { label: CRM and projects, col: 0, row: 1 }
    pipe: { label: Metadata pipeline, col: 1, row: 0 }
    bronze: { label: Bronze tables, col: 2, row: 0 }
    checks: { label: Quality rules, col: 3, row: 0 }
    gold: { label: Semantic model, col: 4, row: 0 }
    report: { label: Report readers, col: 5, row: 0 }
    hold: { label: Quarantine table, col: 4, row: 1 }
    owner: { label: Data owner decides, col: 5, row: 1, person: true }
  routes:
    - name: A normal load
      steps:
        - { at: erp, text: "Changed ledger rows are picked up by timestamp, on the schedule finance needs." }
        - { at: pipe, text: "One pipeline reads a control table and loops through every source listed there." }
        - { at: bronze, text: "Rows land exactly as they arrived, so any later step can be replayed." }
        - { at: checks, text: "Keys, dates and totals are tested before the data moves on." }
        - { at: gold, text: "Measures are defined once, with row-level security applied in the model." }
        - { at: report, text: "Every report reads the same model, so the same question gets the same number." }
    - name: A load that fails a check
      steps:
        - { at: crm, text: "A project arrives without a client code." }
        - { at: pipe, text: "The load itself succeeds. Nothing looks wrong yet." }
        - { at: bronze, text: "The incomplete row is stored as received, with the run that brought it." }
        - { at: checks, text: "A blocking rule catches the missing code before it reaches a report." }
        - { at: hold, text: "The row waits here with the rule that caught it. The rest of the load continues." }
        - { at: owner, text: "The named owner fixes it at the source or accepts it, and the choice is recorded." }
---

## Industry context

Groups that grow by acquisition, or by opening new regions, collect systems along the way. Finance runs on one ERP, projects on another tool, people data on a third, and each has its own export.

## Business challenge

Two teams report different revenue for the same month, and both can show how they calculated it. The extracts ran at different times, or applied different filters, or joined on a client name that had been corrected in only one place. People stop trusting the reports long before anyone works out which one is right.

## Existing process

The usual starting point is a set of nightly jobs that copy tables into a database or a shared folder. Analysts pull from there into spreadsheets. Most jobs overwrite whatever was loaded the day before, and a failed run gets noticed when somebody asks why the numbers have not moved.

## Proposed architecture

One lakehouse on OneLake, in three layers. Bronze keeps data as it arrived. Silver cleans it, sets types and keeps history. Gold holds the business tables behind a single semantic model, and every report reads from that model.

Development, test and production are separate workspaces. Changes are promoted through Git, so nobody edits production by hand.

## Technical implementation

- **Ingestion by metadata.** A control table lists each source object with its load type, key and watermark column. Adding a source means adding a row to that table.
- **Incremental loads.** PySpark notebooks merge changed rows into Delta tables. Full reloads are kept for small reference tables.
- **Rules with consequences.** Every quality rule is marked as blocking or warning, and a blocking failure moves the affected rows to quarantine.
- **Direct Lake.** The semantic model reads Delta tables from OneLake, which removes a separate import refresh.

## Business value

Meetings move on from whose number is right. New sources take less effort because the pattern already exists. Progress can be measured by the share of loads that finish on time, the hours between source close and published report, and the number of duplicate reports retired.

## Security and governance

Row-level security sits in the semantic model, so it covers every report built on it. Pipelines run under workspace identities or service principals instead of personal accounts. Lineage shows which reports sit downstream of a table before anyone changes it.

## Lessons learned

- Move one report from end to end before moving every table. That brings up the questions about security, naming and ownership while they are cheap to answer.
- Run old and new side by side until each difference has an explanation. Some of them turn out to be errors in the old report.
- Watch capacity from the first week. Idle notebook sessions still use it.

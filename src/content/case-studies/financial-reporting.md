---
title: Intelligent financial reporting and KPI automation
hook: "Month-end figures in time to act"
summary: A month-end pack where KPIs come from agreed definitions, rules find the variances, and a language model drafts commentary for a controller to approve.
industry: Finance teams in project and services businesses
status: proposed
order: 2
shape: bars
caption: "The figures of a closed month. One needs an explanation, and the controller signs it off."
label: Needs an explanation
stack: [Microsoft Fabric, PySpark, SQL, DAX, Power BI, Azure AI Foundry, Python]
diagram:
  columns: [Records, Preparation, KPI layer, Analysis, Draft, Who acts]
  nodes:
    gl: { label: General ledger, col: 0, row: 0 }
    time: { label: Timesheets, col: 0, row: 1 }
    prep: { label: Reconciled load, col: 1, row: 0 }
    kpi: { label: KPI definitions, col: 2, row: 0 }
    variance: { label: Variance rules, col: 3, row: 0 }
    draft: { label: Commentary draft, col: 4, row: 0 }
    sign: { label: Controller signs off, col: 5, row: 0, person: true }
    hold: { label: Pack on hold, col: 2, row: 1 }
    gap: { label: Difference report, col: 3, row: 1 }
    fix: { label: Controller investigates, col: 5, row: 1, person: true }
  routes:
    - name: Month-end, and the totals agree
      steps:
        - { at: gl, text: "Postings for the period are loaded with their entity, project and currency." }
        - { at: prep, text: "Loaded totals are compared with the ledger’s own control totals." }
        - { at: kpi, text: "Margin, utilization and realized rate are calculated from one agreed formula each." }
        - { at: variance, text: "Movements against budget and prior period are ranked by size and cause." }
        - { at: draft, text: "A language model turns the ranked table into sentences. It does no arithmetic." }
        - { at: sign, text: "The controller edits and approves. Nothing is distributed before that." }
    - name: Month-end, and the totals differ
      steps:
        - { at: time, text: "One region’s timesheets arrive a day late." }
        - { at: prep, text: "Hours no longer match the cost posted in the ledger." }
        - { at: hold, text: "The pack stops here, and readers see that it is on hold and why." }
        - { at: gap, text: "The mismatch is broken down by entity, project and posting date." }
        - { at: fix, text: "The controller corrects the period or accepts the difference with a note." }
---

## Industry context

Services businesses are judged on a handful of figures: revenue, margin, utilization, realized rate and work in progress. All of them depend on joining the ledger to timesheets and project data.

## Business challenge

The month-end pack takes days to assemble, and most of that time goes on collecting and checking. By the time leaders read why margin moved, the next month is well under way. KPI names are shared across regions while the formulas behind them differ.

## Existing process

Analysts export the ledger and timesheets, paste both into a workbook somebody built years ago, and fix what breaks. Commentary is written last, from memory and email threads.

## Proposed architecture

KPI definitions live in one versioned place, each with an owner, and the gold tables apply them. A variance step compares actuals with budget and prior period and ranks what moved. The language model receives that ranked table and drafts the commentary. A controller edits and approves it before anything goes out.

## Technical implementation

- **Control totals first.** Each load is reconciled to the ledger, and a mismatch beyond tolerance stops the pack.
- **Rates with dates.** Currency and cost rates carry validity dates, so a restated month uses the rate that applied then.
- **Arithmetic stays in SQL.** The model receives figures with identifiers. A check then confirms that every number in the text exists in the table it was given.
- **Versioned packs.** Each approved pack is stored with the definitions and data version behind it.

## Business value

Analysts spend their time on the movements that matter, and a director who asks where a number came from can get the answer from the report. Useful measures are days from close to pack, manual adjustments per cycle, and how much of the commentary the controller had to rewrite.

## Security and governance

Entity-level access is enforced in the semantic model. Draft commentary stays inside finance until sign-off. Prompts and outputs are logged with the data version, which gives auditors a trail, and financial data stays in the company's own cloud tenant.

## Lessons learned

- Settle the definitions before building anything. Many reporting arguments are about what a word means.
- Give the model a short, ranked table. Handing it the whole ledger produces longer commentary that says less.
- Keep the controller's edits. They show which variances the rules rank badly.

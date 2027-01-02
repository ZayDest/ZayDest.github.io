---
title: AI-powered quotation for made-to-order manufacturing
hook: "A price before the customer looks elsewhere"
summary: An agent reads the enquiry, finds comparable past jobs and assembles a costed draft. Fixed rules do the pricing, and an estimator approves every quote before it leaves.
industry: Made-to-order and engineer-to-order manufacturing
status: proposed
order: 4
shape: gear
caption: "A machine part as it is quoted. The price goes out once an estimator has signed it off."
label: Estimator signs off
stack: [Python, Azure AI Foundry, Azure AI Document Intelligence, SQL, Vector search, ERP integration]
diagram:
  columns: [Enquiry, Reading, History, Pricing, Drafting, Who acts]
  nodes:
    email: { label: Email and drawings, col: 0, row: 0 }
    read: { label: Requirements read, col: 1, row: 0 }
    past: { label: Comparable jobs, col: 2, row: 0 }
    rules: { label: Costing rules, col: 3, row: 0 }
    agent: { label: Drafting agent, col: 4, row: 0 }
    estimator: { label: Estimator approves, col: 5, row: 0, person: true }
    gaps: { label: Missing details, col: 2, row: 1 }
    ask: { label: Question drafted, col: 4, row: 1 }
    sales: { label: Sales sends it, col: 5, row: 1, person: true }
  routes:
    - name: A complete enquiry
      steps:
        - { at: email, text: "A customer sends a specification and a drawing." }
        - { at: read, text: "Quantities, materials and dates are extracted, each with a confidence score." }
        - { at: past, text: "Jobs with the same material, process and size range are found first." }
        - { at: rules, text: "Tested code calculates cost from current rates. The model cannot change a price." }
        - { at: agent, text: "The draft is assembled, with every assumption listed at the top." }
        - { at: estimator, text: "The estimator checks, edits and releases the quote." }
    - name: An enquiry with something missing
      steps:
        - { at: email, text: "The drawing has no surface finish, and the email does not mention one." }
        - { at: read, text: "The field is marked as unknown. It is not filled with a likely value." }
        - { at: gaps, text: "Costing does not start while a price-critical field is empty." }
        - { at: ask, text: "A short email asks the customer for the missing detail." }
        - { at: sales, text: "The account owner reads it, adjusts the tone and sends it the same day." }
---

## Industry context

In made-to-order manufacturing, every quote is a small engineering exercise. The price depends on material, labour hours, machine time, transport and how busy the shop floor is.

## Business challenge

Experienced estimators are few, and much of what they know sits in their heads and their workbooks. Simple enquiries queue behind complex ones, and two estimators can price the same job differently.

## Existing process

An estimator reads the enquiry, remembers a similar job, copies that workbook and adjusts it. When a dimension is missing the gap tends to surface late, sometimes after the price has gone out.

## Proposed architecture

An extraction step turns the email and its attachments into a structured requirement. Search finds comparable past jobs, and a rules engine calculates cost from current rates. An agent puts the draft together and lists what it assumed. The estimator edits and approves.

## Technical implementation

- **Confidence per field.** A missing or uncertain field leads to a question for the customer instead of a guess.
- **Pricing outside the model.** Rates, margin floors and rounding are code with tests around them.
- **Filter, then compare.** Material, process and size range narrow the past jobs before descriptions are compared for similarity.
- **Edits become data.** Each change an estimator makes is stored with a reason. Changes that repeat become new rules.

## Business value

Routine enquiries get a quicker reply, prices are consistent, and estimators have time for the jobs that need judgement. Useful measures are enquiry-to-quote time, win rate by response time, and quoted cost against actual cost.

## Security and governance

Customer drawings stay in the company's own tenant and are not used to train shared models. Margin rules are visible only to the roles that need them. Every quote keeps its inputs, the rule version and the name of the approver.

## Lessons learned

- Start with the job types that repeat. One-off engineering work is the wrong place to prove the idea.
- Clean up past quotes before searching them. A badly priced job makes a poor precedent.
- Put the assumptions at the top of the screen, because an experienced estimator looks for those first.

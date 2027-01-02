---
title: Automotive sales funnel and conversion intelligence
hook: "Where a car sale is lost, and why"
summary: Joining web, call-centre and showroom records into one timeline per customer, to show where enquiries stall and which ones a sales adviser should call today.
industry: Vehicle manufacturers and dealer groups
status: proposed
order: 5
shape: funnel
caption: "Many enquiries at the top, fewer at every step, and one that needs a call."
label: Needs a call
stack: [Microsoft Fabric, PySpark, SQL, Python, scikit-learn, Power BI]
diagram:
  columns: [Touchpoints, Matching, Funnel, Signal, Action, Who acts]
  nodes:
    web: { label: Web enquiries, col: 0, row: 0 }
    show: { label: Showroom visits, col: 0, row: 1 }
    match: { label: Customer matching, col: 1, row: 0 }
    events: { label: Stage timeline, col: 2, row: 0 }
    model: { label: Conversion model, col: 3, row: 0 }
    list: { label: Daily call list, col: 4, row: 0 }
    adviser: { label: Adviser calls, col: 5, row: 0, person: true }
    stall: { label: Stalled stage, col: 3, row: 1 }
    reason: { label: Reason codes, col: 4, row: 1 }
    manager: { label: Dealer manager acts, col: 5, row: 1, person: true }
  routes:
    - name: An enquiry likely to convert
      steps:
        - { at: web, text: "Someone configures a car online and asks for a call." }
        - { at: match, text: "Phone and email link the request to a showroom visit last month." }
        - { at: events, text: "Both contacts now sit on one timeline, in the order they happened." }
        - { at: model, text: "The model estimates the chance of a booking from the stages reached so far." }
        - { at: list, text: "The enquiry goes near the top of today’s list, with the reason shown." }
        - { at: adviser, text: "The adviser decides whether to call, and records what happened." }
    - name: An enquiry that stalls
      steps:
        - { at: show, text: "A customer takes a test drive and leaves without a follow-up date." }
        - { at: match, text: "The visit is matched to their earlier web enquiry." }
        - { at: events, text: "The test-drive stage opens. Nothing comes after it." }
        - { at: stall, text: "The stage passes its usual length for this car model and dealer." }
        - { at: reason, text: "The adviser picks a cause from a short list, such as price, stock or finance." }
        - { at: manager, text: "The manager sees which causes repeat and decides what to change." }
---

## Industry context

A car purchase moves through enquiry, contact, test drive, booking and delivery. The manufacturer sees the start and the end. Dealers see the middle, each in their own system.

## Business challenge

Enquiries drop out between stages, and the monthly report shows only totals. Nobody can say whether a sale was lost to a slow first call, a missing test-drive slot or a finance refusal.

## Existing process

Web enquiries are pushed to dealers, and follow-up is logged when there is time. One person can appear as three customers because their phone number was typed three ways.

## Proposed architecture

Every touchpoint is matched to one customer record and written as a timestamped event. The funnel is calculated from those events, so it no longer depends on a status field that gets overwritten. A model estimates the chance of conversion given what has happened so far. A separate rule watches for stages that run past their usual length.

## Technical implementation

- **Matching in tiers.** Exact phone and email come first, then name with postcode. Uncertain pairs stay separate until someone confirms them.
- **Splits by time.** The model trains on earlier months and is tested on later ones. A random split would let it see the future.
- **Calibrated scores.** Among enquiries scored at 0.3, about three in ten should convert, because dealers will plan their day around that number.
- **Reason codes.** A short fixed list, captured when a stage closes, keeps causes comparable between dealers.

## Business value

Advisers spend their calls on enquiries that are still alive, and the manufacturer can see which stage leaks by dealer and by car model. Useful measures are time to first contact, conversion between stages, and the difference between dealers who use the list and a comparison group who do not yet.

## Security and governance

Contact data is used only for the purposes the customer agreed to, with consent status held on the record. Protected characteristics and their close proxies stay out of the model. Each dealer sees only its own customers. Consent and retention rules differ between the EU, the Gulf and India, so they are set per market.

## Lessons learned

- Check the timestamps before modelling. If follow-ups are entered in one batch on a Friday, every dealer looks slow.
- An alert for stalled stages is often useful before the model is ready.
- Keep a comparison group during rollout, or nobody will know what the call list changed.

---
title: Your report didn't break. Your history did.
summary: When last year's numbers change on their own, the usual cause is a table that overwrites old values. Keeping a dated row for each version fixes it, if you decide early which fields deserve a history.
topic: Data Engineering
published: 2027-01-12
draft: true
references:
  - { title: "Type 2: Add new row", source: Kimball Group, url: "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/" }
  - { title: Slowly changing dimension type 2 in Fabric Data Factory, source: Microsoft Learn, url: "https://learn.microsoft.com/en-us/fabric/data-factory/slowly-changing-dimension-type-two" }
  - { title: "Table deletes, updates, and merges", source: Delta Lake documentation, url: "https://docs.delta.io/delta-update/" }
---

## The technical part

Picture an employee who moves from audit to advisory on 1 April. Most systems store that as an update: the word "audit" is replaced with "advisory". From that moment, every hour the person ever worked belongs to advisory, including last year's.

A Type 2 dimension stores the move as a second row. The audit row gets an end date of 31 March, and a new advisory row starts on 1 April. Each row has its own key, and each timesheet points to the row that was valid on the day of the work.

On a lakehouse, a merge can do this in one operation. It compares a hash of the tracked fields, closes the row where the hash changed, and inserts the new version. Two tests catch most mistakes: every person has exactly one current row, and no two rows for the same person overlap.

## What it means for a business

Reorganisations stop rewriting the past. Finance can show the year as it was reported and also restate it in today's structure, and can say which of the two is on the slide.

There is a cost. Tables grow, queries need a date, and someone has to own the decision about which fields to track.

## My view

I'd start with three questions for whoever reads the report. Do you want the past as it was, or as it would look today? Which changes have you had to explain in a meeting? Who decides when two systems disagree about a date? The answers usually cover the few fields that deserve a history. The rest can be overwritten without anyone missing them.

---
title: Retail computer vision and product validation
hook: "Proof of the shelf space you pay for"
summary: The system checks each shelf photo, rejects unusable or repeated images and compares the products with the agreed display. A reviewer decides the uncertain cases.
industry: Consumer goods brands and retailers
status: proposed
order: 6
shape: shelf
caption: "Every product on the shelf is recognized, except one. A reviewer names it."
label: A reviewer decides
stack: [Python, TensorFlow, OpenCV, Vector search, Azure]
diagram:
  columns: [Photo, Quality gate, Detection, Recognition, Decision, Who gets it]
  nodes:
    photo: { label: Store photo, col: 0, row: 0 }
    gate: { label: Blur and repeat check, col: 1, row: 0 }
    detect: { label: Find every product, col: 2, row: 0 }
    match: { label: Name each product, col: 3, row: 0 }
    rules: { label: Display rules, col: 4, row: 0 }
    field: { label: Field team, col: 5, row: 0 }
    low: { label: Low confidence, col: 4, row: 1 }
    review: { label: Reviewer decides, col: 5, row: 1, person: true }
  routes:
    - name: A clear photo
      steps:
        - { at: photo, text: "A field rep photographs a promotional display." }
        - { at: gate, text: "The photo is sharp enough and has not been submitted before." }
        - { at: detect, text: "Every pack on the shelf is outlined, whatever the brand." }
        - { at: match, text: "Each outline is compared with a library of product images." }
        - { at: rules, text: "Products, facings and position are checked against the agreed display." }
        - { at: field, text: "The rep gets the result while still in the store and can fix it." }
    - name: A photo the model is unsure about
      steps:
        - { at: photo, text: "The same display, photographed at an angle under bright lights." }
        - { at: gate, text: "It passes, but only just." }
        - { at: detect, text: "The packs are found." }
        - { at: match, text: "Two variants of one product score almost the same." }
        - { at: low, text: "The match is below the threshold set for that product." }
        - { at: review, text: "A reviewer names the variant, and the image joins the product library." }
---

## Industry context

Brands pay retailers for shelf space and promotional displays, and field teams send photos as proof. A national programme produces far more images than a team can check by eye.

## Business challenge

Manual checking is slow and varies from one reviewer to the next. Some photos are blurred, some show the wrong store, and some were already submitted last month.

## Existing process

Reviewers open photos one at a time, count facings and fill in a form. Disputes are settled weeks later, when the display has already gone.

## Proposed architecture

A quality gate rejects unusable or repeated photos while the person is still in the store. A detector finds every product on the shelf without naming it. A second step compares each crop with a product library, and rules check the result against the agreed display. Uncertain cases go to a reviewer, whose decision goes back into the library.

## Technical implementation

- **Finding and naming are separate.** New packaging needs a few reference images, and the detector does not have to be retrained.
- **Near-duplicate search.** Image fingerprints catch a photo that was resized or saved again before being resubmitted.
- **Splits by store.** Photos from one store never appear in both training and test data.
- **Thresholds by product.** A variant with a lookalike needs a stricter cut-off than a distinctive pack.

## Business value

Field teams get an answer during the visit, when the display can still be corrected, and payments rest on evidence. Useful measures are the share of photos decided without review, agreement with a second human reviewer, and cost per photo.

## Security and governance

Faces and number plates are blurred before storage. Location is kept at store level only. Images are deleted on a schedule agreed with the retailer.

## Lessons learned

- Fix the photo at the moment it is taken. A prompt to step back costs less than any improvement to the model.
- Report accuracy for each product. An average hides the small variants the brand cares about.
- Reviewers disagree with each other too. Measure that first, because it limits how well the model can score.

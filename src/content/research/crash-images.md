---
title: Spotting car crashes in 329 photos
summary: How far does a pretrained image network get when there are only a few hundred examples to learn from?
field: Computer vision
order: 3
shape: sheets
caption: "Photos around one decision: crash or no crash?"
label: "Crash or no crash?"
date: 2022-12-12
repo: https://github.com/ZayDest/Car_Accident_Classification
data: 329 photos in two classes, crash and no crash
result: 7 of 9 test photos right, and 9 is too few
tested: { right: 7, total: 9 }
---

## Method

A ResNet50 network trained on ImageNet supplied the image features, and its weights stayed frozen. A small classifier on top, with one layer of 256 units and a single output, was trained for 30 epochs on images resized to 256 by 256 pixels.

## Results

Validation accuracy after the last epoch was 86.5%, and it moved between 78% and 91% over the final three. On the test split the model got seven of nine photos right.

## Limitations

- The test split is one leftover batch of nine photos. One more mistake would move the score by eleven points, so it says very little about new images.
- The data loader reshuffles on every pass, so photos can move between the training and test splits. A fixed split is needed before trusting either figure.
- Pixels were scaled to between 0 and 1. ResNet50's weights expect a different scaling, which probably cost some accuracy.

---
title: Handwritten digits from random noise
summary: Training two networks against each other until one can draw digits that the other struggles to tell from real ones.
field: Generative models
order: 2
shape: digit
caption: "Random noise goes in and something like handwriting comes out. A\u00a0person judged the result by eye."
label: Judged by eye
date: 2022-12-12
repo: https://github.com/ZayDest/Handwritten_Digit_GAN
data: MNIST, split into 50,000 training, 10,000 validation and 10,000 test images
result: After 10,000 steps, the other network could barely tell them from real ones
---

## Method

The model is a DCGAN. A generator turns random noise into a 28 by 28 image, and a discriminator tries to tell those images from real ones. They were trained together for 10,000 steps with batches of 256, which took about 49 minutes. The same notebook trains a convolutional classifier on the real digits for comparison.

## Results

In the last logged steps the discriminator was right between 49% and 53% of the time, so it could barely separate generated digits from real ones. The separate classifier reached 99.5% accuracy on 10,000 validation images.

## Limitations

- The generated digits were judged by eye. There is no quality score, such as the Fréchet inception distance, to compare with other work.
- A discriminator at 50% can mean convincing digits. It can also mean a weak discriminator.
- The notebook does not check whether all ten digits are generated equally often, so a missing digit would go unnoticed.

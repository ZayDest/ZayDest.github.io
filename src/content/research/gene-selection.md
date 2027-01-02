---
title: Letting a swarm choose the genes
summary: Can a particle swarm pick a smaller set of genes and still separate cancer types with a simple nearest-neighbour model?
field: Feature selection
order: 1
shape: split
caption: "Most samples are easy to place. One was not."
label: Too close to call
date: 2022-12-12
repo: https://github.com/ZayDest/Cancer_Classification_PSO_KNN
data: 801 samples with 20,531 gene-expression features each
result: 240 of 241 test samples right, using half the genes
tested: { right: 240, total: 241 }
---

## Method

Each particle in the swarm is a yes or no for every gene. Ten particles moved for ten iterations. After each move, a nearest-neighbour model with five neighbours was trained on the chosen genes, and its error on held-out samples told the swarm which way to go. The data was split 70 to 30.

## Results

The best run kept 10,338 of 20,531 genes and classified 240 of the 241 held-out samples correctly, which is 99.6%. A second run with the same settings kept 10,238 genes and got 239 right.

## Limitations

- The swarm was scored on the same 241 samples used for the final figure, so the accuracy is optimistic. A separate validation set would fix that.
- Keeping about half the genes is close to what a random starting position gives. Ten iterations is a very short search across 20,531 dimensions.
- The notebook has no result for a model that uses every gene, so it does not show how much the selection helped.

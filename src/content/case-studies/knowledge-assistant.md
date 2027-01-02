---
title: Enterprise knowledge assistant with RAG and LLMs
hook: "Policies that staff quote from memory"
summary: An assistant that answers from company documents, shows the passage behind each answer, respects permissions, and passes the question to a person when the evidence is thin.
industry: Regulated and document-heavy organizations
status: proposed
order: 3
shape: answer
caption: "Company documents, the one passage that matters, and the answer that cites it."
label: The cited passage
stack: [Azure AI Foundry, Azure AI Search, Python, SharePoint, Microsoft Entra ID]
diagram:
  columns: [Content, Preparation, Index, Access, Response, Who gets it]
  nodes:
    docs: { label: Policies and contracts, col: 0, row: 0 }
    parse: { label: Document parsing, col: 1, row: 0 }
    index: { label: Search index, col: 2, row: 0 }
    access: { label: Permission filter, col: 3, row: 0 }
    answer: { label: Grounded answer, col: 4, row: 0 }
    reader: { label: Person who asked, col: 5, row: 0 }
    thin: { label: Too little evidence, col: 4, row: 1 }
    expert: { label: Expert replies, col: 5, row: 1, person: true }
  routes:
    - name: The documents cover it
      steps:
        - { at: docs, text: "Current versions only. Superseded documents are kept but marked as expired." }
        - { at: parse, text: "Clauses, tables and headings are split where the document splits them." }
        - { at: index, text: "Passages are searchable by exact wording and by meaning." }
        - { at: access, text: "Anything this person could not open in SharePoint is removed first." }
        - { at: answer, text: "The model writes from the remaining passages and cites each one." }
        - { at: reader, text: "They can open the source clause next to the sentence that uses it." }
    - name: The documents do not cover it
      steps:
        - { at: docs, text: "Nobody has written this policy down yet." }
        - { at: parse, text: "The nearest documents mention the subject only in passing." }
        - { at: index, text: "Search returns passages, but their relevance scores are low." }
        - { at: access, text: "The permission filter applies in the same way." }
        - { at: thin, text: "An evidence check fails, so the model is not asked to write an answer." }
        - { at: expert, text: "A named expert replies, and the gap goes on the documentation list." }
---

## Industry context

Insurance, banking, engineering and public bodies run on documents: policies, contracts, procedures, and the amendments to all of them.

## Business challenge

Staff know an answer exists and cannot find it. Keyword search returns every version of the same policy, so people ask a colleague, who answers from memory. A general chatbot makes this worse, because it answers fluently without having read any of it.

## Existing process

Documents sit in shared drives and SharePoint sites organized by department. Several versions of the same procedure are live at once, and nobody keeps a record of the questions that went unanswered.

## Proposed architecture

Documents are parsed by structure, indexed for both exact wording and meaning, and filtered by the reader's own permissions before anything is ranked. The model answers only from the passages it is given. An evidence check sits between search and answer. If it fails, the question goes to a named expert and the gap is recorded.

## Technical implementation

- **Split by structure.** Clauses, tables and sections become the units of search, each carrying its document version and validity dates.
- **Two kinds of search.** Keyword and vector results are merged and re-ranked. Contract numbers need the first, and paraphrased questions need the second.
- **A test set of real questions.** Subject experts write the expected answer and source for each. Search quality and answer quality are scored separately, because they fail for different reasons.
- **Permission to decline.** Below a set evidence score the assistant says what it looked for and who to ask.

## Business value

People lose less time searching and make fewer decisions from an outdated version. The organization also gets a running list of what its documentation is missing. Useful measures are the share of questions answered with a correct source, the share passed to an expert, and repeat questions by topic.

## Security and governance

Access is checked against the reader's identity on every query, so the model never receives a passage that person could not open. Text inside documents is treated as content and cannot trigger actions, which limits prompt injection. Logs are kept for a set period with personal data masked.

## Lessons learned

- Most wrong answers start in the search step. Look at the retrieved passages before editing the prompt.
- Retire old versions first. An assistant built on duplicate policies will quote the wrong one with a perfect citation.
- Count the questions it declines. The documentation team will learn more from those than from the ones it answers.

<!--
NOTE:
- This file is now the *slide deck* source of truth.
- The previous long-form version was preserved as `dev/presentation-notes.md`.
-->

# RAG Implementations & Strategies

### Devsearch TEDx — January 16, 2026

---

## What we'll cover today

- What breaks in naive RAG
- The 3 levers that matter: **chunking**, **retrieval**, **reranking**
- A side-by-side demo to make the differences visible

---

## The problem (why RAG exists)

LLMs are powerful, but production failures cluster around 3 issues:

- **Hallucinations / ungrounded answers**: retrieval improves faithfulness when the answer is anchored to external evidence (e.g., one large-scale study reports **+13% faithfulness** and **50% fewer unhelpful answers** with RAG) [1]
- **Knowledge cutoff**: the model can’t know yesterday’s docs, policies, or incidents
- **Long context isn’t a silver bullet**: many models degrade past very long contexts (e.g. beyond **~64K tokens**) and you still pay the cost/latency of processing huge prompts [2]

---

## The mental model

RAG turns the LLM into a reasoning layer over _retrieved evidence_:

1. **Retrieve** the best evidence for the question
2. **Generate** an answer constrained by that evidence
3. **Cite** sources so answers are auditable

---

## The basic RAG pipeline (two phases)

**Index (offline / when docs change)**:

- Load → chunk → embed → store (VectorDB + metadata)

**Query (per user request)**:

- Embed query → retrieve top‑K → (optional) rerank → generate grounded answer

---

## The Three Levers of Quality

If one of these fails, the whole pipeline fails:

1.  **Chunking**: "The first big lever." If the "answer" is split across chunks, retrieval can't find it cleanly.
2.  **Retrieval**: Finding the needle in the haystack (Semantics vs. Keywords).
3.  **Reranking**: Re-scoring the top candidates using a "smarter" model.

---

## Chunking: Quality starts here

Most “bad RAG answers” are actually chunking failures:

- **Too small** ⇒ missing context (the "why" or "how" is in the next chunk)
- **Too large** ⇒ diluted embeddings (meaning is "averaged out")
- **Broken facts** ⇒ a cut happens in the middle of a vital table or step list

Evidence: in the FRAMES evaluation, accuracy is about **0.40 without retrieval** and improves to about **0.66 with multi‑step retrieval** [3]. But multi-step retrieval only works if your chunks are coherent.

---

## Types of Chunking

How we slice the document determines what the model "sees":

- **Fixed-size**: Splits every N characters/tokens. fast but blind to meaning.
- **Structure-aware**: Respects natural boundaries like paragraphs and lists.
- **Recursive**: The "Gold Standard." Tries structure first (Headings > Paragraphs), and only splits smaller if a piece is still over the limit.
- **Semantic**: Uses embeddings to find topic shifts. Chunks stay contiguous but boundaries align with meaning.

---

## Chunking strategies (comparison)

| Strategy       | What it does                                            | When it wins         | Gotcha                |
| -------------- | ------------------------------------------------------- | -------------------- | --------------------- |
| **Fixed-size** | splits every N tokens/chars                             | quickest baseline    | breaks semantic units |
| **Recursive**  | splits by structure first (paragraph → sentence → word) | most docs            | variable chunk sizes  |
| **Semantic**   | splits at topic shifts using embeddings                 | dense technical docs | expensive indexing    |

---

## Retrieval: the second big lever

Three retrieval modes (same docs, same question):

- **Dense (vector)**: great for paraphrases/synonyms; can miss exact codes/IDs
- **Sparse (BM25)**: great for exact terms; weak on paraphrases
- **Hybrid**: combine dense + sparse so their failure modes cancel out

---

## Vectors & Embeddings

Representing text as numbers in high-dimensional space:

- **Older/Statistical**: **BoW (Bag of Words)**, **TF-IDF**. (Counts word frequency, but blind to word order or semantic meaning).
- **Dense Vectors**: 768 to 3072 dimensions. Captures *latent meaning*.
  - Examples: `text-embedding-3-small` (OpenAI), `e5-large-v2` (Microsoft).
- **Sparse Vectors**: High-dimensional, mostly zeros. Captures *exact keywords*.
  - Examples: **BM25**, **SPLADE** (learned sparse embeddings).
- **Where to store?**:
  - **Vector-only**: Pinecone, Chroma, Milvus.
  - **Multi-modal/Search**: Weaviate, ElasticSearch, Postgres (pgvector).

---

## Hybrid retrieval (rank fusion intuition)

We fuse ranked lists, not raw scores:

\[
\text{RRF}(d) = \sum_{systems}\frac{1}{k + \text{rank}(d)}
\]

**Formula breakdown**:
- **\(d\)**: A specific document or chunk.
- **\(rank(d)\)**: Its position in the results (1st, 2nd, etc.).
- **\(k\)**: A smoothing constant (usually **60**). It prevents a single top result from completely drowning out consensus across other systems.
- **Why?**: Scores from different models (cosine vs. BM25) aren't comparable. **Ranks** are.

---

## Reranking: the third big lever

Reranking reorders the top candidates for precision:

- Retrieve a broader candidate set (high recall)
- **Cross‑encoder rerank** to a small final set (high precision)

---

## What we’ll demo (side‑by‑side)

One document, one query — three pipelines:

- **Dense**
- **Hybrid**
- **Hybrid + rerank**

And we’ll repeat with different chunking strategies to show that:

- **Same retrieval method + different chunks ⇒ different results**

---

## Beyond the Basics: Advanced Retrieval

What we didn't cover today, but you should explore:

- **GraphRAG**: Mapping relationships between entities; excels at "global" questions like "What are the main themes in this doc?".
- **Agentic Retrieval**: Using LLMs as agents to decide *what* to search for and *how* to iterate (Multi-hop reasoning).
- **Contextual Retrieval**: Anthropic's method of prepending document-level context to every chunk to solve the "broken fact" problem.
- **Late Interaction (ColBERT)**: Storing embeddings per *token* instead of per *chunk* for ultra-precise matching.

---

## Takeaways (practical)

- **Start with Hybrid**: Best default for production (Semantics + Keywords).
- **Add Reranking**: Use when top-1 accuracy is critical; it’s the highest-ROI quality step.
- **Optimization Strategy**:
  - Use **Dense** for paraphrases & natural language.
  - Use **Sparse** for IDs, error codes, and technical jargon.
  - Use **Recursive Chunking** for structured docs (Markdown/HTML).
- **Evaluation over Models**: Spend more time on **chunking & eval** than on model shopping [4][5].

---

## References

[1] Pinecone — “Does RAG improve performance even on information inside the model’s training set?” (reports **+13% faithfulness** for GPT‑4‑turbo and **50% fewer unhelpful answers** with RAG): [RAG study](https://www.pinecone.io/blog/rag-study/)

[2] “Long Context RAG Performance of Large Language Models” (evaluates very long contexts; notes degradation for many models past long context lengths such as **~64K tokens**): [arXiv:2411.03538](https://arxiv.org/abs/2411.03538)

[3] “FRAMES: Fact, Fetch, and Reason: A Unified Evaluation of Retrieval‑Augmented Generation” (reports ~**0.40** accuracy without retrieval vs ~**0.66** with multi‑step retrieval): [arXiv:2409.12941](https://arxiv.org/abs/2409.12941)

[4] “Rethinking Chunk Size For Long‑Document Retrieval” (reports chunk size tradeoffs including **64–128** vs **512–1024 tokens** by query type): [arXiv:2505.21700](https://arxiv.org/abs/2505.21700)

[5] NVIDIA Developer Blog — “Finding the best chunking strategy for accurate AI responses”: [NVIDIA chunking benchmark write‑up](https://developer.nvidia.com/blog/finding-the-best-chunking-strategy-for-accurate-ai-responses/)

[6] “Blended RAG” (combines sparse/dense/hybrid retrieval strategies in a single system): [arXiv:2404.07220](https://arxiv.org/abs/2404.07220)

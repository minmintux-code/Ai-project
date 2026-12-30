# Day 1: The Big Picture — AI Family and Project Overview

## 1. The AI Family

```mermaid
flowchart TB
    subgraph AI["Artificial intelligence (tasks that usually need human thinking) — e.g. rule-based college bot"]
        subgraph ML["Machine learning (learns patterns from examples) — e.g. email spam filter"]
            subgraph DL["Deep learning (neural networks with many layers) — e.g. face unlock"]
                GEN["Generative AI and LLMs (creates new text, images, code) — e.g. Gemini / keyboard reply"]
            end
        end
    end
```

- **Artificial intelligence (AI):** Software doing tasks that usually need human thinking (example: a chess engine or smart assistant).
- **Machine learning (ML):** Computer learns a pattern from examples (example: spam detection or fruit classification).
- **Deep learning (DL):** Neural networks with many layers (example: face unlock or handwritten digit recognition).
- **Generative AI and LLMs:** Creates new text, pictures, sound, or code token by token (example: keyboard next-word suggestion or Gemini answering from an FAQ).

Note: A plain calculator follows fixed arithmetic rules and learns nothing from examples, so it is ordinary software, not AI.

## 2. Five AI Features Sorted by Type

| Feature | Takes in | Gives out | Predict or create? | AI family layer |
| --- | --- | --- | --- | --- |
| Face unlock | Camera picture | Is it the owner? | Predict | Deep learning |
| Keyboard suggestion | Typed words | Next word | Create | Generative AI / LLM |
| Voice-to-text dictation | Spoken audio | Transcribed text | Predict | Deep learning |
| Photo gallery search (e.g. "book") | Photos and query | Matching images | Predict | Deep learning |
| Smart message reply | Incoming message | Draft reply | Create | Generative AI / LLM |

## 3. The Project: College FAQ Helper

```mermaid
flowchart LR
    B["Browser (question)"] --> F["Flask (checks input)"]
    F --> S["Search (best FAQ section)"]
    S --> M["Model (writes from it)"]
    M --> R["Reply (answer and source)"]
```

- If no matching section is found, the model is not called and the app says: `"I do not know. Please contact the office."`
- If the AI model is unavailable, the approved FAQ section text is shown directly.
- Interview summary: "My project is a generative AI application: it uses an LLM, but only to answer from approved text."

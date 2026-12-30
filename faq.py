import re
from pathlib import Path

FAQ_FILE = Path(__file__).parent / "data" / "faq.md"

# Common words that do not tell us the topic
SKIP = {
    "a", "an", "the", "is", "are", "am", "i", "do", "does", "can", "to", "of",
    "for", "in", "on", "at", "my", "me", "you", "your", "what", "when",
    "where", "how", "and", "or", "it", "be", "get", "will", "if", "need",
    "please", "college",
}


def words(text):
    """The useful words in a text, with a simple plural 's' removed."""
    found = set()
    for word in re.findall(r"[a-z0-9]+", text.lower()):
        if word in SKIP:
            continue
        if len(word) > 3 and word.endswith("s"):
            word = word[:-1]
        found.add(word)
    return found


def load_sections(path=FAQ_FILE):
    sections = []
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            sections.append({"title": line[3:], "text": ""})
        elif sections and line.strip():
            old = sections[-1]["text"]
            sections[-1]["text"] = (old + " " + line).strip()
    return sections


def search(question, sections, minimum=2):
    """Return the best matching section, or None."""
    asked = words(question)
    best, best_score = None, 0
    for section in sections:
        in_title = len(asked & words(section["title"]))
        in_text = len(asked & words(section["text"]))
        score = 2 * in_title + in_text  # a heading match counts double
        if score > best_score:
            best, best_score = section, score
    return best if best_score >= minimum else None

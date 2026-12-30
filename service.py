from faq import load_sections, search

MAX_LENGTH = 300
UNKNOWN = "I do not know. Please contact the office."
sections = load_sections()


def reply(ok, answer, mode, source=""):
    return {"ok": ok, "answer": answer, "mode": mode, "source": source}


def answer_question(question):
    question = question.strip()
    if not question:
        return reply(False, "Please type a question.", "error")
    if len(question) > MAX_LENGTH:
        return reply(False, "Please keep it under 300 letters.", "error")

    section = search(question, sections)
    if section is None:
        return reply(True, UNKNOWN, "unknown")
    return reply(True, section["text"], "faq", section["title"])

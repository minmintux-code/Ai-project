MAX_LENGTH = 300


def reply(ok, answer, mode, source=""):
    return {"ok": ok, "answer": answer, "mode": mode, "source": source}


def answer_question(question):
    question = question.strip()
    if not question:
        return reply(False, "Please type a question.", "error")
    if len(question) > MAX_LENGTH:
        return reply(False, "Please keep it under 300 letters.", "error")
    return reply(True, "Question received. Answers come next.", "unknown")

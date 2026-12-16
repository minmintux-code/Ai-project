from flask import Flask, render_template, request

app = Flask(__name__)


@app.route("/", methods=["GET", "POST"])
def index():
    """Render the College FAQ Helper form and display submitted questions."""
    submitted_question = ""
    error_message = ""

    if request.method == "POST":
        raw_question = request.form.get("question", "")
        cleaned_question = raw_question.strip()

        if cleaned_question:
            submitted_question = cleaned_question
        else:
            error_message = "Please enter a question before clicking Ask."

    return render_template(
        "index.html",
        question=submitted_question,
        error=error_message,
    )


if __name__ == "__main__":
    app.run(debug=True)

from flask import Flask, jsonify, render_template, request

from service import answer_question

app = Flask(__name__)


@app.route("/", methods=["GET", "POST"])
def home():
    question = ""
    result = None
    if request.method == "POST":
        question = request.form.get("question", "")
        result = answer_question(question)
    return render_template("index.html", question=question, result=result)


@app.get("/health")
def health():
    return jsonify(status="ok")


if __name__ == "__main__":
    app.run(debug=True)

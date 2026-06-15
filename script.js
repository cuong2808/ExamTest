let examQuestions = [];

function shuffle(array) {

    const arr = [...array];

    for (let i = arr.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [arr[i], arr[j]] =
        [arr[j], arr[i]];
    }

    return arr;
}

function shuffleQuestion(question) {

    const entries =
        Object.entries(question.options);

    const shuffledOptions =
        shuffle(entries);

    const labels =
        ["A", "B", "C", "D"];

    const newOptions = {};

    let newAnswer = "";

    shuffledOptions.forEach(
        ([oldKey, value], index) => {

            const newKey = labels[index];

            newOptions[newKey] = value;

            if (oldKey === question.answer) {
                newAnswer = newKey;
            }
        }
    );

    return {
        ...question,
        options: newOptions,
        answer: newAnswer
    };
}

async function loadQuestions() {

    const response =
        await fetch("questions.json");

    const data =
        await response.json();

    const shuffledQuestions =
        shuffle(data);

    examQuestions =
        shuffledQuestions.map(
            q => shuffleQuestion(q)
        );

    renderQuestions();
}

function renderQuestions() {

    const container =
        document.getElementById(
            "examContainer"
        );

    container.innerHTML = "";

    examQuestions.forEach(
        (question, index) => {

            const div =
                document.createElement("div");

            div.className =
                "question";

            let html = `
                <div class="question-title">
                    Câu ${index + 1}. ${question.question}
                </div>
            `;

            Object.entries(
                question.options
            ).forEach(
                ([key, value]) => {

                    html += `
                        <div class="option">
                            <label>
                                <input
                                    type="radio"
                                    name="q_${question.id}"
                                    value="${key}">
                                ${key}. ${value}
                            </label>
                        </div>
                    `;
                }
            );

            html += `
                <div
                    id="feedback_${question.id}"
                    class="feedback">
                </div>
            `;

            div.innerHTML = html;

            container.appendChild(div);
        }
    );
}

function submitExam() {

    let correctCount = 0;

    examQuestions.forEach(question => {

        const selected =
            document.querySelector(
                `input[name="q_${question.id}"]:checked`
            );

        const feedback =
            document.getElementById(
                `feedback_${question.id}`
            );

        const radios =
            document.querySelectorAll(
                `input[name="q_${question.id}"]`
            );

        radios.forEach(
            radio => radio.disabled = true
        );

        if (!selected) {

            const correctRadio =
                document.querySelector(
                    `input[name="q_${question.id}"][value="${question.answer}"]`
                );

            if (correctRadio) {
                correctRadio.parentElement.classList.add(
                    "correct"
                );
            }

            feedback.innerHTML = `
                ⚠ Chưa chọn đáp án
                <br>
                ✓ Đáp án đúng:
                ${question.answer}.
                ${question.options[question.answer]}
            `;

            feedback.classList.add(
                "correct"
            );

            return;
        }

        if (
            selected.value ===
            question.answer
        ) {

            correctCount++;

            selected.parentElement.classList.add(
                "correct"
            );

            feedback.innerHTML =
                "✓ Chính xác";

            feedback.classList.add(
                "correct"
            );
        }
        else {

            selected.parentElement.classList.add(
                "wrong"
            );

            const correctRadio =
                document.querySelector(
                    `input[name="q_${question.id}"][value="${question.answer}"]`
                );

            if (correctRadio) {

                correctRadio.parentElement.classList.add(
                    "correct"
                );
            }

            feedback.innerHTML = `
                ✗ Sai
                <br>
                ✓ Đáp án đúng:
                ${question.answer}.
                ${question.options[question.answer]}
            `;

            feedback.classList.add(
                "wrong"
            );
        }
    });

    const score =
        (
            correctCount /
            examQuestions.length
        ) * 100;

    document.getElementById(
        "result"
    ).innerHTML = `
        <div>
            Số câu đúng:
            ${correctCount}/${examQuestions.length}
        </div>

        <div>
            Điểm:
            ${score.toFixed(2)}/100
        </div>
    `;

    document.getElementById(
        "submitBtn"
    ).disabled = true;
}

document
    .getElementById("submitBtn")
    .addEventListener(
        "click",
        submitExam
    );

loadQuestions();
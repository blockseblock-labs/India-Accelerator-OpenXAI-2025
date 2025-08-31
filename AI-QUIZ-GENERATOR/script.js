let questions = [];
let userAnswers = [];
const loading = document.getElementById('loading');
const generateBtn = document.getElementById('generateBtn');

generateBtn.addEventListener('click', async () => {
  loading.style.display = 'flex'; // show overlay

  try {
    // your question generation logic here
    await new Promise(r => setTimeout(r, 2000)); // simulate API call
  } finally {
    loading.style.display = 'none'; // hide overlay
  }
});

function fetchQuestionsFromBackend(text, count) {
  return fetch("http://localhost:3000/generate-mcq", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, count })
  })
  .then(res => res.json());
}


async function startTest() {
  const file = document.getElementById('fileInput').files[0];
  const count = Math.min(20, document.getElementById('numQuestions').value);
  if (!file) { alert("Please upload a file"); return; }

  const reader = new FileReader();
  reader.onload = async function(e) {
    const text = e.target.result;

    try {
      showLoading(true); // ✅ Show loader
      questions = await fetchQuestionsFromBackend(text, count);

      const form = document.getElementById('testForm');
      form.innerHTML = '';
      questions.forEach((q, i) => {
        const div = document.createElement('div');
        div.className = 'question';
        div.innerHTML = `<p><strong>Q${i+1}:</strong> ${q.q}</p>`;
        const opts = document.createElement('div');
        opts.className = 'options';
        q.options.forEach((opt, j) => {
          opts.innerHTML += `<label><input type='radio' name='q${i}' value='${j}'> ${opt}</label>`;
        });
        div.appendChild(opts);
        form.appendChild(div);
      });

      showScreen('test');
    } catch (err) {
      alert("Failed to generate questions.");
      console.error(err);
    } finally {
      showLoading(false); // ✅ Hide loader
    }
  };
  reader.readAsText(file);
}


function submitTest() {
  let score = 0;
  userAnswers = [];
  questions.forEach((q, i) => {
    const sel = document.querySelector(`input[name='q${i}']:checked`);
    const ans = sel ? parseInt(sel.value) : -1;
    userAnswers.push(ans);
    if (ans === q.correct) score++;
  });

  document.getElementById('score').innerText = `Your Score: ${score} / ${questions.length}`;
  const answersDiv = document.getElementById('answers');
  answersDiv.innerHTML = '<h3>Correct Answers:</h3>';
  questions.forEach((q, i) => {
    const correctOpt = q.options[q.correct];
    answersDiv.innerHTML += `<p class='answer'>Q${i+1}: ${correctOpt}</p>`;
  });

  showScreen('result');
}

function goHome() {
  showScreen('landing');
}

function showScreen(id) {
  document.querySelectorAll('.card').forEach(c => c.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showLoading(show) {
  document.getElementById('loading').style.display = show ? 'flex' : 'none';
}
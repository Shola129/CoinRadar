import { getProgress, markCompleted, getCompletionRate } from '../modules/education.js';
import { escapeHTML } from '../utils/dom.js';

export async function renderLearn() {
  const listEl = document.getElementById('lesson-list');
  const progressEl = document.getElementById('learn-progress');

  try {
    const res = await fetch('data/lessons.json');
    if (!res.ok) throw new Error('HTTP_' + res.status);
    const lessons = await res.json();
    renderList(lessons);
  } catch (err) {
    listEl.innerHTML = `<div class="error-state"><p>Failed to load lessons: ${escapeHTML(err.message)}</p></div>`;
  }

  function renderList(lessons) {
    const rate = getCompletionRate(lessons.length);
    progressEl.innerHTML = `
      <p><strong>Progress:</strong> ${rate}% complete</p>
      <div class="progress-bar"><div style="width:${rate}%"></div></div>
    `;

    listEl.innerHTML = lessons.map(l => {
      const p = getProgress()[l.id];
      return `
        <div class="card" data-lesson="${escapeHTML(l.id)}">
          <h3>${escapeHTML(l.title)} <span class="badge">${escapeHTML(l.category)}</span></h3>
          <p class="muted">${l.readingTime} min read${p ? ` • Quiz score: ${p.quizScore}%` : ''}</p>
          <p>${escapeHTML(l.content)}</p>
          <button class="btn btn--primary" data-start="${escapeHTML(l.id)}">${p ? 'Retake quiz' : 'Start quiz'}</button>
          <div class="quiz-area" data-quiz="${escapeHTML(l.id)}"></div>
        </div>
      `;
    }).join('');
  }

  listEl.addEventListener('click', async e => {
    const btn = e.target.closest('[data-start]');
    if (!btn) return;
    const lessonId = btn.dataset.start;
    const lesson = (await (await fetch('data/lessons.json')).json()).find(l => l.id === lessonId);
    const area = listEl.querySelector(`[data-quiz="${lessonId}"]`);
    renderQuiz(area, lesson);
  });

  function renderQuiz(area, lesson) {
    let score = 0;
    area.innerHTML = lesson.quiz.map((q, qi) => `
      <div class="card" data-q="${qi}">
        <p><strong>${qi + 1}. ${escapeHTML(q.question)}</strong></p>
        ${q.options.map((opt, oi) => `
          <label class="quiz-option">
            <input type="radio" name="q${qi}" value="${oi}"> ${escapeHTML(opt)}
          </label>
        `).join('')}
        <p class="muted" data-explain="${qi}" style="display:none;">${escapeHTML(q.explanation)}</p>
      </div>
    `).join('') + `<button class="btn btn--primary" id="quiz-submit">Submit Answers</button>`;

    area.querySelector('#quiz-submit').addEventListener('click', () => {
      score = 0;
      lesson.quiz.forEach((q, qi) => {
        const selected = area.querySelector(`input[name="q${qi}"]:checked`);
        const options = area.querySelectorAll(`[data-q="${qi}"] .quiz-option`);
        options.forEach((opt, oi) => {
          opt.classList.remove('correct', 'incorrect');
          if (oi === q.correct) opt.classList.add('correct');
          if (selected && Number(selected.value) === oi && oi !== q.correct) opt.classList.add('incorrect');
        });
        if (selected && Number(selected.value) === q.correct) score++;
        area.querySelector(`[data-explain="${qi}"]`).style.display = 'block';
      });
      const percent = Math.round((score / lesson.quiz.length) * 100);
      markCompleted(lesson.id, percent);
      area.insertAdjacentHTML('beforeend', `<p class="result-success">Score: ${percent}%</p>`);
    });
  }
}
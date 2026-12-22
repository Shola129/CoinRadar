const KEY = 'cp_learn_progress';

export function getProgress() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); }
  catch { return {}; }
}

export function markCompleted(lessonId, score) {
  const p = getProgress();
  p[lessonId] = { completed: true, quizScore: score };
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function isCompleted(lessonId) {
  return !!getProgress()[lessonId]?.completed;
}

export function getCompletionRate(total) {
  if (!total) return 0;
  const done = Object.values(getProgress()).filter(x => x.completed).length;
  return Math.round((done / total) * 100);
}
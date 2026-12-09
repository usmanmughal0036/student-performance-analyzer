const result = document.getElementById('result');
const error = document.getElementById('error');
let model = null;

async function loadModel() {
  try {
    const response = await fetch('./model.json');
    if (!response.ok) throw new Error('Could not load model.json');
    model = await response.json();

    if (model.model_type !== 'linear_regression' ||
        !Array.isArray(model.features) ||
        !Array.isArray(model.coefficients) ||
        model.features.length !== model.coefficients.length) {
      throw new Error('The JSON model format is not valid.');
    }
  } catch (e) {
    error.textContent = e.message + ' Run the app using a local web server.';
  }
}

document.getElementById('predict').addEventListener('click', () => {
  error.textContent = '';
  result.textContent = '';

  if (!model) {
    error.textContent = 'Model is not loaded. Check model.json and reload.';
    return;
  }

  const readingText = document.getElementById('reading').value.trim();
  const writingText = document.getElementById('writing').value.trim();

  if (readingText === '' || writingText === '') {
    error.textContent = 'Enter both scores between 0 and 100.';
    return;
  }

  const reading = Number(readingText);
  const writing = Number(writingText);

  if (!Number.isFinite(reading) || !Number.isFinite(writing) ||
      reading < 0 || reading > 100 || writing < 0 || writing > 100) {
    error.textContent = 'Enter both scores between 0 and 100.';
    return;
  }

  const inputs = [reading, writing];
  const prediction = model.intercept + inputs.reduce(
    (sum, value, i) => sum + value * model.coefficients[i], 0
  );
  const bounded = Math.max(0, Math.min(100, prediction));

  result.textContent = `Estimated Math score: ${bounded.toFixed(1)} / 100`;
});

loadModel();
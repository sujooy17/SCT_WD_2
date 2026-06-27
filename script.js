const buttonGrid = document.getElementById('buttonGrid');
const expressionElement = document.getElementById('expression');
const resultElement = document.getElementById('result');
const historyList = document.getElementById('historyList');
const copyButton = document.getElementById('copyButton');
const themeToggle = document.getElementById('themeToggle');

let currentExpression = '';
let lastResult = null;
let errorActive = false;
const history = [];

function appendNumber(value) {
  if (errorActive) {
    resetCalculator();
  }

  if (value === '.') {
    if (!canAppendDecimal()) {
      return;
    }
    if (currentExpression === '' || isOperator(currentExpression.slice(-1))) {
      currentExpression += '0.';
      updateDisplay();
      return;
    }
  }

  if (currentExpression === '0' && value === '0') {
    return;
  }

  if (isOperator(value)) {
    appendOperator(value);
    return;
  }

  if (currentExpression === '0' && value !== '.') {
    currentExpression = value;
  } else {
    currentExpression += value;
  }

  updateDisplay();
}

function canAppendDecimal() {
  const segment = currentExpression.split(/[^0-9.]/).pop();
  return !segment.includes('.');
}

function appendOperator(operator) {
  if (errorActive) {
    resetCalculator();
  }

  if (currentExpression === '' && operator === '-') {
    currentExpression = '-';
    updateDisplay();
    return;
  }

  if (currentExpression === '') {
    return;
  }

  const lastChar = currentExpression.slice(-1);
  if (isOperator(lastChar)) {
    currentExpression = currentExpression.slice(0, -1) + operator;
  } else {
    currentExpression += operator;
  }

  updateDisplay();
}

function isOperator(char) {
  return ['+', '-', '*', '/', '%'].includes(char);
}

function calculate() {
  if (currentExpression === '') {
    showError('Enter a valid expression');
    return;
  }

  let expression = currentExpression.replace(/×/g, '*').replace(/÷/g, '/');

  if (isOperator(expression.slice(-1))) {
    expression = expression.slice(0, -1);
  }

  expression = expression.replace(/%/g, '/100');

  try {
    const computed = Function(`"use strict"; return (${expression})`)();

    if (!isFinite(computed)) {
      showError('Cannot divide by zero');
      return;
    }

    const formattedResult = formatValue(computed);
    lastResult = formattedResult;
    addHistory(currentExpression, formattedResult);
    currentExpression = `${formattedResult}`;
    updateDisplay();
  } catch (err) {
    showError('Invalid expression');
  }
}

function formatValue(value) {
  if (Number.isInteger(value)) {
    return value.toString();
  }
  const trimmed = parseFloat(value.toFixed(8));
  return trimmed.toString();
}

function clearDisplay() {
  currentExpression = '';
  errorActive = false;
  resultElement.textContent = '0';
  expressionElement.textContent = '';
}

function deleteLast() {
  if (errorActive) {
    resetCalculator();
    return;
  }

  currentExpression = currentExpression.slice(0, -1);
  updateDisplay();
}

function updateDisplay() {
  expressionElement.textContent = currentExpression;
  resultElement.textContent = currentExpression === '' ? '0' : currentExpression;
  if (!errorActive) {
    resultElement.style.color = '';
  }
}

function showError(message) {
  errorActive = true;
  expressionElement.textContent = '';
  resultElement.textContent = message;
  resultElement.style.color = '#f8b2c2';
}

function resetCalculator() {
  errorActive = false;
  resultElement.style.color = '';
  clearDisplay();
}

function addHistory(expression, result) {
  history.unshift({ expression, result });
  if (history.length > 6) {
    history.pop();
  }
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  history.forEach(entry => {
    const item = document.createElement('li');
    item.textContent = `${entry.expression} = ${entry.result}`;
    historyList.appendChild(item);
  });
}

function copyResult() {
  const textToCopy = lastResult !== null ? lastResult : resultElement.textContent;
  if (!textToCopy || textToCopy === '0') {
    return;
  }
  navigator.clipboard.writeText(textToCopy).catch(() => {
    console.warn('Copy failed');
  });
}

function handleKeyboardInput(event) {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    appendNumber(key);
    return;
  }

  if (key === '.') {
    appendNumber('.');
    return;
  }

  if (key === '+' || key === '-' || key === '*' || key === '/') {
    appendOperator(key);
    return;
  }

  if (key === '%') {
    appendOperator('%');
    return;
  }

  if (key === 'Enter') {
    event.preventDefault();
    calculate();
    return;
  }

  if (key === 'Backspace') {
    deleteLast();
    return;
  }

  if (key === 'Escape') {
    clearDisplay();
    return;
  }
}

buttonGrid.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;

  const value = target.dataset.value;
  const action = target.dataset.action;

  if (value) {
    if (isOperator(value)) {
      appendOperator(value);
    } else {
      appendNumber(value);
    }
    return;
  }

  if (action === 'clear') {
    clearDisplay();
  } else if (action === 'delete') {
    deleteLast();
  } else if (action === 'equals') {
    calculate();
  } else if (action === 'percent') {
    appendOperator('%');
  }
});

copyButton.addEventListener('click', copyResult);
window.addEventListener('keydown', handleKeyboardInput);

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  const isLight = document.body.classList.contains('light-theme');
  themeToggle.textContent = isLight ? '☀️' : '🌙';
});

updateDisplay();

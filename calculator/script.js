const display = document.getElementById('display');
const history = document.getElementById('history');
const calc = document.querySelector('.calc');
const symbols = { '/': '÷', '*': '×', '-': '−', '+': '+' };

let current = '0';      // number being typed
let previous = null;    // stored first number (string)
let operator = null;    // pending operator
let justEvaluated = false;

function render() {
  display.textContent = current;
  history.textContent = previous !== null && operator ? `${previous} ${symbols[operator]}` : '';
}

function compute(a, b, op) {
  a = parseFloat(a); b = parseFloat(b);
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') return b === 0 ? null : a / b;
}

function format(n) {
  if (n === null) return null;
  return String(parseFloat(n.toPrecision(12)));   // avoids 0.1 + 0.2 issues
}

function error(msg) {
  calc.classList.remove('shake'); void calc.offsetWidth; calc.classList.add('shake');
  current = msg; previous = null; operator = null; justEvaluated = true; render();
}

function inputNumber(d) {
  if (justEvaluated) { current = '0'; justEvaluated = false; }
  if (current.length >= 14) return;
  current = current === '0' ? d : current + d;
  render();
}

function inputDot() {
  if (justEvaluated) { current = '0'; justEvaluated = false; }
  if (!current.includes('.')) current += '.';
  render();
}

function chooseOperator(op) {
  if (current === 'Cannot divide by 0') return;
  if (operator && !justEvaluated) {
    const r = format(compute(previous, current, operator));
    if (r === null) return error('Cannot divide by 0');
    previous = r;
  } else {
    previous = current;
  }
  operator = op; current = previous; justEvaluated = true; render();
}

function equals() {
  if (!operator) return;
  const expr = `${previous} ${symbols[operator]} ${current} =`;
  const r = format(compute(previous, current, operator));
  if (r === null) return error('Cannot divide by 0');
  current = r; previous = null; operator = null; justEvaluated = true;
  render(); history.textContent = expr;
}

function clearAll() { current = '0'; previous = null; operator = null; justEvaluated = false; render(); }

function back() {
  if (justEvaluated) return;
  current = current.length > 1 ? current.slice(0, -1) : '0';
  if (current === '-') current = '0';
  render();
}

function percent() {
  if (isNaN(parseFloat(current))) return;
  current = format(parseFloat(current) / 100); render();
}

document.querySelector('.keys').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.num) inputNumber(b.dataset.num);
  else if (b.dataset.op) chooseOperator(b.dataset.op);
  else ({ clear: clearAll, back, percent, dot: inputDot, equals })[b.dataset.action]();
});

document.addEventListener('keydown', (e) => {
  let sel = null;
  if (/^[0-9]$/.test(e.key)) { inputNumber(e.key); sel = `[data-num="${e.key}"]`; }
  else if ('+-*/'.includes(e.key)) { chooseOperator(e.key); sel = `[data-op="${e.key}"]`; }
  else if (e.key === '.') { inputDot(); sel = '[data-action="dot"]'; }
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); sel = '[data-action="equals"]'; }
  else if (e.key === 'Backspace') { back(); sel = '[data-action="back"]'; }
  else if (e.key === 'Escape') { clearAll(); sel = '[data-action="clear"]'; }
  else if (e.key === '%') { percent(); sel = '[data-action="percent"]'; }
  if (sel) { const btn = document.querySelector(sel); btn.classList.add('press'); setTimeout(() => btn.classList.remove('press'), 100); }
});
render();

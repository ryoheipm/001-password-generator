const CHAR_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?",
};

const elements = {
  password: document.getElementById("password"),
  copyBtn: document.getElementById("copy-btn"),
  generateBtn: document.getElementById("generate-btn"),
  length: document.getElementById("length"),
  lengthValue: document.getElementById("length-value"),
  uppercase: document.getElementById("uppercase"),
  lowercase: document.getElementById("lowercase"),
  numbers: document.getElementById("numbers"),
  symbols: document.getElementById("symbols"),
  error: document.getElementById("error"),
  strengthFill: document.getElementById("strength-fill"),
  strengthLabel: document.getElementById("strength-label"),
};

function getSelectedSets() {
  const selected = [];
  for (const key of Object.keys(CHAR_SETS)) {
    if (elements[key].checked) {
      selected.push({ key, chars: CHAR_SETS[key] });
    }
  }
  return selected;
}

function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = !message;
}

function generatePassword() {
  const selected = getSelectedSets();

  if (selected.length === 0) {
    showError("少なくとも1つの文字種を選択してください。");
    return null;
  }

  showError("");
  const length = Number(elements.length.value);
  const allChars = selected.map((s) => s.chars).join("");
  const password = [];

  for (const { chars } of selected) {
    password.push(chars[crypto.getRandomValues(new Uint32Array(1))[0] % chars.length]);
  }

  const randomValues = crypto.getRandomValues(new Uint32Array(length - selected.length));
  for (let i = 0; i < randomValues.length; i++) {
    password.push(allChars[randomValues[i] % allChars.length]);
  }

  for (let i = password.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [password[i], password[j]] = [password[j], password[i]];
  }

  return password.join("");
}

function evaluateStrength(password) {
  if (!password) {
    return { level: 0, label: "—", color: "transparent" };
  }

  let score = 0;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const levels = [
    { level: 0, label: "弱い", color: "var(--danger)", width: "20%" },
    { level: 1, label: "弱い", color: "var(--danger)", width: "25%" },
    { level: 2, label: "普通", color: "var(--warning)", width: "50%" },
    { level: 3, label: "普通", color: "var(--warning)", width: "65%" },
    { level: 4, label: "強い", color: "var(--success)", width: "80%" },
    { level: 5, label: "強い", color: "var(--success)", width: "90%" },
    { level: 6, label: "非常に強い", color: "var(--success)", width: "100%" },
  ];

  return levels[Math.min(score, levels.length - 1)];
}

function updateStrength(password) {
  const { label, color, width } = evaluateStrength(password);
  elements.strengthFill.style.width = width;
  elements.strengthFill.style.backgroundColor = color;
  elements.strengthLabel.textContent = password ? `強度: ${label}` : "強度: —";
}

function handleGenerate() {
  const password = generatePassword();
  if (!password) return;

  elements.password.textContent = password;
  elements.copyBtn.disabled = false;
  updateStrength(password);
}

async function handleCopy() {
  const password = elements.password.textContent;
  if (!password || password === "生成ボタンを押してください") return;

  try {
    await navigator.clipboard.writeText(password);
    const original = elements.copyBtn.textContent;
    elements.copyBtn.textContent = "コピー済み";
    setTimeout(() => {
      elements.copyBtn.textContent = original;
    }, 1500);
  } catch {
    showError("クリップボードへのコピーに失敗しました。");
  }
}

elements.length.addEventListener("input", () => {
  elements.lengthValue.textContent = elements.length.value;
});

elements.generateBtn.addEventListener("click", handleGenerate);
elements.copyBtn.addEventListener("click", handleCopy);

handleGenerate();

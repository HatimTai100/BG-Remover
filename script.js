const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const resultArea = document.getElementById('resultArea');
const loadingArea = document.getElementById('loadingArea');
const errorMsg = document.getElementById('errorMsg');
const resultImg = document.getElementById('resultImg');
const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');

let resultBlobUrl = null;

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
}

function clearError() {
  errorMsg.hidden = true;
  errorMsg.textContent = '';
}

function resetUI() {
  dropzone.hidden = false;
  resultArea.hidden = true;
  loadingArea.hidden = true;
  clearError();
  fileInput.value = '';
  resultImg.src = '';
  if (resultBlobUrl) {
    URL.revokeObjectURL(resultBlobUrl);
    resultBlobUrl = null;
  }
}

async function handleFile(file) {
  if (!file) return;
  clearError();

  dropzone.hidden = true;
  resultArea.hidden = true;
  loadingArea.hidden = false;

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetch('/api/remove-bg', { method: 'POST', body: formData });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.detail || 'Something went wrong while processing the image.');
    }
    const blob = await res.blob();
    resultBlobUrl = URL.createObjectURL(blob);
    resultImg.src = resultBlobUrl;

    loadingArea.hidden = true;
    resultArea.hidden = false;
  } catch (err) {
    loadingArea.hidden = true;
    dropzone.hidden = false;
    showError(err.message || 'Could not reach the server. Try again.');
  }
}

['dragenter', 'dragover'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  })
);
['dragleave', 'drop'].forEach(evt =>
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
  })
);
dropzone.addEventListener('drop', (e) => {
  const file = e.dataTransfer.files[0];
  handleFile(file);
});
dropzone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

resetBtn.addEventListener('click', resetUI);

downloadBtn.addEventListener('click', () => {
  if (!resultBlobUrl) return;
  const a = document.createElement('a');
  a.href = resultBlobUrl;
  a.download = 'clearcut-output.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
});

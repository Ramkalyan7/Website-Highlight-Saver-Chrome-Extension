let saveButton = null;

document.addEventListener("mouseup", (event) => {
  const selection = window.getSelection();
  const text = selection.toString().trim();

  if (saveButton && saveButton.contains(event.target)) return;

  removeText();

  if (!text) return;

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  
  showSaveButton(rect.left + window.scrollX, rect.top + window.scrollY - 40, text);
});

function showSaveButton(x, y, text) {
  const btn = document.createElement("button");
  btn.textContent = "Save Highlight";
  
  btn.style.position = "absolute";
  btn.style.left = `${x}px`;
  btn.style.top = `${y}px`;
  btn.style.zIndex = "100";
  btn.style.padding = "8px 12px";
  btn.style.backgroundColor = "black";
  btn.style.color = "#fff";
  btn.style.border = "none";
  btn.style.borderRadius = "5px";
  btn.style.cursor = "pointer";
  btn.style.fontSize = "14px";

  btn.onclick = () => {
    const highlight = {
      id: Date.now().toString(),
      text: text,
      date: new Date().toLocaleDateString()
    };

    chrome.storage.local.get(["highlights"], (result) => {
      const saved = result.highlights || [];
      saved.push(highlight);
      
      chrome.storage.local.set({ highlights: saved }, () => {
        btn.textContent = "Saved";
        setTimeout(removeText, 1000);
      });
    });
  };

  document.body.appendChild(btn);
  saveButton = btn;
}

function removeText() {
  if (saveButton) {
    saveButton.remove();
    saveButton = null;
  }
}

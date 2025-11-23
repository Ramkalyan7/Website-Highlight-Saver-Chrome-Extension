document.addEventListener("DOMContentLoaded", () => {
  loadHighlights();

  document.getElementById("clearAll").addEventListener("click", () => {
    chrome.storage.local.set({ highlights: [] }, loadHighlights);
  });
});

function loadHighlights() {
  const list = document.getElementById("list");
  list.innerHTML = "";

  chrome.storage.local.get(["highlights"], (result) => {
    const items = result.highlights || [];
    
    if (items.length === 0) {
      list.innerHTML = "<p style='text-align:center; color:#999'>No highlights yet.</p>";
      return;
    }

    items.reverse().forEach((item) => {
      const card = document.createElement("div");
      card.className = "card";
      
      card.innerHTML = `
        <div class="text">"${item.text}"</div>
        <div class="actions">
          <button class="action-btn ai-btn" data-text="${encodeURIComponent(item.text)}">Summarize (AI)</button>
          <button class="action-btn del-btn" data-id="${item.id}">Delete</button>
        </div>
      `;

      list.appendChild(card);
    });

    attachListeners(items);
  });
}

function attachListeners(currentItems) {
  document.querySelectorAll(".del-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const idToDelete = e.target.getAttribute("data-id");
      const newItems = currentItems.filter(i => i.id !== idToDelete);
      chrome.storage.local.set({ highlights: newItems }, loadHighlights);
    });
  });

  document.querySelectorAll(".ai-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
        console.log("hi")
      const text = decodeURIComponent(e.target.getAttribute("data-text"));
      const originalLabel = e.target.textContent;
      
      e.target.textContent = "Thinking...";
      e.target.disabled = true;

      try {
        console.log("inside try block")
      
         const summary = await callPerplexity(text); 
        console.log("summary",summary)

         console.log("inside try block")
        alert(`AI Summary:\n\n${summary}`);
      } catch (err) {
        console.log("summary",err)
        alert("error occured , Please tyr again");
      } finally {
        e.target.textContent = originalLabel;
        e.target.disabled = false;
      }
    });
  });
}

async function callPerplexity(text) {
  const apiKey = "API_KEY"; 

  try {
    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "sonar", 
        messages: [
          {
            role: "system",
            content: "Summarize the given text in one sentence."
          },
          {
            role: "user",
            content: text
          }
        ]
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      console.log(errData)
       return "error while generating the summary.";
    }

    const data = await response.json();
    return data.choices[0].message.content;

  } catch (err) {
    console.log("error", err);
    return "error while generating the summary.";
  }
}


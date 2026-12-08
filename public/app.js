const form = document.getElementById("contact-form");
const result = document.getElementById("form-result");
const button = document.getElementById("submit-button");
const statusText = document.getElementById("connection-status");
const statusDetail = document.getElementById("connection-detail");
const statusDot = document.getElementById("status-dot");

async function checkConnection() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Health check failed");
    statusText.textContent = "Server and database connected";
    statusDetail.textContent = `Connected to database: ${data.database}`;
    statusDot.className = "status-dot online";
  } catch (_error) {
    statusText.textContent = "Connection check failed";
    statusDetail.textContent = "Check that the server is running and database settings are correct.";
    statusDot.className = "status-dot offline";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  result.textContent = "";
  button.disabled = true;
  button.textContent = "Saving…";

  const payload = {
    name: form.elements.name.value,
    email: form.elements.email.value,
    message: form.elements.message.value
  };

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not save the message.");
    result.textContent = data.message;
    form.reset();
  } catch (error) {
    result.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Save message in PostgreSQL";
  }
});

checkConnection();

document.getElementById("contactForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const status = document.getElementById("status");
  status.textContent = "Thank you, " + name + "! Your message has been recorded in this demo.";
  this.reset();
});

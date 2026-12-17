const surprise = document.querySelector("#surprise");
const destinations = new Set();

for (const link of document.querySelectorAll(".choices a[href]")) {
  const path = link.getAttribute("href");
  if (/^\.\/(?:[a-z0-9-]+\/)+$/.test(path)) destinations.add(link.href);
}

surprise.hidden = !destinations.size;
surprise.addEventListener("click", async () => {
  surprise.disabled = true;
  try {
    while (destinations.size) {
      const url = [...destinations][Math.floor(Math.random() * destinations.size)];
      const response = await fetch(url, { method: "HEAD" });
      if (response.ok || response.status === 405) {
        location.assign(url);
        return;
      }
      destinations.delete(url);
    }
    surprise.hidden = true;
  } catch {
    surprise.textContent = "Try again";
  } finally {
    surprise.disabled = false;
  }
});

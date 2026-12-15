/* Homepage mock-up behaviour: the job carousel arrows. Everything else is static. */
document.querySelectorAll("[data-carousel]").forEach((c) => {
  const track = c.querySelector(".carousel-track");
  const step = () => (track.querySelector(".job-card")?.offsetWidth || 400) + 24;
  c.querySelector("[data-prev]").addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  c.querySelector("[data-next]").addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
});

// On phones the employer row shows one card at a time: start on the first full card, like the real site.
const empRow = document.querySelector(".emp-row");
if (empRow && window.matchMedia("(max-width: 900px)").matches) {
  const second = empRow.children[1];
  if (second) empRow.scrollLeft = second.offsetLeft - (empRow.clientWidth - second.offsetWidth) / 2;
}

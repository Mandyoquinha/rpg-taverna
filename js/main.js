// A Taverna do Elfo Arcano — interações

// Faíscas mágicas flutuando pela página
(function criarParticulas() {
  const container = document.getElementById("particles");
  if (!container) return;
  const total = 26;
  for (let i = 0; i < total; i++) {
    const spark = document.createElement("div");
    spark.className = "spark" + (Math.random() < 0.3 ? " gold" : "");
    spark.style.left = Math.random() * 100 + "vw";
    spark.style.animationDuration = 8 + Math.random() * 14 + "s";
    spark.style.animationDelay = -Math.random() * 20 + "s";
    const size = 2 + Math.random() * 4;
    spark.style.width = size + "px";
    spark.style.height = size + "px";
    container.appendChild(spark);
  }
})();

// Menu mobile
(function menuMobile() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => nav.classList.remove("open"))
  );
})();

// Aparecer seções suavemente ao rolar
(function revelarSecoes() {
  const alvos = document.querySelectorAll(".card, .class-card, .menu-column, .quest, .owner-card");
  alvos.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = (el.style.transform || "") + " translateY(24px)";
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
  });
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.style.opacity = "1";
          entrada.target.style.transform = entrada.target.dataset.restaurar || "";
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  alvos.forEach((el) => {
    // guardamos o transform original (inclui rotações dos pergaminhos)
    el.dataset.restaurar = el.style.transform.replace(" translateY(24px)", "");
    observador.observe(el);
  });
})();
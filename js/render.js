(function () {
  const container = document.querySelector(".container.content-box .row.dh");
  if (!container || !window.navLinks) return;

  container.innerHTML = ""; // Clear existing content

  window.navLinks.forEach((section, index) => {
    const sectionHtml = `
            <div class="col-sm-6 col-md-4 mb-4 dh" style="animation-delay: ${
              index * 0.1
            }s">
                <div class="row">
                    <div class="col-xs-12"><strong class="dhname" id="${
                      index + 1
                    }">${section.title}</strong></div>
                    ${section.links
                      .map((link, linkIndex) => {
                        return `
                        <div class="col-xs-4 mb-2">
                            <a href="${
                              link.url
                            }" target="_blank" class="nav-card" style="animation-delay: ${
                          index * 0.1 + linkIndex * 0.05
                        }s">
                                <i class="${
                                  link.icon || "fa-solid fa-globe"
                                } nav-icon"></i>
                                <span class="nav-text">${link.name}</span>
                            </a>
                        </div>
                    `;
                      })
                      .join("")}
                </div>
            </div>
        `;
    container.insertAdjacentHTML("beforeend", sectionHtml);
  });

  // Add event listeners for wave animation
  document.querySelectorAll(".nav-card").forEach((card) => {
    card.addEventListener("mouseenter", () => {
      card.classList.add("nav-card-hover");
    });
    card.addEventListener("mouseleave", () => {
      card.classList.remove("nav-card-hover");
    });
  });
})();

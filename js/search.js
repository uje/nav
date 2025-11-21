(function () {
  let searchData = [];
  let currentSelectedIndex = 0;
  let filteredResults = [];

  // 初始化搜索数据
  function initSearchData() {
    if (!window.navLinks) return;

    searchData = [];
    window.navLinks.forEach((section) => {
      section.links.forEach((link) => {
        searchData.push({
          name: link.name,
          url: link.url,
          icon: link.icon || "fa-solid fa-globe",
          category: section.title,
        });
      });
    });
  }

  // 创建搜索弹窗
  function createSearchModal() {
    const modalHtml = `
      <div class="search-modal" id="searchModal">
        <div class="search-modal-overlay"></div>
        <div class="search-modal-content">
          <div class="search-modal-header">
            <input 
              type="text" 
              class="search-modal-input" 
              id="searchInput" 
              placeholder="搜索导航链接..."
              autocomplete="off"
            />
            <button class="search-modal-close" id="closeSearchModal">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="search-results" id="searchResults">
            <div class="search-empty">请输入关键词进行搜索</div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
  }

  // 显示搜索弹窗
  function showSearchModal() {
    const modal = document.getElementById("searchModal");
    const input = document.getElementById("searchInput");

    modal.classList.add("active");
    document.body.style.overflow = "hidden";

    setTimeout(() => {
      input.focus();
    }, 100);
  }

  // 隐藏搜索弹窗
  function hideSearchModal() {
    const modal = document.getElementById("searchModal");
    const input = document.getElementById("searchInput");

    modal.classList.remove("active");
    document.body.style.overflow = "";
    input.value = "";
    document.getElementById("searchResults").innerHTML =
      '<div class="search-empty">请输入关键词进行搜索</div>';
    currentSelectedIndex = 0;
    filteredResults = [];
  }

  // 搜索功能
  function performSearch(keyword) {
    if (!keyword.trim()) {
      document.getElementById("searchResults").innerHTML =
        '<div class="search-empty">请输入关键词进行搜索</div>';
      filteredResults = [];
      return;
    }

    const lowerKeyword = keyword.toLowerCase();
    filteredResults = searchData.filter((item) => {
      return (
        item.name.toLowerCase().includes(lowerKeyword) ||
        item.category.toLowerCase().includes(lowerKeyword)
      );
    });

    if (filteredResults.length === 0) {
      document.getElementById("searchResults").innerHTML =
        '<div class="search-empty">未找到相关结果</div>';
      return;
    }

    // 只显示前10条
    const displayResults = filteredResults.slice(0, 10);
    currentSelectedIndex = 0;

    renderSearchResults(displayResults);
  }

  // 渲染搜索结果
  function renderSearchResults(results) {
    const resultsHtml = results
      .map((item, index) => {
        return `
        <div class="search-result-item ${
          index === currentSelectedIndex ? "selected" : ""
        }" data-index="${index}" data-url="${item.url}">
          <i class="${item.icon} search-result-icon"></i>
          <div class="search-result-info">
            <div class="search-result-name">${item.name}</div>
            <div class="search-result-category">${item.category}</div>
          </div>
        </div>
      `;
      })
      .join("");

    document.getElementById("searchResults").innerHTML = resultsHtml;

    // 添加点击事件
    document.querySelectorAll(".search-result-item").forEach((item) => {
      item.addEventListener("click", function () {
        const url = this.getAttribute("data-url");
        window.open(url, "_blank");
        hideSearchModal();
      });
    });
  }

  // 键盘导航
  function handleKeyboardNavigation(e) {
    const modal = document.getElementById("searchModal");
    if (!modal.classList.contains("active") || filteredResults.length === 0)
      return;

    const displayResults = filteredResults.slice(0, 10);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      currentSelectedIndex = (currentSelectedIndex + 1) % displayResults.length;
      renderSearchResults(displayResults);
      scrollToSelected();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      currentSelectedIndex =
        (currentSelectedIndex - 1 + displayResults.length) %
        displayResults.length;
      renderSearchResults(displayResults);
      scrollToSelected();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (displayResults[currentSelectedIndex]) {
        window.open(displayResults[currentSelectedIndex].url, "_blank");
        hideSearchModal();
      }
    } else if (e.key === "Escape") {
      hideSearchModal();
    }
  }

  // 滚动到选中项
  function scrollToSelected() {
    const selectedItem = document.querySelector(".search-result-item.selected");
    if (selectedItem) {
      selectedItem.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }

  // 初始化
  function init() {
    initSearchData();
    createSearchModal();

    // 添加搜索触发按钮到头部
    const searchTriggerHtml = `
      <div class="search-trigger" id="searchTrigger">
        <i class="fa-solid fa-magnifying-glass"></i>
        <span>搜索</span>
      </div>
    `;

    const headerMain = document.querySelector("header .main");
    if (headerMain) {
      headerMain.insertAdjacentHTML("beforeend", searchTriggerHtml);
    }

    // 绑定事件
    document
      .getElementById("searchTrigger")
      .addEventListener("click", showSearchModal);

    document
      .getElementById("closeSearchModal")
      .addEventListener("click", hideSearchModal);

    document
      .querySelector(".search-modal-overlay")
      .addEventListener("click", hideSearchModal);

    document.getElementById("searchInput").addEventListener("input", (e) => {
      performSearch(e.target.value);
    });

    document.addEventListener("keydown", handleKeyboardNavigation);
  }

  // 等待 DOM 和 navLinks 加载完成
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(init, 100);
    });
  } else {
    setTimeout(init, 100);
  }
})();

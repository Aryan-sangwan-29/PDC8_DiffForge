(function () {
  const K = "forgesuite_theme";
  if (localStorage.getItem(K) === "light") document.body.classList.add("light");
  window.toggleTheme = function () {
    document.body.classList.toggle("light");
    localStorage.setItem(K, document.body.classList.contains("light") ? "light" : "dark");
  };
})();

(() => {
  "use strict";
  const APP_PATH = "/labs/physics-playground/index.html";

  function createLauncher() {
    if (document.getElementById("principia-physics-playground-launcher")) return;

    const button = document.createElement("button");
    button.id = "principia-physics-playground-launcher";
    button.type = "button";
    button.className = "principia-physics-playground-launcher";
    button.textContent = "3D PHYSICS PLAYGROUND";
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", openPlayground);
    document.body.append(button);
  }

  function openPlayground() {
    if (document.getElementById("principia-physics-playground-dialog")) return;

    const dialog = document.createElement("dialog");
    dialog.id = "principia-physics-playground-dialog";
    dialog.className = "principia-physics-playground-dialog";
    dialog.setAttribute("aria-label", "PRINCIPIA Physics Playground");

    const toolbar = document.createElement("header");
    toolbar.className = "principia-physics-playground-bar";

    const heading = document.createElement("strong");
    heading.textContent = "PRINCIPIA · Physics Playground";

    const fullScreen = document.createElement("a");
    fullScreen.href = APP_PATH;
    fullScreen.target = "_blank";
    fullScreen.rel = "noopener noreferrer";
    fullScreen.textContent = "Mở toàn màn hình";

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Đóng";
    close.addEventListener("click", () => dialog.close());

    const frame = document.createElement("iframe");
    frame.title = "Seven interactive 2D and 3D physics laboratories";
    frame.loading = "lazy";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = APP_PATH;

    toolbar.append(heading, fullScreen, close);
    dialog.append(toolbar, frame);
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    document.body.append(dialog);

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createLauncher, { once: true });
  } else {
    createLauncher();
  }
})();

/* PRINCIPIA Open Physics Lab — MIT-licensed BN Lab Simulations integration. */
import { mount, register } from '/vendor/bn-lab-simulations/src/core/mount.js';
import experiments from '/vendor/bn-lab-simulations/src/experiments/index.js';

(() => {
  'use strict';
  if (window.PrincipiaOpenPhysicsLab) return;
  register(experiments);

  const translations = {
    attention:'Chú ý và mạng lưới', boids:'Đàn chim tự tổ chức', brownian:'Chuyển động Brown',
    chladni:'Hình Chladni', collatz:'Dãy Collatz', curvature:'Độ cong không-thời gian',
    doubleslit:'Thí nghiệm hai khe', duality:'Lưỡng tính sóng-hạt', embedding:'Không gian nhúng',
    entanglement:'Rối lượng tử', entropy:'Entropy', flow:'Trường dòng chảy',
    fluid:'Chất lưu Navier–Stokes', fourier:'Chuỗi Fourier', galaxia:'Thiên hà',
    grayscott:'Phản ứng-khuếch tán', handle:'Cầu nối không-thời gian', hawking:'Bức xạ Hawking',
    interference:'Giao thoa', ising:'Mô hình Ising', julia:'Tập Julia', kepler:'Quỹ đạo Kepler',
    lorenz:'Hỗn loạn Lorenz', mandelbrot:'Tập Mandelbrot', neural:'Mạng nơ-ron',
    optimizers:'Tối ưu hóa', oscillators:'Dao động ghép', pendulum:'Con lắc kép',
    phyllotaxis:'Quy luật Fibonacci', quantum:'Hộp lượng tử', quasar:'Chuẩn tinh',
    radiation:'Bức xạ', refraction:'Khúc xạ', relativity:'Thuyết tương đối',
    rule30:'Ô-tô-mát tế bào Rule 30', shortcut:'Đường tắt hình học',
    spacetime:'Lưới không-thời gian', ulam:'Xoắn ốc Ulam', voronoi:'Ô Voronoi',
    wormhole:'Lỗ sâu'
  };

  let active = null;
  let selectedId = 'pendulum';
  let root;
  const byId = new Map(experiments.map(item => [item.id, item]));

  function el(tag, attrs = {}, text = '') {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'className') node.className = value;
      else if (key === 'dataset') Object.assign(node.dataset, value);
      else node.setAttribute(key, value);
    });
    if (text) node.textContent = text;
    return node;
  }

  function stop() {
    if (active) active.destroy();
    active = null;
  }

  function start(id) {
    stop();
    selectedId = byId.has(id) ? id : 'pendulum';
    const previousCanvas = root.querySelector('[data-canvas]');
    const canvas = previousCanvas.cloneNode(false);
    previousCanvas.replaceWith(canvas);
    const controls = root.querySelector('[data-controls]');
    const status = root.querySelector('[data-status]');
    const play = root.querySelector('[data-play]');
    controls.replaceChildren();
    canvas.dataset.bnlab = '';
    status.textContent = 'Đang khởi tạo mô phỏng…';
    const definition = byId.get(selectedId);
    root.querySelector('[data-title]').textContent =
      translations[selectedId] || definition.name.en || selectedId;
    root.querySelector('[data-description]').textContent =
      definition.note?.en || 'Mô phỏng tương tác; thay đổi tham số để quan sát hệ vật lý.';
    try {
      active = mount(canvas, definition, {
        theme: 'dark',
        locale: 'en',
        pixelRatio: 1.25,
        controls,
        motion: 'auto',
        onError(error) {
          status.textContent = 'Không thể chạy mô phỏng trên thiết bị này: ' +
            String(error?.message || error).slice(0, 180);
          play.disabled = true;
        }
      });
      play.disabled = false;
      play.textContent = 'Tạm dừng';
      status.textContent = 'Mô phỏng đang chạy · kéo/chạm vào vùng mô phỏng để tương tác.';
    } catch (error) {
      status.textContent = 'Lỗi khởi tạo: ' + String(error?.message || error).slice(0, 180);
      play.disabled = true;
    }
  }

  function mountUi() {
    if (document.getElementById('pobl-launch')) return;
    const launch = el('button', { id: 'pobl-launch', type: 'button' }, 'PHÒNG THÍ NGHIỆM VẬT LÝ');
    root = el('section', { id: 'pobl-root', hidden: '', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pobl-heading' });
    const shell = el('div', { className: 'pobl-shell' });
    const header = el('header', { className: 'pobl-header' });
    const heading = el('div');
    heading.append(el('small', {}, 'PRINCIPIA / OPEN-SOURCE SIMULATION LAB'));
    heading.append(el('h2', { id: 'pobl-heading' }, '40 mô phỏng vật lý & toán học'));
    const close = el('button', { type: 'button', 'data-close': '', 'aria-label': 'Đóng phòng thí nghiệm' }, '×');
    header.append(heading, close);
    const toolbar = el('div', { className: 'pobl-toolbar' });
    const select = el('select', { 'data-select': '', 'aria-label': 'Chọn mô phỏng' });
    experiments.forEach(item => {
      const option = el('option', { value: item.id }, translations[item.id] || item.name.en || item.id);
      if (item.id === selectedId) option.selected = true;
      select.append(option);
    });
    const play = el('button', { type: 'button', 'data-play': '' }, 'Tạm dừng');
    const reset = el('button', { type: 'button', 'data-reset': '' }, 'Đặt lại');
    toolbar.append(select, play, reset);
    const title = el('h3', { 'data-title': '' });
    const description = el('p', { className: 'pobl-description', 'data-description': '' });
    const canvas = el('canvas', { 'data-canvas': '', 'aria-label': 'Vùng mô phỏng vật lý tương tác' });
    const status = el('p', { className: 'pobl-status', 'data-status': '', 'aria-live': 'polite' });
    const controls = el('div', { className: 'bnlab-controls pobl-controls', 'data-controls': '' });
    const footer = el('footer', {}, 'Nguồn mô phỏng: BN Lab Simulations (MIT). Một số mô hình là minh họa toán học/giả thuyết, không phải bằng chứng thực nghiệm. Chất lưu GPU cần WebGL tương thích.');
    shell.append(header, toolbar, title, description, canvas, status, controls, footer);
    root.append(shell);
    document.body.append(launch, root);

    launch.addEventListener('click', () => {
      root.hidden = false;
      document.body.classList.add('pobl-open');
      start(selectedId);
    });
    close.addEventListener('click', () => {
      stop();
      root.hidden = true;
      document.body.classList.remove('pobl-open');
    });
    select.addEventListener('change', () => start(select.value));
    play.addEventListener('click', () => {
      if (!active) return;
      if (active.playing) {
        active.pause();
        play.textContent = 'Tiếp tục';
      } else {
        active.play();
        play.textContent = 'Tạm dừng';
      }
    });
    reset.addEventListener('click', () => active?.reset());
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') close.click();
    });
  }

  const api = Object.freeze({
    version: 'BN Lab Simulations 0.1.0',
    count: experiments.length,
    list: () => experiments.map(item => ({
      id: item.id,
      name: translations[item.id] || item.name.en || item.id,
      kind: item.kind || '2d'
    }))
  });
  window.PrincipiaOpenPhysicsLab = api;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUi, { once: true });
  } else mountUi();
})();

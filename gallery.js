(() => {
  const dialog = document.querySelector('.lightbox');
  if (typeof dialog?.showModal !== 'function') return;

  const title = dialog.querySelector('h2');
  const image = dialog.querySelector('img');
  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  for (const link of document.querySelectorAll('.gallery-photo')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      title.textContent = link.dataset.galleryTitle;
      image.alt = link.querySelector('img').alt;
      image.src = link.href;
      dialog.showModal();
    });
  }
})();

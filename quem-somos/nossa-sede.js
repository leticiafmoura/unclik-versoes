// Uma única foto se mantém contínua nos recortes do mosaico da sede.
(() => {
  const mosaic = document.querySelector('.about-office-mosaic');
  if (!mosaic) return;
  const mobile = matchMedia('(max-width: 1000px)');
  let frame = 0;
  function render() {
    frame = 0;
    const { width, height } = mosaic.getBoundingClientRect();
    if (!width || !height) return;
    const columns = mobile.matches ? 4 : 9;
    const rows = mobile.matches ? 3 : 4;
    const gap = 10;
    const cellWidth = (width - (columns - 1) * gap) / columns;
    const cellHeight = (height - (rows - 1) * gap) / rows;
    const scale = Math.max(width / 701, height / 285);
    const imageWidth = 701 * scale;
    const imageHeight = 285 * scale;
    const fragment = document.createDocumentFragment();
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const titleSpace = row === 0 && column < 2;
        const addressSpace = row >= 1 && column >= 6;
        if (!mobile.matches && (titleSpace || addressSpace)) continue;
        const tile = document.createElement('span');
        tile.className = 'about-office-tile';
        const left = column * (cellWidth + gap);
        const top = row * (cellHeight + gap);
        Object.assign(tile.style, {
          left: left + 'px', top: top + 'px',
          width: cellWidth + 'px', height: cellHeight + 'px',
          backgroundSize: imageWidth + 'px ' + imageHeight + 'px',
          backgroundPosition: ((width - imageWidth) * .5 - left) + 'px ' + ((height - imageHeight) * .58 - top) + 'px'
        });
        fragment.append(tile);
      }
    }
    mosaic.replaceChildren(fragment);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  new ResizeObserver(schedule).observe(mosaic);
  mobile.addEventListener('change', schedule);
  render();
})();

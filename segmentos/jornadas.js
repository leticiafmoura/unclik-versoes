// Abas com navegação por clique e teclado; sem JavaScript, todos os caminhos ficam visíveis.
document.querySelectorAll('.segment-journeys-band').forEach(section => {
  const tablist = section.querySelector('.segment-journey-tabs');
  const tabs = [...tablist.querySelectorAll('.segment-journey-tab')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  const select = index => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  };

  tablist.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
  select(0);
  tablist.hidden = false;
});

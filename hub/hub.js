(() => {
  'use strict';

  const demo = document.querySelector('[data-hub-demo]');
  if (!demo) return;

  const tabLists = demo.querySelectorAll('[role="tablist"]');
  if (tabLists.length !== 1) return;

  const tabList = tabLists[0];
  const tabs = Array.from(tabList.querySelectorAll('button[role="tab"]'));
  const panels = Array.from(demo.querySelectorAll('div[role="tabpanel"]'));
  if (!tabs.length || panels.length !== tabs.length) return;

  const ids = [...tabs, ...panels].map(element => element.id);
  if (ids.some(id => !id || /\s/.test(id)) || new Set(ids).size !== ids.length) return;

  const panelById = new Map(panels.map(panel => [panel.id, panel]));
  const controlledPanels = tabs.map(tab => panelById.get(tab.getAttribute('aria-controls')));
  if (controlledPanels.some((panel, index) => !panel || panel.getAttribute('aria-labelledby') !== tabs[index].id)) return;
  if (new Set(controlledPanels).size !== panels.length) return;

  // Validate every relationship before changing the no-JavaScript presentation.
  function selectTab(index, focus = false) {
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      controlledPanels[tabIndex].hidden = !selected;
    });
    if (focus) tabs[index].focus({ preventScroll: true });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => {
      event.preventDefault();
      selectTab(index, true);
    });

    tab.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      let nextIndex;
      switch (event.key) {
        case 'ArrowRight': nextIndex = (index + 1) % tabs.length; break;
        case 'ArrowLeft': nextIndex = (index - 1 + tabs.length) % tabs.length; break;
        case 'Home': nextIndex = 0; break;
        case 'End': nextIndex = tabs.length - 1; break;
        default: return;
      }

      event.preventDefault();
      selectTab(nextIndex, true);
    });
  });

  const documentIndex = tabs.findIndex(tab => tab.id === 'hub-tab-documentos');
  demo.classList.add('is-enhanced');
  selectTab(documentIndex === -1 ? 0 : documentIndex);
  tabList.hidden = false;
})();

// Busca, categorias e paginação sobre os artigos já presentes no HTML.
(() => {
  const search = document.querySelector('#blog-search');
  const grid = document.querySelector('#blog-article-grid');
  const count = document.querySelector('#blog-results-count');
  const emptyState = document.querySelector('#blog-empty-state');
  const pagination = document.querySelector('#blog-pagination');
  const previous = document.querySelector('#blog-prev');
  const numbers = document.querySelector('#blog-page-numbers');
  const next = document.querySelector('#blog-next');
  const reset = document.querySelector('#blog-reset');
  const archiveTitle = document.querySelector('#blog-archive-title');
  const categories = [...document.querySelectorAll('[data-blog-category]')];
  if (!search || !grid || !count || !emptyState || !pagination || !previous || !numbers || !next || !reset || !archiveTitle || !categories.length) return;

  const normalize = value => String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');
  const articles = [...grid.querySelectorAll('article.blog-article-card[data-category][data-search]')].map(element => ({
    element,
    category: element.dataset.category,
    text: normalize(element.dataset.search)
  }));
  const pageSize = 6;
  let category = '';
  let page = 1;

  function render() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const matches = articles.filter(article => (
      (!category || article.category === category) && terms.every(term => article.text.includes(term))
    ));
    const totalPages = Math.ceil(matches.length / pageSize);
    page = Math.min(Math.max(page, 1), Math.max(totalPages, 1));
    const start = (page - 1) * pageSize;
    const visible = matches.slice(start, start + pageSize);
    const visibleElements = new Set(visible.map(article => article.element));
    articles.forEach(article => { article.element.hidden = !visibleElements.has(article.element); });
    categories.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.blogCategory === category));
    });
    count.textContent = matches.length
      ? `${start + 1}–${start + visible.length} de ${matches.length} ${matches.length === 1 ? 'artigo' : 'artigos'}`
      : '0 artigos';
    emptyState.hidden = matches.length > 0;
    pagination.hidden = matches.length === 0;
    previous.disabled = page <= 1;
    next.disabled = page >= totalPages;
    reset.hidden = !category && terms.length === 0;

    const fragment = document.createDocumentFragment();
    for (let number = 1; number <= totalPages; number++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.page = String(number);
      button.textContent = String(number);
      button.setAttribute('aria-label', `Página ${number}`);
      if (number === page) {
        button.setAttribute('aria-current', 'page');
      }
      button.addEventListener('click', event => {
        event.preventDefault();
        page = number;
        render();
        showArticleStart();
      });
      fragment.append(button);
    }
    numbers.replaceChildren(fragment);
  }

  function showArticleStart() {
    if (!archiveTitle.hasAttribute('tabindex')) archiveTitle.tabIndex = -1;
    archiveTitle.focus({ preventScroll: true });
    archiveTitle.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  search.addEventListener('input', () => {
    page = 1;
    render();
  });
  categories.forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      category = button.dataset.blogCategory;
      page = 1;
      render();
    });
  });
  previous.addEventListener('click', event => {
    event.preventDefault();
    if (previous.disabled) return;
    page--;
    render();
    showArticleStart();
  });
  next.addEventListener('click', event => {
    event.preventDefault();
    if (next.disabled) return;
    page++;
    render();
    showArticleStart();
  });
  reset.addEventListener('click', event => {
    event.preventDefault();
    search.value = '';
    category = '';
    page = 1;
    render();
    search.focus({ preventScroll: true });
  });

  render();
})();

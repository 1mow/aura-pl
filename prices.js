(() => {
  const browser = document.getElementById('cennik');
  if (!browser) return;

  const controls = browser.querySelector('.price-controls');
  const search = browser.querySelector('#price-search');
  const category = browser.querySelector('#price-category');
  const clear = browser.querySelector('.price-clear');
  const resultCount = browser.querySelector('.price-meta');
  const empty = browser.querySelector('.price-empty');
  const normalize = (value) => value
    .toLocaleLowerCase('pl')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ł', 'l')
    .replace(/\bbalayage\b/g, 'baleyage')
    .trim();

  const groups = Array.from(browser.querySelectorAll('.price-group'), (element) => {
    const groupName = normalize(element.querySelector('.price-group-name').textContent);
    return {
      element,
      category: element.dataset.category,
      count: element.querySelector('.price-group-count'),
      services: Array.from(element.querySelectorAll('.price-row'), (row) => ({
        row,
        keywords: `${groupName} ${normalize(row.querySelector('.price-service').textContent)}`,
      })),
    };
  });

  const pluralRules = new Intl.PluralRules('pl');
  const resultLabel = { one: 'usługa', few: 'usługi', many: 'usług' };
  let previousOpenGroups = null;

  function updateResults() {
    const query = normalize(search.value);
    const terms = query ? query.split(/\s+/) : [];
    const selectedCategory = category.value;
    const filtering = Boolean(terms.length || selectedCategory);

    if (filtering && previousOpenGroups === null) {
      previousOpenGroups = new Set(groups.filter(({ element }) => element.open));
    }

    let total = 0;
    for (const group of groups) {
      const matchCategory = !selectedCategory || group.category === selectedCategory;
      let groupTotal = 0;

      for (const service of group.services) {
        const match = matchCategory && terms.every((term) => service.keywords.includes(term));
        service.row.hidden = !match;
        groupTotal += Number(match);
      }

      group.element.hidden = groupTotal === 0;
      group.count.textContent = String(groupTotal);
      if (filtering) {
        group.element.open = groupTotal > 0;
      } else if (previousOpenGroups !== null) {
        group.element.open = previousOpenGroups.has(group);
      }
      total += groupTotal;
    }

    if (!filtering) previousOpenGroups = null;
    clear.disabled = search.value === '' && selectedCategory === '';
    empty.hidden = total !== 0;

    const countLabel = `${total} ${resultLabel[pluralRules.select(total)]}`;
    if (resultCount.textContent !== countLabel) resultCount.textContent = countLabel;
  }

  search.addEventListener('input', updateResults);
  category.addEventListener('change', updateResults);
  clear.addEventListener('click', () => {
    search.value = '';
    category.value = '';
    updateResults();
    search.focus();
  });
  window.addEventListener('pageshow', updateResults);

  controls.hidden = false;
  updateResults();
})();

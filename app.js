'use strict';

const advisor = globalThis.NitrogenAdvisor;
const form = document.getElementById('scenario-form');
const textarea = document.getElementById('scenario');
const result = document.getElementById('results');
const empty = document.getElementById('empty');
const announce = document.getElementById('announce');
const error = document.getElementById('error');
const counter = document.getElementById('counter');
const exampleList = document.getElementById('examples');

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function updateInput() {
  counter.textContent = `${textarea.value.length} / 240`;
  textarea.removeAttribute('aria-invalid');
  error.textContent = '';
}

function clearResult() {
  result.replaceChildren();
  result.hidden = true;
  empty.hidden = false;
  announce.textContent = '';
}

function linkTo(source, label) {
  const link = element('a', label || `${source.agency} · ${source.name}`);
  link.href = source.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

for (const example of advisor.examples) {
  const button = element('button', example.name);
  button.type = 'button';
  button.addEventListener('click', () => {
    textarea.value = example.text;
    updateInput();
    clearResult();
    textarea.focus();
  });
  exampleList.append(button);
}

const sources = document.getElementById('sources');
for (const source of Object.values(advisor.sources)) {
  const item = element('li');
  item.append(linkTo(source));
  sources.append(item);
}

function renderResults(analysis) {
  result.replaceChildren();
  const group = element('div', '', 'result-group');
  group.append(element('h3', '识别到的条件', 'result-label'));
  const tags = element('div', '', 'tags');
  if (analysis.signals.length) {
    for (const signal of analysis.signals) tags.append(element('span', signal.name, 'tag'));
  } else {
    tags.append(element('span', '暂无可识别条件', 'tag'));
  }
  group.append(tags);
  result.append(group);
  for (const note of analysis.notes) result.append(element('p', note, 'note'));

  if (analysis.recommendations.length) {
    result.append(element('h3', '候选措施', 'result-label'));
    const cards = element('div', '', 'result-cards');
    for (const item of analysis.recommendations) {
      const card = element('article', '', 'card');
      const heading = element('div', '', 'card-top');
      heading.append(element('h3', item.title), element('span', item.stage, 'stage'));
      card.append(heading, element('p', item.detail), element('p', `识别依据：“${item.reason}”`),
        element('p', `现场核查：${item.check}`), linkTo(advisor.sources[item.source], '查看措施依据'));
      cards.append(card);
    }
    result.append(cards);
  }
  empty.hidden = true;
  result.hidden = false;
  announce.textContent = `识别到 ${analysis.signals.length} 类条件，列出 ${analysis.recommendations.length} 项候选措施。`;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const value = textarea.value.trim();
  if (!/[\p{L}\p{N}]/u.test(value)) {
    error.textContent = '请输入现场描述。';
    textarea.setAttribute('aria-invalid', 'true');
    textarea.focus();
    return;
  }
  renderResults(advisor.analyze(value));
});

textarea.addEventListener('input', () => {
  updateInput();
  if (!result.hidden) clearResult();
});
document.getElementById('clear').addEventListener('click', () => {
  textarea.value = '';
  updateInput();
  clearResult();
  textarea.focus();
});

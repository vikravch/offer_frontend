'use strict';

const storageKey = 'careercanvas-task-board-v1';
const lanes = [...document.querySelectorAll('.lane')];
const lanesByStatus = new Map(lanes.map((lane) => [lane.dataset.status, lane]));
const cards = [...document.querySelectorAll('.task-card')];
const completionLabel = document.querySelector('#completion-label');
const progress = document.querySelector('#completion-progress');
const announcement = document.querySelector('#announcement');
const storageMessage = document.querySelector('#storage-message');

function placeCard(card, lane) {
  const list = lane.querySelector('.task-list');
  const cardIndex = cards.indexOf(card);
  const nextCard = [...list.children].find((item) => cards.indexOf(item) > cardIndex);
  list.insertBefore(card, nextCard ?? null);

  const select = card.querySelector('select');
  select.value = '';
  for (const option of select.options) {
    option.disabled = option.value === '' || option.value === lane.dataset.status;
  }
}

function updateCounts() {
  for (const lane of lanes) {
    const total = lane.querySelector('.task-list').childElementCount;
    const count = lane.querySelector('.count');
    count.textContent = total;
    count.setAttribute('aria-label', `${total} ${total === 1 ? 'task' : 'tasks'}`);
  }

  const completed = lanesByStatus.get('done').querySelector('.task-list').childElementCount;
  completionLabel.textContent = `${completed} of ${cards.length} completed`;
  progress.max = cards.length;
  progress.value = completed;
}

function loadBoard() {
  let saved;
  try {
    const storedBoard = localStorage.getItem(storageKey);
    saved = storedBoard ? JSON.parse(storedBoard) : null;
  } catch {
    return;
  }

  for (const card of cards) {
    const lane = lanesByStatus.get(saved?.[card.dataset.task]);
    if (lane && card.closest('.lane') !== lane) {
      placeCard(card, lane);
    }
  }
}

function saveBoard() {
  const statuses = Object.fromEntries(cards.map((card) => [
    card.dataset.task,
    card.closest('.lane').dataset.status,
  ]));

  try {
    localStorage.setItem(storageKey, JSON.stringify(statuses));
    storageMessage.hidden = true;
  } catch {
    storageMessage.hidden = false;
  }
}

function moveCard(card, lane) {
  if (card.closest('.lane') === lane) return;

  const focusedControl = card.contains(document.activeElement) ? document.activeElement : null;
  placeCard(card, lane);
  focusedControl?.focus();
  updateCounts();
  saveBoard();

  const title = card.querySelector('h3').textContent;
  const status = lane.querySelector('h2').textContent;
  announcement.textContent = `${title} moved to ${status}.`;
}

let draggedCard = null;
let dropTarget = null;

function highlightLane(lane) {
  if (dropTarget === lane) return;
  dropTarget?.classList.remove('is-drop-target');
  dropTarget = lane;
  dropTarget?.classList.add('is-drop-target');
}

function endDrag() {
  draggedCard?.classList.remove('is-dragging');
  draggedCard = null;
  highlightLane(null);
}

for (const card of cards) {
  const select = card.querySelector('select');
  select.addEventListener('change', () => {
    const lane = lanesByStatus.get(select.value);
    if (lane) moveCard(card, lane);
  });

  card.addEventListener('dragstart', (event) => {
    draggedCard = card;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', card.dataset.task);
    card.classList.add('is-dragging');
  });
  card.addEventListener('dragend', endDrag);
}

document.addEventListener('dragover', (event) => {
  if (!draggedCard) return;

  const lane = event.target.closest('.lane');
  if (lane && !lane.contains(draggedCard)) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    highlightLane(lane);
  } else {
    highlightLane(null);
  }
});

document.addEventListener('drop', (event) => {
  if (!draggedCard) return;

  const lane = event.target.closest('.lane');
  if (lane) {
    event.preventDefault();
    moveCard(draggedCard, lane);
  }
  endDrag();
});

loadBoard();
updateCounts();

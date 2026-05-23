// ═══════════════════════════════════════════════════════
//  DSA VISUALIZER — script.js
//  Algorithms: Bubble, Selection, Insertion, Merge, Quick Sort
//              Binary Search, Linear Search
//              Stack, Queue
//              Singly & Doubly Linked List
// ═══════════════════════════════════════════════════════

// ── GLOBAL STATE ──
let isRunning = false;
let isPaused = false;
let shouldStop = false;
let sortComparisons = 0;
let sortSwaps = 0;
let currentSortAlgo = 'bubble';
let currentSearchAlgo = 'binary';
let currentSQAlgo = 'stack';
let currentLLAlgo = 'singly';
let sortArray = [];
let searchArray = [];
let pauseResolve = null;

const speedMap = { 1: 800, 2: 300, 3: 100, 4: 30, 5: 5 };
const speedLabels = { 1: 'Very Slow', 2: 'Slow', 3: 'Medium', 4: 'Fast', 5: 'Blazing' };

const complexityMap = {
  bubble:    { time: 'O(n²)',      space: 'O(1)' },
  selection: { time: 'O(n²)',      space: 'O(1)' },
  insertion: { time: 'O(n²)',      space: 'O(1)' },
  merge:     { time: 'O(n log n)', space: 'O(n)' },
  quick:     { time: 'O(n log n)', space: 'O(log n)' },
  binary:    { time: 'O(log n)',   space: 'O(1)' },
  linear:    { time: 'O(n)',       space: 'O(1)' },
};

// ═══════════════════════════════════════════════════════
//  TAB NAVIGATION
// ═══════════════════════════════════════════════════════
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + tab).classList.add('active');
    stopAll();
  });
});

function stopAll() {
  shouldStop = true;
  isRunning = false;
  isPaused = false;
  if (pauseResolve) { pauseResolve(); pauseResolve = null; }
}

// ═══════════════════════════════════════════════════════
//  UTILITIES
// ═══════════════════════════════════════════════════════
function sleep(ms) {
  return new Promise(resolve => {
    const timer = setTimeout(resolve, ms);
    // track timer so we can clear if stopped
    sleepTimer = timer;
  });
}

function checkPause() {
  if (isPaused) {
    return new Promise(resolve => { pauseResolve = resolve; });
  }
  return Promise.resolve();
}

async function wait(speed) {
  await checkPause();
  if (shouldStop) return;
  await sleep(speedMap[speed] || 100);
}

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

// ═══════════════════════════════════════════════════════
//  SORTING SECTION
// ═══════════════════════════════════════════════════════
const barsContainer = document.getElementById('bars-container');
const sortStartBtn  = document.getElementById('sort-start-btn');
const sortPauseBtn  = document.getElementById('sort-pause-btn');
const sortResetBtn  = document.getElementById('sort-reset-btn');
const sortNewBtn    = document.getElementById('sort-new-btn');
const arraySizeSlider = document.getElementById('array-size');
const sortSpeedSlider = document.getElementById('sort-speed');

function generateSortArray(size) {
  sortArray = Array.from({ length: size }, () => randInt(8, 100));
  renderBars(sortArray, []);
  resetSortStats();
  setSortDesc('Press Start to begin visualization.');
}

function renderBars(arr, colorMap = {}) {
  barsContainer.innerHTML = '';
  const max = Math.max(...arr);
  arr.forEach((val, i) => {
    const bar = document.createElement('div');
    bar.className = 'bar' + (colorMap[i] ? ' ' + colorMap[i] : '');
    bar.style.height = ((val / max) * 230) + 'px';
    bar.dataset.index = i;
    barsContainer.appendChild(bar);
  });
}

function updateBar(index, colorClass, arr) {
  const bars = barsContainer.querySelectorAll('.bar');
  if (bars[index]) {
    const max = Math.max(...arr);
    bars[index].className = 'bar ' + (colorClass || '');
    bars[index].style.height = ((arr[index] / max) * 230) + 'px';
  }
}

function swapBars(arr, i, j) {
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

function resetSortStats() {
  sortComparisons = 0; sortSwaps = 0;
  document.getElementById('sort-comparisons').textContent = '0';
  document.getElementById('sort-swaps').textContent = '0';
  const c = complexityMap[currentSortAlgo] || {};
  document.getElementById('sort-complexity').textContent = c.time || '—';
  document.getElementById('sort-space').textContent = c.space || '—';
}

function setSortDesc(text) {
  document.getElementById('sort-step-desc').textContent = text;
}

function updateSortStats() {
  document.getElementById('sort-comparisons').textContent = sortComparisons;
  document.getElementById('sort-swaps').textContent = sortSwaps;
}

arraySizeSlider.addEventListener('input', () => {
  document.getElementById('size-val').textContent = arraySizeSlider.value;
  if (!isRunning) generateSortArray(+arraySizeSlider.value);
});

sortSpeedSlider.addEventListener('input', () => {
  document.getElementById('speed-val').textContent = speedLabels[sortSpeedSlider.value];
});

sortNewBtn.addEventListener('click', () => {
  if (!isRunning) generateSortArray(+arraySizeSlider.value);
});

sortResetBtn.addEventListener('click', () => {
  stopAll();
  setTimeout(() => {
    generateSortArray(+arraySizeSlider.value);
    sortStartBtn.disabled = false;
    sortPauseBtn.disabled = true;
    sortPauseBtn.textContent = '⏸ Pause';
    isRunning = false;
    shouldStop = false;
  }, 50);
});

sortPauseBtn.addEventListener('click', () => {
  if (isRunning) {
    if (!isPaused) {
      isPaused = true;
      sortPauseBtn.textContent = '▶ Resume';
      setSortDesc('⏸ Paused. Click Resume to continue.');
    } else {
      isPaused = false;
      sortPauseBtn.textContent = '⏸ Pause';
      if (pauseResolve) { pauseResolve(); pauseResolve = null; }
    }
  }
});

sortStartBtn.addEventListener('click', async () => {
  if (isRunning) return;
  shouldStop = false;
  isRunning = true;
  isPaused = false;
  sortStartBtn.disabled = true;
  sortPauseBtn.disabled = false;
  resetSortStats();
  const arr = [...sortArray];
  const speed = +sortSpeedSlider.value;

  try {
    switch (currentSortAlgo) {
      case 'bubble':    await bubbleSort(arr, speed); break;
      case 'selection': await selectionSort(arr, speed); break;
      case 'insertion': await insertionSort(arr, speed); break;
      case 'merge':     await mergeSort(arr, 0, arr.length - 1, speed); break;
      case 'quick':     await quickSort(arr, 0, arr.length - 1, speed); break;
    }
    if (!shouldStop) {
      renderBars(arr, Object.fromEntries(arr.map((_, i) => [i, 'sorted'])));
      setSortDesc('✅ Sorting complete!');
      sortArray = arr;
      showCompletion(`${capitalize(currentSortAlgo)} Sort Complete!`,
        `Comparisons: ${sortComparisons}\nSwaps: ${sortSwaps}\nTime Complexity: ${complexityMap[currentSortAlgo].time}`);
    }
  } catch (e) {}

  isRunning = false;
  sortStartBtn.disabled = false;
  sortPauseBtn.disabled = true;
  sortPauseBtn.textContent = '⏸ Pause';
});

// ALGO selector
document.querySelectorAll('#tab-sorting .algo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (isRunning) return;
    document.querySelectorAll('#tab-sorting .algo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSortAlgo = btn.dataset.algo;
    generateSortArray(+arraySizeSlider.value);
  });
});

// ── BUBBLE SORT ──
async function bubbleSort(arr, speed) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (shouldStop) return;
      await wait(speed);
      updateBar(j, 'comparing', arr);
      updateBar(j + 1, 'comparing', arr);
      sortComparisons++;
      setSortDesc(`Comparing index ${j} (${arr[j]}) and ${j+1} (${arr[j+1]})`);
      updateSortStats();
      await wait(speed);
      if (arr[j] > arr[j + 1]) {
        swapBars(arr, j, j + 1);
        sortSwaps++;
        updateSortStats();
        setSortDesc(`Swapping ${arr[j]} ↔ ${arr[j+1]}`);
        renderBarsPartial(arr, j, j+1, n-i-1);
      } else {
        updateBar(j, '', arr);
        updateBar(j + 1, '', arr);
      }
    }
    updateBar(n - i - 1, 'sorted', arr);
  }
  updateBar(0, 'sorted', arr);
}

// ── SELECTION SORT ──
async function selectionSort(arr, speed) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    updateBar(i, 'pivot', arr);
    setSortDesc(`Finding minimum in range [${i}, ${n-1}]`);
    for (let j = i + 1; j < n; j++) {
      if (shouldStop) return;
      await wait(speed);
      updateBar(j, 'comparing', arr);
      sortComparisons++;
      updateSortStats();
      if (arr[j] < arr[minIdx]) {
        if (minIdx !== i) updateBar(minIdx, '', arr);
        minIdx = j;
        updateBar(minIdx, 'pivot', arr);
        setSortDesc(`New minimum found: ${arr[minIdx]} at index ${minIdx}`);
      } else {
        await wait(speed);
        updateBar(j, '', arr);
      }
    }
    if (minIdx !== i) {
      swapBars(arr, i, minIdx);
      sortSwaps++;
      updateSortStats();
      setSortDesc(`Placing minimum ${arr[i]} at index ${i}`);
      const bars = barsContainer.querySelectorAll('.bar');
      const max = Math.max(...arr);
      if (bars[i]) bars[i].style.height = ((arr[i] / max) * 230) + 'px';
      if (bars[minIdx]) bars[minIdx].style.height = ((arr[minIdx] / max) * 230) + 'px';
    }
    updateBar(i, 'sorted', arr);
    updateBar(minIdx, '', arr);
  }
  updateBar(arr.length - 1, 'sorted', arr);
}

// ── INSERTION SORT ──
async function insertionSort(arr, speed) {
  const n = arr.length;
  updateBar(0, 'sorted', arr);
  for (let i = 1; i < n; i++) {
    if (shouldStop) return;
    const key = arr[i];
    updateBar(i, 'comparing', arr);
    setSortDesc(`Inserting ${key} into sorted portion`);
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      if (shouldStop) return;
      await wait(speed);
      sortComparisons++;
      arr[j + 1] = arr[j];
      updateBar(j, 'comparing', arr);
      const max = Math.max(...arr);
      const bars = barsContainer.querySelectorAll('.bar');
      if (bars[j+1]) bars[j+1].style.height = ((arr[j+1] / max) * 230) + 'px';
      sortSwaps++;
      updateSortStats();
      j--;
    }
    arr[j + 1] = key;
    const max = Math.max(...arr);
    const bars = barsContainer.querySelectorAll('.bar');
    if (bars[j+1]) { bars[j+1].style.height = ((arr[j+1] / max) * 230) + 'px'; bars[j+1].className = 'bar sorted'; }
    for (let k = 0; k <= i; k++) updateBar(k, 'sorted', arr);
    setSortDesc(`Placed ${key} at position ${j+1}`);
    await wait(speed);
  }
}

// ── MERGE SORT ──
async function mergeSort(arr, left, right, speed) {
  if (left >= right || shouldStop) return;
  const mid = Math.floor((left + right) / 2);
  setSortDesc(`Dividing: [${left}..${mid}] and [${mid+1}..${right}]`);
  await mergeSort(arr, left, mid, speed);
  await mergeSort(arr, mid + 1, right, speed);
  await merge(arr, left, mid, right, speed);
}

async function merge(arr, left, mid, right, speed) {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);
  let i = 0, j = 0, k = left;

  while (i < leftArr.length && j < rightArr.length) {
    if (shouldStop) return;
    await wait(speed);
    sortComparisons++;
    updateSortStats();
    if (leftArr[i] <= rightArr[j]) {
      arr[k] = leftArr[i++];
    } else {
      arr[k] = rightArr[j++];
    }
    updateBar(k, 'merging', arr);
    setSortDesc(`Merging: placing ${arr[k]} at index ${k}`);
    const bars = barsContainer.querySelectorAll('.bar');
    const max = Math.max(...arr);
    if (bars[k]) bars[k].style.height = ((arr[k] / max) * 230) + 'px';
    k++;
  }
  while (i < leftArr.length) {
    arr[k] = leftArr[i++];
    updateBar(k, 'merging', arr);
    const bars = barsContainer.querySelectorAll('.bar');
    const max = Math.max(...arr);
    if (bars[k]) bars[k].style.height = ((arr[k] / max) * 230) + 'px';
    k++;
  }
  while (j < rightArr.length) {
    arr[k] = rightArr[j++];
    updateBar(k, 'merging', arr);
    const bars = barsContainer.querySelectorAll('.bar');
    const max = Math.max(...arr);
    if (bars[k]) bars[k].style.height = ((arr[k] / max) * 230) + 'px';
    k++;
  }
  for (let x = left; x <= right; x++) updateBar(x, 'sorted', arr);
}

// ── QUICK SORT ──
async function quickSort(arr, low, high, speed) {
  if (low >= high || shouldStop) return;
  const pivotIdx = await partition(arr, low, high, speed);
  await quickSort(arr, low, pivotIdx - 1, speed);
  await quickSort(arr, pivotIdx + 1, high, speed);
  for (let i = low; i <= high; i++) updateBar(i, 'sorted', arr);
}

async function partition(arr, low, high, speed) {
  const pivot = arr[high];
  updateBar(high, 'pivot', arr);
  setSortDesc(`Pivot: ${pivot} at index ${high}`);
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (shouldStop) return i + 1;
    await wait(speed);
    updateBar(j, 'comparing', arr);
    sortComparisons++;
    updateSortStats();
    if (arr[j] <= pivot) {
      i++;
      swapBars(arr, i, j);
      sortSwaps++;
      updateSortStats();
      const bars = barsContainer.querySelectorAll('.bar');
      const max = Math.max(...arr);
      if (bars[i]) bars[i].style.height = ((arr[i] / max) * 230) + 'px';
      if (bars[j]) bars[j].style.height = ((arr[j] / max) * 230) + 'px';
      setSortDesc(`${arr[j]} ≤ pivot ${pivot}, swapping indices ${i} and ${j}`);
      updateBar(i, 'comparing', arr);
    } else {
      updateBar(j, '', arr);
    }
    await wait(speed);
  }
  swapBars(arr, i + 1, high);
  sortSwaps++;
  updateSortStats();
  const bars = barsContainer.querySelectorAll('.bar');
  const max = Math.max(...arr);
  if (bars[i+1]) bars[i+1].style.height = ((arr[i+1] / max) * 230) + 'px';
  if (bars[high]) bars[high].style.height = ((arr[high] / max) * 230) + 'px';
  updateBar(i + 1, 'sorted', arr);
  return i + 1;
}

function renderBarsPartial(arr, i, j, sortedFrom) {
  const bars = barsContainer.querySelectorAll('.bar');
  const max = Math.max(...arr);
  bars[i].style.height = ((arr[i] / max) * 230) + 'px';
  bars[j].style.height = ((arr[j] / max) * 230) + 'px';
  bars[i].className = 'bar';
  bars[j].className = 'bar';
  for (let k = sortedFrom; k < arr.length; k++) {
    if (bars[k]) bars[k].className = 'bar sorted';
  }
}

// ═══════════════════════════════════════════════════════
//  SEARCHING SECTION
// ═══════════════════════════════════════════════════════
const searchBarsContainer = document.getElementById('search-bars-container');
const searchTargetInput   = document.getElementById('search-target');
const searchStartBtn      = document.getElementById('search-start-btn');
const searchResetBtn      = document.getElementById('search-reset-btn');
const searchNewBtn        = document.getElementById('search-new-btn');
const searchSpeedSlider   = document.getElementById('search-speed');
const pointerRow          = document.getElementById('pointer-row');

let searchSteps = 0;

function generateSearchArray() {
  searchArray = Array.from({ length: 20 }, () => randInt(1, 99)).sort((a, b) => a - b);
  renderSearchBars(searchArray, {});
  buildPointerRow(20);
  resetSearchStats();
  setSearchDesc('Enter a target value and press Search.');
}

function renderSearchBars(arr, colorMap) {
  searchBarsContainer.innerHTML = '';
  const max = Math.max(...arr);
  arr.forEach((val, i) => {
    const bar = document.createElement('div');
    bar.className = 'bar' + (colorMap[i] ? ' ' + colorMap[i] : '');
    bar.style.height = ((val / max) * 230) + 'px';
    bar.title = val;
    searchBarsContainer.appendChild(bar);
  });
}

function buildPointerRow(n) {
  pointerRow.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const span = document.createElement('div');
    span.className = 'ptr-label';
    span.id = 'ptr-' + i;
    pointerRow.appendChild(span);
  }
}

function setPointer(index, type) {
  const el = document.getElementById('ptr-' + index);
  if (el) el.className = 'ptr-label ' + type;
}

function clearPointers() {
  document.querySelectorAll('.ptr-label').forEach(el => {
    el.className = 'ptr-label';
    el.textContent = '';
  });
}

function resetSearchStats() {
  searchSteps = 0;
  document.getElementById('search-steps').textContent = '0';
  document.getElementById('search-status').textContent = '—';
  const c = complexityMap[currentSearchAlgo] || {};
  document.getElementById('search-complexity').textContent = c.time || '—';
}

function setSearchDesc(text) { document.getElementById('search-step-desc').textContent = text; }
function setSearchStatus(text) { document.getElementById('search-status').textContent = text; }

searchSpeedSlider.addEventListener('input', () => {
  document.getElementById('search-speed-val').textContent = speedLabels[searchSpeedSlider.value];
});

searchNewBtn.addEventListener('click', () => {
  if (!isRunning) generateSearchArray();
});

searchResetBtn.addEventListener('click', () => {
  stopAll();
  setTimeout(() => {
    generateSearchArray();
    shouldStop = false;
    isRunning = false;
  }, 50);
});

searchStartBtn.addEventListener('click', async () => {
  if (isRunning) return;
  const target = parseInt(searchTargetInput.value);
  if (isNaN(target)) { setSearchDesc('⚠️ Please enter a target value.'); return; }
  shouldStop = false;
  isRunning = true;
  searchSteps = 0;
  resetSearchStats();
  const speed = +searchSpeedSlider.value;

  if (currentSearchAlgo === 'binary') {
    await binarySearch([...searchArray], target, speed);
  } else {
    await linearSearch([...searchArray], target, speed);
  }

  isRunning = false;
});

document.querySelectorAll('#tab-searching .algo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#tab-searching .algo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSearchAlgo = btn.dataset.algo;
    generateSearchArray();
  });
});

async function binarySearch(arr, target, speed) {
  let left = 0, right = arr.length - 1;
  const colorMap = {};
  setSearchDesc(`Binary Search for ${target} in sorted array`);

  while (left <= right) {
    if (shouldStop) return;
    const mid = Math.floor((left + right) / 2);
    searchSteps++;
    document.getElementById('search-steps').textContent = searchSteps;
    clearPointers();
    const newMap = {};
    for (let i = 0; i < left; i++) newMap[i] = 'eliminated';
    for (let i = right + 1; i < arr.length; i++) newMap[i] = 'eliminated';
    newMap[left] = 'search-left';
    newMap[right] = 'search-right';
    newMap[mid] = 'search-mid';
    renderSearchBars(arr, newMap);
    setPointer(left, 'left'); document.getElementById('ptr-' + left).textContent = 'L';
    setPointer(right, 'right'); document.getElementById('ptr-' + right).textContent = 'R';
    setPointer(mid, 'mid'); document.getElementById('ptr-' + mid).textContent = 'M';
    setSearchDesc(`Step ${searchSteps}: Checking mid index ${mid} → value ${arr[mid]}`);
    await wait(speed);

    if (arr[mid] === target) {
      newMap[mid] = 'found';
      renderSearchBars(arr, newMap);
      setSearchDesc(`✅ Found ${target} at index ${mid}!`);
      setSearchStatus('FOUND ✅');
      showCompletion('Element Found!', `Target: ${target}\nFound at index: ${mid}\nSteps taken: ${searchSteps}`);
      return;
    } else if (arr[mid] < target) {
      setSearchDesc(`${arr[mid]} < ${target} → Search right half`);
      left = mid + 1;
    } else {
      setSearchDesc(`${arr[mid]} > ${target} → Search left half`);
      right = mid - 1;
    }
    await wait(speed);
  }

  setSearchDesc(`❌ ${target} not found in array.`);
  setSearchStatus('NOT FOUND ❌');
}

async function linearSearch(arr, target, speed) {
  setSearchDesc(`Linear Search for ${target}...`);
  for (let i = 0; i < arr.length; i++) {
    if (shouldStop) return;
    searchSteps++;
    document.getElementById('search-steps').textContent = searchSteps;
    const newMap = {};
    for (let j = 0; j < i; j++) newMap[j] = 'eliminated';
    newMap[i] = 'linear-check';
    renderSearchBars(arr, newMap);
    setSearchDesc(`Checking index ${i} → value ${arr[i]}`);
    await wait(speed);
    if (arr[i] === target) {
      newMap[i] = 'found';
      renderSearchBars(arr, newMap);
      setSearchDesc(`✅ Found ${target} at index ${i}!`);
      setSearchStatus('FOUND ✅');
      showCompletion('Element Found!', `Target: ${target}\nFound at index: ${i}\nSteps taken: ${searchSteps}`);
      return;
    }
  }
  setSearchDesc(`❌ ${target} not found.`);
  setSearchStatus('NOT FOUND ❌');
}

// ═══════════════════════════════════════════════════════
//  STACK & QUEUE SECTION
// ═══════════════════════════════════════════════════════
let stackData = [];
let queueData = [];

document.querySelectorAll('#tab-stack-queue .algo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#tab-stack-queue .algo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSQAlgo = btn.dataset.algo;
    if (currentSQAlgo === 'stack') {
      document.getElementById('stack-view').classList.add('active');
      document.getElementById('queue-view').classList.remove('active');
      document.getElementById('stack-btns').classList.remove('hidden');
      document.getElementById('queue-btns').classList.add('hidden');
    } else {
      document.getElementById('queue-view').classList.add('active');
      document.getElementById('stack-view').classList.remove('active');
      document.getElementById('queue-btns').classList.remove('hidden');
      document.getElementById('stack-btns').classList.add('hidden');
    }
    setSQDesc('Use the controls below to push/pop/enqueue/dequeue.');
  });
});

function setSQDesc(text) { document.getElementById('sq-step-desc').textContent = text; }
function updateSQInfo(size, op) {
  document.getElementById('sq-size').textContent = size;
  document.getElementById('sq-last-op').textContent = op;
}

// STACK operations
function renderStack() {
  const visual = document.getElementById('stack-visual');
  const ptr = document.getElementById('stack-top-pointer');
  if (stackData.length === 0) {
    visual.innerHTML = '<div class="stack-empty-msg">Stack is empty</div>';
    ptr.textContent = '';
    return;
  }
  visual.innerHTML = '';
  stackData.forEach((val, i) => {
    const node = document.createElement('div');
    node.className = 'sq-node' + (i === stackData.length - 1 ? ' highlight' : '');
    node.textContent = val;
    visual.appendChild(node);
  });
  ptr.textContent = '← TOP';
}

document.getElementById('push-btn').addEventListener('click', () => {
  const val = document.getElementById('sq-value').value;
  if (!val) { setSQDesc('⚠️ Enter a value to push.'); return; }
  if (stackData.length >= 8) { setSQDesc('⚠️ Stack overflow! Max 8 elements.'); return; }
  stackData.push(parseInt(val));
  renderStack();
  setSQDesc(`Pushed ${val} onto the stack. ↑`);
  updateSQInfo(stackData.length, `push(${val})`);
  document.getElementById('sq-value').value = '';
});

document.getElementById('pop-btn').addEventListener('click', () => {
  if (stackData.length === 0) { setSQDesc('⚠️ Stack underflow! Stack is empty.'); return; }
  const visual = document.getElementById('stack-visual');
  const nodes = visual.querySelectorAll('.sq-node');
  const topNode = nodes[nodes.length - 1];
  if (topNode) {
    topNode.classList.add('removing');
    setTimeout(() => {
      const val = stackData.pop();
      renderStack();
      setSQDesc(`Popped ${val} from the stack. ↓`);
      updateSQInfo(stackData.length, `pop() = ${val}`);
    }, 280);
  }
});

document.getElementById('peek-btn').addEventListener('click', () => {
  if (stackData.length === 0) { setSQDesc('⚠️ Stack is empty.'); return; }
  const top = stackData[stackData.length - 1];
  setSQDesc(`Peek → Top element is: ${top}`);
  updateSQInfo(stackData.length, `peek() = ${top}`);
});

document.getElementById('sq-clear-btn').addEventListener('click', () => {
  stackData = [];
  renderStack();
  setSQDesc('Stack cleared.');
  updateSQInfo(0, 'clear()');
});

// QUEUE operations
function renderQueue() {
  const visual = document.getElementById('queue-visual');
  if (queueData.length === 0) {
    visual.innerHTML = '<div class="stack-empty-msg">Queue is empty</div>';
    return;
  }
  visual.innerHTML = '';
  queueData.forEach((val, i) => {
    const node = document.createElement('div');
    node.className = 'sq-node' + (i === 0 ? ' highlight' : '');
    node.textContent = val;
    visual.appendChild(node);
    if (i < queueData.length - 1) {
      const arrow = document.createElement('div');
      arrow.style.cssText = 'color:var(--accent);font-size:1.2rem;padding:0 2px;';
      arrow.textContent = '→';
      visual.appendChild(arrow);
    }
  });
}

document.getElementById('enqueue-btn').addEventListener('click', () => {
  const val = document.getElementById('sq-value').value;
  if (!val) { setSQDesc('⚠️ Enter a value to enqueue.'); return; }
  if (queueData.length >= 8) { setSQDesc('⚠️ Queue full! Max 8 elements.'); return; }
  queueData.push(parseInt(val));
  renderQueue();
  setSQDesc(`Enqueued ${val} at rear of queue.`);
  updateSQInfo(queueData.length, `enqueue(${val})`);
  document.getElementById('sq-value').value = '';
});

document.getElementById('dequeue-btn').addEventListener('click', () => {
  if (queueData.length === 0) { setSQDesc('⚠️ Queue is empty!'); return; }
  const val = queueData.shift();
  renderQueue();
  setSQDesc(`Dequeued ${val} from front of queue.`);
  updateSQInfo(queueData.length, `dequeue() = ${val}`);
});

document.getElementById('front-btn').addEventListener('click', () => {
  if (queueData.length === 0) { setSQDesc('⚠️ Queue is empty!'); return; }
  setSQDesc(`Front element is: ${queueData[0]}`);
  updateSQInfo(queueData.length, `front() = ${queueData[0]}`);
});

document.getElementById('q-clear-btn').addEventListener('click', () => {
  queueData = [];
  renderQueue();
  setSQDesc('Queue cleared.');
  updateSQInfo(0, 'clear()');
});

// ═══════════════════════════════════════════════════════
//  LINKED LIST SECTION
// ═══════════════════════════════════════════════════════
let llNodes = [];   // array of { value }
let llType = 'singly';
let llTraversing = false;

document.querySelectorAll('#tab-linked-list .algo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#tab-linked-list .algo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    llType = btn.dataset.algo;
    renderLL();
    setLLDesc(`Switched to ${capitalize(llType)} Linked List.`);
  });
});

function setLLDesc(text) { document.getElementById('ll-step-desc').textContent = text; }

function updateLLInfo(op) {
  document.getElementById('ll-length').textContent = llNodes.length;
  document.getElementById('ll-last-op').textContent = op;
  document.getElementById('ll-head').textContent = llNodes.length ? llNodes[0].value : 'null';
  document.getElementById('ll-tail').textContent = llNodes.length ? llNodes[llNodes.length - 1].value : 'null';
}

function renderLL(highlightIdx = -1, foundIdx = -1) {
  const canvas = document.getElementById('ll-canvas');
  if (llNodes.length === 0) {
    canvas.innerHTML = '<div class="ll-empty-msg">List is empty. Add nodes below.</div>';
    return;
  }
  canvas.innerHTML = '';

  llNodes.forEach((node, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'll-node-wrap';

    const nodeEl = document.createElement('div');
    nodeEl.className = 'll-node';

    const box = document.createElement('div');
    box.className = 'll-box' +
      (i === highlightIdx ? ' highlight' : '') +
      (i === foundIdx ? ' found' : '');

    const dataDiv = document.createElement('div');
    dataDiv.className = 'll-data';
    dataDiv.textContent = node.value;

    const ptrDiv = document.createElement('div');
    ptrDiv.className = 'll-ptr';
    ptrDiv.textContent = i < llNodes.length - 1 ? '→' : 'null';

    box.appendChild(dataDiv);
    box.appendChild(ptrDiv);
    nodeEl.appendChild(box);

    // doubly back-pointer
    if (llType === 'doubly' && i > 0) {
      const backPtr = document.createElement('div');
      backPtr.className = 'll-ptr';
      backPtr.style.cssText = 'font-size:0.55rem;color:var(--accent2);';
      backPtr.textContent = '←';
      box.insertBefore(backPtr, dataDiv);
    }

    const label = document.createElement('div');
    label.className = 'll-node-label';
    if (i === 0) label.textContent = 'HEAD';
    else if (i === llNodes.length - 1) label.textContent = 'TAIL';
    else label.textContent = `[${i}]`;

    wrap.appendChild(label);
    wrap.appendChild(nodeEl);
    canvas.appendChild(wrap);

    // arrow between nodes
    if (i < llNodes.length - 1) {
      const arrow = document.createElement('div');
      arrow.className = 'll-arrow';
      arrow.innerHTML = llType === 'doubly' ? '⇄' : '→';
      canvas.appendChild(arrow);
    }
  });

  // null terminator
  const nullEl = document.createElement('div');
  nullEl.className = 'll-null';
  nullEl.textContent = '/ null';
  canvas.appendChild(nullEl);
}

function getLLValue() {
  const val = parseInt(document.getElementById('ll-value').value);
  if (isNaN(val)) { setLLDesc('⚠️ Please enter a valid value.'); return null; }
  return val;
}

document.getElementById('ll-insert-head-btn').addEventListener('click', () => {
  const val = getLLValue(); if (val === null) return;
  if (llNodes.length >= 10) { setLLDesc('⚠️ Max 10 nodes for visibility.'); return; }
  llNodes.unshift({ value: val });
  renderLL(0);
  setLLDesc(`Inserted ${val} at HEAD. New head = ${val}`);
  updateLLInfo(`insertHead(${val})`);
  document.getElementById('ll-value').value = '';
});

document.getElementById('ll-insert-tail-btn').addEventListener('click', () => {
  const val = getLLValue(); if (val === null) return;
  if (llNodes.length >= 10) { setLLDesc('⚠️ Max 10 nodes for visibility.'); return; }
  llNodes.push({ value: val });
  renderLL(llNodes.length - 1);
  setLLDesc(`Inserted ${val} at TAIL.`);
  updateLLInfo(`insertTail(${val})`);
  document.getElementById('ll-value').value = '';
});

document.getElementById('ll-insert-pos-btn').addEventListener('click', () => {
  const val = getLLValue(); if (val === null) return;
  const pos = parseInt(document.getElementById('ll-position').value);
  if (isNaN(pos) || pos < 0 || pos > llNodes.length) {
    setLLDesc(`⚠️ Invalid position. Valid range: 0 to ${llNodes.length}`);
    return;
  }
  if (llNodes.length >= 10) { setLLDesc('⚠️ Max 10 nodes for visibility.'); return; }
  llNodes.splice(pos, 0, { value: val });
  renderLL(pos);
  setLLDesc(`Inserted ${val} at position ${pos}.`);
  updateLLInfo(`insertAt(${pos}, ${val})`);
  document.getElementById('ll-value').value = '';
  document.getElementById('ll-position').value = '';
});

document.getElementById('ll-delete-btn').addEventListener('click', () => {
  const val = getLLValue(); if (val === null) return;
  const idx = llNodes.findIndex(n => n.value === val);
  if (idx === -1) { setLLDesc(`⚠️ Value ${val} not found in list.`); return; }
  llNodes.splice(idx, 1);
  renderLL();
  setLLDesc(`Deleted node with value ${val} at index ${idx}.`);
  updateLLInfo(`delete(${val})`);
  document.getElementById('ll-value').value = '';
});

document.getElementById('ll-search-btn').addEventListener('click', async () => {
  const val = getLLValue(); if (val === null) return;
  if (llTraversing) return;
  llTraversing = true;
  setLLDesc(`Searching for ${val}...`);
  for (let i = 0; i < llNodes.length; i++) {
    renderLL(i);
    setLLDesc(`Checking node [${i}] → value: ${llNodes[i].value}`);
    await sleep(400);
    if (llNodes[i].value === val) {
      renderLL(-1, i);
      setLLDesc(`✅ Found ${val} at index ${i}!`);
      updateLLInfo(`search(${val}) = ${i}`);
      llTraversing = false;
      return;
    }
  }
  renderLL();
  setLLDesc(`❌ ${val} not found in the list.`);
  updateLLInfo(`search(${val}) = -1`);
  llTraversing = false;
});

document.getElementById('ll-traverse-btn').addEventListener('click', async () => {
  if (llTraversing || llNodes.length === 0) return;
  llTraversing = true;
  setLLDesc('Traversing from HEAD to TAIL...');
  for (let i = 0; i < llNodes.length; i++) {
    renderLL(i);
    setLLDesc(`Visiting node [${i}] → value: ${llNodes[i].value}`);
    await sleep(500);
  }
  renderLL();
  setLLDesc(`Traversal complete! Visited ${llNodes.length} nodes.`);
  updateLLInfo('traverse()');
  llTraversing = false;
});

document.getElementById('ll-clear-btn').addEventListener('click', () => {
  llNodes = [];
  renderLL();
  setLLDesc('List cleared.');
  updateLLInfo('clear()');
});

// ═══════════════════════════════════════════════════════
//  COMPLETION OVERLAY
// ═══════════════════════════════════════════════════════
function showCompletion(title, stats) {
  document.getElementById('completion-title').textContent = title;
  document.getElementById('completion-stats').innerHTML = stats.replace(/\n/g, '<br>');
  document.getElementById('completion-overlay').classList.remove('hidden');
}

function closeOverlay() {
  document.getElementById('completion-overlay').classList.add('hidden');
}

window.closeOverlay = closeOverlay;

// ═══════════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════════
function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

// ═══════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════
generateSortArray(30);
generateSearchArray();
renderQueue();
renderStack();
renderLL();

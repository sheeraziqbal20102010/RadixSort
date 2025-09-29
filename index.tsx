/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
// --- DOM Element Refs ---
const arraySizeSlider = document.getElementById('array-size') as HTMLInputElement;
const arraySizeValue = document.getElementById('array-size-value') as HTMLSpanElement;
const maxDigitsSlider = document.getElementById('max-digits') as HTMLInputElement;
const maxDigitsValue = document.getElementById('max-digits-value') as HTMLSpanElement;
const generateBtn = document.getElementById('generate-btn') as HTMLButtonElement;
const forwardBtn = document.getElementById('forward-btn') as HTMLButtonElement;
const backwardBtn = document.getElementById('backward-btn') as HTMLButtonElement;
const resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
const explanationText = document.getElementById('explanation-text') as HTMLParagraphElement;
const visualizationArea = document.getElementById('visualization-area') as HTMLDivElement;
const bucketsContainer = document.getElementById('buckets-container') as HTMLDivElement;

// --- State ---
interface SortStep {
    array: number[];
    buckets: number[][];
    explanation: string;
    pass: number; // The current digit pass (0 for ones, 1 for tens, etc.)
    distributingIndex: number; // Index in array being distributed
    collectingBucket: number; // Index of bucket being collected
}

// FIX: Renamed `history` to `sortHistory` to avoid conflict with the browser's `window.history` object.
let sortHistory: SortStep[] = [];
let currentStateIndex = -1;
let initialArray: number[] = [];

// --- Logic ---

/**
 * Generates a random array based on slider values.
 */
function generateNewArray() {
    const size = parseInt(arraySizeSlider.value, 10);
    const maxDigits = parseInt(maxDigitsSlider.value, 10);
    const maxVal = Math.pow(10, maxDigits) - 1;
    const minVal = maxDigits > 1 ? Math.pow(10, maxDigits - 1) : 0;

    initialArray = Array.from({ length: size }, () =>
        Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal
    );
    
    precalculateSortHistory();
    currentStateIndex = 0;
    // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
    renderState(sortHistory[currentStateIndex]);
    updateButtonStates();
}


/**
 * Pre-calculates the entire Radix Sort process and stores each step.
 */
function precalculateSortHistory() {
    // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
    sortHistory = [];
    let currentArray = [...initialArray];
    const maxDigits = Math.max(...currentArray).toString().length;

    // Initial state
    // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
    sortHistory.push({
        array: [...currentArray],
        buckets: Array.from({ length: 10 }, () => []),
        explanation: 'Initial unsorted array.',
        pass: -1,
        distributingIndex: -1,
        collectingBucket: -1
    });

    for (let d = 0; d < maxDigits; d++) {
        // --- Distribution Phase ---
        const buckets: number[][] = Array.from({ length: 10 }, () => []);
        // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
        sortHistory.push({
            array: [...currentArray],
            buckets: JSON.parse(JSON.stringify(buckets)),
            explanation: `Pass ${d + 1}: Sorting by the ${getDigitPlace(d)} digit. Starting distribution.`,
            pass: d,
            distributingIndex: -1,
            collectingBucket: -1,
        });

        for (let i = 0; i < currentArray.length; i++) {
            const num = currentArray[i];
            const digit = getDigit(num, d);
            buckets[digit].push(num);
            // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
            sortHistory.push({
                array: [...currentArray],
                buckets: JSON.parse(JSON.stringify(buckets)),
                explanation: `Pass ${d + 1}: Moved ${num} to bucket ${digit}.`,
                pass: d,
                distributingIndex: i,
                collectingBucket: -1,
            });
        }

        // --- Collection Phase ---
        let collectedArray = [] as number[];
        // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
        sortHistory.push({
            array: [...collectedArray],
            buckets: JSON.parse(JSON.stringify(buckets)),
            explanation: `Pass ${d + 1}: Distribution complete. Starting collection.`,
            pass: d,
            distributingIndex: -1,
            collectingBucket: -1,
        });

        for (let i = 0; i < 10; i++) {
            for (const num of buckets[i]) {
                collectedArray.push(num);
                // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
                sortHistory.push({
                    array: [...collectedArray],
                    buckets: JSON.parse(JSON.stringify(buckets)),
                    explanation: `Pass ${d + 1}: Collected ${num} from bucket ${i}.`,
                    pass: d,
                    distributingIndex: -1,
                    collectingBucket: i,
                });
            }
        }
        currentArray = collectedArray;
    }
    
    // Final sorted state
    // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
    sortHistory.push({
        array: [...currentArray],
        buckets: Array.from({ length: 10 }, () => []),
        explanation: 'Array is sorted!',
        pass: -1,
        distributingIndex: -1,
        collectingBucket: -1
    });
}


/**
 * Renders the UI based on a given state object.
 */
function renderState(state: SortStep) {
    if (!state) return;

    explanationText.textContent = state.explanation;
    
    // Render array
    visualizationArea.innerHTML = '';
    const maxVal = Math.max(...initialArray);
    state.array.forEach((num, index) => {
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${(num / maxVal) * 100}%`;
        
        if (state.distributingIndex === index) {
            bar.classList.add('highlight');
        } else if (state.distributingIndex > -1 && state.distributingIndex >= index) {
             bar.classList.add('faded');
        }

        bar.innerHTML = formatNumber(num, state.pass);
        visualizationArea.appendChild(bar);
    });

    // Render buckets
    bucketsContainer.innerHTML = '';
    for (let i = 0; i < 10; i++) {
        const bucketEl = document.createElement('div');
        bucketEl.className = 'bucket';
        bucketEl.dataset.label = `${i}`;
        
        state.buckets[i].forEach(num => {
            const item = document.createElement('div');
            item.className = 'bucket-item';
            item.innerHTML = formatNumber(num, state.pass);
            bucketEl.appendChild(item);
        });
        bucketsContainer.appendChild(bucketEl);
    }
}

/**
 * Updates the enabled/disabled state of navigation buttons.
 */
function updateButtonStates() {
    backwardBtn.disabled = currentStateIndex <= 0;
    // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
    forwardBtn.disabled = currentStateIndex >= sortHistory.length - 1;
    // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
    resetBtn.disabled = sortHistory.length === 0;
}

// --- Helper Functions ---

function getDigit(num: number, place: number): number {
    return Math.floor(Math.abs(num) / Math.pow(10, place)) % 10;
}

function getDigitPlace(d: number): string {
    if (d === 0) return "ones";
    if (d === 1) return "tens";
    if (d === 2) return "hundreds";
    if (d === 3) return "thousands";
    return `10^${d}`;
}

function formatNumber(num: number, pass: number): string {
    if (pass < 0) return num.toString();
    const s = num.toString();
    const digitIndex = s.length - 1 - pass;
    if (digitIndex < 0) return s;
    return (
        s.substring(0, digitIndex) +
        `<span class="digit-highlight">${s[digitIndex]}</span>` +
        s.substring(digitIndex + 1)
    );
}


// --- Event Handlers ---

function handleForward() {
    // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
    if (currentStateIndex < sortHistory.length - 1) {
        currentStateIndex++;
        // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
        renderState(sortHistory[currentStateIndex]);
        updateButtonStates();
    }
}

function handleBackward() {
    if (currentStateIndex > 0) {
        currentStateIndex--;
        // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
        renderState(sortHistory[currentStateIndex]);
        updateButtonStates();
    }
}

function handleReset() {
    if(initialArray.length > 0) {
        precalculateSortHistory();
        currentStateIndex = 0;
        // FIX: Renamed `history` to `sortHistory` to avoid a naming conflict.
        renderState(sortHistory[0]);
        updateButtonStates();
    }
}

// --- Initialization ---

function init() {
    // Sliders
    arraySizeSlider.addEventListener('input', () => {
        arraySizeValue.textContent = arraySizeSlider.value;
    });
    maxDigitsSlider.addEventListener('input', () => {
        maxDigitsValue.textContent = maxDigitsSlider.value;
    });

    // Buttons
    generateBtn.addEventListener('click', generateNewArray);
    forwardBtn.addEventListener('click', handleForward);
    backwardBtn.addEventListener('click', handleBackward);
    resetBtn.addEventListener('click', handleReset);

    // Initial array on load
    generateNewArray();
}

init();

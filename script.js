// DOM Elements
const marqueeContainer = document.getElementById('marquee-container');
const marqueeContent = document.getElementById('marquee-content');
const runningTextElements = document.querySelectorAll('.running-text');
const textInput = document.getElementById('text-input');
const swipeTrigger = document.getElementById('swipe-trigger');
const speedRange = document.getElementById('speed-range');
const sizeToggleGroup = document.getElementById('size-toggle-group');
const lineToggleGroup = document.getElementById('line-toggle-group');
const colorWhite = document.getElementById('color-white');
const colorRGB = document.getElementById('color-rgb');
const colorPicker = document.getElementById('color-picker');
const orientationH = document.getElementById('orientation-h');
const orientationV = document.getElementById('orientation-v');
const rotate0 = document.getElementById('rotate-0');
const rotate90 = document.getElementById('rotate-90');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const controlsPanel = document.getElementById('controls-panel');
const keyboardHint = document.getElementById('keyboard-hint');

// Initial setup
let isRGB = false;
let isVertical = false;
let isMultiLine = false;
let currentSize = '15vh'; // Standard
let controlsVisible = true;

// 1. Text Update & Repeating for Seamlessness
function updateText() {
    const text = textInput.value || "YOUR TEXT HERE";
    // Clear and refill with enough repeats
    marqueeContent.innerHTML = '';

    // Create one span to measure its width
    const tempSpan = document.createElement('span');
    tempSpan.className = 'running-text';
    tempSpan.innerText = text;
    marqueeContent.appendChild(tempSpan);

    // Wait for DOM layout to measure
    requestAnimationFrame(() => {
        const spanValue = isVertical ? tempSpan.offsetHeight : tempSpan.offsetWidth;
        const screenValue = isVertical ? window.innerHeight : window.innerWidth;

        // We need enough copies to fill the screen + one extra for the scroll loop
        const numCopies = Math.ceil(screenValue / Math.max(1, spanValue)) + 1;

        // Clear and add copies
        marqueeContent.innerHTML = '';
        for (let i = 0; i < numCopies * 2; i++) {
            const span = document.createElement('span');
            span.className = 'running-text';
            span.innerText = text;
            if (isRGB) span.classList.add('rgb-text');
            if (isMultiLine) marqueeContent.classList.add('marquee-content-multi');
            else marqueeContent.classList.remove('marquee-content-multi');

            // Apply current size and color
            span.style.fontSize = currentSize;
            if (!isRGB && !colorWhite.classList.contains('active')) {
                span.style.color = colorPicker.value;
            }
            marqueeContent.appendChild(span);
        }

        // Set the scroll distance variable in CSS
        const scrollDistance = -(numCopies * spanValue);
        document.documentElement.style.setProperty('--scroll-distance', `${scrollDistance}px`);

        updateSpeed();
    });
}

textInput.addEventListener('input', updateText);

// 2. Speed Control (Pixels per second normalized)
function updateSpeed() {
    const speed = parseFloat(speedRange.value);
    const span = marqueeContent.querySelector('.running-text');
    if (!span) return;

    const spanValue = isVertical ? span.offsetHeight : span.offsetWidth;
    const numCopies = Math.ceil((isVertical ? window.innerHeight : window.innerWidth) / spanValue) + 1;
    const totalDistance = numCopies * spanValue;

    // Duration = distance / (speed factor)
    const duration = totalDistance / (speed * 10);
    marqueeContent.style.animationDuration = `${duration}s`;
}

speedRange.addEventListener('input', updateSpeed);

// 3. Size Control (Presets)
sizeToggleGroup.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;

    // UI Update
    sizeToggleGroup.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // Logic Update
    const sizeType = e.target.dataset.size;
    if (sizeType === 'small') currentSize = '8vh';
    else if (sizeType === 'standard') currentSize = '15vh';
    else if (sizeType === 'large') currentSize = '25vh';

    updateText(); // Re-measure everything because size changed
});

// 4. Line Mode Control
lineToggleGroup.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;

    // UI Update
    lineToggleGroup.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // Logic Update
    isMultiLine = (e.target.dataset.line === 'multi');
    updateText();
});

// 5. Color Management
function resetColors() {
    const spans = marqueeContent.querySelectorAll('.running-text');
    spans.forEach(el => {
        el.classList.remove('rgb-text');
    });
    colorWhite.classList.remove('active');
    colorRGB.classList.remove('active');
    isRGB = false;
}

colorWhite.addEventListener('click', () => {
    resetColors();
    colorWhite.classList.add('active');
    const spans = marqueeContent.querySelectorAll('.running-text');
    spans.forEach(el => el.style.color = '#ffffff');
});

colorRGB.addEventListener('click', () => {
    resetColors();
    colorRGB.classList.add('active');
    const spans = marqueeContent.querySelectorAll('.running-text');
    spans.forEach(el => el.classList.add('rgb-text'));
    isRGB = true;
});

colorPicker.addEventListener('input', (e) => {
    resetColors();
    const spans = marqueeContent.querySelectorAll('.running-text');
    spans.forEach(el => el.style.color = e.target.value);
});

// 6. Orientation Management
orientationH.addEventListener('click', () => {
    marqueeContainer.classList.remove('marquee-vertical');
    marqueeContainer.classList.add('marquee-horizontal');
    orientationV.classList.remove('active');
    orientationH.classList.add('active');
    isVertical = false;
    updateText(); // Recalculate everything
});

orientationV.addEventListener('click', () => {
    marqueeContainer.classList.remove('marquee-horizontal');
    marqueeContainer.classList.add('marquee-vertical');
    orientationH.classList.remove('active');
    orientationV.classList.add('active');
    isVertical = true;
    updateText();
});

// 7. Rotation Management
rotate0.addEventListener('click', () => {
    marqueeContainer.style.transform = 'rotate(0deg)';
    rotate0.classList.add('active');
    rotate90.classList.remove('active');
    updateText(); // Re-measure
});

rotate90.addEventListener('click', () => {
    marqueeContainer.style.transform = 'rotate(90deg)';
    rotate90.classList.add('active');
    rotate0.classList.remove('active');
    updateText();
});

// 8. Full Screen & Wake Lock Management
let wakeLock = null;

async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            wakeLock = await navigator.wakeLock.request('screen');
        }
    } catch (err) {
        console.error(`${err.name}, ${err.message}`);
    }
}

function releaseWakeLock() {
    if (wakeLock !== null) {
        wakeLock.release()
            .then(() => {
                wakeLock = null;
            });
    }
}

async function showControls() {
    if (!controlsVisible) {
        controlsVisible = true;
        controlsPanel.classList.remove('hidden');
        keyboardHint.classList.remove('hidden');

        // Exit full screen and release lock when controls show
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        }
        releaseWakeLock();
    }
}

async function hideControls() {
    if (controlsVisible) {
        controlsVisible = false;
        controlsPanel.classList.add('hidden');
        keyboardHint.classList.add('hidden');

        // Enter full screen and hold screen active
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            }
            await requestWakeLock();
        } catch (err) {
            console.warn("Fullscreen/WakeLock denied:", err);
        }
    }
}

function toggleControls() {
    controlsVisible ? hideControls() : showControls();
}

fullscreenBtn.addEventListener('click', toggleControls);

window.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > 5 || Math.abs(e.deltaX) > 5) {
        showControls();
    }
});

let touchStartY = 0;
window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchmove', (e) => {
    const touchY = e.touches[0].clientY;
    if (Math.abs(touchStartY - touchY) > 10) {
        showControls();
    }
}, { passive: true });

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && document.activeElement !== textInput) {
        e.preventDefault();
        toggleControls();
    }
});

// Re-measure on window resize
window.addEventListener('resize', updateText);

// Initialize
updateText();

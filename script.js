// The Arithmancer's Calculator - JavaScript
// A chaotic magical calculator where buttons shuffle every 5 seconds

// DOM Elements
const display = document.getElementById('display');
const buttonGrid = document.getElementById('buttonGrid');
const shuffleWarning = document.getElementById('shuffleWarning');

// Calculator state
let currentExpression = '';
let lastResult = '';

// Display management
function updateDisplay(value) {
    display.textContent = value || '0';
}

// Append value to display
function appendToDisplay(value) {
    // If we just calculated a result, start fresh with new number
    if (lastResult && !isNaN(value)) {
        currentExpression = value;
        lastResult = '';
    } else if (lastResult && isNaN(value)) {
        // If operator pressed after result, continue from result
        currentExpression = lastResult + value;
        lastResult = '';
    } else {
        // Prevent multiple operators in a row
        const lastChar = currentExpression.slice(-1);
        const operators = ['+', '-', '*', '/'];
        if (operators.includes(lastChar) && operators.includes(value)) {
            currentExpression = currentExpression.slice(0, -1) + value;
        } else if (currentExpression === '0' && !isNaN(value) && value !== '.') {
            currentExpression = value;
        } else {
            currentExpression += value;
        }
    }

    // Format display (show × and ÷ instead of * and /)
    const displayValue = currentExpression
        .replace(/\*/g, '×')
        .replace(/\//g, '÷');

    updateDisplay(displayValue);
}

// Clear the display
function clearDisplay() {
    currentExpression = '';
    lastResult = '';
    updateDisplay('0');
}

// Calculate the result
function calculate() {
    if (!currentExpression) return;

    try {
        // Safely evaluate the expression
        // Replace × and ÷ back to * and / if somehow present
        let expr = currentExpression
            .replace(/×/g, '*')
            .replace(/÷/g, '/');

        // Basic validation - only allow numbers and operators
        if (!/^[\d+\-*/.]+$/.test(expr)) {
            throw new Error('Invalid expression');
        }

        // Evaluate
        let result = Function('"use strict"; return (' + expr + ')')();

        // Handle division by zero and invalid results
        if (!isFinite(result)) {
            updateDisplay('Magical Error!');
            currentExpression = '';
            lastResult = '';
            return;
        }

        // Round to avoid floating point issues
        result = Math.round(result * 1000000000) / 1000000000;

        // Update display
        updateDisplay(result);
        lastResult = result.toString();
        currentExpression = '';

    } catch (e) {
        updateDisplay('Spell Failed!');
        currentExpression = '';
        lastResult = '';
    }
}

// Fisher-Yates shuffle algorithm
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Shuffle all buttons - INSTANT TELEPORT!
function shuffleButtons() {
    const buttons = Array.from(buttonGrid.children);

    // Show "Mischief Managed!" message
    shuffleWarning.classList.add('show');

    // Shuffle after brief delay for dramatic effect
    setTimeout(() => {
        // Shuffle the buttons array
        const shuffled = shuffleArray(buttons);

        // Clear the grid
        buttonGrid.innerHTML = '';

        // Re-append in shuffled order
        shuffled.forEach(btn => {
            buttonGrid.appendChild(btn);
            // Add flash effect
            btn.classList.add('flash');
            setTimeout(() => btn.classList.remove('flash'), 400);
        });

        // Hide the warning after a moment
        setTimeout(() => {
            shuffleWarning.classList.remove('show');
        }, 500);

    }, 100);
}

// Start the chaos! Shuffle every 5 seconds
setInterval(shuffleButtons, 5000);

// Initial shuffle after 2 seconds (let user see original layout first)
setTimeout(shuffleButtons, 2000);

// Console Easter egg
console.log('%c The Arithmancer\'s Calculator', 'font-size: 20px; color: #d4af37; font-family: serif;');
console.log('%c "I solemnly swear I am up to no good..." ', 'font-style: italic; color: #8b7355;');
console.log('%c Buttons shuffle every 5 seconds. Good luck! ', 'color: #722f37;');

// ===== Calculator Logic =====
class Calculator {
    constructor(displayElement) {
        this.displayElement = displayElement;
        this.previousValue = '';
        this.currentValue = '0';
        this.operation = null;
        this.shouldResetDisplay = false;
    }

    // Update the display
    updateDisplay() {
        this.displayElement.textContent = this.currentValue;
    }

    // Append number to display
    appendNumber(number) {
        if (this.shouldResetDisplay) {
            this.currentValue = number;
            this.shouldResetDisplay = false;
        } else {
            // Prevent multiple zeros at the start
            if (this.currentValue === '0' && number !== '.') {
                this.currentValue = number;
            } else if (number === '.' && this.currentValue.includes('.')) {
                // Prevent multiple decimal points
                return;
            } else {
                this.currentValue += number;
            }
        }
        this.updateDisplay();
    }

    // Set operation
    setOperation(operator) {
        if (this.currentValue === '') return;

        if (this.previousValue !== '') {
            this.calculate();
        }

        this.operation = operator;
        this.previousValue = this.currentValue;
        this.shouldResetDisplay = true;
    }

    // Calculate result
    calculate() {
        let result;
        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                result = prev / current;
                break;
            default:
                return;
        }

        this.currentValue = this.formatResult(result);
        this.operation = null;
        this.previousValue = '';
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    // Format result to avoid floating point errors
    formatResult(result) {
        // Round to 10 decimal places to avoid floating point errors
        return Math.round(result * 10000000000) / 10000000000;
    }

    // Clear calculator
    clear() {
        this.previousValue = '';
        this.currentValue = '0';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.updateDisplay();
    }

    // Delete last character
    deleteLastChar() {
        if (this.shouldResetDisplay) return;

        if (this.currentValue.length === 1) {
            this.currentValue = '0';
        } else {
            this.currentValue = this.currentValue.slice(0, -1);
        }
        this.updateDisplay();
    }

    // Calculate percentage
    percentage() {
        const current = parseFloat(this.currentValue);
        if (isNaN(current)) return;

        if (this.previousValue !== '') {
            const prev = parseFloat(this.previousValue);
            this.currentValue = this.formatResult((current / 100) * prev);
        } else {
            this.currentValue = this.formatResult(current / 100);
        }
        this.updateDisplay();
    }

    // Equals operation
    equals() {
        if (this.operation && this.previousValue !== '') {
            this.calculate();
        }
    }
}

// ===== Initialize Calculator =====
const displayElement = document.getElementById('display');
const calculator = new Calculator(displayElement);

// ===== Event Listeners =====
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        const number = button.dataset.number;
        const operator = button.dataset.operator;
        const action = button.dataset.action;

        if (number !== undefined) {
            calculator.appendNumber(number);
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        } else if (operator !== undefined) {
            calculator.setOperation(operator);
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        } else if (action === 'clear') {
            calculator.clear();
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        } else if (action === 'delete') {
            calculator.deleteLastChar();
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        } else if (action === 'percent') {
            calculator.percentage();
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        } else if (action === 'equals') {
            calculator.equals();
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        }
    });
});

// ===== Keyboard Support =====
document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (key >= '0' && key <= '9') {
        calculator.appendNumber(key);
    } else if (key === '.') {
        calculator.appendNumber('.');
    } else if (key === '+' || key === '-') {
        calculator.setOperation(key);
    } else if (key === '*') {
        e.preventDefault();
        calculator.setOperation('*');
    } else if (key === '/' || key === ':') {
        e.preventDefault();
        calculator.setOperation('/');
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculator.equals();
    } else if (key === 'Backspace') {
        e.preventDefault();
        calculator.deleteLastChar();
    } else if (key.toLowerCase() === 'c') {
        calculator.clear();
    } else if (key === '%') {
        calculator.percentage();
    }
});

// ===== Touch Support Enhancement =====
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('touchstart', () => {
        button.style.opacity = '0.7';
    });

    button.addEventListener('touchend', () => {
        button.style.opacity = '1';
    });
});

// ===== Prevent accidental text selection =====
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('mousedown', (e) => {
        e.preventDefault();
    });
});

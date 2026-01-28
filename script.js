class ColorGenerator {
    constructor() {
        this.paletteContainer = document.getElementById('palette-container');
        this.generateBtn = document.getElementById('generate-btn');
        this.columns = 5; // Number of color columns
        this.colors = [];

        this.init();
    }

    init() {
        this.generateBtn.addEventListener('click', () => this.generatePalette());

        // Spacebar shortcut
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.generatePalette();
            }
        });

        // Initial generation
        this.generatePalette();
    }

    // Helper to generate analogous colors
    generateAnalogousColors(count) {
        const baseHue = Math.floor(Math.random() * 360);
        const saturation = 70 + Math.random() * 20; // 70-90%
        const lightness = 40 + Math.random() * 20; // 40-60%

        const colors = [];
        // Typically analogous colors are about 30 degrees apart
        // We'll spread them slightly differently to fill 5 slots
        for (let i = 0; i < count; i++) {
            const hue = (baseHue + (i * 15)) % 360;
            // Slightly vary lightness and saturation for depth
            const s = Math.max(30, Math.min(100, saturation + (Math.random() * 20 - 10)));
            const l = Math.max(20, Math.min(90, lightness + (Math.random() * 20 - 10)));
            colors.push(this.hslToHex(hue, s, l));
        }
        return colors;
    }

    // HSL to hex conversion
    hslToHex(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    }

    // Calculate relative luminance for WCAG contrast
    getLuminance(r, g, b) {
        const a = [r, g, b].map(v => {
            v /= 255;
            return v <= 0.03928
                ? v / 12.92
                : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }

    getContrastRatio(lum1, lum2) {
        const lighter = Math.max(lum1, lum2);
        const darker = Math.min(lum1, lum2);
        return (lighter + 0.05) / (darker + 0.05);
    }

    // Determine if text should be black or white based on background luminance using WCAG 2.0
    getContrastColor(hexColor) {
        const r = parseInt(hexColor.substr(1, 2), 16);
        const g = parseInt(hexColor.substr(3, 2), 16);
        const b = parseInt(hexColor.substr(5, 2), 16);

        const bgLum = this.getLuminance(r, g, b);
        const whiteLum = 1.0;
        const blackLum = 0.0;

        // Check contrast against white and black
        const whiteContrast = this.getContrastRatio(bgLum, whiteLum);
        const blackContrast = this.getContrastRatio(bgLum, blackLum);

        return (whiteContrast > blackContrast) ? '#ffffff' : '#000000';
    }

    createColumn(color) {
        const col = document.createElement('div');
        col.classList.add('color-column');
        col.style.backgroundColor = color;
        col.dataset.hex = color;

        const textColor = this.getContrastColor(color);

        col.innerHTML = `
            <div class="color-info" style="color: ${textColor}">
                <div class="hex-code">${color}</div>
                <div class="copy-indicator">
                    <svg class="copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                    <span class="copy-text">Copy</span>
                </div>
            </div>
        `;

        // Click to copy
        col.addEventListener('click', (e) => {
            this.copyToClipboard(col.dataset.hex);
        });

        return col;
    }

    generatePalette() {
        this.paletteContainer.innerHTML = '';
        this.colors = this.generateAnalogousColors(this.columns);

        for (let i = 0; i < this.columns; i++) {
            const colElement = this.createColumn(this.colors[i]);
            this.paletteContainer.appendChild(colElement);
        }
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showToast();
        });
    }

    showToast() {
        const toast = document.getElementById('toast');
        toast.classList.remove('hidden');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 2000);
    }
}

new ColorGenerator();

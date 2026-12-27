import { initFlowers } from './flower.js';
import { initLetter } from './letter.js';

const envelopeScreen = document.getElementById('envelopeScreen');
const loveBackdrop = document.getElementById('loveBackdrop');
const giftScreen = document.getElementById('giftScreen');
const menuScreen = document.getElementById('menuScreen');
const flowersScreen = document.getElementById('flowersScreen');
const letterScreen = document.getElementById('letterScreen');
const backFromFlowers = document.getElementById('backFromFlowers');
const backFromLetter = document.getElementById('backFromLetter');
const loveCards = document.querySelectorAll('.love-card');

let bouquetInitialized = false;

export function openMenu(currentScreen) {
    if (currentScreen) {
        currentScreen.classList.remove('visible');
        currentScreen.style.display = 'none';
    }
    menuScreen.style.display = 'flex';
    requestAnimationFrame(() => {
        menuScreen.style.opacity = '1';
    });
}

envelopeScreen.addEventListener('click', () => {
    envelopeScreen.classList.add('hidden');
    loveBackdrop.classList.add('hidden');
    document.body.classList.add('gift-active');

    setTimeout(() => {
        envelopeScreen.style.display = 'none';
        loveBackdrop.style.display = 'none';
        giftScreen.classList.add('visible');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 550);
});

giftScreen.addEventListener('click', () => {
    giftScreen.style.opacity = '0';
    setTimeout(() => {
        giftScreen.style.display = 'none';
        menuScreen.classList.add('visible');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 550);
});

loveCards.forEach((card) => {
    card.addEventListener('click', () => {
        const target = card.dataset.target;

        if (target === 'flowers') {
            menuScreen.style.opacity = '0';
            setTimeout(() => {
                menuScreen.style.display = 'none';
                flowersScreen.style.display = 'flex';
                flowersScreen.classList.add('visible');
                window.scrollTo({ top: 0, behavior: 'smooth' });

                if (!bouquetInitialized) {
                    initFlowers({
                        container: document.getElementById('bouquet-canvas'),
                        isActive: () => flowersScreen.classList.contains('visible')
                    });
                    bouquetInitialized = true;
                }
            }, 450);
        } else if (target === 'letter') {
            menuScreen.style.opacity = '0';
            setTimeout(() => {
                menuScreen.style.display = 'none';
                letterScreen.style.display = 'block';
                letterScreen.classList.add('visible');
                initLetter();
                letterScreen.scrollTo({ top: 0, behavior: 'auto' });
            }, 450);
        } else if (target === 'cake') {
            console.log('Section Gâteau à brancher');
        }
    });
});

backFromFlowers.addEventListener('click', () => {
    openMenu(flowersScreen);
});

backFromLetter.addEventListener('click', () => {
    openMenu(letterScreen);
});
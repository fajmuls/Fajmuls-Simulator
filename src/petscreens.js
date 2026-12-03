// Pintasan layar Pet untuk dunia (AI V): openPetEgg(egg) membuka tab beli telur dan menyorot telur yang dimaksud.
// Juga membunyikan SFX menetas setiap animasi gacha dimulai. Memakai bungkus metode, jadi gachascreens.js tidak diubah.
import { UI } from './ui.js';
import './gachascreens.js';
import './rpgscreens.js';
import { audio } from './audio.js';
import { EGGS } from './core/farm.js';

const P = UI.prototype;

// nama dari dunia -> id telur di game
const EGG_ID = { biasa: 'telur', telur: 'telur', emas: 'emas', berlian: 'berlian' };

P.openPetEgg = function openPetEgg(egg) {
  const def = EGGS.find((x) => x.id === (EGG_ID[egg] || 'telur'));
  this.petTab = 'telur';
  this.openPet();
  setTimeout(() => {
    const root = document.getElementById('modal-root');
    if (!root || !def) return;
    const card = [...root.querySelectorAll('.card')].find((c) => c.textContent.includes(def.name));
    if (!card) return;
    card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    card.style.outline = '3px solid #f59e0b';
    card.style.outlineOffset = '2px';
    setTimeout(() => { card.style.outline = ''; }, 2500);
  }, 80);
};

const play0 = P.playGacha;
if (typeof play0 === 'function') {
  P.playGacha = function playGacha(pets, egg, res) {
    audio.play('hatch');
    return play0.call(this, pets, egg, res);
  };
}

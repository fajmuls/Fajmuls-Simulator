// Animasi pemain 4 arah dari atlas_anim.webp (hero: diam dan jalan depan/belakang/samping; kiri = cermin kanan).
// Bila atlas tidak ada, gambar diam lama tetap dipakai.
import { WorldScene } from './WorldScene.js';
import { assetUrl } from '../aset.js';

const WALK_FPS = 10;

const preload0 = WorldScene.prototype.preload;
WorldScene.prototype.preload = function preload() {
  preload0.call(this);
  this.load.image('aw_anim', assetUrl('atlas_anim.webp'));
  this.load.json('aw_animjson', assetUrl('anim.json'));
};

const create0 = WorldScene.prototype.create;
WorldScene.prototype.create = function create() {
  create0.call(this);
  try {
    const data = this.cache.json.get('aw_animjson');
    if (!data || !this.textures.exists('aw_anim')) return;
    const tex = this.textures.get('aw_anim');
    for (const [n, [x, y, w, h]] of Object.entries(data.frames)) tex.add(n, 0, x, y, w, h);
    const [, , fw, fh] = Object.values(data.frames)[0];
    this.heroAnim = { dir: 'down', px: this.player.x, py: this.playerY, ratio: fw / fh };
  } catch (err) { console.warn('animasi pemain gagal dipasang', err); }
};

const move0 = WorldScene.prototype._movePlayer;
WorldScene.prototype._movePlayer = function _movePlayer(time, dt) {
  const ha = this.heroAnim;
  move0.call(this, time, dt);
  if (!ha) return;
  const dx = this.player.x - ha.px;
  const dy = this.playerY - ha.py;
  ha.px = this.player.x; ha.py = this.playerY;
  const moving = Math.hypot(dx, dy) > 0.05;
  if (moving) {
    if (Math.abs(dx) > Math.abs(dy) * 0.8) { ha.dir = 'side'; this.player.setFlipX(dx < 0); } else { ha.dir = dy > 0 ? 'down' : 'up'; this.player.setFlipX(false); }
  }
  let frame;
  if (moving) {
    const n = ha.dir === 'side' ? 7 : 8;
    frame = `hero_walk_${ha.dir}_${Math.floor(time / (1000 / WALK_FPS)) % n}`;
  } else frame = `hero_idle_${ha.dir}`;
  this.player.setTexture('aw_anim', frame);
  const H = this.place === 'hub' ? 64 : 82;
  this.player.setDisplaySize(H * ha.ratio, H);
  this.player.setAngle(0);
  this.player.y = this.playerY;
};

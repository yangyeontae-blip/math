import fs from 'fs';
const has = (p) => fs.existsSync(new URL('./public/' + p, import.meta.url));
fs.writeFileSync(new URL('./src/assets.json', import.meta.url), JSON.stringify({bgm_process: has('audio/bgm_process.wav'), bgm_trailer: has('audio/bgm_trailer.wav')}));

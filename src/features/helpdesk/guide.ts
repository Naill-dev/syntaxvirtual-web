import { byId, type Installed, type Socket } from './hardware';
import type { Text } from './zones';

/** The next step is worked out from the real assembly state, never from button presses. */
export interface Step { n: number; total: number; part?: string; spot?: string; lever?: boolean; text: Text; }
const order = ['board', 'open', 'cpu', 'close', 'paste', 'cooler', 'ram1:A2', 'ram2:B2', 'm2', 'case', 'psu', 'ssd', 'hdd', 'fans', 'gpu', 'atx24', 'eps8', 'gpupwr', 'satadata_ssd', 'satadata_hdd', 'satapwr_ssd', 'satapwr_hdd'];

export function nextStep(have: Installed, socket: Socket): Step | null {
  const done = (s: string) => {
    if (s === 'open') return 'cpu' in have || socket.open;
    if (s === 'close') return 'cpu' in have && !socket.open;
    const [id, spot] = s.split(':');
    return spot ? have[id] === spot : id in have;
  };
  const i = order.findIndex((s) => !done(s));
  if (i < 0) return null;
  const base = { n: i + 1, total: order.length };
  if (order[i] === 'open') return { ...base, lever: true, text: { en: 'Open the socket lever.', az: 'Soketin qolunu açın.' } };
  if (order[i] === 'close') return { ...base, lever: true, text: { en: 'Close the socket lever.', az: 'Soketin qolunu bağlayın.' } };
  const [part, spot] = order[i].split(':');
  if (spot && part in have) return { ...base, part, text: { en: `Remove ${byId(part).name.en}, then put it in ${spot}.`, az: `${byId(part).name.az} çıxarın, sonra ${spot} yuvasına taxın.` } };
  const extra = part === 'cpu' ? { en: ' Rotate it to 0° so the triangles match.', az: ' Üçbucaqlar uyğun gəlsin deyə 0°-yə döndərin.' } : spot ? { en: ` Use slot ${spot}.`, az: ` ${spot} yuvasını seçin.` } : { en: '', az: '' };
  return { ...base, part, spot: spot ?? byId(part).spots[0], text: { en: `Install: ${byId(part).name.en}.${extra.en}`, az: `Quraşdırın: ${byId(part).name.az}.${extra.az}` } };
}

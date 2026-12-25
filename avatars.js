/* =========================================================
   CareerConnect — Offline Vector Portrait Avatars
   ========================================================= */

function makeAvatarSVG({ bg, skin, hair, shirt, female = false, glasses = false }) {
  const hairBack = female
    ? `<path d="M22 48 C20 22, 80 22, 78 48 L80 78 C72 86, 28 86, 20 78 Z" fill="${hair}"/>`
    : '';
  const hairTop = female
    ? `<path d="M26 42 C28 18, 72 18, 74 42 C66 32, 54 29, 44 33 C36 36, 30 40, 26 42 Z" fill="${hair}"/>`
    : `<path d="M29 41 C29 20, 71 20, 71 41 C65 31, 56 29, 46 30 C37 31, 32 36, 29 41 Z" fill="${hair}"/>`;
  const glassesSvg = glasses
    ? `<rect x="35" y="45" width="12" height="8" rx="3" fill="none" stroke="#334155" stroke-width="1.8"/>
       <rect x="53" y="45" width="12" height="8" rx="3" fill="none" stroke="#334155" stroke-width="1.8"/>
       <line x1="47" y1="49" x2="53" y2="49" stroke="#334155" stroke-width="1.8"/>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill="${bg}"/>
    ${hairBack}
    <path d="M18 96 C22 74, 34 68, 50 68 C66 68, 78 74, 82 96 Z" fill="${shirt}"/>
    <rect x="43" y="59" width="14" height="14" rx="6" fill="${skin}"/>
    <circle cx="50" cy="46" r="20" fill="${skin}"/>
    ${hairTop}
    <circle cx="42" cy="48" r="2.2" fill="#1E293B"/>
    <circle cx="58" cy="48" r="2.2" fill="#1E293B"/>
    ${glassesSvg}
    <path d="M43 56 Q50 62 57 56" fill="none" stroke="#9A3412" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const CC_AVATARS = {
  pinal: makeAvatarSVG({ bg: '#E0E7FF', skin: '#EAB68B', hair: '#1E1B4B', shirt: '#4F46E5', female: true }),
  meera_admin: makeAvatarSVG({ bg: '#E2E8F0', skin: '#E5B289', hair: '#475569', shirt: '#0F766E', female: true, glasses: true }),
  sneha: makeAvatarSVG({ bg: '#FCE7F3', skin: '#E8B58A', hair: '#1F2937', shirt: '#F59E0B', female: true }),
  rohan: makeAvatarSVG({ bg: '#DBEAFE', skin: '#DDA478', hair: '#0F172A', shirt: '#1E293B', female: false }),
  meera_nair: makeAvatarSVG({ bg: '#D1FAE5', skin: '#E6B288', hair: '#1E293B', shirt: '#15803D', female: true }),
  kabir: makeAvatarSVG({ bg: '#FEF3C7', skin: '#DF9F73', hair: '#1F2937', shirt: '#334155', female: false }),
  priya: makeAvatarSVG({ bg: '#FCE7F3', skin: '#EBB990', hair: '#27272A', shirt: '#7C3AED', female: true }),
  dev: makeAvatarSVG({ bg: '#E0F2FE', skin: '#D99B70', hair: '#1E293B', shirt: '#0284C7', female: false })
};

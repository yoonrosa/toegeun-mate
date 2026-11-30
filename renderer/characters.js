// 캐릭터 그림. 새 캐릭터는 여기 BODIES에 추가하면 돼요 (viewBox 64x68, 발은 y=52~63).
const BODIES = {
  potato: {
    label: '감자',
    leg: '#7A5634',
    svg: '<path d="M10 34 C8 18 20 8 32 9 C46 10 54 20 52 36 C50 50 40 56 30 56 C18 56 11 48 10 34Z" fill="#D8AE78" stroke="#7A5634" stroke-width="2"/><circle cx="19" cy="24" r="1.6" fill="#A97C4E"/><circle cx="45" cy="46" r="1.8" fill="#A97C4E"/><circle cx="42" cy="18" r="1.2" fill="#A97C4E"/><path d="M31 9 C30 4 27 2 23 2 C24 6 27 8 31 9Z M32 9 C33 3 37 1 42 2 C40 6 36 9 32 9Z" fill="#7DBB5A" stroke="#4E7D35" stroke-width="1.5"/>',
  },
  tofu: {
    label: '두부',
    leg: '#8C8579',
    svg: '<rect x="10" y="12" width="44" height="43" rx="11" fill="#FBF8F1" stroke="#8C8579" stroke-width="2"/><path d="M16 19 h32" stroke="#E6E0D3" stroke-width="2" stroke-linecap="round"/>',
  },
  bean: {
    label: '콩',
    leg: '#4F7F3A',
    svg: '<ellipse cx="32" cy="34" rx="22" ry="21" fill="#9CCB7B" stroke="#4F7F3A" stroke-width="2"/><path d="M32 13 C30 8 33 5 37 6" stroke="#4F7F3A" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="22" rx="5" ry="2.5" fill="#B9DD9F"/>',
  },
};

function petSVG(kind) {
  const b = BODIES[kind] || BODIES.potato;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 68" aria-hidden="true">' +
    '<rect class="leg-l" x="21" y="52" width="7" height="11" rx="3.5" fill="' + b.leg + '"/>' +
    '<rect class="leg-r" x="36" y="52" width="7" height="11" rx="3.5" fill="' + b.leg + '"/>' +
    b.svg +
    '<g class="eyes-open" fill="#2B2320"><ellipse cx="25" cy="33" rx="2.4" ry="3"/><ellipse cx="39" cy="33" rx="2.4" ry="3"/><circle cx="25.8" cy="32" r=".8" fill="#fff"/><circle cx="39.8" cy="32" r=".8" fill="#fff"/></g>' +
    '<g class="eyes-closed" stroke="#2B2320" stroke-width="2" fill="none" stroke-linecap="round"><path d="M22 34 q3 2 6 0"/><path d="M36 34 q3 2 6 0"/></g>' +
    '<ellipse cx="19" cy="39" rx="3.6" ry="2" fill="#F2A09A" opacity=".75"/><ellipse cx="45" cy="39" rx="3.6" ry="2" fill="#F2A09A" opacity=".75"/>' +
    '<path class="mouth-smile" d="M29 40 q3 3.2 6 0" stroke="#2B2320" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<path class="mouth-flat" d="M29 42 q3 -2 6 0" stroke="#2B2320" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '</svg>';
}

// 트레이 아이콘용 PNG (얼굴만 보이게 다리·입 상태 정리)
function petPNG(kind, size) {
  return new Promise((resolve) => {
    const svg = petSVG(kind).replace('<g class="eyes-closed"', '<g class="eyes-closed" display="none"').replace('<path class="mouth-flat"', '<path class="mouth-flat" display="none"');
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      c.getContext('2d').drawImage(img, size * 0.03, 0, size * 0.94, size);
      resolve(c.toDataURL('image/png'));
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

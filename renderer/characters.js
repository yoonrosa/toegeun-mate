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

  // ---------- 음식 ----------
  sweetpotato: {
    label: '고구마',
    leg: '#6A2E50',
    svg: '<path d="M8 36 C6 22 18 12 32 12 C48 12 58 22 56 36 C54 50 44 56 32 56 C20 56 10 50 8 36Z" fill="#C27A9E" stroke="#6A2E50" stroke-width="2"/><path d="M14 24 q3 -2 6 0 M44 48 q3 -2 6 0" stroke="#9A4E76" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M32 12 C31 7 33 4 36 3" stroke="#6A2E50" stroke-width="2" fill="none" stroke-linecap="round"/>',
  },
  mandu: {
    label: '만두',
    leg: '#9C8F78',
    svg: '<path d="M8 46 C8 26 20 14 32 14 C44 14 56 26 56 46 C56 52 50 55 32 55 C14 55 8 52 8 46Z" fill="#FBF6EC" stroke="#9C8F78" stroke-width="2"/><path d="M22 18 q2 4 0 7 M28 15 q2 4 0 7 M34 15 q2 4 0 7 M40 17 q2 4 0 7" stroke="#C9BFA8" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  },
  onigiri: {
    label: '주먹밥',
    leg: '#2F3B33',
    svg: '<path d="M32 8 C36 8 56 40 56 48 C56 54 52 56 46 56 L18 56 C12 56 8 54 8 48 C8 40 28 8 32 8Z" fill="#FFFFFF" stroke="#8C8579" stroke-width="2" stroke-linejoin="round"/><path d="M20 45 H44 V56 H20Z" fill="#2F3B33"/>',
  },
  tteok: {
    label: '찹쌀떡',
    leg: '#B9838E',
    svg: '<ellipse cx="32" cy="37" rx="23" ry="19" fill="#F6D3DA" stroke="#B9838E" stroke-width="2"/><ellipse cx="24" cy="25" rx="6" ry="2.5" fill="#FBE9ED"/><circle cx="44" cy="24" r="1" fill="#FFFFFF"/><circle cx="16" cy="45" r="1" fill="#FFFFFF"/>',
  },
  egg: {
    label: '달걀',
    leg: '#A39C8C',
    svg: '<path d="M32 9 C44 9 52 26 52 38 C52 50 43 56 32 56 C21 56 12 50 12 38 C12 26 20 9 32 9Z" fill="#FFFDF7" stroke="#A39C8C" stroke-width="2"/><ellipse cx="25" cy="19" rx="3" ry="5" fill="#FFFFFF" transform="rotate(20 25 19)"/>',
  },
  tangerine: {
    label: '귤',
    leg: '#B8650F',
    svg: '<circle cx="32" cy="35" r="21" fill="#F7A23B" stroke="#B8650F" stroke-width="2"/><circle cx="20" cy="26" r=".9" fill="#D9811C"/><circle cx="44" cy="46" r=".9" fill="#D9811C"/><circle cx="46" cy="28" r=".9" fill="#D9811C"/><path d="M32 14 C31 10 32 8 34 7" stroke="#5E7D2F" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M34 11 C38 6 44 6 46 8 C43 12 38 13 34 11Z" fill="#7DBB5A" stroke="#4E7D35" stroke-width="1.5"/>',
  },
  peach: {
    label: '복숭아',
    leg: '#C26F5C',
    svg: '<path d="M32 16 C20 8 8 20 10 34 C12 48 22 56 32 56 C42 56 52 48 54 34 C56 20 44 8 32 16Z" fill="#F9B9A7" stroke="#C26F5C" stroke-width="2"/><path d="M32 16 C30 21 30 24 31 27" stroke="#C26F5C" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M33 14 C36 8 42 7 46 9 C43 13 38 15 33 14Z" fill="#7DBB5A" stroke="#4E7D35" stroke-width="1.5"/>',
  },
  bread: {
    label: '식빵',
    leg: '#8A5A2B',
    svg: '<path d="M10 26 C8 14 18 10 24 12 C28 8 36 8 40 12 C46 10 56 14 54 26 L52 54 C52 56 50 57 48 57 L16 57 C14 57 12 56 12 54Z" fill="#D49A5A" stroke="#8A5A2B" stroke-width="2" stroke-linejoin="round"/><path d="M15 27 C13 18 20 15 25 17 C29 13 35 13 39 17 C44 15 51 18 49 27 L48 52 L16 52Z" fill="#F7E2B8"/>',
  },
  coffee: {
    label: '커피',
    leg: '#7A6A58',
    svg: '<path d="M14 18 L50 18 L46 56 L18 56Z" fill="#F4EDE2" stroke="#7A6A58" stroke-width="2" stroke-linejoin="round"/><path d="M16 44 L48 44 L47 50 L17 50Z" fill="#B98B62"/><rect x="11" y="12" width="42" height="7" rx="3" fill="#6B4A35" stroke="#4A3324" stroke-width="2"/>',
  },

  // ---------- 동물 ----------
  cat: {
    label: '고양이',
    leg: '#5F5A55',
    svg: '<path d="M12 22 L14 8 L24 16 C29 14 35 14 40 16 L50 8 L52 22 C56 30 56 46 48 52 C42 56 22 56 16 52 C8 46 8 30 12 22Z" fill="#B9B4AE" stroke="#5F5A55" stroke-width="2" stroke-linejoin="round"/><path d="M16 12 L18 18 L21 15Z M48 12 L46 18 L43 15Z" fill="#F2A09A"/><path d="M5 37 h8 M5 42 l8 -2 M59 37 h-8 M59 42 l-8 -2" stroke="#5F5A55" stroke-width="1.2" stroke-linecap="round"/>',
  },
  dog: {
    label: '강아지',
    leg: '#8A6640',
    svg: '<ellipse cx="32" cy="35" rx="21" ry="20" fill="#E8C99A" stroke="#8A6640" stroke-width="2"/><path d="M14 18 C6 18 3 32 7 40 C11 43 14 34 17 26Z M50 18 C58 18 61 32 57 40 C53 43 50 34 47 26Z" fill="#9C7046" stroke="#6B4A2B" stroke-width="2" stroke-linejoin="round"/><ellipse cx="32" cy="37.5" rx="2.6" ry="1.8" fill="#2B2320"/>',
  },
  bear: {
    label: '곰',
    leg: '#5E3D22',
    svg: '<circle cx="16" cy="17" r="7" fill="#9C6B43" stroke="#5E3D22" stroke-width="2"/><circle cx="48" cy="17" r="7" fill="#9C6B43" stroke="#5E3D22" stroke-width="2"/><circle cx="16" cy="17" r="3" fill="#D9AE85"/><circle cx="48" cy="17" r="3" fill="#D9AE85"/><ellipse cx="32" cy="35" rx="22" ry="20" fill="#9C6B43" stroke="#5E3D22" stroke-width="2"/><ellipse cx="32" cy="41" rx="8" ry="5.5" fill="#D9AE85"/>',
  },
  rabbit: {
    label: '토끼',
    leg: '#9A918A',
    svg: '<path d="M22 22 C18 6 20 0 24 0 C28 0 30 8 28 22Z M42 22 C46 6 44 0 40 0 C36 0 34 8 36 22Z" fill="#FFFFFF" stroke="#9A918A" stroke-width="2"/><path d="M23 18 C21 8 22 4 24 4 C26 4 27 10 26 18Z M41 18 C43 8 42 4 40 4 C38 4 37 10 38 18Z" fill="#F6C3C8"/><ellipse cx="32" cy="37" rx="21" ry="19" fill="#FFFFFF" stroke="#9A918A" stroke-width="2"/>',
  },
  chick: {
    label: '병아리',
    leg: '#E08A1E',
    svg: '<path d="M12 36 C5 33 5 43 12 43Z M52 36 C59 33 59 43 52 43Z" fill="#F5C531" stroke="#B88A12" stroke-width="2" stroke-linejoin="round"/><ellipse cx="32" cy="36" rx="21" ry="20" fill="#FFD84D" stroke="#B88A12" stroke-width="2"/><path d="M29 17 C27 10 31 9 32 13 C33 8 37 10 35 17" stroke="#B88A12" stroke-width="2" fill="#FFD84D" stroke-linecap="round" stroke-linejoin="round"/>',
  },
  penguin: {
    label: '펭귄',
    leg: '#F2A23B',
    svg: '<ellipse cx="32" cy="35" rx="22" ry="21" fill="#3A3F4A" stroke="#22252C" stroke-width="2"/><path d="M32 21 C21 21 17 30 18 40 C19 50 25 55 32 55 C39 55 45 50 46 40 C47 30 43 21 32 21Z" fill="#FFFFFF"/><path d="M29.5 44.5 L34.5 44.5 L32 48Z" fill="#F2A23B"/>',
  },
  frog: {
    label: '개구리',
    leg: '#4A7A33',
    svg: '<circle cx="20" cy="19" r="8" fill="#8CC66D" stroke="#4A7A33" stroke-width="2"/><circle cx="44" cy="19" r="8" fill="#8CC66D" stroke="#4A7A33" stroke-width="2"/><circle cx="20" cy="18" r="3.5" fill="#C4E5AE"/><circle cx="44" cy="18" r="3.5" fill="#C4E5AE"/><ellipse cx="32" cy="38" rx="23" ry="18" fill="#8CC66D" stroke="#4A7A33" stroke-width="2"/>',
  },

  squirrel: {
    label: '다람쥐',
    leg: '#7A4A22',
    svg: '<path d="M44 52 C62 52 66 30 58 17 C53 9 42 9 44 19 C46 27 55 30 50 40Z" fill="#C8834A" stroke="#7A4A22" stroke-width="2" stroke-linejoin="round"/><path d="M50 20 C52 24 54 28 53 33" stroke="#E3B07E" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M15 21 L17 11 L24 18Z M49 21 L47 11 L40 18Z" fill="#C8834A" stroke="#7A4A22" stroke-width="2" stroke-linejoin="round"/><ellipse cx="32" cy="36" rx="21" ry="19" fill="#D9965A" stroke="#7A4A22" stroke-width="2"/><ellipse cx="32" cy="41" rx="12" ry="9" fill="#F6E2C4"/><path d="M32 18 v7" stroke="#7A4A22" stroke-width="2" stroke-linecap="round"/>',
  },

  // ---------- 기타 ----------
  mushroom: {
    label: '버섯',
    leg: '#9C8A6A',
    svg: '<path d="M16 24 L48 24 C50 38 50 50 46 56 L18 56 C14 50 14 38 16 24Z" fill="#FBF1DE" stroke="#9C8A6A" stroke-width="2" stroke-linejoin="round"/><path d="M6 24 C6 10 18 4 32 4 C46 4 58 10 58 24 C58 26 56 27 54 27 L10 27 C8 27 6 26 6 24Z" fill="#E2574C" stroke="#9B2F27" stroke-width="2"/><circle cx="21" cy="13" r="3.5" fill="#FFFFFF"/><circle cx="38" cy="10" r="2.5" fill="#FFFFFF"/><circle cx="47" cy="19" r="3" fill="#FFFFFF"/>',
  },
  cloud: {
    label: '구름',
    leg: '#9AA3A8',
    svg: '<path d="M14 55 C5 55 3 44 9 40 C5 31 13 23 21 26 C22 15 35 11 41 19 C48 13 60 20 55 30 C61 34 61 47 52 50 C51 55 47 57 43 55Z" fill="#FFFFFF" stroke="#9AA3A8" stroke-width="2" stroke-linejoin="round"/>',
  },
  jelly: {
    label: '젤리',
    leg: '#3E9C82',
    svg: '<path d="M8 54 C8 30 18 12 32 12 C46 12 56 30 56 54 C50 57 14 57 8 54Z" fill="#8EDCC6" stroke="#3E9C82" stroke-width="2"/><ellipse cx="22" cy="22" rx="4" ry="2.5" fill="#D6F5EC" transform="rotate(-30 22 22)"/>',
  },
  cactus: {
    label: '선인장',
    leg: '#3E7A31',
    svg: '<path d="M18 36 H11 C8 36 8 32 8 26 C8 23 12 23 12 26 V31 H18" fill="#6FB35A" stroke="#3E7A31" stroke-width="2" stroke-linejoin="round"/><path d="M46 30 H53 C56 30 56 26 56 20 C56 17 52 17 52 20 V25 H46" fill="#6FB35A" stroke="#3E7A31" stroke-width="2" stroke-linejoin="round"/><rect x="17" y="12" width="30" height="44" rx="14" fill="#6FB35A" stroke="#3E7A31" stroke-width="2"/><circle cx="32" cy="9" r="3.5" fill="#F28AA8"/><path d="M24 20 v2 M40 48 v2 M22 47 v2" stroke="#3E7A31" stroke-width="1.2" stroke-linecap="round"/>',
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

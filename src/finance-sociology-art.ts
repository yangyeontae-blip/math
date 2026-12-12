/** Original SVG artwork for the finance UI; decorative, with no external assets. */
export type FinanceArt = 'goal' | 'seed' | 'juice' | 'detective' | 'coop' | 'wallet' | 'emergency' | 'math' | 'lab' | 'report';

const leaf = `<path d="M30 148Q2 117 14 102Q43 108 30 148M225 149Q252 118 243 103Q216 107 225 149" fill="#89b978"/><path d="M30 151L20 117M225 151L237 118" fill="none"/>`;
const coin = (x: number, y: number) => `<g transform="translate(${x} ${y})"><circle r="13" fill="#f6c859"/><circle r="8" fill="none" stroke="#bf8a38" stroke-width="2"/><path d="M-3 1L0 -4L3 1L0 5Z" fill="#fff3b1" stroke="none"/></g>`;

function resident(kind: FinanceArt): string {
  const color = kind === 'detective' ? '#d99058' : kind === 'juice' ? '#bf8b60' : kind === 'seed' ? '#cc9b65' : kind === 'coop' ? '#b9a27a' : '#fff8e4';
  const ears = kind === 'goal'
    ? `<ellipse cx="111" cy="44" rx="12" ry="31" fill="${color}"/><ellipse cx="149" cy="44" rx="12" ry="31" fill="${color}"/><path d="M111 23V53M149 23V53" stroke="#e5b0a3" stroke-width="7"/>`
    : kind === 'detective' || kind === 'coop'
      ? `<path d="M92 65L91 26L120 49M140 49L169 26L168 65" fill="${color}"/>`
      : `<circle cx="99" cy="51" r="18" fill="${color}"/><circle cx="161" cy="51" r="18" fill="${color}"/><circle cx="99" cy="51" r="9" fill="#efc6a5"/><circle cx="161" cy="51" r="9" fill="#efc6a5"/>`;
  return `<g stroke-width="3.5">${ears}<path d="M94 131Q130 104 166 131L173 161H87Z" fill="#75a389"/><ellipse cx="130" cy="86" rx="44" ry="39" fill="${color}"/><ellipse cx="130" cy="103" rx="24" ry="17" fill="#fff1d5" stroke="none"/>${kind === 'coop' ? '<circle cx="113" cy="82" r="16" fill="#fff1d5"/><circle cx="147" cy="82" r="16" fill="#fff1d5"/>' : ''}<path d="M112 83V88M148 83V88" stroke-linecap="round" stroke-width="5"/><path d="M125 98Q130 103 135 98M130 102V108Q137 114 141 107M130 108Q123 114 119 107" fill="none" stroke-linecap="round" stroke-width="2.5"/><ellipse cx="100" cy="98" rx="8" ry="4" fill="#e8ab91" stroke="none"/><ellipse cx="160" cy="98" rx="8" ry="4" fill="#e8ab91" stroke="none"/>${kind === 'detective' ? '<path d="M87 62L102 42H146L169 62Z" fill="#638b75"/><path d="M81 63H176" stroke-width="5"/>' : ''}${kind === 'juice' ? '<path d="M102 42L111 24H150L160 42Z" fill="#fff5d7"/><path d="M110 32H151" stroke="#d99b6f"/>' : ''}<ellipse cx="91" cy="146" rx="13" ry="10" fill="${color}"/><ellipse cx="169" cy="146" rx="13" ry="10" fill="${color}"/></g>`;
}

/** The pig's liquid is clipped to its body and uses the actual saved/target ratio. */
export function financeArt(kind: FinanceArt, percent = 0, key: string = kind): string {
  const pct = Math.max(0, Math.min(100, percent));
  const savedCoins = `${pct >= 15 ? coin(110, 114) : ''}${pct >= 30 ? coin(144, 114) : ''}${pct >= 55 ? coin(128, 91) : ''}`;
  const pig = `<path d="M64 87Q59 65 83 59L89 31L116 52Q163 43 188 72L213 74V111L192 115L184 143H167L163 126H105L99 143H82L77 122Q58 111 64 87Z"/>`;
  let body: string;
  if (kind === 'wallet') {
    body = `<path d="M54 72L70 48L184 61V139H54Z" fill="#a57d59"/><rect x="49" y="68" width="157" height="84" rx="18" fill="#d8a06b"/><path d="M64 79H191M64 141H190" stroke="#fff0c6" stroke-dasharray="4 5"/><rect x="161" y="95" width="55" height="30" rx="10" fill="#f3cb88"/><circle cx="176" cy="110" r="4" fill="#76513c"/>${coin(104, 46)}${coin(142, 35)}`;
  } else if (kind === 'emergency') {
    body = `<path d="M98 56L89 34Q130 46 171 34L162 56Q202 91 191 130Q185 153 130 153Q75 153 69 130Q58 91 98 56Z" fill="#98ba8b"/><path d="M95 58H165" stroke-width="7"/><path d="M130 77L157 87V107Q157 126 130 139Q103 126 103 107V87Z" fill="#fff3ce"/><path d="M116 104L126 114L145 94" fill="none" stroke="#477450" stroke-width="6"/>${coin(204, 133)}`;
  } else if (kind === 'goal') {
    body = `<defs><clipPath id="finsoc-pig-${key}">${pig}</clipPath></defs><g transform="translate(0 13)"><g fill="#fff7ed">${pig}</g><g clip-path="url(#finsoc-pig-${key})"><rect class="finsoc-pig-fill" x="58" y="${143 - pct * .96}" width="160" height="110" fill="#efb949" stroke="none"/>${savedCoins}</g><g fill="none">${pig}</g><path d="M118 62H151" stroke-width="6" stroke-linecap="round"/><circle cx="177" cy="84" r="4" fill="#76513c"/><ellipse cx="198" cy="94" rx="8" ry="11" fill="#efb5a3"/><path d="M63 90Q42 74 42 91Q42 104 53 96" fill="none" stroke-linecap="round"/><ellipse cx="161" cy="101" rx="10" ry="5" fill="#efb5a3" stroke="none"/></g>${coin(133, 27)}`;
  } else if (kind === 'juice') {
    body = `<path d="M31 143H231V162H31Z" fill="#b98e5f"/><path d="M41 70V145M220 70V145" stroke-width="8"/>${resident(kind)}<path d="M23 66L47 20H213L237 66Z" fill="#f4d07d"/><path d="M64 20L52 66M102 20L98 66M158 20L162 66M196 20L208 66" stroke="#dc836b" stroke-width="23"/><path d="M23 66Q36 84 52 66Q75 84 98 66Q130 84 162 66Q185 84 208 66Q224 84 237 66" fill="#fff3cd"/><path d="M183 113L188 144H210L215 113Z" fill="#f2b64e"/><path d="M199 111L204 91" stroke="#6a9865" stroke-width="5"/>`;
  } else if (kind === 'detective') {
    body = `${resident(kind)}<rect x="27" y="114" width="82" height="48" rx="7" fill="#fff3d6" transform="rotate(-8 27 114)"/><path d="M42 128H88M42 141H73" stroke="#baa077" stroke-width="4"/><path d="M207 127L229 153" stroke-width="16" stroke-linecap="round"/><circle cx="186" cy="105" r="31" fill="#e1f2e9" fill-opacity=".86" stroke-width="7"/><path d="M170 100Q173 88 186 88" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>`;
  } else if (kind === 'coop') {
    body = `${leaf}${resident(kind)}<path d="M34 147V119H85V147M28 130H92M39 118V104M77 118V104" fill="#e7b679" stroke-width="5"/><path d="M209 148V64M197 64H221L217 88H201Z" fill="#f8d879" stroke-width="5"/><path d="M203 59Q209 47 215 59" fill="none"/>`;
  } else if (kind === 'seed') {
    body = `${leaf}<path d="M166 145Q225 154 227 104Q228 70 204 70Q181 70 184 92Q186 107 201 100Q213 130 166 123Z" fill="#d3a46c"/><path d="M200 82Q189 91 207 93" fill="none"/>${resident(kind)}<path d="M111 150L105 126H155L149 150Z" fill="#d39a6d"/><path d="M130 126V98Q105 99 108 85Q128 84 130 110Q133 87 151 89Q154 105 130 111" fill="#88b877"/>${coin(205, 140)}`;
  } else {
    body = `${leaf}<rect x="62" y="34" width="138" height="126" rx="13" fill="#fff3d6" transform="rotate(-5 130 100)"/><path d="M88 65H168M88 87H152M88 109H170M88 131H137" stroke="#c2b28d" stroke-width="5" stroke-linecap="round"/>${kind === 'report' ? '<path d="M175 90L185 111L208 114L191 131L194 154L175 142L154 154L157 131L140 114L164 111Z" fill="#f4ca62"/>' : kind === 'math' ? '<path d="M159 98L212 151H159Z" fill="#efc46b"/><path d="M170 121L188 140H170Z" fill="#fff3d6"/>' : `${coin(179, 127)}${coin(204, 151)}`}`;
  }
  return `<svg class="finsoc-art finsoc-art-${kind}" viewBox="0 0 260 180" fill="none" stroke="#76513c" stroke-width="3" stroke-linejoin="round" aria-hidden="true" focusable="false"><ellipse cx="130" cy="161" rx="108" ry="12" fill="#7d985c" fill-opacity=".13" stroke="none"/>${body}<path d="M24 43V55M18 49H30M230 27V39M224 33H236" stroke="#cc9b40" stroke-linecap="round"/></svg>`;
}

export function financeWeather(mood: 'hot' | 'breezy' | 'rainy'): string {
  return `<svg class="finsoc-weather" viewBox="0 0 100 80" fill="none" stroke="#84633c" stroke-width="3" aria-hidden="true" focusable="false">${mood === 'hot' ? '<g stroke="#d69a35" stroke-width="5" stroke-linecap="round"><path d="M50 6V15M50 65V74M16 40H25M75 40H84M26 16L32 22M68 58L74 64M26 64L32 58M68 22L74 16"/></g><circle cx="50" cy="40" r="20" fill="#f6ce62"/>' : `<path d="M24 53C4 50 9 27 28 28C29 7 63 7 66 29C91 20 100 54 78 55Z" fill="${mood === 'rainy' ? '#bedad5' : '#fff8e3'}"/>${mood === 'rainy' ? '<path d="M28 65L24 74M49 65L45 74M70 65L66 74" stroke="#5994a1" stroke-width="5" stroke-linecap="round"/>' : '<path d="M12 64H54Q69 64 65 72M77 13H88" stroke="#6caa9b" stroke-width="5" stroke-linecap="round"/>'}`}</svg>`;
}

export function financeResident(kind: FinanceArt): string {
  return kind === 'goal'
    ? `<svg class="finsoc-art" viewBox="0 0 260 180" fill="none" stroke="#76513c" stroke-width="3" stroke-linejoin="round" aria-hidden="true" focusable="false"><ellipse cx="130" cy="161" rx="100" ry="12" fill="#dce6c3" stroke="none"/>${leaf}${resident(kind)}${coin(130, 144)}</svg>`
    : financeArt(kind);
}

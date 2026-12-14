import { esc } from './ui.js';

export const expressions = ['にこにこ', 'うれしい', 'ねむい', 'おどろき', 'しょんぼり'];
const outline = '#33445c';
const faceParts = [
  `<g class="eye-blink"><ellipse cx="75" cy="94" rx="4.7" ry="7"/><ellipse cx="116" cy="94" rx="4.7" ry="7"/><g fill="#fff"><circle cx="76.5" cy="92" r="1.6"/><circle cx="117.5" cy="92" r="1.6"/></g></g><path d="M91 106q5 6 10 0" fill="none"/>`,
  '<path d="M68 97q7-11 14 0m27 0q7-11 14 0" fill="none"/><path d="M90 105h12q-1 11-6 11t-6-11" fill="#da8190"/>',
  '<path d="M69 97q6 4 12 0m29 0q6 4 12 0m-31 10q5-2 10 0" fill="none"/>',
  '<g class="eye-blink"><ellipse cx="75" cy="94" rx="5.5" ry="7.8"/><ellipse cx="116" cy="94" rx="5.5" ry="7.8"/><g fill="#fff"><circle cx="76.5" cy="92" r="1.6"/><circle cx="117.5" cy="92" r="1.6"/></g></g><ellipse cx="96" cy="108" rx="4" ry="5" fill="#da8190"/>',
  '<path d="M70 90q5 1 10-2m31 0q5 3 10 2" fill="none"/><g class="eye-blink"><ellipse cx="75" cy="98" rx="4" ry="5.5"/><ellipse cx="116" cy="98" rx="4" ry="5.5"/></g><path d="M91 110q5-5 10 0" fill="none"/>',
];

export function character(expression = 0, portrait = false) {
  return `<svg class="${portrait ? 'portrait-art' : 'character-art'}" viewBox="${portrait ? '39 27 114 114' : '0 0 190 203'}" aria-hidden="true">
    <g class="character-body" stroke="${outline}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">
      <path class="hair-left" d="M58 59C35 47 16 63 17 83q2 18-4 34c-4 14 0 25 12 30q-4-8 5-23 5-9 5-24 7 23-2 38c20-8 24-34 21-54l13-14Z" fill="#7ab8a3"/>
      <path class="hair-right" d="M134 57c25-11 43 4 41 25q-2 20 6 34c6 12 1 24-11 30q4-8-6-22-7-10-7-24-5 24 6 38c-20-8-26-34-23-54l-15-15Z" fill="#7ab8a3"/>
      <path d="M27 81c-1-10 7-17 16-18m104 1c8-4 17 4 20 12" fill="none" stroke="#a9d3bc" stroke-width="4"/>
      <path d="M69 169q-7 12-5 24h24l7-17 7 17h24q2-12-6-24" fill="#697689"/>
      <path d="M65 184q-11 2-11 11 0 4 8 4h25q3-9-2-15m39 0q11 2 11 11 0 4-8 4h-25q-3-9 2-15" fill="#ffeed6"/>
      <path d="M63 132q-14 4-21 22-4 13 3 18 7 5 16-8l4-7m59-25q14 4 21 22 4 13-3 18-7 5-16-8l-4-7" fill="#526483"/>
      <path d="M43 161q-4 5 0 10t10-2m92-8q4 5 0 10t-10-2" fill="#ffddc7"/>
      <path d="M72 131q-11 8-14 39 26 18 72 0-4-29-15-39" fill="#526483"/>
      <path d="M70 162q6 0 8-7h34q3 7 8 7l-1 8q-25 8-48 0Z" fill="#637696" stroke-width="1.5"/>
      <path d="M77 127q-17-1-11 10 8 10 28 10 21 0 29-10 6-11-11-10" fill="#405471"/>
      <path d="M86 143l-1 10m18-10 1 10" stroke="#eadfc9" fill="none"/>
      <path d="M86 129v7q9 8 19 0v-8" fill="#edb59e"/>
      <path d="M49 81Q46 37 84 26q31-9 51 10 17 14 12 46l-7 29-83 4Z" fill="#82bfa9"/>
      <path d="M56 94q-14-11-15 4 0 11 16 12m81-16q14-11 15 4 0 11-16 12" fill="#ffdfc8"/>
      <path d="M52 83q0-37 43-38t44 40v15q-1 32-43 32-38 0-43-29Z" fill="#ffe5d0"/>
      <path d="M49 91q-4-21 7-41 16-23 40-18 23-3 40 15 14 15 7 42-6-7-10-20-7 13-22 12 2-5 1-13-13 15-37 14 4-5 4-13-10 13-28 21Z" fill="#9ed0b7"/>
      <path d="M65 57q10-13 24-16m13-2q18 0 28 14" fill="none" stroke="#c5e5cd" stroke-width="4"/>
      <path d="M49 68q-7-2-9 3m101-4q8-2 11 3" fill="none" stroke="#f4aab0" stroke-width="5"/>
      <g transform="translate(118 50) rotate(15)">
        <path d="M0 10q1-6 9-4 2-7 8-5l3 5 4 2-5 2q-3 8-13 6l-7 1 3-4Z" fill="#fff2cf" stroke-width="1.35"/>
        <circle cx="15.9" cy="4.8" r="1" fill="${outline}" stroke="none"/>
      </g>
      <g fill="#ef9fa0" opacity=".72" stroke="none"><ellipse cx="64" cy="108" rx="6" ry="3"/><ellipse cx="128" cy="108" rx="6" ry="3"/></g>
      <g fill="${outline}" stroke-width="1.8">${faceParts[expression]}</g>
    </g>
  </svg>`;
}

const sky = {
  morning: ['#f5c4ae', '#f9e7c9', '#beccb0', '#a4bea6'],
  day: ['#a3cecf', '#e5efd6', '#aecab1', '#90b9a4'],
  evening: ['#c09cc3', '#f4c0ac', '#aaaaaf', '#939e9e'],
  night: ['#454f77', '#8594ae', '#758998', '#576d85'],
};
export function room(period) {
  const [top, bottom, hill, hillFront] = sky[period];
  return `<svg class="room-art" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <pattern id="wallpaper" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M8 6v4m-2-2h4" stroke="#c29978" opacity=".25" stroke-width=".7"/></pattern>
      <pattern id="floorboards" width="60" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5h60M18 0v10m29 0v10M0 10.5h60" stroke="#bb896d" opacity=".38" fill="none"/></pattern>
      <linearGradient id="room-sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
      <clipPath id="window-shape"><path d="M24 145V83a39 39 0 0 1 78 0v62Z"/></clipPath>
    </defs>
    <path fill="#f1dcc3" d="M0 0h360v187H0z"/><path fill="url(#wallpaper)" d="M0 0h360v187H0z"/>
    <path fill="#ddae8b" d="M0 185h360v55H0z"/><path fill="url(#floorboards)" d="M0 187h360v53H0z"/>
    <path d="M0 185h360m-360 4h360" stroke="#bc8f72" stroke-width="1.2"/>
    <path d="M16 153V83a47 47 0 0 1 94 0v70Z" fill="#ffeddb" stroke="#aa806b" stroke-width="1.5"/>
    <g clip-path="url(#window-shape)">
      <rect x="21" y="44" width="85" height="104" fill="url(#room-sky)"/>
      ${period === 'night' ? '<path d="M77 62a11 11 0 1 0 13 14 10 10 0 0 1-13-14Z" fill="#fff1c7"/><path d="M43 67v6m-3-3h6m4 21v6m-3-3h6m38-3v6m-3-3h6" stroke="#ffe4ba" stroke-linecap="round"/>' : '<circle cx="78" cy="77" r="11" fill="#ffe6b0"/><path d="M29 93q6-7 13-3 5-8 12-1 7-2 11 4Z" fill="#fff5dd" opacity=".85"/>'}
      <path d="M18 122q20-22 41-9 16-17 49-9v45H18Z" fill="${hill}"/>
      <path d="M17 132q38-18 63-4 12-12 31-9v29H17Z" fill="${hillFront}"/>
    </g>
    <path d="M62 46v100M24 100h78" stroke="#ffeddb" stroke-width="4"/>
    <path d="M24 145V83a39 39 0 0 1 78 0v62Z" stroke="#ae886e" fill="none"/>
    <rect x="12" y="145" width="104" height="7" rx="2" fill="#fff0dc" stroke="#aa806b"/>
    <path d="M287 111h57v5h-57z" fill="#b88669"/><path d="M296 117v7m38-7v7" stroke="#aa785f" stroke-width="2"/>
    <g stroke="#9d7564" stroke-linejoin="round"><path d="M315 109h7V89h-7z" fill="#e8a0a0"/><path d="M322 109h5V84h-5z" fill="#f5dba6"/><path d="m328 109 6-1-4-22-6 1z" fill="#83aa99"/></g>
    <path d="M292 103h15l-3 8h-9z" fill="#e7a790" stroke="#a67964"/>
    <path d="M299 103q-2-14-8-16 0 10 8 11 0-13 9-17 1 11-9 17" fill="#87ab8e" stroke="#73927c"/>
    <ellipse cx="214" cy="219" rx="100" ry="18" fill="#c78180" opacity=".38"/>
    <ellipse cx="214" cy="216" rx="96" ry="17" fill="#e4a5a2"/><ellipse cx="214" cy="216" rx="83" ry="12" stroke="#ffdbbe" stroke-dasharray="2 3" fill="none"/>
    <path d="M311 161h41v25h-41z" fill="#dfb08b" stroke="#a77960"/><path d="M309 158h45v6h-45z" fill="#fbddba" stroke="#a77960"/><path d="M316 172h31m-17 3h4" stroke="#a77960" stroke-linecap="round"/>
    <path d="M24 188h20l-4-19H28z" transform="rotate(180 34 178.5)" fill="#e9a68d" stroke="#a87764"/>
    <path d="M34 169q-2-19-13-25-1 12 13 19-1-19 8-25 5 15-8 25 8-12 16-11-2 10-16 13" fill="#83ad97" stroke="#688b78" stroke-linejoin="round"/>
  </svg>`;
}

const illustrations = {
  coffee: '<rect width="320" height="200" fill="#dba78c"/><path fill="#efc5a8" d="M0 0h320v117L0 62Z"/><path stroke="#bf8f7b" opacity=".55" d="M-10 135 320 79M-20 171l340-56M50 200l270-45"/><path fill="#f7e1bc" d="m43 143 56-83 95 39-48 89z"/><path fill="none" stroke="#c8827b" stroke-width="2" d="m52 141 52-74 81 36-43 76z"/><ellipse cx="185" cy="111" rx="71" ry="51" fill="#eacaa7"/><ellipse cx="178" cy="104" rx="68" ry="47" fill="#fff1d3"/><ellipse cx="178" cy="104" rx="56" ry="38" fill="none" stroke="#d59a85" stroke-dasharray="2 3"/><path d="M218 91q30-15 26 6-3 14-25 16" fill="none" stroke="#fff3d8" stroke-width="10"/><path d="M135 89q4 50 42 49 38-1 46-47" fill="#eaded0"/><ellipse cx="179" cy="89" rx="44" ry="27" fill="#fff3da"/><ellipse cx="179" cy="89" rx="36" ry="21" fill="#ad755d"/><path d="M178 100q-25-10-17-18 7-8 17 2 7-10 16-4 10 8-16 20Z" fill="#f6d8a9"/><path d="m263 56 18-12m-12 26 22-2m-30-23 7-17" stroke="#fff0cc" stroke-width="3" stroke-linecap="round"/>',
  flowers: '<rect width="320" height="200" fill="#ead0a7"/><path d="M0 0h320v130H0z" fill="#f4dfbd"/><path d="M26 0v200M66 0v200m207-200v200" stroke="#efd5ad" stroke-width="9"/><ellipse cx="171" cy="174" rx="73" ry="12" fill="#b98574" opacity=".3"/><path d="M150 151q-2-61-47-97m54 97q12-61 55-99m-59 98q-8-63 10-107m-4 111q20-50 76-64m-82 65q-18-47-60-58" fill="none" stroke="#729481" stroke-width="4"/><path d="M139 117q-37-14-32-36 23 3 32 36m27-6q6-40 31-33-1 21-31 33m-3-34q-21-4-21-22 16 0 21 22m13 56q23-27 44-19-13 22-44 19" fill="#8eaf91"/><path d="M125 121h64l-9 45q-25 20-47 0Z" fill="#9ab7b7" stroke="#719394" stroke-width="2"/><path d="M137 129q-2 25 7 33" fill="none" stroke="#d0dfcf" stroke-width="5" stroke-linecap="round"/><g fill="#da8b95"><path d="M108 57q-38 3-26-11-18-15 5-17 3-22 16-8 19-10 17 9 22 9 7 19Z"/><path d="M210 58q-25 3-21-9-11-8 3-16 5-21 18-9 18-12 23 5 16 0 11 16-8 9-34 13Z"/></g><g fill="#f0b598"><path d="M163 56q-28 3-22-14-19-14 1-21 2-18 20-13 11-12 24 5 16 7 8 20 5 16-31 23Z"/><circle cx="94" cy="97" r="12"/><circle cx="236" cy="90" r="12"/></g><g fill="#ffecc2"><circle cx="105" cy="39" r="7"/><circle cx="162" cy="29" r="8"/><circle cx="216" cy="39" r="8"/><circle cx="94" cy="97" r="4"/><circle cx="236" cy="90" r="4"/></g>',
  river: '<rect width="320" height="200" fill="#c2d7cd"/><circle cx="247" cy="43" r="23" fill="#f8e2ad"/><path d="M0 114q56-51 107-20 53-51 109-15 69-50 104-8v129H0Z" fill="#9cb79c"/><path d="M0 133q74-53 134-11 68-40 186-39v117H0Z" fill="#789d8d"/><path d="M304 91c-21 22-41 25-101 30-121 9-85 34-155 43-37 6-44 17-48 36h320v-11c-57-7-142-4-159-17-24-17 69-25 99-38 27-12 48-20 60-40Z" fill="#a9c5c9"/><path d="M305 111q-35 22-92 27m-173 53q44-12 100-10m46-24q27-6 56-7" fill="none" stroke="#e2e7cb" stroke-width="2" stroke-linecap="round"/><path d="M18 149v-16l-8-9m8 13 10-11m9 13v-18m0 14 13-8m240 42v-23m0 12-7-6m7 6 7-9" fill="none" stroke="#567d73" stroke-width="2" stroke-linecap="round"/>',
};
export function imageTag(source, description = '') {
  const art = Object.hasOwn(illustrations, source) && illustrations[source];
  const url = art ? 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${art}</svg>`) : source;
  return `<img src="${esc(url)}" alt="${esc(description)}" decoding="async">`;
}

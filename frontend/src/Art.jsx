import React from 'react';
const paths = {
  Kompetisi: 'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v6m-5 1h10',
  Tim: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-2q0-4 7-4t7 4v2M16 4q6 4 0 8m2 3q4 1 4 6',
  Talenta: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20q0-6 9-6M17 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm3-1 3 4',
  Kalender: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h1m5 0h1M8 17h1',
  Tersimpan: 'M6 3h12v18l-6-4-6 4Z',
  Aktivitas: 'M5 5h3m8 0h3v16H5V5m4-2h6v4H9ZM9 12h6m-6 4h4',
  PKM: 'M2 5q6-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 6 6',
  filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zm6 10h4v4h-4z',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  down: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6 6 18',
  bell: 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3Zm5 10q2 2 4 0',
  plus: 'M4 12h16M12 4v16',
  flag: 'M5 21V4q4-2 7 0t8 0v10q-4 2-8 0t-7 0',
  menu: 'M3 6h18M3 12h18M3 18h18',
  home: 'M3 10l9-8 9 8v11h-7v-7h-4v7H3Z',
  coin: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm3-14h-5a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H9m3-10v12',
  Profil: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM3 21q1-6 9-6t9 6'
};
export function I({
  n,
  s = 19,
  on
}) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[n] || paths.Aktivitas} /></svg>;
}
export function Emblem({
  id
}) {
  return <span className={'emblem e' + id % 6}><svg width="38" height="38" viewBox="0 0 48 48" fill="currentColor">{[<path d="M24 1 45 13 24 25 3 13ZM3 18l21 12 21-12v6L24 36 3 24Zm0 11 21 12 21-12v6L24 47 3 35Z" />, <g transform="skewX(-18) translate(9 0)">
      <path d="M6 39V23h9v16zm13 0V14h9v25zm13 0V5h9v34z" />
      <path fill="#ffa913" d="M6 6h17L6 18Z" />
    </g>, <g>{[0, 60, 120, 180, 240, 300].map((a, i) => <path key={a} transform={'rotate(' + a + ' 24 24)'} d="M24 22Q6 8 24 1L31 8Z" fill={['#13a4c2', '#2b63df', '#3c36b6', '#e9496a', '#ff9727', '#ffc329'][i]} />)}</g>, <g>
      {[-48, 0, 48].map(a => <path key={a} transform={'rotate(' + a + ' 24 40)'} d="M24 40Q10 24 24 3Q38 24 24 40" opacity=".86" />)}
      <circle cx="24" cy="25" r="5" fill="#ffd342" />
    </g>, <path d="M4 4h19v19A19 19 0 0 1 4 4Zm21 0a19 19 0 0 1 19 19H25ZM4 25h19v19H4Zm21 0h19a19 19 0 0 1-19 19Z" />, <path d="m3 24 12-19h17L20 24l12 19H15Zm22 0 11-17 9 17-9 17Z" />][id % 6]}</svg></span>;
}
export function Trophy() {
  return <svg className="cup" viewBox="0 0 420 190">
  <defs>{[['#ff982d', '#ffe477', '#ffb01d', '#f3840e'], ['#253dbb', '#588fff', '#344fed', '#202897'], ['#fff8c8', '#ffcf41', '#ffad16', '#ffcf41']].map((a, i) => <linearGradient key={i} id={'g' + i}>{a.map((c, j) => <stop key={j} offset={['0%', '35%', '80%', '100%'][j]} stopColor={c} />)}</linearGradient>)}</defs>
  <g fill="none" stroke="#fff" strokeWidth="1.5" transform="rotate(-13 224 108)">
    <ellipse cx="224" cy="108" rx="191" ry="47" />
    <ellipse cx="224" cy="108" rx="158" ry="38" />
  </g>
  <path d="M85 179q80-95 133-44T387 94" fill="none" stroke="#88adff" strokeWidth="11" />
  <g transform="rotate(10 230 95)">
    <path d="M189 47h-31q4 56 57 53m56-53h31q-4 56-57 53" stroke="url(#g2)" strokeWidth="11" fill="none" />
    <path d="M222 103h16q-3 30 20 37v7h-56v-7q23-7 20-37" fill="url(#g0)" />
    <path d="M180 30h100q-4 83-50 84-46-1-50-84" fill="url(#g0)" />
    <rect x="174" y="25" width="112" height="11" rx="6" fill="url(#g2)" />
    <path d="M230 48l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="#fff6c4" />
    <rect x="192" y="142" width="76" height="28" rx="5" fill="url(#g1)" />
    <rect x="211" y="149" width="38" height="13" rx="2" fill="#ffe076" />
    <rect x="185" y="166" width="90" height="9" rx="4" fill="#233ba8" />
  </g>
  {[[110, 47, 13], [343, 104, 16], [59, 119, 9], [364, 21, 8], [137, 155, 7]].map(([x, y, s], i) => <path key={x} transform={'translate(' + x + ' ' + y + ') scale(' + s / 10 + ')'} fill={i % 2 ? '#ffb11c' : '#416bff'} d="M0-12Q1-1 11 0 1 1 0 12-1 1-11 0-1-1 0-12" />)}
  <path d="M127 95q7-24 21-10t20-17M304 146q8 20 21 3t18 1M334 55l14-14" fill="none" stroke="#4269fb" strokeWidth="6" />
</svg>;
}

import React from 'react';
import { I, Emblem, Trophy } from '../Art.jsx';

export function formatDate(value) {
  return new Date(value + 'T00:00:00').toLocaleDateString('id-ID', {
    day:'numeric',month:'short',year:'numeric'
  });
}
export const todayWIB = () => new Date(Date.now() + 7*3600000).toISOString().slice(0,10);
export const isOpen = c => c.deadline >= todayWIB();
export const memberRange = c => c.min_members === c.max_members
  ? c.max_members + ' orang' : c.min_members + '–' + c.max_members + ' orang';
const price = c => c.fee ? 'Rp' + c.fee.toLocaleString('id-ID') : 'Gratis';

export function CompetitionHero() {
  return <div className="hero">
    <div>
      <div className="eyebrow"><span />TEAMUP ITS</div>
      <h1>Jelajahi Kompetisi</h1>
      <p>Temukan lomba, bentuk tim, dan berkembang bersama mahasiswa ITS.</p>
    </div>
    <Trophy />
  </div>;
}

export function CompetitionCard({ competition:c, onDetail }) {
  return <article className="card">
    <div className="spread">
      <Emblem id={c.id}/>
      <span className={'tag ' + (isOpen(c) ? 'open-tag' : 'closed-tag')}>{isOpen(c) ? 'Dibuka' : 'Ditutup'}</span>
    </div>
    <div className="tags"><span className="tag">{c.kind}</span><span className="tag neutral">{c.category}</span></div>
    <h3>{c.title}</h3>
    <small>{c.organizer}</small>
    <p className="card-description">{c.description}</p>
    <div className="meta">
      <span><I n="Kalender" s={16}/> {formatDate(c.deadline)}</span>
      <span><I n="Tim" s={16}/> {memberRange(c)} <I n="coin" s={16}/> {price(c)}</span>
    </div>
    <button className="detail" onClick={() => onDetail(c)}>Lihat detail <I n="arrow" s={17}/></button>
  </article>;
}

export function CompetitionDetail({ competition:c, teams, onCreate, onTeam }) {
  return <>
    <div className="row"><Emblem id={c.id}/><div><b>{c.organizer}</b><small>{c.kind} · {c.category}</small></div></div>
    <p>{c.description}</p>
    <p><b>Batas pendaftaran:</b> {formatDate(c.deadline)} WIB</p>
    <p><b>Ketentuan:</b> {memberRange(c)}, {price(c)}. Semua data lomba hanya ilustrasi.</p>
    <div className="actions">
      {isOpen(c) && c.max_members > 1 && <button className="primary" onClick={() => onCreate(c)}>Buat tim</button>}
      {isOpen(c) && c.registration_url && <a href={c.registration_url} target="_blank" rel="noreferrer">Buka tautan contoh ↗</a>}
      {!isOpen(c) && <span className="tag closed-tag">Pendaftaran ditutup</span>}
    </div>
    <small className="info-note">{c.registration_url ? 'Tautan contoh tidak mendaftarkan peserta. Ganti dengan tautan resmi sebelum penggunaan nyata.' : 'Tautan resmi belum tersedia pada data demo.'}</small>
    <h2>Tim yang membuka rekrutmen</h2>
    {teams.length ? teams.map(t => (
      <div key={t.id} className="line"><div><b>{t.name}</b><small>{t.needs} · {t.members.length}/{t.capacity}</small></div>
        <button className="light" onClick={() => onTeam(t)}>Lihat tim</button>
      </div>
    )) : <p>Belum ada rekrutmen terbuka.</p>}
  </>;
}

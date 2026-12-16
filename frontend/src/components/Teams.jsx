import React,{useState} from 'react';
import { formatDate, isOpen, todayWIB, memberRange } from './Competitions.jsx';
import { I } from '../Art.jsx';

export function TeamCard({team:t, competition:c, users, me, application, onEdit,onDelete,onApply,onManage}) {
  const isLeader = t.leader_id === me.id;
  const leader = users.find(u => u.id === t.leader_id);
  return <article className="team-card">
    <div className="spread"><span className={'tag '+t.status.toLowerCase()+'-tag'}>{t.status}</span><small>{t.members.length}/{t.capacity} anggota</small></div>
    <h3>{t.name}</h3>
    <small>{c.title} · sampai {formatDate(t.deadline)}</small>
    <p><b>Dicari:</b> {t.needs}</p>
    <div className="row leader-row"><span className={'avatar e'+leader.id%6}>{leader.name[0]}</span><div><b>{leader.name}</b><small>{leader.department} · Ketua tim</small></div></div>
    <div className="progress"><span style={{width:(t.members.length/t.capacity*100)+'%'}}/></div>
    <small>Anggota: {t.members.map(id=>users.find(u=>u.id===id)?.name).join(', ')}</small>
    <div className="actions">
      {isLeader ? <>
        <button className="light" onClick={()=>onManage(t)}>Kelola anggota</button>
        <button onClick={()=>onEdit(t)}>Edit</button>
        <button className="danger" onClick={()=>onDelete(t)}>Hapus</button>
      </> : application ? <span className="tag">{application.status}</span> :
        t.status === 'Open' && <button className="primary" onClick={()=>onApply(t)}>Ajukan diri <I n="arrow" s={15}/></button>}
    </div>
  </article>;
}

export function TeamForm({team, competition, competitions, onSubmit, busy}) {
  const options = competitions.filter(c=>isOpen(c) && c.max_members>1);
  const [selected,setSelected] = useState(String(team?.competition_id || competition?.id || options[0]?.id || ''));
  const c = competitions.find(c=>String(c.id)===selected);
  const [capacity,setCapacity] = useState(team?.capacity || c?.max_members || 2);
  const [deadline,setDeadline] = useState(team?.deadline || c?.deadline || todayWIB());
  if (!c) return <p>Tidak ada kompetisi tim yang sedang dibuka.</p>;
  return <form onSubmit={e=>{e.preventDefault();onSubmit({
    ...Object.fromEntries(new FormData(e.currentTarget)), competition_id:Number(selected)
  })}}>
    <label>Kompetisi {team ? <b>{c.title}</b> : <select name="competition_id" value={selected} onChange={e=>{
      const next=competitions.find(x=>String(x.id)===e.target.value);
      setSelected(e.target.value);setCapacity(next.max_members);setDeadline(next.deadline);
    }}>{options.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select>}</label>
    <label>Nama tim<input name="name" defaultValue={team?.name || ''} placeholder="Contoh: Tim Inovasi" maxLength={60}/></label>
    <label>Kebutuhan anggota<textarea name="needs" defaultValue={team?.needs || ''} placeholder="Contoh: UI/UX dan riset pasar" maxLength={180}/></label>
    <div className="pair">
      <label>Kuota termasuk ketua<input name="capacity" type="number" value={capacity} onChange={e=>setCapacity(e.target.value)}/></label>
      <label>Batas rekrutmen<input type="date" name="deadline" value={deadline} onChange={e=>setDeadline(e.target.value)}/></label>
    </div>
    <small>Syarat kompetisi: {memberRange(c)}. Deadline {formatDate(c.deadline)}.</small>
    <label>Rekrutmen<select name="is_open" defaultValue={team?.is_open ?? 1}><option value="1">Open</option><option value="0">Closed</option></select></label>
    <button className="primary" disabled={busy}>{busy?'Menyimpan…':'Simpan tim'}</button>
  </form>;
}

export function ApplicationForm({team, onSubmit, busy}) {
  return <form onSubmit={e=>{e.preventDefault();onSubmit(Object.fromEntries(new FormData(e.currentTarget)))}}>
    <p>Ajukan diri untuk <b>{team.name}</b>. Kebutuhan: {team.needs}.</p>
    <label>Alasan dan keahlian<textarea name="message" placeholder="Ceritakan pengalaman dan kontribusimu (minimal 10 karakter)." maxLength={500}/></label>
    <button className="primary" disabled={busy}>{busy?'Mengirim…':'Kirim pengajuan'}</button>
  </form>;
}

export function ApplicationCard({application:a, team, applicant, incoming,onDecide,onCancel,busy}) {
  return <article className="application-card">
    <div className="spread"><b>{incoming ? applicant?.name : team?.name || 'Tim'}</b><span className={'tag '+(a.status==='Diterima'?'open-tag':a.status==='Ditolak'?'closed-tag':'neutral')}>{a.status}</span></div>
    <small>{incoming ? 'Pelamar · '+applicant?.department : 'Pengajuan saya'}</small>
    {incoming && <small>{applicant?.skills}</small>}
    <p>{a.message}</p>
    {a.status === 'Menunggu' && <div className="actions">
      {incoming ? <>
        <button className="primary" disabled={busy} onClick={()=>onDecide(a,'Diterima')}>Terima</button>
        <button disabled={busy} onClick={()=>onDecide(a,'Ditolak')}>Tolak</button>
      </> : <button className="danger" disabled={busy} onClick={()=>onCancel(a)}>Batalkan pengajuan</button>}
    </div>}
  </article>;
}

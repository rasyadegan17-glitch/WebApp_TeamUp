import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {I} from './Art.jsx';
import {request,loadData} from './api.js';
import {CompetitionHero,CompetitionCard,CompetitionDetail,isOpen} from './components/Competitions.jsx';
import {TeamCard,TeamForm,ApplicationForm,ApplicationCard} from './components/Teams.jsx';
import './style.css';

const nav = [
  ['Kompetisi','Kompetisi'],['Tim','Cari Tim'],['PKM','PKM Hub'],
  ['Aktivitas','Aktivitas Saya'],['Profil','Profil Saya']
];

function App() {
  const [userId,U] = useState(1);
  const [data,D] = useState(null);
  const [page,P] = useState('Kompetisi');
  const [search,S] = useState('');
  const [kind,K] = useState('Semua');
  const [modal,M] = useState(null);
  const [error,E] = useState('');
  const [notice,N] = useState('');
  const [busy,B] = useState(false);
  const [mobile,Mobile] = useState(false);

  // Setiap akun demo mendapat daftar pengajuan sesuai identitasnya.
  useEffect(()=>{
    let active = true;
    D(null);E('');
    loadData(userId).then(value=>{if(active)D(value)}).catch(e=>{if(active)E(e.message)});
    return ()=>{active=false};
  },[userId]);
  useEffect(()=>{
    if (!notice) return;
    const timer = setTimeout(()=>N(''),3000);
    return ()=>clearTimeout(timer);
  },[notice]);
  useEffect(()=>{
    const close = e=>{if(e.key==='Escape'){M(null);E('');Mobile(false)}};
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[]);

  function go(next) {
    P(next);S('');K('Semua');M(null);E('');Mobile(false);
    window.scrollTo(0,0);
  }
  function show(type, item=null) { E(''); M({type,item}); }
  function close() {M(null);E('');}
  async function save(path,method,body,message,nextPage) {
    if(busy)return;
    B(true);E('');
    try {
      await request(path,userId,method,body);
      D(await loadData(userId));
      N(message);
      if(nextPage)go(nextPage);else close();
    } catch(e){E(e.message)}
    finally{B(false)}
  }

  if(!data) return <main className="loading"><h2>{error || 'Memuat TeamUp…'}</h2>
    {error && <button onClick={()=>window.location.reload()}>Coba lagi</button>}</main>;
  const {users,competitions,teams,applications}=data;
  const me=users.find(u=>u.id===userId);
  const competitionOf=id=>competitions.find(c=>c.id===id);
  const teamOf=id=>teams.find(t=>t.id===id);
  const userOf=id=>users.find(u=>u.id===id);
  const matches=(...items)=>items.join(' ').toLowerCase().includes(search.trim().toLowerCase());
  const catalog=competitions.filter(c=>(page!=='PKM'||c.kind==='PKM') &&
    (kind==='Semua'||c.kind===kind) && matches(c.title,c.organizer,c.category,c.kind));
  const openTeams=teams.filter(t=>t.status==='Open'&&matches(t.name,t.needs,competitionOf(t.competition_id).title));
  const myTeams=teams.filter(t=>t.members.includes(userId));
  const incoming=applications.filter(a=>teamOf(a.team_id)?.leader_id===userId);
  const outgoing=applications.filter(a=>a.user_id===userId);
  const grid=(items,empty)=><div className="grid">{items.length?items:<article className="empty">{empty}</article>}</div>;
  const decide=(a,status)=>save('applications/'+a.id,'PUT',{status},'Status pengajuan diperbarui.');
  const cancel=a=>show('cancel',a);
  function teamCard(t) {
    return <TeamCard key={t.id} team={t} competition={competitionOf(t.competition_id)}
      users={users} me={me} application={outgoing.find(a=>a.team_id===t.id)}
      onEdit={v=>show('edit',v)} onDelete={v=>show('delete',v)}
      onApply={v=>show('apply',v)} onManage={v=>show('manage',v)}/>;
  }
  function appCard(a,inside=false) {
    return <ApplicationCard key={a.id} application={a} team={teamOf(a.team_id)}
      applicant={userOf(a.user_id)} incoming={inside||teamOf(a.team_id)?.leader_id===userId}
      busy={busy} onDecide={decide} onCancel={cancel}/>;
  }
  const title = nav.find(([id])=>id===page)?.[1];

  // Satu modal untuk detail, form, dan konfirmasi. Komponen UI tidak menjalankan aturan bisnis.
  let dialogTitle='',dialogContent=null;
  if(modal){
    const {type,item}=modal;
    if(type==='detail'){
      dialogTitle=item.title;
      dialogContent=<CompetitionDetail competition={item}
        teams={teams.filter(t=>t.competition_id===item.id&&t.status==='Open')}
        onCreate={c=>show('create',c)} onTeam={t=>show('team',t)}/>;
    } else if(type==='team'){
      dialogTitle='Detail tim'; dialogContent=teamCard(teamOf(item.id)||item);
    } else if(type==='create'||type==='edit'){
      dialogTitle=type==='create'?'Buat tim baru':'Edit tim';
      dialogContent=<TeamForm key={type+(item?.id||'')} team={type==='edit'?item:null}
        competition={type==='create'?item:null} competitions={competitions} busy={busy}
        onSubmit={v=>save(type==='edit'?'teams/'+item.id:'teams',type==='edit'?'PUT':'POST',v,
          type==='edit'?'Tim berhasil diperbarui.':'Tim berhasil dibuat.','Aktivitas')}/>;
    } else if(type==='apply'){
      dialogTitle='Gabung '+item.name;
      dialogContent=<ApplicationForm team={item} busy={busy}
        onSubmit={v=>save('applications','POST',{...v,team_id:item.id},'Pengajuan berhasil dikirim.','Aktivitas')}/>;
    } else if(type==='manage'){
      dialogTitle='Kelola anggota · '+item.name;
      const list=incoming.filter(a=>a.team_id===item.id);
      dialogContent=<><p>Ketua: {me.name}. Seleksi melalui API.</p>{list.length?list.map(a=>appCard(a,true)):<p>Belum ada pengajuan.</p>}</>;
    } else if(type==='delete'||type==='cancel'){
      const delTeam=type==='delete';
      dialogTitle=delTeam?'Hapus tim?':'Batalkan pengajuan?';
      dialogContent=<><p>{delTeam?'Tim '+item.name+' dan pengajuan yang belum diterima akan dihapus.':'Pengajuan yang masih menunggu akan dihapus.'}</p>
        <button className="danger" disabled={busy} onClick={()=>save((delTeam?'teams/':'applications/')+item.id,'DELETE',undefined,delTeam?'Tim berhasil dihapus.':'Pengajuan dibatalkan.')}>Ya, lanjutkan</button></>;
    }
  }

  return <>
    {mobile&&<div className="shade" onClick={()=>Mobile(false)}/>}
    <aside className={mobile?'visible':''}>
      <div className="brand"><span className="brand-mark">TU</span>Team<span>Up</span></div>
      <nav>
        <h5>Jelajahi</h5>
        {nav.slice(0,3).map(([id,label])=><button key={id} className={page===id?'selected':''} onClick={()=>go(id)}><I n={id}/>{label}</button>)}
        <h5>Ruang saya</h5>
        {nav.slice(3).map(([id,label])=><button key={id} className={page===id?'selected':''} onClick={()=>go(id)}><I n={id}/>{label}</button>)}
      </nav>
      <footer><small className="demo-label"><span className="dot"/> Mode demo lokal · Data ilustrasi</small></footer>
    </aside>
    <div className="shell">
      <header><div className="row"><button aria-label="Menu" className="mobile icon" onClick={()=>Mobile(true)}><I n="menu"/></button><I n="home" s={17}/><span>/</span><b>{title}</b></div>
        <label className="identity demo-picker">Akun demo<select aria-label="Akun demo" value={userId} disabled={busy}
          onChange={e=>{U(Number(e.target.value));M(null);E('');N('')}}>
          {users.map(u=><option key={u.id} value={u.id}>{u.name} · {u.department}</option>)}
        </select></label>
      </header>
      <main>
        {page==='Kompetisi'?<CompetitionHero/>:<div className="spread"><h1>{title}</h1>
          {(page==='Tim'||page==='Aktivitas')&&<button className="primary" onClick={()=>show('create')}><I n="plus"/>Buat tim</button>}
        </div>}
        {!modal&&error&&<p className="error">{error}</p>}
        {(page==='Kompetisi'||page==='PKM')&&<>
          {page==='PKM'&&<p>Jelajahi skema PKM dan temukan tim lintas departemen.</p>}
          <div className="tools"><div className="search"><I n="search" s={20}/><input type="search" value={search} onChange={e=>S(e.target.value)} placeholder="Cari lomba, kategori, atau penyelenggara…"/></div></div>
          {page==='Kompetisi'&&<div className="tabs">{['Semua','Internal ITS','Eksternal','PKM'].map(k=><button key={k} className={kind===k?'active':''} onClick={()=>K(k)}>{k}</button>)}<small>{catalog.length} kompetisi</small></div>}
          {grid(catalog.map(c=><CompetitionCard key={c.id} competition={c} onDetail={v=>show('detail',v)}/>),'Belum ada kompetisi sesuai pencarian.')}
        </>}
        {page==='Tim'&&<>
          <p>Temukan tim yang masih membuka rekrutmen berdasarkan lomba dan kompetensi yang dicari.</p>
          <div className="tools"><div className="search"><I n="search"/><input type="search" value={search} onChange={e=>S(e.target.value)} placeholder="Cari tim, lomba, atau kompetensi…"/></div></div>
          {grid(openTeams.map(teamCard),'Tidak ada tim yang sesuai atau masih menerima anggota.')}
        </>}
        {page==='Aktivitas'&&<>
          <p>Pantau tim yang kamu ikuti dan pengajuan anggota.</p>
          <h2>Tim saya</h2>{grid(myTeams.map(teamCard),'Kamu belum tergabung dalam tim.')}
          <h2>Pengajuan masuk</h2>{grid(incoming.map(a=>appCard(a)),'Belum ada pengajuan masuk.')}
          <h2>Pengajuan saya</h2>{grid(outgoing.map(a=>appCard(a)),'Belum ada pengajuan yang kamu kirim.')}
        </>}
        {page==='Profil'&&<article className="profile-card">
          <div className="row"><span className={'avatar e'+me.id%6}>{me.name[0]}</span><div><h3>{me.name}</h3><small>{me.department}</small></div></div>
          <h2>Kompetensi</h2><p>{me.skills}</p><small>Profil mahasiswa contoh berasal dari database untuk simulasi dua peran.</small>
        </article>}
      </main>
    </div>
    {modal&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)close()}}><div className="dialog" role="dialog" aria-modal="true" aria-label={dialogTitle}>
      <div className="spread"><h2>{dialogTitle}</h2><button className="icon" aria-label="Tutup" onClick={close} disabled={busy}><I n="close"/></button></div>
      {dialogContent}{error&&<p className="error">{error}</p>}
    </div></div>}
    {notice&&<div className="toast" role="status">✓ {notice}</div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);

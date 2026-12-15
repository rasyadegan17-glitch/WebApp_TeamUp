// Tes HTTP memakai database memori; database demo tidak disentuh.
import { test } from 'node:test';
import assert from 'node:assert/strict';
process.env.TEAMUP_DB = ':memory:';
const {default:app} = await import('./server.mjs');
const {dateWIB} = await import('./database.mjs');

test('Alur TeamUp dan aturan bisnis', async t => {
  const server = app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base = 'http://127.0.0.1:'+server.address().port+'/api/';
  async function api(path, user=1, method='GET', body, expected=200) {
    const res = await fetch(base+path,{
      method, headers:{'Content-Type':'application/json','X-Demo-User':String(user)},
      body:body===undefined?undefined:JSON.stringify(body)
    });
    const data = res.status===204?null:await res.json();
    assert.equal(res.status,expected,JSON.stringify(data));
    return data;
  }
  const form={competition_id:1,name:'Tim Uji',needs:'Analis bisnis',capacity:3,deadline:dateWIB(2),is_open:1};
  let teamId,applyId,pendingId;
  const application={team_id:1,message:'Saya bisa membantu analisis bisnis.'};

  await t.test('READ katalog, users dan teams',async()=>{
    assert.equal((await api('users')).length,6);
    assert.equal((await api('competitions')).length,6);
    assert.equal((await api('teams')).length,3);
  });
  await t.test('CRUD tim dan pembatasan ketua',async()=>{
    const team = await api('teams',1,'POST',form,201);
    teamId=team.id;
    assert.ok((await api('teams')).some(t=>t.id===teamId));
    await api('teams/'+teamId,2,'PUT',form,403);
    assert.equal((await api('teams/'+teamId,1,'PUT',{...form,name:'Tim Uji Edit'})).name,'Tim Uji Edit');
    await api('teams/'+teamId,2,'DELETE',undefined,403);
    await api('teams/'+teamId,1,'DELETE',undefined,204);
    assert.ok(!(await api('teams')).some(t=>t.id===teamId));
  });
  await t.test('Validasi nama, kapasitas, deadline dan kompetisi tutup',async()=>{
    await api('teams',1,'POST',{...form,name:'  '},400);
    await api('teams',1,'POST',{...form,capacity:9},400);
    await api('teams',1,'POST',{...form,deadline:dateWIB(-1)},400);
    await api('teams',1,'POST',{...form,competition_id:5},400);
    await api('teams',1,'POST',{...form,deadline:'2026-02-30'},400);
  });
  await t.test('Pengajuan valid, duplikat, dan hak seleksi',async()=>{
    await api('applications',2,'POST',application,400); // ketua melamar sendiri
    await api('applications',1,'POST',{...application,message:'kurang'},400);
    applyId=(await api('applications',1,'POST',application,201)).id;
    await api('applications',1,'POST',application,409);
    pendingId=(await api('applications',3,'POST',application,201)).id;
    await api('applications/'+applyId,1,'PUT',{status:'Diterima'},403);
    await api('applications/'+applyId,2,'PUT',{status:'Diterima'});
    assert.equal((await api('teams')).find(t=>t.id===1).status,'Full');
    assert.equal((await api('teams')).find(t=>t.id===1).members.length,3);
  });
  await t.test('Kuota dan konsistensi anggota diterima',async()=>{
    await api('applications/'+pendingId,2,'PUT',{status:'Diterima'},400);
    await api('applications',5,'POST',application,400);
    await api('applications/'+applyId,1,'DELETE',undefined,400);
    await api('teams/1',2,'DELETE',undefined,400);
    await api('teams/1',2,'PUT',{...form,capacity:2},400);
    await api('applications/'+pendingId,2,'PUT',{status:'Ditolak'});
    assert.equal((await api('applications',3)).find(a=>a.id===pendingId).status,'Ditolak');
  });
  await t.test('Batal pengajuan Menunggu dan rekrutmen Closed',async()=>{
    const a=await api('applications',5,'POST',{team_id:2,message:'Saya dapat mengerjakan frontend.'},201);
    await api('applications/'+a.id,1,'DELETE',undefined,403);
    await api('applications/'+a.id,5,'DELETE',undefined,204);
    const team=(await api('teams')).find(t=>t.id===2);
    await api('teams/2',3,'PUT',{...team,is_open:0});
    await api('applications',5,'POST',{team_id:2,message:'Saya ingin ikut tim.'},400);
  });
});

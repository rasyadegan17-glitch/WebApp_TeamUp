// Lapis backend: API Express. Gunakan X-Demo-User hanya pada demo lokal.
import express from 'express';
import db, { dateWIB } from './database.mjs';

const app = express();
app.use(express.json({ limit: '32kb' }));

function fail(res, status, message) {
  return res.status(status).json({ message });
}

const findTeam = id => db.prepare('SELECT * FROM teams WHERE id=?').get(id);
const findCompetition = id => db.prepare('SELECT * FROM competitions WHERE id=?').get(id);
const findApplication = id => db.prepare('SELECT * FROM applications WHERE id=?').get(id);
const memberIds = team => [
  team.leader_id,
  ...db.prepare("SELECT user_id FROM applications WHERE team_id=? AND status='Diterima'")
    .all(team.id).map(row => row.user_id)
];

function statusOf(team) {
  const competition = findCompetition(team.competition_id);
  if (!team.is_open || team.deadline < dateWIB() || competition.deadline < dateWIB()) return 'Closed';
  return memberIds(team).length >= team.capacity ? 'Full' : 'Open';
}
function teamView(team) {
  return { ...team, members: memberIds(team), status: statusOf(team) };
}

// Identitas dipilih dari data contoh, bukan sistem login. Jangan publish ke internet.
app.use('/api', (req, res, next) => {
  const id = Number(req.get('X-Demo-User') || 1);
  req.user = db.prepare('SELECT * FROM users WHERE id=?').get(id);
  if (!req.user) return fail(res, 400, 'Pilih akun demo yang tersedia.');
  next();
});

// READ: katalog dan tim.
app.get('/api/users', (req,res) => res.json(db.prepare('SELECT * FROM users ORDER BY id').all()));
app.get('/api/competitions', (req,res) => res.json(db.prepare('SELECT * FROM competitions ORDER BY deadline').all()));
app.get('/api/teams', (req,res) => {
  res.json(db.prepare('SELECT * FROM teams ORDER BY id DESC').all().map(teamView));
});
app.get('/api/applications', (req,res) => {
  res.json(db.prepare(`SELECT a.* FROM applications a JOIN teams t ON t.id=a.team_id
    WHERE a.user_id=? OR t.leader_id=? ORDER BY a.id DESC`).all(req.user.id,req.user.id));
});

// Validasi form tim dipakai pada CREATE maupun UPDATE.
function validateTeam(body, competition, alreadyAccepted = 1) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const needs = typeof body.needs === 'string' ? body.needs.trim() : '';
  const capacity = Number(body.capacity);
  const deadline = String(body.deadline || '');
  const is_open = Number(body.is_open);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(deadline) &&
    !Number.isNaN(Date.parse(deadline)) && new Date(deadline).toISOString().slice(0,10) === deadline;

  if (!competition || competition.deadline < dateWIB()) return { error:'Kompetisi sudah ditutup atau tidak tersedia.' };
  if (competition.max_members < 2) return { error:'Kompetisi ini hanya untuk individu.' };
  if (name.length < 3 || name.length > 60 || needs.length < 3 || needs.length > 180)
    return { error:'Nama tim 3–60 karakter dan kebutuhan 3–180 karakter.' };
  const minimum = Math.max(2, competition.min_members, alreadyAccepted);
  if (!Number.isInteger(capacity) || capacity < minimum || capacity > competition.max_members)
    return { error:'Kuota (termasuk ketua) harus ' + minimum + '–' + competition.max_members + ' orang.' };
  if (!validDate || deadline < dateWIB() || deadline > competition.deadline)
    return { error:'Deadline rekrutmen harus hari ini sampai batas daftar lomba.' };
  if (![0,1].includes(is_open)) return { error:'Status rekrutmen tidak valid.' };
  return { name, needs, capacity, deadline, is_open };
}

// CREATE tim.
app.post('/api/teams', (req,res) => {
  const competition = findCompetition(Number(req.body.competition_id));
  const v = validateTeam(req.body, competition);
  if (v.error) return fail(res,400,v.error);
  const result = db.prepare(`INSERT INTO teams(competition_id,leader_id,name,needs,capacity,deadline,is_open)
    VALUES(?,?,?,?,?,?,?)`).run(competition.id,req.user.id,v.name,v.needs,v.capacity,v.deadline,v.is_open);
  res.status(201).json(teamView(findTeam(Number(result.lastInsertRowid))));
});

// UPDATE tim. Hanya ketua dapat mengubah. Kompetisi tetap untuk menjaga konsistensi.
app.put('/api/teams/:id', (req,res) => {
  const team = findTeam(Number(req.params.id));
  if (!team) return fail(res,404,'Tim tidak ditemukan.');
  if (team.leader_id !== req.user.id) return fail(res,403,'Hanya ketua tim yang boleh mengubah tim.');
  const v = validateTeam(req.body,findCompetition(team.competition_id),memberIds(team).length);
  if (v.error) return fail(res,400,v.error);
  db.prepare('UPDATE teams SET name=?,needs=?,capacity=?,deadline=?,is_open=? WHERE id=?')
    .run(v.name,v.needs,v.capacity,v.deadline,v.is_open,team.id);
  res.json(teamView(findTeam(team.id)));
});

// DELETE tim: boleh jika belum ada anggota yang diterima (selain ketua).
app.delete('/api/teams/:id', (req,res) => {
  const team = findTeam(Number(req.params.id));
  if (!team) return fail(res,404,'Tim tidak ditemukan.');
  if (team.leader_id !== req.user.id) return fail(res,403,'Hanya ketua tim yang boleh menghapus tim.');
  if (memberIds(team).length > 1) return fail(res,400,'Tim dengan anggota diterima tidak boleh dihapus.');
  db.prepare('DELETE FROM teams WHERE id=?').run(team.id);
  res.status(204).end();
});

// CREATE pengajuan: tidak boleh melamar tim sendiri, duplikat atau tim tertutup.
app.post('/api/applications', (req,res) => {
  const team = findTeam(Number(req.body.team_id));
  const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
  if (!team) return fail(res,404,'Tim tidak ditemukan.');
  if (team.leader_id === req.user.id) return fail(res,400,'Ketua tidak perlu melamar tim sendiri.');
  if (message.length < 10 || message.length > 500) return fail(res,400,'Alasan bergabung harus 10–500 karakter.');
  if (db.prepare('SELECT id FROM applications WHERE team_id=? AND user_id=?').get(team.id,req.user.id))
    return fail(res,409,'Kamu sudah mengirim pengajuan pada tim ini.');
  if (statusOf(team) !== 'Open') return fail(res,400,'Rekrutmen sudah penuh atau ditutup.');
  const result = db.prepare('INSERT INTO applications(team_id,user_id,message) VALUES(?,?,?)')
    .run(team.id,req.user.id,message);
  res.status(201).json(findApplication(Number(result.lastInsertRowid)));
});

// UPDATE pengajuan: ketua menerima atau menolak. Status Full dihitung dari anggota diterima.
app.put('/api/applications/:id', (req,res) => {
  const a = findApplication(Number(req.params.id));
  if (!a) return fail(res,404,'Pengajuan tidak ditemukan.');
  const team = findTeam(a.team_id);
  if (team.leader_id !== req.user.id) return fail(res,403,'Hanya ketua tim yang boleh menyeleksi.');
  if (a.status !== 'Menunggu') return fail(res,400,'Pengajuan telah diproses.');
  if (!['Diterima','Ditolak'].includes(req.body.status)) return fail(res,400,'Status tidak valid.');
  if (req.body.status === 'Diterima' && statusOf(team) !== 'Open')
    return fail(res,400,'Kuota penuh atau rekrutmen ditutup.');
  db.prepare('UPDATE applications SET status=? WHERE id=?').run(req.body.status,a.id);
  res.json(findApplication(a.id));
});

// DELETE pengajuan: hanya pemilik dan status Menunggu.
app.delete('/api/applications/:id', (req,res) => {
  const a = findApplication(Number(req.params.id));
  if (!a) return fail(res,404,'Pengajuan tidak ditemukan.');
  if (a.user_id !== req.user.id) return fail(res,403,'Hanya pelamar yang boleh membatalkan.');
  if (a.status !== 'Menunggu') return fail(res,400,'Pengajuan yang sudah diproses tidak bisa dibatalkan.');
  db.prepare('DELETE FROM applications WHERE id=?').run(a.id);
  res.status(204).end();
});

app.use('/api',(req,res) => fail(res,404,'Endpoint tidak tersedia.'));
app.use((err,req,res,next) => {
  console.error(err.message);
  fail(res,500,'Terjadi kesalahan server. Coba lagi.');
});

export default app;

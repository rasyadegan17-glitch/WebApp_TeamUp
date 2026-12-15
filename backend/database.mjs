// Lapis database: satu berkas SQLite, 4 tabel berelasi, data demo.
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const location = process.env.TEAMUP_DB || fileURLToPath(new URL('./teamup.db', import.meta.url));
const db = new DatabaseSync(location);
db.exec('PRAGMA foreign_keys = ON');

// Tanggal kalender WIB, agar validasi deadline konsisten.
export function dateWIB(days = 0) {
  return new Date(Date.now() + (7 * 3600 + days * 86400) * 1000).toISOString().slice(0, 10);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    department TEXT NOT NULL,
    skills TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS competitions (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    organizer TEXT NOT NULL,
    kind TEXT NOT NULL CHECK(kind IN ('Internal ITS','Eksternal','PKM')),
    category TEXT NOT NULL,
    deadline TEXT NOT NULL,
    min_members INTEGER NOT NULL CHECK(min_members >= 1),
    max_members INTEGER NOT NULL CHECK(max_members >= min_members),
    fee INTEGER NOT NULL CHECK(fee >= 0),
    description TEXT NOT NULL,
    registration_url TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY,
    competition_id INTEGER NOT NULL REFERENCES competitions(id),
    leader_id INTEGER NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    needs TEXT NOT NULL,
    capacity INTEGER NOT NULL CHECK(capacity >= 2),
    deadline TEXT NOT NULL,
    is_open INTEGER NOT NULL DEFAULT 1 CHECK(is_open IN (0,1))
  );
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Menunggu'
      CHECK(status IN ('Menunggu','Diterima','Ditolak')),
    UNIQUE(team_id,user_id)
  );
`);

// Semua identitas, judul, biaya dan jadwal di bawah adalah DATA SIMULASI.
if (!db.prepare('SELECT id FROM users LIMIT 1').get()) {
  const user = db.prepare('INSERT INTO users(name,department,skills) VALUES(?,?,?)');
  for (const row of [
    ['Raffi','Bisnis Digital','Business analysis, pitching'],
    ['Egan','Teknik Elektro','UI/UX, riset pengguna'],
    ['Seldut','Informatika','React, Python'],
  
  ]) user.run(...row);

  const contest = db.prepare(`INSERT INTO competitions
    (title,organizer,kind,category,deadline,min_members,max_members,fee,description,registration_url)
    VALUES(?,?,?,?,?,?,?,?,?,?)`);
  for (const row of [
    ['Business Case Challenge','Panitia simulasi ITS','Internal ITS','Bisnis',dateWIB(10),2,3,0,'Susun solusi bisnis dan presentasi untuk kasus UMKM.','https://example.org/'],
    ['Web Development Challenge','Panitia simulasi eksternal','Eksternal','Teknologi',dateWIB(18),2,4,0,'Rancang web app yang menyelesaikan masalah layanan publik.','https://example.org/'],
    ['PKM Kewirausahaan','Informasi skema simulasi','PKM','Bisnis',dateWIB(25),3,5,0,'Susun ide usaha inovatif dan bentuk tim lintas departemen.',''],
    ['UI/UX Design Challenge','Panitia simulasi ITS','Internal ITS','Desain',dateWIB(7),1,3,50000,'Rancang pengalaman digital untuk mahasiswa.','https://example.org/'],
    ['Data Analytics Challenge','Panitia simulasi eksternal','Eksternal','Data',dateWIB(-1),1,3,0,'Contoh lomba yang sudah lewat deadline untuk menguji aturan bisnis.',''],
    ['PKM Riset Eksakta','Informasi skema simulasi','PKM','Riset',dateWIB(30),3,5,0,'Bentuk tim riset dengan metode dan target luaran terukur.','']
  ]) contest.run(...row);

  const team = db.prepare(`INSERT INTO teams
    (competition_id,leader_id,name,needs,capacity,deadline) VALUES(?,?,?,?,?,?)`);
  team.run(1,2,'Tim Cakrawala','Analis bisnis dan pitching',3,dateWIB(5));
  team.run(2,3,'BitBuddies','Frontend developer, UI/UX',4,dateWIB(10));
  team.run(3,1,'Rintis PKM','Riset pasar dan desain produk',5,dateWIB(15));
  db.prepare("INSERT INTO applications(team_id,user_id,message,status) VALUES(1,4,?,'Diterima')")
    .run('Berpengalaman di desain presentasi.');
}

export default db;

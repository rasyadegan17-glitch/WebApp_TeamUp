// React mengirim HTTP request ke Express melalui proxy Vite.
export async function request(path, userId, method = 'GET', body) {
  const response = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Demo-User': String(userId) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Permintaan gagal.');
  return data;
}

export async function loadData(userId) {
  const [users, competitions, teams, applications] = await Promise.all([
    request('users', userId), request('competitions', userId),
    request('teams', userId), request('applications', userId)
  ]);
  return { users, competitions, teams, applications };
}

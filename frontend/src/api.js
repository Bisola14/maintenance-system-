const base = (process.env.REACT_APP_API_URL || 'http://localhost:5000').replace(/\/$/, '');
export async function request(path = '', options = {}) {
    const response = await fetch(base + '/api/repairs' + path, {
        ...options, headers: { 'Content-Type': 'application/json', ...options.headers },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
}

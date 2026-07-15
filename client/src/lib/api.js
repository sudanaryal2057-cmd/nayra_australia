const BASE = '/api';

function getStaffToken() {
  return localStorage.getItem('chasma_staff_token');
}

function getCustomerToken() {
  return localStorage.getItem('chasma_customer_token');
}

async function request(path, { method = 'GET', body, isForm = false, auth = null } = {}) {
  const headers = {};
  let payload = body;

  if (!isForm && body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  if (auth === 'staff') {
    const t = getStaffToken();
    if (t) headers['Authorization'] = `Bearer ${t}`;
  } else if (auth === 'customer') {
    const t = getCustomerToken();
    if (t) headers['Authorization'] = `Bearer ${t}`;
  }

  const res = await fetch(`${BASE}${path}`, { method, headers, body: payload });
  let data;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }
  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  get: (path, auth) => request(path, { method: 'GET', auth }),
  post: (path, body, auth) => request(path, { method: 'POST', body, auth }),
  postForm: (path, formData, auth) => request(path, { method: 'POST', body: formData, isForm: true, auth }),
  put: (path, body, auth) => request(path, { method: 'PUT', body, auth }),
  putForm: (path, formData, auth) => request(path, { method: 'PUT', body: formData, isForm: true, auth }),
  delete: (path, auth) => request(path, { method: 'DELETE', auth }),
};

export { getStaffToken, getCustomerToken };

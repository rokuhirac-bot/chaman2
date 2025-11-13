// Frontend logic: interacts with backend API
const API = ''; // same origin
let token = localStorage.getItem('token') || null;
let currentUser = null;

const qs = s => document.querySelector(s);
const qsa = s => document.querySelectorAll(s);

async function api(path, opts = {}) {
  const headers = opts.headers || {};
  if (token) headers['Authorization'] = 'Bearer ' + token;
  if (!(opts.body instanceof FormData)) headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  const res = await fetch('/api' + path, {...opts, headers, body: opts.body instanceof FormData ? opts.body : (opts.body ? JSON.stringify(opts.body) : undefined)});
  if (res.status === 401) { logout(); throw new Error('Unauthorized'); }
  return res.json();
}

async function init() {
  // wire UI
  qs('#login').onclick = loginHandler;
  qs('#btn-login').onclick = () => qs('#auth-area').scrollIntoView();
  qs('#btn-logout').onclick = logout;

  qs('#upload-video').onclick = uploadVideo;
  qs('#create-course').onclick = createCourse;

  if (token) {
    try { await loadMe(); } catch(e){ console.warn(e); logout(); }
  }
  await refreshAll();
}

async function loginHandler() {
  const email = qs('#input-email').value.trim();
  const name = qs('#input-name').value.trim();
  if (!email) return alert('Please enter email');
  const res = await api('/auth/login', { method: 'POST', body: { email, name } });
  token = res.token;
  localStorage.setItem('token', token);
  currentUser = res.user;
  updateUIOnLogin();
  await refreshAll();
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  updateUIOnLogout();
}

function updateUIOnLogin() {
  qs('#btn-login').classList.add('hidden');
  qs('#btn-logout').classList.remove('hidden');
  qs('#upload-section').classList.remove('hidden');
  qs('#create-course-section').classList.remove('hidden');
  qs('#profile-name').textContent = currentUser.name || 'Unnamed';
  qs('#profile-email').textContent = currentUser.email || '';
  qs('#profile-credits').textContent = currentUser.credits || 0;
}

function updateUIOnLogout() {
  qs('#btn-login').classList.remove('hidden');
  qs('#btn-logout').classList.add('hidden');
  qs('#upload-section').classList.add('hidden');
  qs('#create-course-section').classList.add('hidden');
  qs('#profile-name').textContent = 'Not logged in';
  qs('#profile-email').textContent = '';
  qs('#profile-credits').textContent = 0;
}

async function loadMe() {
  const me = await api('/users/me');
  currentUser = me;
  updateUIOnLogin();
}

async function refreshAll() {
  await loadVideos();
  await loadCourses();
  await loadMyVideosForSelect();
  await loadActivity();
}

async function uploadVideo() {
  const fileEl = qs('#video-file');
  const file = fileEl.files[0];
  const title = qs('#video-title').value.trim();
  const description = qs('#video-desc').value.trim();
  if (!file) return alert('Select a video file');
  if (!title) return alert('Enter title');

  const fd = new FormData();
  fd.append('video', file);
  fd.append('title', title);
  fd.append('description', description);

  qs('#upload-status').textContent = 'Uploading...';
  try {
    const res = await api('/videos', { method: 'POST', body: fd });
    qs('#upload-status').textContent = 'Upload successful!';
    qs('#video-title').value=''; qs('#video-desc').value=''; fileEl.value='';
    // update credits shown
    await loadMe();
    await refreshAll();
  } catch (e) {
    qs('#upload-status').textContent = 'Upload failed';
    console.error(e);
  }
}

async function loadVideos() {
  const data = await api('/videos', { method: 'GET' });
  const list = qs('#videos-list');
  list.innerHTML = '';
  data.forEach(v => {
    const div = document.createElement('div');
    div.className = 'video-card';
    div.innerHTML = `
      <h4>${escapeHtml(v.title)}</h4>
      <video controls src="${escapeHtml(v.filePath ? ('/'+v.filePath.replace(/^\\/+/,'')) : '')}"></video>
      <p class="muted">${escapeHtml(v.description || '')}</p>
      <small class="muted">Uploaded: ${new Date(v.uploadedAt).toLocaleString()}</small>
    `;
    list.appendChild(div);
  });
}

async function loadMyVideosForSelect() {
  const data = await api('/videos', { method: 'GET' });
  const sel = qs('#course-video-select');
  sel.innerHTML = '';
  data.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v._id;
    opt.textContent = v.title;
    sel.appendChild(opt);
  });
}

async function createCourse() {
  const title = qs('#course-title').value.trim();
  const price = parseInt(qs('#course-price').value || '0', 10);
  const sel = qs('#course-video-select');
  const selected = Array.from(sel.selectedOptions).map(o => o.value);
  if (!title) return alert('Enter course title');

  const res = await api('/courses', { method: 'POST', body: { title, description: '', category: '', price, videoIds: selected } });
  qs('#course-status').textContent = 'Course created';
  qs('#course-title').value=''; qs('#course-price').value='';
  await loadCourses();
}

async function loadCourses() {
  const data = await api('/courses', { method: 'GET' });
  const list = qs('#courses-list');
  list.innerHTML = '';
  data.forEach(c => {
    const div = document.createElement('div');
    div.className = 'video-card';
    div.innerHTML = `
      <h4>${escapeHtml(c.title)}</h4>
      <p class="muted">By ${escapeHtml(c.instructorName || 'Unknown')} • Price: ${c.price} credits</p>
      <p class="muted">${escapeHtml(c.description || '')}</p>
      <button class="btn enroll" data-id="${c._id}">${c.price>0? 'Enroll':'Free'}</button>
    `;
    list.appendChild(div);
  });
  qsa('.enroll').forEach(b => b.onclick = enrollHandler);
}

async function enrollHandler(e) {
  const id = e.currentTarget.dataset.id;
  try {
    const res = await api(`/courses/${id}/enroll`, { method: 'POST' });
    alert('Enrolled!');
    await loadMe();
  } catch (err) {
    alert(err.message || 'Failed to enroll');
  }
}

async function loadActivity() {
  // show recent activity (from /admin/stats? not implemented) - placeholder
  qs('#activity-list').textContent = 'Recent actions will appear here (uploads, enrollments)';
}

function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }

init();

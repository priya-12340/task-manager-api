
const API = '/api/v1';
let token = window.localStorage.getItem('token');
let currentUser = null;

function showMsg(text, type) {
  const el = document.getElementById('msg');
  el.textContent = text;
  el.className = type || '';
}

function toggleRegister() {
  const el = document.getElementById('registerFields');
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

async function apiCall(path, method = 'GET', body = null, authRequired = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (authRequired && token) headers['Authorization'] = 'Bearer ' + token;

  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function register() {
  try {
    const data = await apiCall('/auth/register', 'POST', {
      name: document.getElementById('regName').value,
      email: document.getElementById('regEmail').value,
      password: document.getElementById('regPassword').value,
      role: document.getElementById('regRole').value,
    }, false);
    handleAuthSuccess(data.data);
  } catch (err) {
    showMsg(err.message, 'error');
  }
}

async function login() {
  try {
    const data = await apiCall('/auth/login', 'POST', {
      email: document.getElementById('loginEmail').value,
      password: document.getElementById('loginPassword').value,
    }, false);
    handleAuthSuccess(data.data);
  } catch (err) {
    showMsg(err.message, 'error');
  }
}

function handleAuthSuccess(userData) {
  token = userData.token;
  currentUser = userData;
  localStorage.setItem('token', token);
  showMsg('Welcome back, ' + userData.name, 'success');
  renderApp();
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  document.getElementById('authSection').style.display = 'block';
  document.getElementById('appSection').style.display = 'none';
}

async function renderApp() {
  document.getElementById('authSection').style.display = 'none';
  document.getElementById('appSection').style.display = 'block';
  document.getElementById('whoAmI').textContent =
    currentUser ? `${currentUser.name} (${currentUser.role})` : '';
  await loadTasks();
}

async function loadTasks() {
  try {
    const data = await apiCall('/tasks');
    const list = document.getElementById('taskList');
    list.innerHTML = '';
    if (data.data.length === 0) {
      list.innerHTML = '<p style="color:#888">No tasks yet.</p>';
      return;
    }
    data.data.forEach((task) => {
      const div = document.createElement('div');
      div.className = 'task';
      div.innerHTML = `
        <div>
          <strong>${task.title}</strong>
          <span class="status-pill">${task.status}</span>
          <div style="font-size:12px;color:#777">${task.description || ''}</div>
        </div>
        <div class="task-actions">
          <button onclick="cycleStatus('${task._id}', '${task.status}')">Next status</button>
          <button class="secondary" onclick="deleteTask('${task._id}')">Delete</button>
        </div>
      `;
      list.appendChild(div);
    });
  } catch (err) {
    showMsg(err.message, 'error');
  }
}

async function createTask() {
  try {
    await apiCall('/tasks', 'POST', {
      title: document.getElementById('taskTitle').value,
      description: document.getElementById('taskDesc').value,
      status: document.getElementById('taskStatus').value,
    });
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDesc').value = '';
    showMsg('Task created', 'success');
    loadTasks();
  } catch (err) {
    showMsg(err.message, 'error');
  }
}

async function cycleStatus(id, current) {
  const order = ['pending', 'in-progress', 'completed'];
  const next = order[(order.indexOf(current) + 1) % order.length];
  try {
    await apiCall('/tasks/' + id, 'PUT', { status: next });
    loadTasks();
  } catch (err) {
    showMsg(err.message, 'error');
  }
}

async function deleteTask(id) {
  try {
    await apiCall('/tasks/' + id, 'DELETE');
    showMsg('Task deleted', 'success');
    loadTasks();
  } catch (err) {
    showMsg(err.message, 'error');
  }
}

// on page load, check if we already have a token saved
(function init() {
  if (token) {
    // we don't have the user's name/role stored, so just fetch /auth/me
    apiCall('/auth/me')
      .then((data) => {
        currentUser = data.data;
        renderApp();
      })
      .catch(() => {
        logout();
      });
  } else {
    document.getElementById('authSection').style.display = 'block';
  }
})();
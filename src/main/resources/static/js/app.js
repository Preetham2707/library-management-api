const API_BASE = '/api/v1';

// App State
const state = {
    token: localStorage.getItem('jwt_token') || null,
    user: JSON.parse(localStorage.getItem('user_info')) || null,
    books: [],
    members: [],
    loans: [],
    myRequests: [],
    myEditRequests: [],
    pendingRequests: [],
    pendingEditRequests: [],
    currentTab: 'dashboard',
    activeLoanFilter: 'all',
    authMode: 'USER_LOGIN'
};

// DOM Initialization
document.addEventListener('DOMContentLoaded', () => {
    initAuthTabs();
    initNavigation();
    initModals();
    initForms();
    initFilters();
    
    if (state.token && state.user) {
        closeModal('authModal');
        setupRoleUI();
        refreshAllData();
    } else {
        openModal('authModal');
    }
});

// Toast Helper
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Role UI Setup
function setupRoleUI() {
    const isAdmin = state.user?.role === 'ROLE_ADMIN';
    const pill = document.getElementById('currentRolePill');
    const navMenu = document.getElementById('navMenu');
    const avatar = document.getElementById('userAvatar');
    const name = document.getElementById('userName');
    const role = document.getElementById('userRole');

    if (avatar) avatar.innerText = state.user.username.charAt(0).toUpperCase();
    if (name) name.innerText = state.user.username;
    if (role) role.innerText = isAdmin ? 'Master Administrator' : 'Library Member';

    if (pill) {
        if (isAdmin) {
            pill.className = 'role-pill admin-pill';
            pill.innerHTML = '<i class="fa-solid fa-user-shield"></i> Master Admin';
        } else {
            pill.className = 'role-pill user-pill';
            pill.innerHTML = '<i class="fa-solid fa-user"></i> Member Portal';
        }
    }

    if (isAdmin) {
        navMenu.innerHTML = `
            <button class="nav-item active" data-tab="dashboard">
                <i class="fa-solid fa-chart-pie"></i> <span>Admin Dashboard</span>
            </button>
            <button class="nav-item" data-tab="books">
                <i class="fa-solid fa-book"></i> <span>Catalog Management</span>
            </button>
            <button class="nav-item" data-tab="members">
                <i class="fa-solid fa-users"></i> <span>Members Directory</span>
            </button>
            <button class="nav-item" data-tab="loans">
                <i class="fa-solid fa-hand-holding-hand"></i> <span>All System Loans</span>
            </button>
            <button class="nav-item" data-tab="admin-inbox">
                <i class="fa-solid fa-inbox"></i> <span>Pending Approvals</span>
            </button>
        `;
    } else {
        navMenu.innerHTML = `
            <button class="nav-item active" data-tab="dashboard">
                <i class="fa-solid fa-chart-pie"></i> <span>My Dashboard</span>
            </button>
            <button class="nav-item" data-tab="books">
                <i class="fa-solid fa-book"></i> <span>Browse Books</span>
            </button>
            <button class="nav-item" data-tab="loans">
                <i class="fa-solid fa-hand-holding"></i> <span>My Loans</span>
            </button>
            <button class="nav-item" data-tab="my-requests">
                <i class="fa-solid fa-paper-plane"></i> <span>My Book Requests</span>
            </button>
        `;
    }

    rebindNavEvents();
    switchTab('dashboard');
}

function resetAppStateAndForms() {
    state.books = [];
    state.members = [];
    state.loans = [];
    state.myRequests = [];
    state.myEditRequests = [];
    state.pendingRequests = [];
    state.pendingEditRequests = [];

    // Clear search inputs
    if (document.getElementById('bookSearchInput')) document.getElementById('bookSearchInput').value = '';
    if (document.getElementById('memberSearchInput')) document.getElementById('memberSearchInput').value = '';

    // Reset forms
    document.getElementById('userLoginForm')?.reset();
    document.getElementById('userSignupForm')?.reset();
    document.getElementById('adminLoginForm')?.reset();
    document.getElementById('requestBookForm')?.reset();
    document.getElementById('requestEditForm')?.reset();
    document.getElementById('addBookForm')?.reset();
}

// Authentication Forms & Tabs
function initAuthTabs() {
    const tabUser = document.getElementById('tabUserAuth');
    const tabAdmin = document.getElementById('tabAdminAuth');
    const userSection = document.getElementById('userAuthSection');
    const adminSection = document.getElementById('adminAuthSection');

    tabUser.addEventListener('click', () => {
        tabUser.classList.add('active');
        tabAdmin.classList.remove('active');
        userSection.classList.remove('d-none');
        adminSection.classList.add('d-none');
    });

    tabAdmin.addEventListener('click', () => {
        tabAdmin.classList.add('active');
        tabUser.classList.remove('active');
        adminSection.classList.remove('d-none');
        userSection.classList.add('d-none');
    });

    const subLogin = document.getElementById('subtabLogin');
    const subSignup = document.getElementById('subtabSignup');
    const loginForm = document.getElementById('userLoginForm');
    const signupForm = document.getElementById('userSignupForm');

    subLogin.addEventListener('click', () => {
        subLogin.classList.add('active');
        subSignup.classList.remove('active');
        loginForm.classList.remove('d-none');
        signupForm.classList.add('d-none');
        state.authMode = 'USER_LOGIN';
    });

    subSignup.addEventListener('click', () => {
        subSignup.classList.add('active');
        subLogin.classList.remove('active');
        signupForm.classList.remove('d-none');
        loginForm.classList.add('d-none');
        state.authMode = 'USER_SIGNUP';
    });

    document.getElementById('switchAccountBtn').addEventListener('click', () => {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_info');
        state.token = null;
        state.user = null;
        resetAppStateAndForms();
        openModal('authModal');
    });
}

function initForms() {
    // User Login
    document.getElementById('userLoginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('userLoginUsername').value;
        const password = document.getElementById('userLoginPassword').value;
        await performLogin(username, password);
    });

    // User Signup
    document.getElementById('userSignupForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('userSignupUsername').value;
        const password = document.getElementById('userSignupPassword').value;
        await performRegister(username, password, 'ROLE_MEMBER');
    });

    // Admin Login
    document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('adminUsername').value;
        const password = document.getElementById('adminPassword').value;
        await performLogin(username, password);
    });

    // Request New Book Form (User)
    document.getElementById('requestBookForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const title = document.getElementById('reqBookTitle').value;
            const author = document.getElementById('reqBookAuthor').value;
            const isbn = document.getElementById('reqBookIsbn').value;
            const copies = parseInt(document.getElementById('reqBookCopies').value);
            const reason = document.getElementById('reqBookReason').value;

            await fetchWithAuth(`${API_BASE}/requests/book`, {
                method: 'POST',
                body: JSON.stringify({ title, author, isbn, requestedCopies: copies, reason })
            });

            showToast(`Submitted request for "${title}" to Admin!`, 'success');
            closeModal('requestBookModal');
            document.getElementById('requestBookForm').reset();
            refreshAllData();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // Request Book Edit Form (User - Optional Fields)
    document.getElementById('requestEditForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const bookId = parseInt(document.getElementById('editReqBookId').value);
            const proposedTitle = document.getElementById('editReqProposedTitle').value;
            const proposedAuthor = document.getElementById('editReqProposedAuthor').value;
            const proposedIsbn = document.getElementById('editReqProposedIsbn').value;
            const copiesVal = document.getElementById('editReqProposedCopies').value;
            const proposedCopies = copiesVal ? parseInt(copiesVal) : null;
            const reason = document.getElementById('editReqReason').value;

            await fetchWithAuth(`${API_BASE}/requests/edit`, {
                method: 'POST',
                body: JSON.stringify({ bookId, proposedTitle, proposedAuthor, proposedIsbn, proposedCopies, reason })
            });

            showToast(`Submitted book edit request to Admin!`, 'success');
            closeModal('requestEditModal');
            document.getElementById('requestEditForm').reset();
            refreshAllData();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // Direct Add Book (Admin)
    document.getElementById('addBookForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const title = document.getElementById('bookTitleInput').value;
            const author = document.getElementById('bookAuthorInput').value;
            const isbn = document.getElementById('bookIsbnInput').value;
            const copies = parseInt(document.getElementById('bookCopiesInput').value);

            await fetchWithAuth(`${API_BASE}/books`, {
                method: 'POST',
                body: JSON.stringify({ title, author, isbn, totalCopies: copies, availableCopies: copies })
            });

            showToast(`Directly added "${title}" to catalog!`, 'success');
            closeModal('addBookModal');
            document.getElementById('addBookForm').reset();
            refreshAllData();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });
}

async function performLogin(username, password) {
    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (!res.ok) throw new Error('Invalid credentials');
        const data = await res.json();
        
        state.token = data.token;
        state.user = { username: data.username, role: data.role, memberId: data.memberId };

        localStorage.setItem('jwt_token', data.token);
        localStorage.setItem('user_info', JSON.stringify(state.user));

        resetAppStateAndForms();
        closeModal('authModal');
        showToast(`Logged in as ${data.username}`, 'success');
        setupRoleUI();
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function performRegister(username, password, role) {
    try {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, role })
        });

        if (!res.ok) throw new Error('Registration failed');
        const data = await res.json();
        
        state.token = data.token;
        state.user = { username: data.username, role: data.role, memberId: data.memberId };

        localStorage.setItem('jwt_token', data.token);
        localStorage.setItem('user_info', JSON.stringify(state.user));

        resetAppStateAndForms();
        closeModal('authModal');
        showToast(`Account created! Welcome, ${data.username}!`, 'success');
        setupRoleUI();
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// Navigation Events
function rebindNavEvents() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.getAttribute('data-tab');
            switchTab(tab);
        });
    });
}

function initNavigation() {
    document.getElementById('refreshDataBtn').addEventListener('click', refreshAllData);
    document.getElementById('viewAllLoansBtn')?.addEventListener('click', () => switchTab('loans'));
    document.getElementById('userRequestNewBookBtn')?.addEventListener('click', () => openModal('requestBookModal'));
}

function switchTab(tabId) {
    state.currentTab = tabId;
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.querySelector(`.nav-item[data-tab="${tabId}"]`)?.classList.add('active');

    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`tab-${tabId}`)?.classList.add('active');

    const isAdmin = state.user?.role === 'ROLE_ADMIN';
    const headerBtn = document.getElementById('headerActionBtn');

    if (isAdmin) {
        headerBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Book Directly';
        headerBtn.onclick = () => openModal('addBookModal');
    } else {
        headerBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Request New Book';
        headerBtn.onclick = () => openModal('requestBookModal');
    }

    const titleMap = {
        dashboard: { title: isAdmin ? 'Master Admin Dashboard' : 'My Personal Dashboard', sub: isAdmin ? 'System analytics, catalog operations, and user approvals' : 'Your active loans and library status' },
        books: { title: 'Books Catalog', sub: 'Explore available books and request additions/edits' },
        members: { title: 'Members Directory', sub: 'Manage registered user accounts and library members' },
        loans: { title: isAdmin ? 'All System Loans' : 'My Borrowing History', sub: isAdmin ? 'Monitor all user loans across the system' : 'View your active loans and return books' },
        'my-requests': { title: 'My Book Requests', sub: 'Status of book addition and edit requests sent to Admin' },
        'admin-inbox': { title: 'Pending Approval Inbox', sub: 'Review and approve/reject user book addition and edit requests' }
    };

    if (titleMap[tabId]) {
        document.getElementById('activeTabTitle').innerText = titleMap[tabId].title;
        document.getElementById('activeTabSubtitle').innerText = titleMap[tabId].sub;
    }
}

// Data Fetching
async function fetchWithAuth(url, options = {}) {
    const headers = options.headers || {};
    if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }
    headers['Content-Type'] = 'application/json';

    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
        openModal('authModal');
        throw new Error('Authentication required');
    }
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(errorData.message || 'API Error');
    }
    return res.status === 204 ? true : res.json();
}

async function refreshAllData() {
    const isAdmin = state.user?.role === 'ROLE_ADMIN';
    await loadBooks().catch(err => console.error(err));

    if (isAdmin) {
        await loadMembers().catch(err => console.error(err));
        await loadAllSystemLoans().catch(err => console.error(err));
        await loadPendingRequests().catch(err => console.error(err));
    } else {
        await loadMyLoans().catch(err => console.error(err));
        await loadMyRequests().catch(err => console.error(err));
    }

    renderDashboard();
}

async function loadBooks() {
    const books = await fetchWithAuth(`${API_BASE}/books`);
    state.books = books;
    renderBooks();
}

async function loadMembers() {
    const members = await fetchWithAuth(`${API_BASE}/members`);
    state.members = members;
    renderMembers();
}

async function loadMyLoans() {
    const loans = await fetchWithAuth(`${API_BASE}/loans/my-loans`);
    state.loans = loans;
    renderLoans();
}

async function loadAllSystemLoans() {
    const loans = await fetchWithAuth(`${API_BASE}/loans`);
    state.loans = loans;
    renderLoans();
}

async function loadMyRequests() {
    const reqs = await fetchWithAuth(`${API_BASE}/requests/my-requests`).catch(() => []);
    const editReqs = await fetchWithAuth(`${API_BASE}/requests/my-edit-requests`).catch(() => []);
    state.myRequests = reqs;
    state.myEditRequests = editReqs;
    renderMyRequests();
}

async function loadPendingRequests() {
    const reqs = await fetchWithAuth(`${API_BASE}/requests/pending-books`).catch(() => []);
    const editReqs = await fetchWithAuth(`${API_BASE}/requests/pending-edits`).catch(() => []);
    state.pendingRequests = reqs;
    state.pendingEditRequests = editReqs;
    renderPendingInbox();
}

// Rendering
function renderDashboard() {
    const isAdmin = state.user?.role === 'ROLE_ADMIN';
    const grid = document.getElementById('statsGrid');
    const shortcuts = document.getElementById('quickActionButtons');

    if (isAdmin) {
        const totalPending = state.pendingRequests.length + state.pendingEditRequests.length;
        grid.innerHTML = `
            <div class="stat-card">
                <div class="stat-icon bg-indigo"><i class="fa-solid fa-book-open"></i></div>
                <div class="stat-details">
                    <h3>Total Books</h3>
                    <div class="stat-value">${state.books.length}</div>
                    <span class="stat-sub">Catalog volume</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon bg-emerald"><i class="fa-solid fa-users"></i></div>
                <div class="stat-details">
                    <h3>Registered Members</h3>
                    <div class="stat-value">${state.members.length}</div>
                    <span class="stat-sub">Total user accounts</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon bg-purple"><i class="fa-solid fa-hand-holding-hand"></i></div>
                <div class="stat-details">
                    <h3>Active System Loans</h3>
                    <div class="stat-value">${state.loans.filter(l => l.status === 'BORROWED').length}</div>
                    <span class="stat-sub">Currently out</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon bg-rose"><i class="fa-solid fa-inbox"></i></div>
                <div class="stat-details">
                    <h3>Pending Approvals</h3>
                    <div class="stat-value">${totalPending}</div>
                    <span class="stat-sub">Book & edit requests</span>
                </div>
            </div>
        `;

        shortcuts.innerHTML = `
            <button class="action-tile" onclick="openModal('addBookModal')">
                <i class="fa-solid fa-book-medical"></i> <span>Add New Book</span>
            </button>
            <button class="action-tile" onclick="switchTab('admin-inbox')">
                <i class="fa-solid fa-inbox"></i> <span>Review Requests</span>
            </button>
            <button class="action-tile" onclick="switchTab('loans')">
                <i class="fa-solid fa-hand-holding"></i> <span>All Loans</span>
            </button>
            <button class="action-tile" onclick="switchTab('members')">
                <i class="fa-solid fa-users"></i> <span>Members</span>
            </button>
        `;
    } else {
        const activeLoans = state.loans.filter(l => l.status === 'BORROWED').length;
        const overdueLoans = state.loans.filter(l => l.status === 'OVERDUE' || (l.status === 'BORROWED' && new Date(l.dueDate) < new Date())).length;
        const pendingReqs = state.myRequests.filter(r => r.status === 'PENDING').length + state.myEditRequests.filter(r => r.status === 'PENDING').length;

        grid.innerHTML = `
            <div class="stat-card">
                <div class="stat-icon bg-indigo"><i class="fa-solid fa-book"></i></div>
                <div class="stat-details">
                    <h3>My Active Loans</h3>
                    <div class="stat-value">${activeLoans}</div>
                    <span class="stat-sub">Books in your possession</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon bg-rose"><i class="fa-solid fa-clock-rotate-left"></i></div>
                <div class="stat-details">
                    <h3>Overdue Loans</h3>
                    <div class="stat-value">${overdueLoans}</div>
                    <span class="stat-sub">Immediate return needed</span>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon bg-purple"><i class="fa-solid fa-paper-plane"></i></div>
                <div class="stat-details">
                    <h3>My Pending Requests</h3>
                    <div class="stat-value">${pendingReqs}</div>
                    <span class="stat-sub">Awaiting admin review</span>
                </div>
            </div>
        `;

        shortcuts.innerHTML = `
            <button class="action-tile" onclick="switchTab('books')">
                <i class="fa-solid fa-magnifying-glass"></i> <span>Browse Books</span>
            </button>
            <button class="action-tile" onclick="openModal('requestBookModal')">
                <i class="fa-solid fa-plus"></i> <span>Request New Book</span>
            </button>
            <button class="action-tile" onclick="switchTab('loans')">
                <i class="fa-solid fa-hand-holding"></i> <span>My Loans</span>
            </button>
            <button class="action-tile" onclick="switchTab('my-requests')">
                <i class="fa-solid fa-paper-plane"></i> <span>My Requests</span>
            </button>
        `;
    }

    // Render Recent Loans Table
    const tbody = document.getElementById('recentLoansTableBody');
    if (state.loans.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center">No loan records found</td></tr>`;
        return;
    }

    tbody.innerHTML = state.loans.slice(0, 5).map(loan => `
        <tr>
            <td>#${loan.id}</td>
            <td>Book #${loan.bookId}</td>
            <td>${loan.borrowDate}</td>
            <td>${loan.dueDate}</td>
            <td>${getStatusBadge(loan)}</td>
            <td>
                ${loan.status !== 'RETURNED' ? `
                    <button class="btn btn-primary btn-sm" onclick="returnBook(${loan.id})">Return</button>
                ` : '<span class="text-muted">Completed</span>'}
            </td>
        </tr>
    `).join('');
}

function renderBooks() {
    const tbody = document.getElementById('booksTableBody');
    const filterText = document.getElementById('bookSearchInput')?.value.toLowerCase() || '';
    const isAdmin = state.user?.role === 'ROLE_ADMIN';

    const filtered = state.books.filter(b => 
        b.title.toLowerCase().includes(filterText) ||
        b.author.toLowerCase().includes(filterText) ||
        b.isbn.toLowerCase().includes(filterText)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center">No books match search</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(b => `
        <tr>
            <td>#${b.id}</td>
            <td><strong>${b.title}</strong></td>
            <td>${b.author}</td>
            <td><code>${b.isbn}</code></td>
            <td>${b.totalCopies}</td>
            <td>${b.availableCopies}</td>
            <td>
                ${b.availableCopies > 0 
                    ? '<span class="badge badge-success">Available</span>' 
                    : '<span class="badge badge-danger">Out of Stock</span>'}
            </td>
            <td>
                ${!isAdmin ? `
                    <button class="btn btn-primary btn-sm" onclick="borrowForSelf(${b.id})" ${b.availableCopies <= 0 ? 'disabled' : ''}>
                        <i class="fa-solid fa-hand-holding"></i> Borrow for Myself
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="openRequestEditModal(${b.id}, '${escapeHtml(b.title)}')">
                        <i class="fa-solid fa-pen"></i> Request Change
                    </button>
                ` : `
                    <button class="btn btn-danger btn-sm" onclick="deleteBook(${b.id})">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                `}
            </td>
        </tr>
    `).join('');
}

function renderMembers() {
    const tbody = document.getElementById('membersTableBody');
    const filterText = document.getElementById('memberSearchInput')?.value.toLowerCase() || '';

    const filtered = state.members.filter(m => 
        m.name.toLowerCase().includes(filterText) ||
        m.email.toLowerCase().includes(filterText)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">No members found</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(m => `
        <tr>
            <td>#${m.id}</td>
            <td><strong>${m.name}</strong></td>
            <td>${m.email}</td>
            <td>${m.membershipDate}</td>
            <td><span class="badge badge-info">Active Member</span></td>
        </tr>
    `).join('');
}

function renderLoans() {
    const tbody = document.getElementById('allLoansTableBody');
    let filtered = state.loans;

    if (state.activeLoanFilter !== 'all') {
        filtered = state.loans.filter(l => l.status === state.activeLoanFilter);
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center">No loans matching filter</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(l => `
        <tr>
            <td>#${l.id}</td>
            <td>Book #${l.bookId}</td>
            <td>Member #${l.memberId}</td>
            <td>${l.borrowDate}</td>
            <td>${l.dueDate}</td>
            <td>${l.returnDate || '-'}</td>
            <td>${getStatusBadge(l)}</td>
            <td>
                ${l.status !== 'RETURNED' ? `
                    <button class="btn btn-primary btn-sm" onclick="returnBook(${l.id})">
                        <i class="fa-solid fa-rotate-left"></i> Return Book
                    </button>
                ` : '<span class="text-muted">Completed</span>'}
            </td>
        </tr>
    `).join('');
}

function renderMyRequests() {
    const tbody = document.getElementById('myRequestsTableBody');
    const allUserReqs = [
        ...state.myRequests.map(r => ({ ...r, reqType: 'New Addition', details: `Copies: ${r.requestedCopies}` })),
        ...state.myEditRequests.map(r => ({ ...r, reqType: 'Edit Change', title: `Target Book #${r.bookId}`, details: r.proposedTitle || r.proposedAuthor || 'Edit Details' }))
    ];

    if (allUserReqs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center">You have not submitted any book requests</td></tr>`;
        return;
    }

    tbody.innerHTML = allUserReqs.map(r => `
        <tr>
            <td>#${r.id}</td>
            <td><span class="badge badge-info">${r.reqType}</span></td>
            <td><strong>${r.title || 'Book Change Request'}</strong></td>
            <td>${r.author || '-'}</td>
            <td><small>${r.details}</small></td>
            <td>${r.createdAt ? r.createdAt.substring(0, 10) : '-'}</td>
            <td>${getRequestStatusBadge(r.status)}</td>
            <td><small>${r.adminNote || 'Awaiting review'}</small></td>
        </tr>
    `).join('');
}

function renderPendingInbox() {
    // 1. Pending Book Addition Requests
    const tbodyBooks = document.getElementById('pendingRequestsTableBody');
    if (state.pendingRequests.length === 0) {
        tbodyBooks.innerHTML = `<tr><td colspan="8" class="text-center">No pending book addition requests</td></tr>`;
    } else {
        tbodyBooks.innerHTML = state.pendingRequests.map(r => `
            <tr>
                <td>#${r.id}</td>
                <td><strong>${r.username}</strong></td>
                <td><strong>${r.title}</strong></td>
                <td>${r.author}</td>
                <td><code>${r.isbn}</code></td>
                <td>${r.requestedCopies}</td>
                <td><small>${r.reason || 'No note provided'}</small></td>
                <td>
                    <div class="gap-1">
                        <button class="btn btn-success btn-sm" onclick="approveBookRequest(${r.id})">
                            <i class="fa-solid fa-check"></i> Approve
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="rejectBookRequest(${r.id})">
                            <i class="fa-solid fa-xmark"></i> Reject
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // 2. Pending Book Edit Requests
    const tbodyEdits = document.getElementById('pendingEditsTableBody');
    if (state.pendingEditRequests.length === 0) {
        tbodyEdits.innerHTML = `<tr><td colspan="8" class="text-center">No pending book edit requests</td></tr>`;
    } else {
        tbodyEdits.innerHTML = state.pendingEditRequests.map(r => `
            <tr>
                <td>#${r.id}</td>
                <td>Book #${r.bookId}</td>
                <td><strong>${r.username}</strong></td>
                <td>${r.proposedTitle || '<em class="text-muted">Unchanged</em>'}</td>
                <td>${r.proposedAuthor || '<em class="text-muted">Unchanged</em>'}</td>
                <td>${r.proposedCopies || '<em class="text-muted">Unchanged</em>'}</td>
                <td><small>${r.reason || 'No reason'}</small></td>
                <td>
                    <div class="gap-1">
                        <button class="btn btn-success btn-sm" onclick="approveEditRequest(${r.id})">
                            <i class="fa-solid fa-check"></i> Approve Edit
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="rejectEditRequest(${r.id})">
                            <i class="fa-solid fa-xmark"></i> Reject
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }
}

function getStatusBadge(loan) {
    if (loan.status === 'RETURNED') return '<span class="badge badge-success">Returned</span>';
    if (loan.status === 'OVERDUE' || new Date(loan.dueDate) < new Date()) return '<span class="badge badge-danger">Overdue</span>';
    return '<span class="badge badge-warning">Borrowed</span>';
}

function getRequestStatusBadge(status) {
    if (status === 'APPROVED') return '<span class="badge badge-success">APPROVED</span>';
    if (status === 'REJECTED') return '<span class="badge badge-danger">REJECTED</span>';
    return '<span class="badge badge-warning">PENDING</span>';
}

// Actions
window.borrowForSelf = async (bookId) => {
    try {
        const loan = await fetchWithAuth(`${API_BASE}/loans/borrow-self?bookId=${bookId}`, { method: 'POST' });
        showToast(`Successfully borrowed book! Loan #${loan.id} created.`, 'success');
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
};

window.returnBook = async (loanId) => {
    try {
        await fetchWithAuth(`${API_BASE}/loans/${loanId}/return`, { method: 'POST' });
        showToast(`Returned book for Loan #${loanId}!`, 'success');
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
};

window.openRequestEditModal = (bookId, title) => {
    document.getElementById('editReqBookId').value = bookId;
    document.getElementById('editReqTargetTitle').value = title;
    document.getElementById('editReqProposedTitle').value = '';
    document.getElementById('editReqProposedAuthor').value = '';
    document.getElementById('editReqProposedIsbn').value = '';
    document.getElementById('editReqProposedCopies').value = '';
    document.getElementById('editReqReason').value = '';
    openModal('requestEditModal');
};

window.approveBookRequest = async (requestId) => {
    try {
        await fetchWithAuth(`${API_BASE}/requests/books/${requestId}/approve`, {
            method: 'POST',
            body: JSON.stringify({ adminNote: 'Approved by Admin' })
        });
        showToast(`Approved Request #${requestId}! Book added to catalog.`, 'success');
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
};

window.rejectBookRequest = async (requestId) => {
    try {
        await fetchWithAuth(`${API_BASE}/requests/books/${requestId}/reject`, {
            method: 'POST',
            body: JSON.stringify({ adminNote: 'Declined by Admin' })
        });
        showToast(`Rejected Request #${requestId}.`, 'error');
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
};

window.approveEditRequest = async (requestId) => {
    try {
        await fetchWithAuth(`${API_BASE}/requests/edits/${requestId}/approve`, {
            method: 'POST',
            body: JSON.stringify({ adminNote: 'Edit request approved and applied to catalog' })
        });
        showToast(`Approved Edit Request #${requestId}! Book updated in catalog.`, 'success');
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
};

window.rejectEditRequest = async (requestId) => {
    try {
        await fetchWithAuth(`${API_BASE}/requests/edits/${requestId}/reject`, {
            method: 'POST',
            body: JSON.stringify({ adminNote: 'Edit request declined by Admin' })
        });
        showToast(`Rejected Edit Request #${requestId}.`, 'error');
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
};

window.deleteBook = async (bookId) => {
    if (!confirm('Are you sure you want to delete this book from the catalog?')) return;
    try {
        await fetchWithAuth(`${API_BASE}/books/${bookId}`, { method: 'DELETE' });
        showToast(`Deleted book #${bookId} from catalog.`, 'success');
        refreshAllData();
    } catch (err) {
        showToast(err.message, 'error');
    }
};

function initFilters() {
    document.getElementById('bookSearchInput')?.addEventListener('input', renderBooks);
    document.getElementById('memberSearchInput')?.addEventListener('input', renderMembers);

    document.querySelectorAll('.btn-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.activeLoanFilter = btn.getAttribute('data-filter');
            renderLoans();
        });
    });
}

function initModals() {
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(btn.getAttribute('data-close'));
        });
    });
}

function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }
function escapeHtml(str) { return str.replace(/'/g, "\\'"); }

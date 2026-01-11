/**
 * SRIR - Stores Receiving & Invoice Register
 * Main Application JavaScript
 * Offline-first with IndexedDB storage
 */

// ===============================================
// Database Configuration
// ===============================================
const DB_NAME = 'SRIR_Database';
const DB_VERSION = 1;

const STORES = {
    SRAS: 'sras',
    INVOICES: 'invoices',
    SUPPLIERS: 'suppliers',
    PROGRAMMES: 'programmes',
    CURRENCIES: 'currencies',
    SETTINGS: 'settings'
};

let db = null;

// ===============================================
// Database Initialization
// ===============================================
async function initDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error('Failed to open database:', request.error);
            reject(request.error);
        };

        request.onsuccess = () => {
            db = request.result;
            console.log('Database opened successfully');
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            // SRAs Store
            if (!database.objectStoreNames.contains(STORES.SRAS)) {
                const sraStore = database.createObjectStore(STORES.SRAS, { keyPath: 'id', autoIncrement: true });
                sraStore.createIndex('refId', 'refId', { unique: true });
                sraStore.createIndex('supplier', 'supplier', { unique: false });
                sraStore.createIndex('programme', 'programme', { unique: false });
                sraStore.createIndex('dateReceived', 'dateReceived', { unique: false });
            }

            // Invoices Store
            if (!database.objectStoreNames.contains(STORES.INVOICES)) {
                const invoiceStore = database.createObjectStore(STORES.INVOICES, { keyPath: 'id', autoIncrement: true });
                invoiceStore.createIndex('refId', 'refId', { unique: true });
                invoiceStore.createIndex('sraId', 'sraId', { unique: false });
                invoiceStore.createIndex('invoiceNumber', 'invoiceNumber', { unique: false });
                invoiceStore.createIndex('status', 'status', { unique: false });
            }

            // Suppliers Store
            if (!database.objectStoreNames.contains(STORES.SUPPLIERS)) {
                database.createObjectStore(STORES.SUPPLIERS, { keyPath: 'id', autoIncrement: true });
            }

            // Programmes Store
            if (!database.objectStoreNames.contains(STORES.PROGRAMMES)) {
                database.createObjectStore(STORES.PROGRAMMES, { keyPath: 'id', autoIncrement: true });
            }

            // Currencies Store
            if (!database.objectStoreNames.contains(STORES.CURRENCIES)) {
                database.createObjectStore(STORES.CURRENCIES, { keyPath: 'id', autoIncrement: true });
            }

            // Settings Store
            if (!database.objectStoreNames.contains(STORES.SETTINGS)) {
                database.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
            }

            console.log('Database schema created/upgraded');
        };
    });
}

// ===============================================
// Generic Database Operations
// ===============================================
async function dbAdd(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.add(data);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function dbUpdate(storeName, data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.put(data);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function dbDelete(storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

async function dbGetAll(storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function dbGet(storeName, id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function dbCount(storeName) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.count();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// ===============================================
// Reference ID Generation
// ===============================================
async function generateRefId(type) {
    const year = new Date().getFullYear();
    const storeName = type === 'SRA' ? STORES.SRAS : STORES.INVOICES;

    // Get all records from this year
    const allRecords = await dbGetAll(storeName);
    const thisYearRecords = allRecords.filter(r => r.refId && r.refId.includes(`-${year}-`));

    const nextNum = thisYearRecords.length + 1;
    const paddedNum = String(nextNum).padStart(4, '0');

    return `${type}-${year}-${paddedNum}`;
}

// ===============================================
// App State & UI
// ===============================================
const state = {
    currentTab: 'dashboard',
    currentEntryType: 'sra',
    theme: 'light',
    editingRecord: null
};

// ===============================================
// Theme Management
// ===============================================
function initTheme() {
    const savedTheme = localStorage.getItem('srir-theme') || 'light';
    setTheme(savedTheme);
}

function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('srir-theme', theme);
}

function toggleTheme() {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

// ===============================================
// Navigation
// ===============================================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.dataset.tab;
            switchTab(tab);
        });
    });
}

function switchTab(tabName) {
    state.currentTab = tabName;

    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.tab === tabName);
    });

    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `tab-${tabName}`);
    });

    // Refresh tab content
    if (tabName === 'dashboard') {
        refreshDashboard();
    } else if (tabName === 'register') {
        refreshRegister();
    } else if (tabName === 'new-entry') {
        refreshEntryForms();
    } else if (tabName === 'settings') {
        refreshSettings();
    }
}

// ===============================================
// Entry Type Selector
// ===============================================
function initEntryTypeSelector() {
    const buttons = document.querySelectorAll('.entry-type-btn');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            switchEntryType(type);
        });
    });
}

function switchEntryType(type) {
    state.currentEntryType = type;

    document.querySelectorAll('.entry-type-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.type === type);
    });

    document.querySelectorAll('.entry-form').forEach(form => {
        form.classList.toggle('active', form.id === `${type}-form`);
    });
}

// ===============================================
// Form Handling
// ===============================================
function initForms() {
    // SRA Form
    const sraForm = document.getElementById('sra-form');
    sraForm.addEventListener('submit', handleSRASubmit);
    sraForm.addEventListener('reset', () => {
        document.getElementById('sra-doc-preview').innerHTML = '';
    });

    // Invoice Form
    const invoiceForm = document.getElementById('invoice-form');
    invoiceForm.addEventListener('submit', handleInvoiceSubmit);
    invoiceForm.addEventListener('reset', () => {
        document.getElementById('invoice-doc-preview').innerHTML = '';
    });

    // File upload previews
    initFileUploads();

    // Quick add buttons
    initQuickAddButtons();

    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('sra-date').value = today;
    document.getElementById('invoice-date').value = today;
}

function initFileUploads() {
    const sraDoc = document.getElementById('sra-document');
    const invoiceDoc = document.getElementById('invoice-document');

    sraDoc.addEventListener('change', (e) => handleFilePreview(e, 'sra-doc-preview'));
    invoiceDoc.addEventListener('change', (e) => handleFilePreview(e, 'invoice-doc-preview'));
}

function handleFilePreview(event, previewId) {
    const file = event.target.files[0];
    const preview = document.getElementById(previewId);

    if (!file) {
        preview.innerHTML = '';
        return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
        if (file.type.startsWith('image/')) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        } else {
            preview.innerHTML = `
                <div class="file-preview-name">
                    <span>📄</span>
                    <span>${file.name}</span>
                </div>
            `;
        }
    };

    reader.readAsDataURL(file);
}

async function handleSRASubmit(event) {
    event.preventDefault();

    const form = event.target;

    // Get form data
    const sraData = {
        refId: await generateRefId('SRA'),
        dateReceived: document.getElementById('sra-date').value,
        supplier: document.getElementById('sra-supplier').value,
        poNumber: document.getElementById('sra-po').value || null,
        programme: document.getElementById('sra-programme').value,
        expectedDeliveryDate: document.getElementById('sra-expected-date').value || null,
        coldChain: document.getElementById('sra-cold-chain').checked,
        notes: document.getElementById('sra-notes').value || null,
        document: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    // Handle file upload
    const fileInput = document.getElementById('sra-document');
    if (fileInput.files[0]) {
        sraData.document = await fileToBase64(fileInput.files[0]);
        sraData.documentName = fileInput.files[0].name;
        sraData.documentType = fileInput.files[0].type;
    }

    try {
        await dbAdd(STORES.SRAS, sraData);
        showToast('SRA saved successfully!', 'success');
        form.reset();
        document.getElementById('sra-doc-preview').innerHTML = '';
        document.getElementById('sra-date').value = new Date().toISOString().split('T')[0];
        refreshDashboard();
    } catch (error) {
        console.error('Error saving SRA:', error);
        showToast('Failed to save SRA. Please try again.', 'error');
    }
}

async function handleInvoiceSubmit(event) {
    event.preventDefault();

    const form = event.target;

    // Get form data
    const invoiceData = {
        refId: await generateRefId('INV'),
        sraId: parseInt(document.getElementById('invoice-sra').value),
        invoiceNumber: document.getElementById('invoice-number').value,
        invoiceDate: document.getElementById('invoice-date').value,
        amount: parseFloat(document.getElementById('invoice-amount').value),
        currency: document.getElementById('invoice-currency').value,
        status: document.getElementById('invoice-status').value,
        qtyExpected: parseInt(document.getElementById('invoice-qty-expected').value) || null,
        qtyReceived: parseInt(document.getElementById('invoice-qty-received').value) || null,
        notes: document.getElementById('invoice-notes').value || null,
        document: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    // Handle file upload
    const fileInput = document.getElementById('invoice-document');
    if (fileInput.files[0]) {
        invoiceData.document = await fileToBase64(fileInput.files[0]);
        invoiceData.documentName = fileInput.files[0].name;
        invoiceData.documentType = fileInput.files[0].type;
    }

    try {
        await dbAdd(STORES.INVOICES, invoiceData);
        showToast('Invoice saved successfully!', 'success');
        form.reset();
        document.getElementById('invoice-doc-preview').innerHTML = '';
        document.getElementById('invoice-date').value = new Date().toISOString().split('T')[0];
        refreshDashboard();
        refreshEntryForms();
    } catch (error) {
        console.error('Error saving invoice:', error);
        showToast('Failed to save invoice. Please try again.', 'error');
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ===============================================
// Quick Add (Suppliers, Programmes, Currencies)
// ===============================================
let quickAddType = null;

function initQuickAddButtons() {
    document.querySelectorAll('.add-new-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.add;
            openQuickAddModal(type);
        });
    });

    document.getElementById('quick-add-close').addEventListener('click', closeQuickAddModal);
    document.getElementById('quick-add-cancel').addEventListener('click', closeQuickAddModal);
    document.getElementById('quick-add-save').addEventListener('click', handleQuickAddSave);

    // Enter key in quick add input
    document.getElementById('quick-add-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleQuickAddSave();
        }
    });
}

function openQuickAddModal(type) {
    quickAddType = type;
    const modal = document.getElementById('quick-add-modal');
    const title = document.getElementById('quick-add-title');
    const input = document.getElementById('quick-add-input');

    title.textContent = `Add New ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    input.value = '';
    input.placeholder = `Enter ${type} name...`;

    modal.classList.add('active');
    input.focus();
}

function closeQuickAddModal() {
    document.getElementById('quick-add-modal').classList.remove('active');
    quickAddType = null;
}

async function handleQuickAddSave() {
    const input = document.getElementById('quick-add-input');
    const value = input.value.trim();

    if (!value) {
        showToast('Please enter a name', 'warning');
        return;
    }

    let storeName;
    switch (quickAddType) {
        case 'supplier':
            storeName = STORES.SUPPLIERS;
            break;
        case 'programme':
            storeName = STORES.PROGRAMMES;
            break;
        case 'currency':
            storeName = STORES.CURRENCIES;
            break;
        default:
            return;
    }

    try {
        await dbAdd(storeName, { name: value });
        showToast(`${quickAddType} added successfully!`, 'success');
        closeQuickAddModal();
        await refreshDropdowns();

        // Select the newly added item
        if (quickAddType === 'supplier') {
            const select = document.getElementById('sra-supplier');
            select.value = value;
        } else if (quickAddType === 'programme') {
            const select = document.getElementById('sra-programme');
            select.value = value;
        }
    } catch (error) {
        console.error('Error adding item:', error);
        showToast('Failed to add. Please try again.', 'error');
    }
}

// ===============================================
// Dropdown Refresh
// ===============================================
async function refreshDropdowns() {
    // Suppliers
    const suppliers = await dbGetAll(STORES.SUPPLIERS);
    const supplierSelects = ['sra-supplier'];
    supplierSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            const currentValue = select.value;
            select.innerHTML = '<option value="">Select supplier...</option>';
            suppliers.forEach(s => {
                select.innerHTML += `<option value="${s.name}">${s.name}</option>`;
            });
            select.value = currentValue;
        }
    });

    // Programmes
    const programmes = await dbGetAll(STORES.PROGRAMMES);
    const programmeSelects = ['sra-programme', 'filter-programme'];
    programmeSelects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            const currentValue = select.value;
            if (selectId === 'filter-programme') {
                select.innerHTML = '<option value="all">All Programmes</option>';
            } else {
                select.innerHTML = '<option value="">Select programme...</option>';
            }
            programmes.forEach(p => {
                select.innerHTML += `<option value="${p.name}">${p.name}</option>`;
            });
            select.value = currentValue;
        }
    });

    // Currencies
    const currencies = await dbGetAll(STORES.CURRENCIES);
    const currencySelect = document.getElementById('invoice-currency');
    if (currencySelect) {
        const currentValue = currencySelect.value;
        currencySelect.innerHTML = '<option value="">Select...</option>';
        currencies.forEach(c => {
            currencySelect.innerHTML += `<option value="${c.name}">${c.name}</option>`;
        });
        currencySelect.value = currentValue;
    }

    // SRAs for invoice linking
    const sras = await dbGetAll(STORES.SRAS);
    const sraSelect = document.getElementById('invoice-sra');
    if (sraSelect) {
        sraSelect.innerHTML = '<option value="">Select SRA...</option>';
        sras.sort((a, b) => new Date(b.dateReceived) - new Date(a.dateReceived));
        sras.forEach(s => {
            sraSelect.innerHTML += `<option value="${s.id}">${s.refId} - ${s.supplier} (${s.dateReceived})</option>`;
        });
    }
}

// ===============================================
// Dashboard
// ===============================================
async function refreshDashboard() {
    const sras = await dbGetAll(STORES.SRAS);
    const invoices = await dbGetAll(STORES.INVOICES);

    // Update stats
    document.getElementById('stat-total-sras').textContent = sras.length;
    document.getElementById('stat-total-invoices').textContent = invoices.length;
    document.getElementById('stat-pending').textContent = invoices.filter(i => i.status === 'pending').length;
    document.getElementById('stat-partial').textContent = invoices.filter(i => i.status === 'partial').length;

    // Recent activity
    const recentContainer = document.getElementById('recent-activity');
    const allRecords = [
        ...sras.map(s => ({ ...s, type: 'sra' })),
        ...invoices.map(i => ({ ...i, type: 'invoice' }))
    ]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);

    if (allRecords.length === 0) {
        recentContainer.innerHTML = '<p class="empty-state">No recent activity. Start by adding an SRA!</p>';
    } else {
        recentContainer.innerHTML = allRecords.map(record => `
            <div class="activity-item">
                <span class="activity-icon">${record.type === 'sra' ? '📄' : '💰'}</span>
                <span class="activity-text">
                    <strong>${record.refId}</strong> - ${record.type === 'sra' ? record.supplier : `Invoice #${record.invoiceNumber}`}
                </span>
                <span class="activity-time">${formatRelativeTime(record.createdAt)}</span>
            </div>
        `).join('');
    }

    // Programme stats
    const programmeContainer = document.getElementById('programme-stats');
    const programmeCounts = {};
    sras.forEach(s => {
        programmeCounts[s.programme] = (programmeCounts[s.programme] || 0) + 1;
    });

    const programmeEntries = Object.entries(programmeCounts).sort((a, b) => b[1] - a[1]);
    const maxCount = Math.max(...Object.values(programmeCounts), 1);

    if (programmeEntries.length === 0) {
        programmeContainer.innerHTML = '<p class="empty-state">No data yet. Add programmes in Settings.</p>';
    } else {
        programmeContainer.innerHTML = programmeEntries.map(([name, count]) => `
            <div class="programme-bar">
                <span class="programme-name">${name}</span>
                <div class="programme-bar-track">
                    <div class="programme-bar-fill" style="width: ${(count / maxCount) * 100}%"></div>
                </div>
                <span class="programme-count">${count}</span>
            </div>
        `).join('');
    }
}

function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
}

// ===============================================
// Register
// ===============================================
async function refreshRegister() {
    const sras = await dbGetAll(STORES.SRAS);
    const invoices = await dbGetAll(STORES.INVOICES);

    // Combine and add type
    let records = [
        ...sras.map(s => ({ ...s, type: 'sra', status: '-' })),
        ...invoices.map(i => ({ ...i, type: 'invoice' }))
    ];

    // Apply filters
    const searchTerm = document.getElementById('register-search').value.toLowerCase();
    const typeFilter = document.getElementById('filter-type').value;
    const statusFilter = document.getElementById('filter-status').value;
    const programmeFilter = document.getElementById('filter-programme').value;

    records = records.filter(r => {
        // Search
        if (searchTerm) {
            const searchable = `${r.refId} ${r.supplier || ''} ${r.invoiceNumber || ''} ${r.poNumber || ''} ${r.programme || ''}`.toLowerCase();
            if (!searchable.includes(searchTerm)) return false;
        }

        // Type filter
        if (typeFilter !== 'all' && r.type !== typeFilter) return false;

        // Status filter
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;

        // Programme filter (need to get programme from SRA for invoices)
        if (programmeFilter !== 'all') {
            if (r.type === 'sra' && r.programme !== programmeFilter) return false;
            if (r.type === 'invoice') {
                const linkedSra = sras.find(s => s.id === r.sraId);
                if (!linkedSra || linkedSra.programme !== programmeFilter) return false;
            }
        }

        return true;
    });

    // Sort by date (newest first)
    records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Render table
    const tbody = document.getElementById('register-body');

    if (records.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-row">
                <td colspan="7">
                    <p class="empty-state">No records found.</p>
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = records.map(r => {
            const date = r.type === 'sra' ? r.dateReceived : r.invoiceDate;
            const supplier = r.type === 'sra' ? r.supplier : (sras.find(s => s.id === r.sraId)?.supplier || '-');
            const programme = r.type === 'sra' ? r.programme : (sras.find(s => s.id === r.sraId)?.programme || '-');

            return `
                <tr data-id="${r.id}" data-type="${r.type}">
                    <td><strong>${r.refId}</strong></td>
                    <td>
                        <span class="type-badge type-${r.type}">
                            ${r.type === 'sra' ? '📄 SRA' : '💰 Invoice'}
                        </span>
                    </td>
                    <td>${date}</td>
                    <td>${supplier}</td>
                    <td>${programme}</td>
                    <td>
                        ${r.type === 'invoice' ? `<span class="status-badge status-${r.status}">${r.status}</span>` : '-'}
                    </td>
                    <td>
                        <button class="action-btn" onclick="viewRecord('${r.type}', ${r.id})">View</button>
                    </td>
                </tr>
            `;
        }).join('');
    }
}

function initRegisterFilters() {
    document.getElementById('register-search').addEventListener('input', debounce(refreshRegister, 300));
    document.getElementById('filter-type').addEventListener('change', refreshRegister);
    document.getElementById('filter-status').addEventListener('change', refreshRegister);
    document.getElementById('filter-programme').addEventListener('change', refreshRegister);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===============================================
// Detail Modal
// ===============================================
async function viewRecord(type, id) {
    const storeName = type === 'sra' ? STORES.SRAS : STORES.INVOICES;
    const record = await dbGet(storeName, id);

    if (!record) {
        showToast('Record not found', 'error');
        return;
    }

    state.editingRecord = { type, id, record };

    const modal = document.getElementById('detail-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');

    title.textContent = `${record.refId} Details`;

    if (type === 'sra') {
        body.innerHTML = `
            <div class="detail-grid">
                <div class="detail-row">
                    <span class="detail-label">Reference ID</span>
                    <span class="detail-value">${record.refId}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Date Received</span>
                    <span class="detail-value">${record.dateReceived}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Supplier</span>
                    <span class="detail-value">${record.supplier}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">PO Number</span>
                    <span class="detail-value">${record.poNumber || '-'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Programme</span>
                    <span class="detail-value">${record.programme}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Expected Delivery</span>
                    <span class="detail-value">${record.expectedDeliveryDate || '-'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Cold Chain</span>
                    <span class="detail-value">${record.coldChain ? '❄️ Yes' : 'No'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Notes</span>
                    <span class="detail-value">${record.notes || '-'}</span>
                </div>
                ${record.document ? `
                    <div class="detail-document">
                        <strong>Attached Document</strong>
                        ${record.documentType?.startsWith('image/')
                    ? `<img src="${record.document}" alt="${record.documentName}">`
                    : `<div class="file-preview-name"><span>📄</span><span>${record.documentName}</span></div>`
                }
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        const linkedSra = await dbGet(STORES.SRAS, record.sraId);

        body.innerHTML = `
            <div class="detail-grid">
                <div class="detail-row">
                    <span class="detail-label">Reference ID</span>
                    <span class="detail-value">${record.refId}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Linked SRA</span>
                    <span class="detail-value">${linkedSra?.refId || '-'} (${linkedSra?.supplier || '-'})</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Invoice Number</span>
                    <span class="detail-value">${record.invoiceNumber}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Invoice Date</span>
                    <span class="detail-value">${record.invoiceDate}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Amount</span>
                    <span class="detail-value">${record.currency} ${record.amount.toLocaleString()}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Status</span>
                    <span class="detail-value"><span class="status-badge status-${record.status}">${record.status}</span></span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Qty Expected</span>
                    <span class="detail-value">${record.qtyExpected || '-'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Qty Received</span>
                    <span class="detail-value">${record.qtyReceived || '-'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Delivery Notes</span>
                    <span class="detail-value">${record.notes || '-'}</span>
                </div>
                ${record.document ? `
                    <div class="detail-document">
                        <strong>Attached Document</strong>
                        ${record.documentType?.startsWith('image/')
                    ? `<img src="${record.document}" alt="${record.documentName}">`
                    : `<div class="file-preview-name"><span>📄</span><span>${record.documentName}</span></div>`
                }
                    </div>
                ` : ''}
            </div>
        `;
    }

    modal.classList.add('active');
}

function initDetailModal() {
    document.getElementById('modal-close').addEventListener('click', closeDetailModal);
    document.getElementById('modal-delete').addEventListener('click', handleDeleteRecord);
    document.getElementById('modal-print').addEventListener('click', handlePrintRecord);

    // Close on backdrop click
    document.getElementById('detail-modal').addEventListener('click', (e) => {
        if (e.target.id === 'detail-modal') {
            closeDetailModal();
        }
    });
}

function closeDetailModal() {
    document.getElementById('detail-modal').classList.remove('active');
    state.editingRecord = null;
}

async function handleDeleteRecord() {
    if (!state.editingRecord) return;

    const { type, id } = state.editingRecord;

    if (!confirm('Are you sure you want to delete this record? This cannot be undone.')) {
        return;
    }

    try {
        const storeName = type === 'sra' ? STORES.SRAS : STORES.INVOICES;
        await dbDelete(storeName, id);
        showToast('Record deleted successfully', 'success');
        closeDetailModal();
        refreshRegister();
        refreshDashboard();
    } catch (error) {
        console.error('Error deleting record:', error);
        showToast('Failed to delete record', 'error');
    }
}

function handlePrintRecord() {
    window.print();
}

// ===============================================
// Settings
// ===============================================
async function refreshSettings() {
    // Suppliers
    const suppliers = await dbGetAll(STORES.SUPPLIERS);
    const suppliersList = document.getElementById('suppliers-list');
    suppliersList.innerHTML = suppliers.map(s => `
        <span class="settings-tag">
            ${s.name}
            <button class="settings-tag-remove" onclick="removeSettingsItem('${STORES.SUPPLIERS}', ${s.id})">×</button>
        </span>
    `).join('') || '<p class="empty-state" style="padding: 0;">No suppliers added yet.</p>';

    // Programmes
    const programmes = await dbGetAll(STORES.PROGRAMMES);
    const programmesList = document.getElementById('programmes-list');
    programmesList.innerHTML = programmes.map(p => `
        <span class="settings-tag">
            ${p.name}
            <button class="settings-tag-remove" onclick="removeSettingsItem('${STORES.PROGRAMMES}', ${p.id})">×</button>
        </span>
    `).join('') || '<p class="empty-state" style="padding: 0;">No programmes added yet.</p>';

    // Currencies
    const currencies = await dbGetAll(STORES.CURRENCIES);
    const currenciesList = document.getElementById('currencies-list');
    currenciesList.innerHTML = currencies.map(c => `
        <span class="settings-tag">
            ${c.name}
            <button class="settings-tag-remove" onclick="removeSettingsItem('${STORES.CURRENCIES}', ${c.id})">×</button>
        </span>
    `).join('') || '<p class="empty-state" style="padding: 0;">No currencies added yet.</p>';
}

async function removeSettingsItem(storeName, id) {
    if (!confirm('Are you sure you want to remove this item?')) return;

    try {
        await dbDelete(storeName, id);
        showToast('Item removed', 'success');
        refreshSettings();
        refreshDropdowns();
    } catch (error) {
        console.error('Error removing item:', error);
        showToast('Failed to remove item', 'error');
    }
}

function initSettingsButtons() {
    // Add supplier
    document.getElementById('add-supplier-btn').addEventListener('click', async () => {
        const input = document.getElementById('new-supplier');
        const value = input.value.trim();
        if (!value) return;

        try {
            await dbAdd(STORES.SUPPLIERS, { name: value });
            input.value = '';
            showToast('Supplier added', 'success');
            refreshSettings();
            refreshDropdowns();
        } catch (error) {
            showToast('Failed to add supplier', 'error');
        }
    });

    // Add programme
    document.getElementById('add-programme-btn').addEventListener('click', async () => {
        const input = document.getElementById('new-programme');
        const value = input.value.trim();
        if (!value) return;

        try {
            await dbAdd(STORES.PROGRAMMES, { name: value });
            input.value = '';
            showToast('Programme added', 'success');
            refreshSettings();
            refreshDropdowns();
        } catch (error) {
            showToast('Failed to add programme', 'error');
        }
    });

    // Add currency
    document.getElementById('add-currency-btn').addEventListener('click', async () => {
        const input = document.getElementById('new-currency');
        const value = input.value.trim().toUpperCase();
        if (!value) return;

        try {
            await dbAdd(STORES.CURRENCIES, { name: value });
            input.value = '';
            showToast('Currency added', 'success');
            refreshSettings();
            refreshDropdowns();
        } catch (error) {
            showToast('Failed to add currency', 'error');
        }
    });

    // Enter key handlers
    ['new-supplier', 'new-programme', 'new-currency'].forEach(id => {
        document.getElementById(id).addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById(`add-${id.replace('new-', '')}-btn`).click();
            }
        });
    });
}

// ===============================================
// Data Export/Import
// ===============================================
function initDataManagement() {
    // Export JSON
    document.getElementById('export-json-btn').addEventListener('click', exportToJSON);

    // Export CSV
    document.getElementById('export-csv-btn').addEventListener('click', exportToCSV);

    // Import JSON
    document.getElementById('import-json').addEventListener('change', importFromJSON);

    // Import CSV (Google Sheet)
    document.getElementById('import-csv').addEventListener('change', importFromCSV);
}

async function exportToJSON() {
    try {
        const data = {
            exportDate: new Date().toISOString(),
            version: '1.0',
            sras: await dbGetAll(STORES.SRAS),
            invoices: await dbGetAll(STORES.INVOICES),
            suppliers: await dbGetAll(STORES.SUPPLIERS),
            programmes: await dbGetAll(STORES.PROGRAMMES),
            currencies: await dbGetAll(STORES.CURRENCIES)
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        downloadBlob(blob, `SRIR_Backup_${formatDate(new Date())}.json`);
        showToast('Backup exported successfully!', 'success');
    } catch (error) {
        console.error('Export error:', error);
        showToast('Failed to export backup', 'error');
    }
}

async function exportToCSV() {
    try {
        const sras = await dbGetAll(STORES.SRAS);
        const invoices = await dbGetAll(STORES.INVOICES);

        // SRAs CSV
        let sraCSV = 'Ref ID,Date Received,Supplier,PO Number,Programme,Expected Delivery,Cold Chain,Notes,Created At\n';
        sras.forEach(s => {
            sraCSV += `"${s.refId}","${s.dateReceived}","${s.supplier}","${s.poNumber || ''}","${s.programme}","${s.expectedDeliveryDate || ''}","${s.coldChain ? 'Yes' : 'No'}","${(s.notes || '').replace(/"/g, '""')}","${s.createdAt}"\n`;
        });

        // Invoices CSV
        let invCSV = 'Ref ID,SRA ID,Invoice Number,Invoice Date,Amount,Currency,Status,Qty Expected,Qty Received,Notes,Created At\n';
        invoices.forEach(i => {
            const linkedSra = sras.find(s => s.id === i.sraId);
            invCSV += `"${i.refId}","${linkedSra?.refId || ''}","${i.invoiceNumber}","${i.invoiceDate}","${i.amount}","${i.currency}","${i.status}","${i.qtyExpected || ''}","${i.qtyReceived || ''}","${(i.notes || '').replace(/"/g, '""')}","${i.createdAt}"\n`;
        });

        const blob = new Blob([sraCSV + '\n\n' + invCSV], { type: 'text/csv' });
        downloadBlob(blob, `SRIR_Export_${formatDate(new Date())}.csv`);
        showToast('CSV exported successfully!', 'success');
    } catch (error) {
        console.error('Export error:', error);
        showToast('Failed to export CSV', 'error');
    }
}

async function importFromJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (!data.sras || !data.invoices) {
            throw new Error('Invalid backup format');
        }

        if (!confirm(`This will import ${data.sras.length} SRAs and ${data.invoices.length} invoices. Existing data will be preserved. Continue?`)) {
            return;
        }

        // Import data
        for (const supplier of (data.suppliers || [])) {
            delete supplier.id;
            await dbAdd(STORES.SUPPLIERS, supplier).catch(() => { });
        }

        for (const programme of (data.programmes || [])) {
            delete programme.id;
            await dbAdd(STORES.PROGRAMMES, programme).catch(() => { });
        }

        for (const currency of (data.currencies || [])) {
            delete currency.id;
            await dbAdd(STORES.CURRENCIES, currency).catch(() => { });
        }

        for (const sra of data.sras) {
            delete sra.id;
            await dbAdd(STORES.SRAS, sra).catch(() => { });
        }

        for (const invoice of data.invoices) {
            delete invoice.id;
            await dbAdd(STORES.INVOICES, invoice).catch(() => { });
        }

        showToast('Backup imported successfully!', 'success');
        refreshDashboard();
        refreshSettings();
        refreshDropdowns();
    } catch (error) {
        console.error('Import error:', error);
        showToast('Failed to import backup. Check file format.', 'error');
    }

    event.target.value = '';
}

async function importFromCSV(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const text = await file.text();
        const lines = text.split('\n').filter(l => l.trim());

        if (lines.length < 2) {
            throw new Error('CSV file is empty or invalid');
        }

        // Parse header
        const header = parseCSVLine(lines[0]);

        // Detect if this is SRA or Invoice data based on headers
        const isSRA = header.some(h => h.toLowerCase().includes('supplier') || h.toLowerCase().includes('cold chain'));
        const isInvoice = header.some(h => h.toLowerCase().includes('invoice') && h.toLowerCase().includes('number'));

        if (!isSRA && !isInvoice) {
            throw new Error('Unable to detect data type from CSV headers');
        }

        let importCount = 0;

        for (let i = 1; i < lines.length; i++) {
            const values = parseCSVLine(lines[i]);
            if (values.length < header.length) continue;

            const row = {};
            header.forEach((h, idx) => {
                row[h.toLowerCase().replace(/\s+/g, '_')] = values[idx];
            });

            if (isSRA) {
                const sraData = {
                    refId: row.ref_id || await generateRefId('SRA'),
                    dateReceived: row.date_received || row.date || new Date().toISOString().split('T')[0],
                    supplier: row.supplier || row.supplier_name || 'Unknown',
                    poNumber: row.po_number || row.po || null,
                    programme: row.programme || row.program || 'General',
                    expectedDeliveryDate: row.expected_delivery || row.expected_delivery_date || null,
                    coldChain: row.cold_chain?.toLowerCase() === 'yes' || false,
                    notes: row.notes || null,
                    document: null,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                // Add supplier/programme if not exists
                const suppliers = await dbGetAll(STORES.SUPPLIERS);
                if (!suppliers.find(s => s.name === sraData.supplier)) {
                    await dbAdd(STORES.SUPPLIERS, { name: sraData.supplier });
                }

                const programmes = await dbGetAll(STORES.PROGRAMMES);
                if (!programmes.find(p => p.name === sraData.programme)) {
                    await dbAdd(STORES.PROGRAMMES, { name: sraData.programme });
                }

                await dbAdd(STORES.SRAS, sraData);
                importCount++;
            }
        }

        showToast(`Imported ${importCount} records from Google Sheet!`, 'success');
        refreshDashboard();
        refreshRegister();
        refreshSettings();
        refreshDropdowns();
    } catch (error) {
        console.error('Import error:', error);
        showToast('Failed to import CSV. Check file format.', 'error');
    }

    event.target.value = '';
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }

    result.push(current.trim());
    return result;
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function formatDate(date) {
    return date.toISOString().split('T')[0];
}

// ===============================================
// Entry Forms Refresh
// ===============================================
async function refreshEntryForms() {
    await refreshDropdowns();
}

// ===============================================
// Toast Notifications
// ===============================================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close">×</button>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });

    container.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

// ===============================================
// Import Report Parsing
// ===============================================
function initImportReportHandlers() {
    const parseBtn = document.getElementById('parse-report-btn');
    const saveBtn = document.getElementById('save-import-btn');
    const clearBtn = document.getElementById('clear-import-btn');

    if (parseBtn) {
        parseBtn.addEventListener('click', parseReceivingReport);
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', saveImportedReport);
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', clearImportForm);
    }
}

function parseReceivingReport() {
    const text = document.getElementById('import-text').value;

    if (!text.trim()) {
        showToast('Please paste a receiving report first', 'warning');
        return;
    }

    // Extract data using regex patterns
    const patterns = {
        date: /\*?Date:?\*?\s*(\d{4}-\d{2}-\d{2}|\d{2}[\/\-]\d{2}[\/\-]\d{4})/i,
        supplier: /\*?Supplier:?\*?\s*(.+?)(?:\n|$)/i,
        sra: /\*?(?:SRA|Waybill|Ref):?\*?\s*(.+?)(?:\n|$)/i,
        po: /\*?(?:PO|PO Number):?\*?\s*(.+?)(?:\n|$)/i,
        programme: /\*?Programme:?\*?\s*(.+?)(?:\n|$)/i,
        coldChain: /cold\s*chain/i,
        qtyExpected: /\*?(?:Expected|Qty Expected):?\*?\s*(\d+)/i,
        qtyReceived: /\*?(?:Received|Qty Received):?\*?\s*(\d+)/i,
        status: /(Full Receipt|Partial Delivery|Discrepancy|Pending)/i,
        officer: /\*?(?:Officer|Receiving Officer):?\*?\s*(.+?)(?:\n|$)/i,
        notes: /\*?Notes:?\*?\s*(.+?)(?:\n━|$)/is
    };

    const extracted = {};

    // Extract date and convert format
    const dateMatch = text.match(patterns.date);
    if (dateMatch) {
        let dateStr = dateMatch[1];
        // Try to parse and convert to YYYY-MM-DD
        if (dateStr.includes('/')) {
            const parts = dateStr.split('/');
            if (parts.length === 3) {
                // Assume DD/MM/YYYY or MM/DD/YYYY
                dateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
            }
        }
        extracted.date = dateStr;
    }

    // Extract other fields
    const supplierMatch = text.match(patterns.supplier);
    extracted.supplier = supplierMatch ? supplierMatch[1].trim() : '';

    const sraMatch = text.match(patterns.sra);
    extracted.sra = sraMatch ? sraMatch[1].trim() : '';

    const poMatch = text.match(patterns.po);
    extracted.po = poMatch ? poMatch[1].trim().replace(/N\/A/i, '') : '';

    const programmeMatch = text.match(patterns.programme);
    extracted.programme = programmeMatch ? programmeMatch[1].trim() : '';

    extracted.coldChain = patterns.coldChain.test(text);

    const qtyExpMatch = text.match(patterns.qtyExpected);
    extracted.qtyExpected = qtyExpMatch ? parseInt(qtyExpMatch[1]) : '';

    const qtyRecMatch = text.match(patterns.qtyReceived);
    extracted.qtyReceived = qtyRecMatch ? parseInt(qtyRecMatch[1]) : '';

    const statusMatch = text.match(patterns.status);
    if (statusMatch) {
        const statusMap = {
            'full receipt': 'received',
            'partial delivery': 'partial',
            'discrepancy': 'discrepancy',
            'pending': 'pending'
        };
        extracted.status = statusMap[statusMatch[1].toLowerCase()] || 'pending';
    } else {
        extracted.status = 'pending';
    }

    const officerMatch = text.match(patterns.officer);
    extracted.officer = officerMatch ? officerMatch[1].trim() : '';

    const notesMatch = text.match(patterns.notes);
    extracted.notes = notesMatch ? notesMatch[1].trim() : '';

    // Populate the preview form
    document.getElementById('parsed-date').value = extracted.date || new Date().toISOString().split('T')[0];
    document.getElementById('parsed-supplier').value = extracted.supplier;
    document.getElementById('parsed-sra').value = extracted.sra;
    document.getElementById('parsed-po').value = extracted.po;
    document.getElementById('parsed-programme').value = extracted.programme;
    document.getElementById('parsed-coldchain').value = extracted.coldChain ? 'true' : 'false';
    document.getElementById('parsed-qty-expected').value = extracted.qtyExpected;
    document.getElementById('parsed-qty-received').value = extracted.qtyReceived;
    document.getElementById('parsed-status').value = extracted.status;
    document.getElementById('parsed-officer').value = extracted.officer;
    document.getElementById('parsed-notes').value = extracted.notes;

    // Show preview
    document.getElementById('parsed-preview').style.display = 'block';
    showToast('Report parsed! Review the data and click Save.', 'success');
}

async function saveImportedReport() {
    const supplier = document.getElementById('parsed-supplier').value;
    const programme = document.getElementById('parsed-programme').value;
    const dateReceived = document.getElementById('parsed-date').value;

    if (!supplier || !programme || !dateReceived) {
        showToast('Supplier, Programme, and Date are required', 'warning');
        return;
    }

    // Ensure supplier and programme exist in settings
    const suppliers = await dbGetAll(STORES.SUPPLIERS);
    if (!suppliers.find(s => s.name === supplier)) {
        await dbAdd(STORES.SUPPLIERS, { name: supplier });
    }

    const programmes = await dbGetAll(STORES.PROGRAMMES);
    if (!programmes.find(p => p.name === programme)) {
        await dbAdd(STORES.PROGRAMMES, { name: programme });
    }

    // Create SRA record
    const sraData = {
        refId: await generateRefId('SRA'),
        dateReceived: dateReceived,
        supplier: supplier,
        poNumber: document.getElementById('parsed-po').value || null,
        programme: programme,
        expectedDeliveryDate: null,
        coldChain: document.getElementById('parsed-coldchain').value === 'true',
        notes: `Imported from receiving report.\nOriginal SRA/Waybill: ${document.getElementById('parsed-sra').value || 'N/A'}\nReceiving Officer: ${document.getElementById('parsed-officer').value || 'N/A'}\nQty Expected: ${document.getElementById('parsed-qty-expected').value || 'N/A'}\nQty Received: ${document.getElementById('parsed-qty-received').value || 'N/A'}\nStatus: ${document.getElementById('parsed-status').value}\n\n${document.getElementById('parsed-notes').value || ''}`,
        document: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    try {
        await dbAdd(STORES.SRAS, sraData);
        showToast(`SRA ${sraData.refId} created successfully!`, 'success');
        clearImportForm();
        await refreshDropdowns();
        await refreshDashboard();
    } catch (error) {
        console.error('Error saving imported SRA:', error);
        showToast('Failed to save. Please try again.', 'error');
    }
}

function clearImportForm() {
    document.getElementById('import-text').value = '';
    document.getElementById('parsed-preview').style.display = 'none';
    document.getElementById('parsed-date').value = '';
    document.getElementById('parsed-supplier').value = '';
    document.getElementById('parsed-sra').value = '';
    document.getElementById('parsed-po').value = '';
    document.getElementById('parsed-programme').value = '';
    document.getElementById('parsed-coldchain').value = 'false';
    document.getElementById('parsed-qty-expected').value = '';
    document.getElementById('parsed-qty-received').value = '';
    document.getElementById('parsed-status').value = 'pending';
    document.getElementById('parsed-officer').value = '';
    document.getElementById('parsed-notes').value = '';
}

// ===============================================
// App Initialization
// ===============================================
async function initApp() {
    try {
        // Initialize database
        await initDatabase();

        // Initialize theme
        initTheme();

        // Initialize navigation
        initNavigation();

        // Initialize entry type selector
        initEntryTypeSelector();

        // Initialize forms
        initForms();

        // Initialize register filters
        initRegisterFilters();

        // Initialize detail modal
        initDetailModal();

        // Initialize settings buttons
        initSettingsButtons();

        // Initialize data management
        initDataManagement();

        // Initialize import report handlers
        initImportReportHandlers();

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

        // Initial data load
        await refreshDropdowns();
        await refreshDashboard();

        console.log('SRIR App initialized successfully');
    } catch (error) {
        console.error('Failed to initialize app:', error);
        showToast('Failed to initialize application. Please refresh the page.', 'error');
    }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);

// Make functions available globally for onclick handlers
window.viewRecord = viewRecord;
window.removeSettingsItem = removeSettingsItem;

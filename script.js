// Mock Backend using LocalStorage
let db = {
    users: JSON.parse(localStorage.getItem('users')) || {},
    feedbacks: JSON.parse(localStorage.getItem('feedbacks')) || [],
    appointments: JSON.parse(localStorage.getItem('appointments')) || [],
    testResults: JSON.parse(localStorage.getItem('testResults')) || [],
    shopDetails: JSON.parse(localStorage.getItem('shopDetails')) || {
        name: 'Sri Sri Gold Testing Shop',
        address: 'Opposite cloth complex, Kadapa main road, Mydukur.',
        contact: '7893552706, 9701758114',
        timings: '9:00 AM to 8:00 PM'
    }
};

function saveDb() {
    localStorage.setItem('users', JSON.stringify(db.users));
    localStorage.setItem('feedbacks', JSON.stringify(db.feedbacks));
    localStorage.setItem('appointments', JSON.stringify(db.appointments));
    localStorage.setItem('testResults', JSON.stringify(db.testResults));
    localStorage.setItem('shopDetails', JSON.stringify(db.shopDetails));
}

// Authentication
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const message = document.getElementById('message');

    if (username === 'Bhanuchand' && password === 'Prataap') {
        localStorage.setItem('currentUser', 'owner');
        window.location.href = 'dashboard.html';
    } else if (db.users[username] && db.users[username] === password) {
        localStorage.setItem('currentUser', username);
        window.location.href = 'welcome.html';
    } else {
        message.textContent = 'Invalid credentials!';
        message.classList.remove('hidden');
    }
});

// Sign Up
document.getElementById('signupBtn')?.addEventListener('click', function() {
    const username = prompt('Enter your name (username):');
    if (!username) return;
    if (username === 'Bhanuchand' || db.users[username]) {
        alert('Username already exists or is reserved.');
        return;
    }
    const password = prompt('Enter a password:');
    if (username && password) {
        db.users[username] = password;
        saveDb();
        alert('Sign up successful! Please login.');
    }
});

// Forgot Password
document.getElementById('forgotBtn')?.addEventListener('click', function() {
    const username = prompt('Enter your username to reset password:');
    if (db.users[username]) {
        const newPassword = prompt('Enter your new password:');
        if (newPassword) {
            db.users[username] = newPassword;
            saveDb();
            alert('Password reset successfully!');
        }
    } else {
        alert('Username not found.');
    }
});

// Render Shop Info
function renderShopInfo() {
    const elements = ['displayAddress', 'displayContact', 'displayTimings', 'displayName'];
    elements.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            let key = id.replace('display', '').toLowerCase();
            el.textContent = db.shopDetails[key];
        }
    });
}
renderShopInfo();

// Welcome Page
if (window.location.pathname.endsWith('welcome.html')) {
    const user = localStorage.getItem('currentUser');
    if (!user || user === 'owner') {
        window.location.href = 'index.html';
    } else {
        document.getElementById('userName').textContent = user;
    }
}

// Dashboard Page (Owner)
if (window.location.pathname.endsWith('dashboard.html')) {
    if (localStorage.getItem('currentUser') !== 'owner') {
        window.location.href = 'index.html';
    }
    
    // Stats
    document.getElementById('totalUsers').textContent = Object.keys(db.users).length;
    // Mock active logins as a random subset of users or at least 1 (the owner)
    document.getElementById('activeLogins').textContent = Math.floor(Object.keys(db.users).length / 2) + 1;
    
    // Test Results Management
    document.getElementById('addResultForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const customer = document.getElementById('resultCustomer').value.trim();
        const date = document.getElementById('resultDate').value;
        const purity = document.getElementById('resultPurity').value;
        const weight = document.getElementById('resultWeight').value;
        const remarks = document.getElementById('resultRemarks').value;
        
        db.testResults.push({
            customer,
            date,
            purity,
            weight,
            remarks,
            addedAt: new Date().toISOString()
        });
        saveDb();
        alert(`Test result added successfully!`);
        this.reset();
        renderResultsTable();
    });

    function renderResultsTable() {
        const tbody = document.getElementById('resultsTableBody');
        if (!tbody) return;
        tbody.innerHTML = '';
        db.testResults.forEach(r => {
            const tr = document.createElement('tr');
            tr.className = "border-b border-gray-200 hover:bg-gray-50";
            tr.innerHTML = `
                <td class="py-3 px-4">${r.customer}</td>
                <td class="py-3 px-4">${r.date}</td>
                <td class="py-3 px-4">${r.purity}</td>
                <td class="py-3 px-4">${r.weight}</td>
            `;
            tbody.appendChild(tr);
        });
    }
    renderResultsTable();

    // Inbox: Appointments
    const aList = document.getElementById('appointmentItems');
    if(aList) {
        aList.innerHTML = '';
        if (db.appointments.length === 0) {
            aList.innerHTML = '<li class="text-gray-500 italic">No appointments booked.</li>';
        }
        db.appointments.forEach(a => {
            const li = document.createElement('li');
            li.className = "p-4 bg-white rounded shadow border-l-4 border-gold-500 mb-3";
            li.innerHTML = `<strong>${a.user}</strong> - ${a.date} at ${a.time} <br><span class="text-sm text-gray-600">Service: ${a.service}</span>`;
            aList.appendChild(li);
        });
    }

    // Inbox: Feedback
    const fList = document.getElementById('feedbackItems');
    if(fList) {
        fList.innerHTML = '';
        if (db.feedbacks.length === 0) {
            fList.innerHTML = '<li class="text-gray-500 italic">No feedback received.</li>';
        }
        db.feedbacks.forEach(f => {
            const li = document.createElement('li');
            li.className = "p-4 bg-white rounded shadow border-l-4 border-gold-500 mb-3";
            li.innerHTML = `<strong>${f.user}</strong> <span class="text-xs text-gray-500">(${f.date})</span><br><p class="mt-1">${f.text}</p>`;
            fList.appendChild(li);
        });
    }

    // CMS: Edit Shop Details
    document.getElementById('editAddress').value = db.shopDetails.address;
    document.getElementById('editContact').value = db.shopDetails.contact;
    document.getElementById('editTimings').value = db.shopDetails.timings;

    document.getElementById('editDetailsForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        db.shopDetails.address = document.getElementById('editAddress').value;
        db.shopDetails.contact = document.getElementById('editContact').value;
        db.shopDetails.timings = document.getElementById('editTimings').value;
        saveDb();
        alert('Shop details updated successfully!');
        renderShopInfo();
    });

    // QR Code
    const qrContainer = document.getElementById('qrCodeContainer');
    if (qrContainer) {
        const url = window.location.origin + window.location.pathname.replace('dashboard.html', 'index.html');
        qrContainer.innerHTML = `
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(url)}" alt="QR Code" class="mx-auto rounded shadow-sm mb-4">
            <p class="text-sm text-gray-600">Share this link: <br><a href="${url}" target="_blank" class="text-gold-600 hover:underline break-all">${url}</a></p>
        `;
    }
}

// Results Page (Customer)
if (window.location.pathname.endsWith('results.html')) {
    const user = localStorage.getItem('currentUser');
    if (!user || user === 'owner') window.location.href = 'index.html';
    
    // Search
    document.getElementById('searchForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const sn = document.getElementById('searchSn').value.trim();
        const resultDiv = document.getElementById('searchResultDiv');
        
        const results = db.testResults.filter(r => r.customer.toLowerCase() === sn.toLowerCase());
        if (results.length > 0) {
            resultDiv.innerHTML = `
                <div class="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg space-y-4">
                    <h3 class="font-bold border-b border-green-200 pb-2 mb-2">Results Found for ${sn}</h3>
                    ${results.map(result => `
                        <div class="border-b border-green-200 pb-4 last:border-0 last:pb-0">
                            <p><strong>Date:</strong> ${result.date}</p>
                            <p><strong>Purity:</strong> ${result.purity}</p>
                            <p><strong>Weight:</strong> ${result.weight}</p>
                            <p><strong>Remarks:</strong> ${result.remarks}</p>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            resultDiv.innerHTML = `<div class="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg">No results found for Customer Username: ${sn}</div>`;
        }
        resultDiv.classList.remove('hidden');
    });

    // History
    const historyContainer = document.getElementById('historyContainer');
    if (historyContainer) {
        const myResults = db.testResults.filter(r => r.customer === user);
        if (myResults.length === 0) {
            historyContainer.innerHTML = '<p class="text-gray-500">No previous test results found.</p>';
        } else {
            myResults.forEach(r => {
                const div = document.createElement('div');
                div.className = "bg-white p-4 rounded-lg shadow border border-gray-100 mb-4";
                div.innerHTML = `
                    <div class="flex justify-between items-center mb-2">
                        <span class="font-bold text-gold-600">${r.customer}</span>
                        <span class="text-sm text-gray-500">${r.date}</span>
                    </div>
                    <p><strong>Purity:</strong> ${r.purity}</p>
                    <p><strong>Weight:</strong> ${r.weight}</p>
                    <p><strong>Remarks:</strong> ${r.remarks}</p>
                `;
                historyContainer.appendChild(div);
            });
        }
    }
}

// Appointment Booking
document.getElementById('appointmentForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const date = document.getElementById('apptDate').value;
    const time = document.getElementById('apptTime').value;
    const service = document.getElementById('serviceType').value;
    const user = localStorage.getItem('currentUser');

    db.appointments.push({ user, date, time, service, bookedAt: new Date().toLocaleString() });
    saveDb();
    alert('Appointment booked successfully!');
    window.location.href = 'welcome.html';
});

// Feedback Form
document.getElementById('feedbackForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const feedbackText = document.getElementById('feedbackText').value.trim();
    const user = localStorage.getItem('currentUser');
    db.feedbacks.push({ user, text: feedbackText, date: new Date().toLocaleDateString() });
    saveDb();
    alert('Thank you for your feedback!');
    window.location.href = 'welcome.html';
});

// Logout
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

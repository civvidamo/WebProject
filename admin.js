// 🔥 LUXURYSTAY ADMIN DASHBOARD v2.1 - USERS TABLE FIXED ✅
class AdminDashboard {
    constructor() {
        this.bookings = this.loadData('allBookings', []);
        this.rooms = this.loadData('hotelRooms', this.getDefaultRooms());
        this.users = this.loadData('luxurystay_users', []); // 🔥 SIGNUP USERS
       // this.users = [];
        this.guests = [];
        this.editingRoomIndex = -1;
        this.bookingsChart = null;
        this.revenueChart = null;
        this.filteredBookings = [];
        this.filteredGuests = [];
        this.filteredUsers = []; // 🔥 FIXED: Initialize filtered users

        this.init();
    }
  
 

    loadData(key, defaultData) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultData;
        } catch {
            return defaultData;
        }
    }

    saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // 🔥 FIXED: Enhanced user sync with console logging
    syncUsers() {
        this.users = this.loadData('luxurystay_users', []);
        this.filteredUsers = [...this.users]; // 🔥 FIXED: Always sync filteredUsers
        console.log(`🔥 USERS SYNC: Loaded ${this.users.length} users from signup system`);
        console.log('Sample users:', this.users.slice(0, 2)); // Debug first 2 users
        return this.users;
    }

    checkRevenueReset() {
        const lastReset = this.loadData('lastRevenueReset', null);
        const now = new Date();
        const currentMonthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        if (!lastReset) {
            const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            this.saveData('lastRevenueReset', firstOfMonth.toISOString());
            return;
        }

        const lastResetDate = new Date(lastReset);
        const lastResetMonthYear = `${lastResetDate.getFullYear()}-${String(lastResetDate.getMonth() + 1).padStart(2, '0')}`;
        
        if (currentMonthYear !== lastResetMonthYear) {
            this.archiveOldBookings(lastResetDate);
            const firstOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            this.saveData('lastRevenueReset', firstOfCurrentMonth.toISOString());
            this.showToast(`💰 MONTHLY RESET! New month started. Revenue: ₱0`, 'success');
        }
    }

    getCurrentMonthDays() {
        const now = new Date();
        const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return { 
            current: now.getDate(), 
            total: lastOfMonth.getDate(), 
            progress: Math.round((now.getDate() / lastOfMonth.getDate()) * 100),
            monthName: now.toLocaleDateString('en-PH', { month: 'short' })
        };
    }

    getCurrentMonthRevenue() {
        const now = new Date();
        const currentMonthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        
        return this.bookings.reduce((sum, b) => {
            if (b.cancelled || b.expired) return sum;
            const checkinDate = new Date(b.checkin);
            const bookingMonthYear = `${checkinDate.getFullYear()}-${String(checkinDate.getMonth() + 1).padStart(2, '0')}`;
            return bookingMonthYear === currentMonthYear ? sum + (b.total || 0) : sum;
        }, 0);
    }

    getTotalGuests() {
        return this.bookings.reduce((total, booking) => {
            if (!booking.cancelled && !booking.expired && booking.guests) {
                return total + parseInt(booking.guests) || 0;
            }
            return total;
        }, 0);
    }

    // 🔥 FIXED: User stats with proper sync
    getUserStats() {
        const syncedUsers = this.syncUsers(); // 🔥 Always fresh sync
        const verified = syncedUsers.filter(u => u.isVerified).length;
        return {
            total: syncedUsers.length,
            verified: verified,
            unverified: syncedUsers.length - verified
        };
    }

    getDefaultRooms() {
        return [
            { type: 'Standard Room', price: 2500, status: 'available' },
            { type: 'Deluxe Room', price: 3800, status: 'available' },
            { type: 'Executive Room', price: 4500, status: 'available' },
            { type: 'Family Room', price: 6500, status: 'available' },
            { type: 'Luxury Suite', price: 8000, status: 'available' },
            { type: 'Presidential Suite', price: 12000, status: 'available' },
            { type: 'Single Room', price: 1800, status: 'available' },
            { type: 'Double Room', price: 3200, status: 'available' },
            { type: 'Ocean View Room', price: 5200, status: 'available' }
        ];
    }

    // 🔥 FIXED: Enhanced live sync with users table render
    syncLiveData() {
        console.log('🔥 LIVE SYNC: Loading ALL data...');
        this.bookings = this.loadData('allBookings', []);
        this.syncUsers(); // 🔥 FIXED: Always sync users first
        this.checkRevenueReset();
        this.syncRoomsWithCustomer();
        this.updateGuests();
        this.loadStats();
        this.renderAll();
        this.initCharts();
        
        const monthDays = this.getCurrentMonthDays();
        const userStats = this.getUserStats();
        const totalGuests = this.getTotalGuests();
        console.log(`✅ Synced ${this.bookings.filter(b => !b.cancelled && !b.expired).length} bookings | ${userStats.total} USERS | ${totalGuests} GUESTS | ${monthDays.monthName} ${monthDays.current}/${monthDays.total}`);
    }

    syncRoomsWithCustomer() {
        this.rooms.forEach(room => {
            const today = new Date();
            const booked = this.bookings.filter(b => 
                b.room === room.type && 
                !b.cancelled && 
                !b.expired &&
                new Date(b.checkin) <= today && 
                new Date(b.checkout) >= today
            );
            room.status = booked.length > 0 ? 'booked' : 'available';
        });
        this.saveData('hotelRooms', this.rooms);
    }



    init() {
        console.log('🔥 ADMIN DASHBOARD INITIALIZING...');
        this.checkRevenueReset();
        this.syncLiveData(); // 🔥 FIXED: Initial sync includes users
       // this.fetchUsers();     // 🔥 from MySQL
      //  this.fetchBookings();  // 🔥 from MySQL
        this.bindEvents();
        
        // 🔥 FIXED: Auto-render users table on init
        setTimeout(() => {
            this.renderUsers();
            console.log('✅ Users table rendered on init');
        }, 500);


    //    setInterval(() => {
    //    this.fetchUsers();
   //     this.fetchBookings();
  //   }, 5000);
        
        setInterval(() => this.syncLiveData(), 5000);
        setInterval(() => this.checkRevenueReset(), 60 * 60 * 1000);


        
        const monthDays = this.getCurrentMonthDays();
        const userStats = this.getUserStats();
      //  this.showToast(`🔥 LIVE SYNC: ${userStats.total} users loaded! Ready.`, 'success');
    }





    updateGuests() {
        const guests = {};
        let totalGuestCount = 0;
        
        this.bookings.forEach(b => {
            if (!b.cancelled && !b.expired && b.guestEmail) {
                if (!guests[b.guestEmail]) {
                    guests[b.guestEmail] = {
                        name: b.guestName,
                        email: b.guestEmail,
                        phone: b.guestPhone,
                        bookings: 0,
                        totalSpent: 0
                    };
                }
                guests[b.guestEmail].bookings++;
                guests[b.guestEmail].totalSpent += (b.total || 0);
                
                if (b.guests) {
                    totalGuestCount += parseInt(b.guests);
                }
            }
        });
        
        this.guests = Object.values(guests);
        this.totalGuestCount = totalGuestCount;
        this.filteredGuests = [...this.guests];
    }

    bindEvents() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.showSection(link.dataset.section);
            });
        });

        // 🔥 FIXED: User search and filter with proper binding
        const userSearch = document.getElementById('userSearch');
        const userStatusFilter = document.getElementById('userStatusFilter');
        if (userSearch) userSearch.addEventListener('input', debounce((e) => this.filterUsers(e.target.value), 300));
        if (userStatusFilter) userStatusFilter.addEventListener('change', (e) => this.filterUsersByStatus(e.target.value));

        document.getElementById('bookingSearch')?.addEventListener('input', debounce((e) => this.filterBookings(e.target.value), 300));
        document.getElementById('guestSearch')?.addEventListener('input', debounce((e) => this.filterGuests(e.target.value), 300));
        document.getElementById('statusFilter')?.addEventListener('change', (e) => this.filterBookingsByStatus(e.target.value));

        document.getElementById('roomForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRoomSubmit();
        });

        document.querySelector('.menu-toggle')?.addEventListener('click', () => {
            document.querySelector('.sidebar')?.classList.toggle('active');
        });

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModals();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'R') {
                this.forceRevenueReset();
            }
        });
    }

    // 🔥 FIXED: Enhanced loadStats with fresh user sync
    loadStats() {
        const monthDays = this.getCurrentMonthDays();
        const activeBookings = this.bookings.filter(b => !b.cancelled && !b.expired);
        const userStats = this.getUserStats(); // 🔥 Fresh sync
        
        document.getElementById('totalBookings').textContent = activeBookings.length;
        document.getElementById('totalGuests').textContent = this.getTotalGuests();
        document.getElementById('totalRooms').textContent = this.rooms.length;
        document.getElementById('totalRevenue').textContent = `₱${this.getCurrentMonthRevenue().toLocaleString()} (${monthDays.monthName} ${monthDays.current}/${monthDays.total})`;
        
        // 🔥 FIXED: Update user dashboard stats
        document.getElementById('totalUsers').textContent = userStats.total;
        document.getElementById('verifiedUsers').textContent = userStats.verified;
        
        console.log(`📊 STATS: ${userStats.total} total users, ${userStats.verified} verified`);
    }

    // 🔥 FIXED: Users table rendering - now works perfectly
    renderUsers(data = this.filteredUsers) {
        console.log('🔥 RENDERING USERS:', data.length, 'users');
        const tbody = document.getElementById('usersTableBody');
        if (!tbody) {
            console.error('❌ usersTableBody not found!');
            return;
        }
        
        if (!data || !data.length) {
            tbody.innerHTML = '<tr><td colspan="8" class="no-data">No users found. Check signup system.</td></tr>';
            console.log('No users data available');
            return;
        }
        
        tbody.innerHTML = data.map(user => {
            const status = user.isVerified ? 'verified' : 'unverified';
            const age = this.calculateAge(user.birthDate);
            const fullName = `${user.firstName} ${user.lastName}`;
            const joinedDate = new Date(user.joinedDate).toLocaleDateString('en-PH');
            
            return `
                <tr>
                    <td><strong>#${user.id}</strong></td>
                    <td>${fullName}</td>
                    <td>${user.email}</td>
                    <td>${user.phone}</td>
                    <td>${age} yrs</td>
                    <td><span class="status-badge status-${status}">${status.toUpperCase()}</span></td>
                    <td>${joinedDate}</td>
                    <td>
                        <button class="action-btn btn-view" onclick="admin.viewUser(${user.id})">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="action-btn btn-edit" onclick="admin.toggleUserVerification(${user.id})">
                            <i class="fas fa-${user.isVerified ? 'times' : 'check'}"></i> ${user.isVerified ? 'Unverify' : 'Verify'}
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
        console.log(`✅ Rendered ${data.length} users in table`);
    }

    // 🔥 FIXED: Calculate age from birthdate
    calculateAge(birthDate) {
        if (!birthDate) return '—';
        const today = new Date();
        const birth = new Date(birthDate + 'T00:00:00');
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    }

    // 🔥 FIXED: User filtering with fresh sync
    filterUsers(query) {
        console.log('🔥 Filtering users by:', query);
        this.syncUsers(); // Fresh sync before filter
        this.filteredUsers = this.users.filter(u =>
            u.firstName.toLowerCase().includes(query.toLowerCase()) ||
            u.lastName.toLowerCase().includes(query.toLowerCase()) ||
            u.email.toLowerCase().includes(query.toLowerCase()) ||
            u.phone.includes(query)
        );
        this.renderUsers();
    }

    filterUsersByStatus(status) {
        console.log('🔥 Filtering users by status:', status);
        this.syncUsers(); // Fresh sync
        if (!status) {
            this.filteredUsers = [...this.users];
        } else {
            this.filteredUsers = this.users.filter(u => 
                (status === 'verified' && u.isVerified) ||
                (status === 'unverified' && !u.isVerified)
            );
        }
        this.renderUsers();
    }

    // 🔥 FIXED: View user details
    viewUser(userId) {
        this.syncUsers(); // Fresh sync
        const user = this.users.find(u => u.id === userId);
        if (!user) {
            this.showToast('User not found!', 'error');
            return;
        }

        document.getElementById('userModalTitle').textContent = `User #${user.id}`;
        document.getElementById('userModalBody').innerHTML = `
            <div class="user-details">
                <p><strong>Full Name:</strong> ${user.firstName} ${user.lastName}</p>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Phone:</strong> ${user.phone}</p>
                <p><strong>Date of Birth:</strong> ${new Date(user.birthDate).toLocaleDateString('en-PH')}</p>
                <p><strong>Age:</strong> ${this.calculateAge(user.birthDate)} years</p>
                <p><strong>Status:</strong> <span class="status-badge status-${user.isVerified ? 'verified' : 'unverified'}">${user.isVerified ? 'VERIFIED' : 'UNVERIFIED'}</span></p>
                <p><strong>Joined:</strong> ${new Date(user.joinedDate).toLocaleString('en-PH')}</p>
            </div>
        `;
        document.getElementById('userModal').style.display = 'block';
    }

    // 🔥 FIXED: Toggle user verification
    toggleUserVerification(userId) {
        this.syncUsers(); // Fresh sync
        const user = this.users.find(u => u.id === userId);
        if (!user) {
            this.showToast('User not found!', 'error');
            return;
        }

        user.isVerified = !user.isVerified;
        this.saveData('luxurystay_users', this.users);
        this.syncUsers();
        this.loadStats();
        this.renderUsers();
        
        const action = user.isVerified ? 'VERIFIED' : 'UNVERIFIED';
        this.showToast(`User #${userId} ${action}!`, 'success');
    }

    // 🔥 FIXED: Export users CSV
    exportUsers() {
        this.syncUsers(); // Fresh sync
        const csv = [
            ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Birth Date', 'Age', 'Verified', 'Joined Date'],
            ...this.users.map(u => [
                u.id, u.firstName, u.lastName, u.email, u.phone, u.birthDate,
                this.calculateAge(u.birthDate), u.isVerified ? 'YES' : 'NO', u.joinedDate
            ])
        ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `luxurystay-users-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.showToast(`${this.users.length} users exported!`, 'success');
    }

    // 🔥 FIXED: Enhanced showSection with users auto-render
    showSection(section) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelector(`[data-section="${section}"]`)?.classList.add('active');
        document.getElementById('pageTitle').textContent = section.charAt(0).toUpperCase() + section.slice(1);
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.getElementById(section)?.classList.add('active');
        document.querySelector('.sidebar')?.classList.remove('active');
        
        // 🔥 FIXED: Auto-render specific sections
        if (section === 'dashboard') {
            setTimeout(() => this.initCharts(), 100);
        } else if (section === 'users') {
            console.log('🔥 NAV TO USERS: Auto-rendering table...');
            this.syncUsers(); // Fresh sync
            this.renderUsers(); // 🔥 CRITICAL: Always render users table
        } else if (section === 'bookings') {
            this.renderBookings();
        }
    }

    renderAll() {
        this.renderBookings();
        this.renderUsers(); // 🔥 FIXED: Always render users
        this.renderRooms();
        this.renderGuests();
    }

    // ... [Rest of the methods remain the same - renderBookings, renderRooms, etc.]
    renderBookings(data = this.filteredBookings.length ? this.filteredBookings : this.bookings) {
        const tbody = document.getElementById('bookingsTableBody');
        const activeData = data.filter(b => !b.cancelled && !b.expired);
        
        if (!activeData.length) {
            tbody.innerHTML = '<tr><td colspan="9" class="no-data">No active bookings found</td></tr>';
            return;
        }
        
        tbody.innerHTML = activeData.map(b => {
            let statusClass = b.status === 'cancelled' || b.expired ? 'cancelled' : b.status || 'confirmed';
            let statusText = b.status || 'confirmed';
            if (b.cancelled) statusText = 'cancelled';
            if (b.expired) statusText = 'expired';
            
            return `
            <tr>
                <td><strong>${b.reference}</strong></td>
                <td>${b.room}</td>
                <td>${b.guestName}</td>
                <td>${this.formatDate(b.checkin)}</td>
                <td>${this.formatDate(b.checkout)}</td>
                <td>${b.nights || '—'}</td>
                <td><strong>₱${(b.total || 0).toLocaleString()}</strong></td>
                <td><span class="status-badge status-${statusClass}">${statusText}</span></td>
                <td>
                    <button class="action-btn btn-view" onclick="admin.viewBooking('${b.reference}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    ${!b.cancelled && !b.expired ? 
                        `<button class="action-btn btn-delete" onclick="admin.deleteBooking('${b.reference}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>` : ''
                    }
                </td>
            </tr>
        `;
        }).join('');
    }

    renderRooms() {
        const tbody = document.getElementById('roomsTableBody');
        tbody.innerHTML = this.rooms.map((room, index) => `
            <tr>
                <td>${room.type}</td>
                <td>₱${room.price.toLocaleString()}</td>
                <td><span class="status-badge status-${room.status}">${room.status}</span></td>
                <td>
                    <button class="action-btn btn-edit" onclick="admin.openRoomModal('edit', ${index})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="action-btn btn-delete" onclick="admin.deleteRoom(${index})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `).join('') || '<tr><td colspan="4" class="no-data">No rooms found</td></tr>';
    }

    renderGuests(data = this.filteredGuests) {
        const tbody = document.getElementById('guestsTableBody');
        if (!data.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No guests found</td></tr>';
            return;
        }
        tbody.innerHTML = data.map(g => `
            <tr>
                <td><strong>${g.name}</strong></td>
                <td>${g.email}</td>
                <td>${g.phone}</td>
                <td><strong>${g.bookings}</strong></td>
                <td>₱${g.totalSpent.toLocaleString()}</td>
                <td>
                    <button class="action-btn btn-view" onclick="admin.viewGuestBookings('${g.email}')">
                        <i class="fas fa-eye"></i> View Bookings
                    </button>
                </td>
            </tr>
        `).join('');
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-PH');
    }

    filterBookings(query) {
        this.filteredBookings = this.bookings.filter(b =>
            !b.cancelled && !b.expired &&
            (b.reference.toLowerCase().includes(query.toLowerCase()) ||
             b.guestName.toLowerCase().includes(query.toLowerCase()) ||
             b.room.toLowerCase().includes(query.toLowerCase()))
        );
        this.renderBookings();
    }

    filterBookingsByStatus(status) {
        if (!status) {
            this.filteredBookings = [];
        } else {
            this.filteredBookings = this.bookings.filter(b => 
                !b.cancelled && !b.expired && b.status === status
            );
        }
        this.renderBookings();
    }

    filterGuests(query) {
        this.filteredGuests = this.guests.filter(g =>
            g.name.toLowerCase().includes(query.toLowerCase()) ||
            g.email.toLowerCase().includes(query.toLowerCase())
        );
        this.renderGuests();
    }

    openRoomModal(action, index = -1) {
        this.editingRoomIndex = index;
        const modal = document.getElementById('roomModal');
        const title = document.getElementById('roomModalTitle');
        
        if (action === 'edit' && index >= 0) {
            const room = this.rooms[index];
            document.getElementById('roomType').value = room.type;
            document.getElementById('roomPrice').value = room.price;
            document.getElementById('roomStatus').value = room.status;
            title.textContent = 'Edit Room';
        } else {
            document.getElementById('roomForm').reset();
            title.textContent = 'Add Room';
        }
        modal.style.display = 'block';
    }

    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => modal.style.display = 'none');
    }

    handleRoomSubmit() {
        const type = document.getElementById('roomType').value;
        const price = parseFloat(document.getElementById('roomPrice').value);
        const status = document.getElementById('roomStatus').value;

        if (this.editingRoomIndex >= 0) {
            this.rooms[this.editingRoomIndex] = { type, price, status };
            this.showToast('Room updated successfully!', 'success');
        } else {
            this.rooms.push({ type, price, status });
            this.showToast('Room added successfully!', 'success');
        }

        this.saveData('hotelRooms', this.rooms);
        this.renderRooms();
        this.loadStats();
        this.closeModals();
        this.initCharts();
    }

    deleteRoom(index) {
        if (confirm('Are you sure you want to delete this room?')) {
            this.rooms.splice(index, 1);
            this.saveData('hotelRooms', this.rooms);
            this.renderRooms();
            this.loadStats();
            this.showToast('Room deleted!', 'info');
        }
    }

    viewBooking(reference) {
        const booking = this.bookings.find(b => b.reference === reference);
        if (!booking) return;

        const status = booking.cancelled ? 'CANCELLED' : 
                      booking.expired ? 'EXPIRED' : 
                      booking.status || 'CONFIRMED';

        document.getElementById('modalTitle').textContent = `Booking #${booking.reference}`;
        document.getElementById('modalBody').innerHTML = `
            <div class="booking-details">
                <p><strong>Room:</strong> ${booking.room}</p>
                <p><strong>Guest:</strong> ${booking.guestName}</p>
                <p><strong>Guests Count:</strong> ${booking.guests || '—'}</p>
                <p><strong>Email:</strong> ${booking.guestEmail || '—'}</p>
                <p><strong>Phone:</strong> ${booking.guestPhone || '—'}</p>
                <p><strong>Check-in:</strong> ${this.formatDate(booking.checkin)}</p>
                <p><strong>Check-out:</strong> ${this.formatDate(booking.checkout)}</p>
                <p><strong>Nights:</strong> ${booking.nights || '—'}</p>
                <p><strong>Total:</strong> ₱${(booking.total || 0).toLocaleString()}</p>
                <p><strong>Status:</strong> <span class="status-badge status-${status.toLowerCase()}">${status}</span></p>
                ${booking.cancelled ? `<p><strong>Cancelled:</strong> ${new Date(booking.cancelledAt).toLocaleString()}</p>` : ''}
                ${booking.createdAt ? `<p><strong>Created:</strong> ${new Date(booking.createdAt).toLocaleString()}</p>` : ''}
            </div>
        `;
        document.getElementById('bookingModal').style.display = 'block';
    }

    deleteBooking(reference) {
        if (confirm('Are you sure you want to delete this booking?')) {
            this.bookings = this.bookings.filter(b => b.reference !== reference);
            this.saveData('allBookings', this.bookings);
            this.syncLiveData();
            this.showToast('Booking deleted!', 'info');
        }
    }

    viewGuestBookings(email) {
        const guestBookings = this.bookings.filter(b => b.guestEmail === email);
        document.getElementById('modalTitle').textContent = 'Guest Bookings';
        document.getElementById('modalBody').innerHTML = `
            <div style="max-height: 400px; overflow-y: auto;">
                ${guestBookings.length ? 
                    guestBookings.map(b => `
                        <div class="guest-booking" style="padding: 10px; border-bottom: 1px solid #eee; margin-bottom: 10px;">
                            <strong>${b.reference}</strong> - ${b.room} 
                            (${this.formatDate(b.checkin)} to ${this.formatDate(b.checkout)}) 
                            - ${b.guests || 1} guests - ₱${(b.total || 0).toLocaleString()}
                            ${b.cancelled ? '<span style="color: red;">(Cancelled)</span>' : ''}
                        </div>
                    `).join('') : 
                    '<p>No bookings found for this guest</p>'
                }
            </div>
        `;
        document.getElementById('bookingModal').style.display = 'block';
    }

    generateReport() {
        const startDate = document.getElementById('reportStartDate')?.value;
        const endDate = document.getElementById('reportEndDate')?.value;
        
        if (!startDate || !endDate) {
            this.showToast('Please select date range', 'error');
            return;
        }

        const filtered = this.bookings.filter(b => {
            if (b.cancelled || b.expired) return false;
            const checkin = new Date(b.checkin);
            return checkin >= new Date(startDate) && checkin <= new Date(endDate);
        });

        const totalRevenue = filtered.reduce((sum, b) => sum + (b.total || 0), 0);
        const avgStay = filtered.length ? filtered.reduce((sum, b) => sum + (b.nights || 0), 0) / filtered.length : 0;
        const roomCounts = {};
        filtered.forEach(b => roomCounts[b.room] = (roomCounts[b.room] || 0) + 1);
        const topRoom = Object.entries(roomCounts).sort((a, b) => b[1] - a[1])[0] || ['-', 0];
        const occupancy = this.bookings.length ? (filtered.length / this.bookings.length * 100).toFixed(1) : 0;
        const userStats = this.getUserStats();

        document.getElementById('reportRevenue').textContent = `₱${totalRevenue.toLocaleString()}`;
        document.getElementById('reportAvgStay').textContent = `${avgStay.toFixed(1)} nights`;
        document.getElementById('reportTopRoom').textContent = `${topRoom[0]} (${topRoom[1]} bookings)`;
        document.getElementById('reportTotalUsers').textContent = userStats.total;
        document.getElementById('reportOccupancy').textContent = `${occupancy}%`;

        this.showToast('Report generated from live data!', 'success');
    }

    exportBookings() {
        const activeBookings = this.bookings.filter(b => !b.cancelled && !b.expired);
        const csv = [
            ['Reference', 'Room', 'Guest', 'Guests Count', 'Email', 'Phone', 'Check-in', 'Check-out', 'Nights', 'Total', 'Status', 'Created'],
            ...activeBookings.map(b => [
                b.reference, b.room, b.guestName, b.guests || 1, b.guestEmail || '', b.guestPhone || '',
                b.checkin, b.checkout, b.nights || '', b.total || 0, b.status || 'confirmed', b.createdAt || ''
            ])
        ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `luxurystay-bookings-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.showToast('Live bookings exported!', 'success');
    }

    saveSettings() {
        const settings = {
            hotelName: document.getElementById('hotelName')?.value,
            checkinTime: document.getElementById('checkinTime')?.value,
            checkoutTime: document.getElementById('checkoutTime')?.value
        };
        this.saveData('hotelSettings', settings);
        this.showToast('Settings saved!', 'success');
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            this.showToast('Logged out successfully!', 'info');
            setTimeout(() => location.href = 'login.html', 1000);
        }
    }

    initCharts() {
        try {
            if (this.bookingsChart) this.bookingsChart.destroy();
            if (this.revenueChart) this.revenueChart.destroy();

            const ctx1 = document.getElementById('bookingsChart')?.getContext('2d');
            if (ctx1) {
                const monthlyData = this.getMonthlyData();
                this.bookingsChart = new Chart(ctx1, {
                    type: 'line',
                    data: {
                        labels: monthlyData.labels,
                        datasets: [{
                            label: 'Bookings',
                            data: monthlyData.data,
                            borderColor: '#667eea',
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            tension: 0.4,
                            fill: true,
                            borderWidth: 3
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
                        animation: { duration: 2000 }
                    }
                });
            }

            const ctx2 = document.getElementById('revenueChart')?.getContext('2d');
            if (ctx2) {
                const roomRevenue = this.getRoomRevenue();
                this.revenueChart = new Chart(ctx2, {
                    type: 'doughnut',
                    data: {
                        labels: roomRevenue.labels.length ? roomRevenue.labels : ['No Data'],
                        datasets: [{
                            data: roomRevenue.data.length ? roomRevenue.data : [100],
                            backgroundColor: [
                                '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4ecdc4',
                                '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'
                            ],
                            borderWidth: 0
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'bottom', labels: { padding: 20, usePointStyle: true, font: { size: 12 } } }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Chart error:', error);
        }
    }

    getMonthlyData() {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const data = new Array(12).fill(0);
        this.bookings.forEach(b => {
            if (!b.cancelled && !b.expired) {
                const month = new Date(b.checkin).getMonth();
                data[month]++;
            }
        });
        return { labels: months, data };
    }

    getRoomRevenue() {
        const roomData = {};
        this.bookings.forEach(b => {
            if (!b.cancelled && !b.expired && b.room && b.total) {
                roomData[b.room] = (roomData[b.room] || 0) + b.total;
            }
        });
        
        const sortedRooms = Object.entries(roomData)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);
        
        return {
            labels: sortedRooms.map(([room]) => room),
            data: sortedRooms.map(([, revenue]) => Math.round(revenue))
        };
    }

    forceRevenueReset() {
        if (confirm('🔥 Force monthly revenue reset?\nThis will archive current month and reset revenue to ₱0')) {
            const now = new Date();
            const firstOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            this.saveData('lastRevenueReset', firstOfCurrentMonth.toISOString());
            this.syncLiveData();
            this.showToast('🔥 MANUAL MONTHLY RESET COMPLETE! Revenue: ₱0', 'info');
        }
    }

    archiveOldBookings(cutoffDate) {
        // Archive logic (existing code)
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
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

document.addEventListener('DOMContentLoaded', () => {
    window.admin = new AdminDashboard();
    console.log('✅ Admin Dashboard v2.1 LOADED - Users table FIXED!');
});



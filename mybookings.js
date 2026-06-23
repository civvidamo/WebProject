document.addEventListener('DOMContentLoaded', function() {
    const noBookingsEl = document.getElementById('noBookings');
    const bookingsListEl = document.getElementById('bookingsList');
    const loadingEl = document.getElementById('loading');
    const filterTabs = document.querySelectorAll('.filter-tab');
    
    let allBookings = [];
    let filteredBookings = [];

    // 🚀 Initialize page
    loadAndDisplayBookings();

    // 🔄 Filter functionality
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const filter = this.dataset.filter;
            
            // Update active tab
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Filter bookings
            applyFilter(filter);
        });
    });

    function loadAndDisplayBookings() {
        showLoading(true);
        
        // Load and validate bookings
        allBookings = JSON.parse(localStorage.getItem('allBookings')) || [];
        
        // 🆕 Auto-process expired bookings
        processExpiredBookings();
        
        // Filter valid user bookings
        filteredBookings = getValidBookings();
        
        setTimeout(() => {
            showLoading(false);
            renderBookings(filteredBookings);
            updateCounters();
        }, 800);
    }

    function getValidBookings() {
        return allBookings.filter(booking => 
            !booking.cancelled && 
            !booking.expired &&
            !isBookingExpired(booking) &&
            isValidBookingData(booking)
        );
    }

    // 🆕 Enhanced expiration check (48 hours)
    function isBookingExpired(booking) {
        if (!booking.createdAt) return true;
        const created = new Date(booking.createdAt);
        const expires = new Date(created);
        expires.setDate(created.getDate() + 2); // 48 hours
        return new Date() > expires;
    }

    // 🆕 Auto-cancel expired bookings
    function processExpiredBookings() {
        let hasChanges = false;
        allBookings.forEach(booking => {
            if (!booking.cancelled && !booking.expired && isBookingExpired(booking)) {
                booking.expired = true;
                booking.cancelled = true;
                booking.cancelledAt = new Date().toISOString();
                booking.status = 'expired';
                booking.cancelReason = 'Expired - No payment within 48 hours';
                hasChanges = true;
            }
        });
        
        if (hasChanges) {
            localStorage.setItem('allBookings', JSON.stringify(allBookings));
            console.log('✅ Processed expired bookings');
        }
    }

    // 🆕 Data validation
    function isValidBookingData(booking) {
        return booking.reference && 
               booking.room && 
               booking.checkin && 
               booking.checkout && 
               booking.total > 0 &&
               booking.guestName;
    }

    function renderBookings(bookings) {
        bookingsListEl.innerHTML = '';
        
        if (bookings.length === 0) {
            noBookingsEl.style.display = 'block';
            bookingsListEl.style.display = 'none';
            return;
        }
        
        noBookingsEl.style.display = 'none';
        bookingsListEl.style.display = 'grid';
        
        // Sort by check-in date
        bookings.sort((a, b) => new Date(a.checkin) - new Date(b.checkin));
        
        bookings.forEach(booking => {
            const card = createBookingCard(booking);
            bookingsListEl.appendChild(card);
        });
    }

    function createBookingCard(booking) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const checkin = new Date(booking.checkin);
        const created = new Date(booking.createdAt);
        const expires = new Date(created);
        expires.setDate(created.getDate() + 2);
        
        const daysLeft = Math.ceil((expires - today) / (1000 * 60 * 60 * 24));
        const isExpiringSoon = daysLeft <= 1;
        
        // Status logic
        let status = 'upcoming';
        let statusText = 'Upcoming';
        let canCancel = true;
        let cancelReason = '';
        
        if (checkin < today) {
            status = 'completed';
            statusText = 'Completed';
            canCancel = false;
            cancelReason = 'Booking already completed';
        } else if (checkin.getTime() - today.getTime() < 24 * 60 * 60 * 1000) {
            status = 'checkin-tomorrow';
            statusText = 'Check-in Tomorrow';
            canCancel = false;
            cancelReason = 'Check-in within 24 hours';
        }
        
        const card = document.createElement('div');
        card.className = `booking-card ${isExpiringSoon ? 'expiring' : ''}`;
        
        card.innerHTML = `
            <div class="booking-header">
                <div class="booking-ref">REF: ${booking.reference}</div>
                <div class="booking-status status-${status}">${statusText}</div>
                ${isExpiringSoon ? `<div class="booking-status status-expiring">⚠️ Expiring Soon</div>` : ''}
            </div>
            
            <div class="room-name">${booking.room}</div>
            
            ${isExpiringSoon ? `
                <div class="expiration-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <div>
                        <div class="detail-label">Booking Expires In</div>
                        <div class="expiration-countdown">${daysLeft} day${daysLeft > 1 ? 's' : ''}</div>
                        <div style="font-size: 13px; color: #856404; margin-top: 4px;">
                            Complete payment before ${expires.toLocaleDateString('en-PH')}
                        </div>
                    </div>
                </div>
            ` : ''}
            
            <div class="booking-details">
                <div class="detail-item">
                    <span class="detail-label">Check-in</span>
                    <span class="detail-value">${formatDate(booking.checkin)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Check-out</span>
                    <span class="detail-value">${formatDate(booking.checkout)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Nights</span>
                    <span class="detail-value">${booking.nights || '—'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Guest</span>
                    <span class="detail-value">${booking.guestName}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Phone</span>
                    <span class="detail-value">${formatPhone(booking.guestPhone)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Total</span>
                    <span class="detail-value">₱${(booking.total || 0).toLocaleString()}</span>
                </div>
                <div class="price-section">
                    <div class="detail-label">Grand Total</div>
                    <div class="price-highlight">₱${(booking.total || 0).toLocaleString()}</div>
                </div>
            </div>
            
            <div class="booking-actions">
                <button class="btn btn-primary" onclick="viewDetails('${booking.reference}')">
                    <i class="fas fa-eye"></i> View Details
                </button>
                ${canCancel ? `
                    <button class="btn btn-danger cancel-btn" onclick="cancelBooking('${booking.reference}')" 
                            title="Cancel this booking (full refund if >48hrs before check-in)">
                        <i class="fas fa-times-circle"></i> Cancel Booking
                    </button>
                ` : `
                    <button class="btn" disabled>
                        <i class="fas fa-lock"></i> Cannot Cancel
                    </button>
                    <small style="color: #666; font-weight: 500;">${cancelReason}</small>
                `}
            </div>
        `;
        
        return card;
    }

    // 🆕 Filter function
    function applyFilter(filterType) {
        let bookings = getValidBookings();
        
        switch(filterType) {
            case 'upcoming':
                bookings = bookings.filter(b => new Date(b.checkin) >= new Date());
                break;
            case 'expiring':
                const today = new Date();
                bookings = bookings.filter(b => {
                    const expires = new Date(new Date(b.createdAt).setDate(new Date(b.createdAt).getDate() + 2));
                    return (expires - today) / (1000 * 60 * 60 * 24) <= 1;
                });
                break;
        }
        
        renderBookings(bookings);
        updateCounters();
    }

    // 🆕 Update counters
    function updateCounters() {
        const allCount = getValidBookings().length;
        const upcomingCount = getValidBookings().filter(b => new Date(b.checkin) >= new Date()).length;
        const expiringCount = getValidBookings().filter(b => {
            const expires = new Date(new Date(b.createdAt).setDate(new Date(b.createdAt).getDate() + 2));
            return (expires - new Date()) / (1000 * 60 * 60 * 24) <= 1;
        }).length;
        
        document.getElementById('count-all').textContent = allCount;
        document.getElementById('count-upcoming').textContent = upcomingCount;
        document.getElementById('count-expiring').textContent = expiringCount;
    }

    function showLoading(show) {
        loadingEl.style.display = show ? 'flex' : 'none';
        bookingsListEl.style.display = show ? 'none' : bookingsListEl.style.display;
    }

    function formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-PH', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    function formatPhone(phone) {
        if (!phone) return '—';
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 11) {
            return `${cleaned.substring(0, 3)} ${cleaned.substring(3, 7)} ${cleaned.substring(7)}`;
        }
        return phone;
    }
});

// 🌟 Global Functions (Cancel + View)
window.viewDetails = function(reference) {
    const allBookings = JSON.parse(localStorage.getItem('allBookings') || '[]');
    const booking = allBookings.find(b => b.reference === reference);
    
    if (!booking) {
        alert('❌ Booking not found!');
        return;
    }
    
    const expires = new Date(new Date(booking.createdAt).setDate(new Date(booking.createdAt).getDate() + 2));
    const status = booking.cancelled ? 'CANCELLED' : 
                   booking.expired ? 'EXPIRED' : 
                   new Date(booking.checkin) < new Date() ? 'COMPLETED' : 'ACTIVE';
    
    alert(`📋 FULL BOOKING DETAILS\n\n` +
          `🆔 Reference: ${booking.reference}\n` +
          `🏨 Room: ${booking.room}\n` +
          `📅 Check-in: ${formatDate(booking.checkin)}\n` +
          `📅 Check-out: ${formatDate(booking.checkout)}\n` +
          `🛏️ Nights: ${booking.nights || '—'}\n` +
          `💰 Total: ₱${(booking.total || 0).toLocaleString()}\n` +
          `⏰ Status: ${status}\n` +
          `📱 Guest: ${booking.guestName}\n` +
          `📞 Phone: ${formatPhone(booking.guestPhone)}\n` +
          `✉️ Email: ${booking.guestEmail || '—'}\n\n` +
          `Created: ${new Date(booking.createdAt).toLocaleDateString('en-PH')}\n` +
          `Expires: ${new Date(expires).toLocaleDateString('en-PH')}\n\n` +
          `Contact +63 912 345 6789 for assistance!`);
};

window.cancelBooking = function(reference) {
    if (!confirm(`❌ CANCEL BOOKING CONFIRMATION\n\nReference: ${reference}\n\nThis action is irreversible.\nFull refund if cancelled >48hrs before check-in.\n\nProceed with cancellation?`)) {
        return;
    }
    
    const btn = event.target.closest('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cancelling...';
    btn.disabled = true;
    
    let allBookings = JSON.parse(localStorage.getItem('allBookings')) || [];
    const bookingIndex = allBookings.findIndex(b => b.reference === reference);
    
    if (bookingIndex === -1) {
        alert('❌ Booking not found!');
        btn.innerHTML = originalText;
        btn.disabled = false;
        return;
    }
    
    // Cancel booking
    allBookings[bookingIndex].cancelled = true;
    allBookings[bookingIndex].cancelledAt = new Date().toISOString();
    allBookings[bookingIndex].status = 'cancelled';
    allBookings[bookingIndex].cancelReason = 'Cancelled by user';
    
    localStorage.setItem('allBookings', JSON.stringify(allBookings));
    
    setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-check-circle"></i> Cancelled ✓';
        btn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
        alert('✅ Booking cancelled successfully!\n\nFull refund processed.\nPage will refresh...');
        setTimeout(() => window.location.reload(), 1200);
    }, 1000);
};

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-PH', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatPhone(phone) {
    if (!phone) return '—';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
        return `${cleaned.substring(0, 3)} ${cleaned.substring(3, 7)} ${cleaned.substring(7)}`;
    }
    return phone;
}

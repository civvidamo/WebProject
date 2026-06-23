document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const roomType = urlParams.get('room') || 'ocean';

    // 🔥 COMPLETE ROOM DATA - 9 ROOMS WITH LIVE PRICES
    const rooms = {
        standard: {
            name: 'Standard Room',
            price: 2500,
            images: [
                'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
                'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=400',
                'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400'
            ],
            amenities: ['Free WiFi', 'Air Conditioning', 'Daily Housekeeping', 'Flat Screen TV', 'Minifridge'],
            beds: '1 Queen Bed'
        },
        deluxe: {
            name: 'Deluxe Room',
            price: 3800,
            images: [
                'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
                'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400',
                'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400'
            ],
            amenities: ['King Bed', 'Smart TV 55"', 'Mini Bar', 'Coffee Maker', 'Premium Toiletries'],
            beds: '1 King Bed'
        },
        executive: {
            name: 'Executive Room',
            price: 4500,
            images: [
                'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
                'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400',
                'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400'
            ],
            amenities: ['City View', 'Private Balcony', 'Workspace Desk', 'Espresso Machine', 'Robe & Slippers'],
            beds: '1 King Bed'
        },
        family: {
            name: 'Family Room',
            price: 6500,
            images: [
                'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
                'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=400',
                'https://images.unsplash.com/photo-1571896349840-0d871a1f4f04?w=400'
            ],
            amenities: ['3 Queen Beds', 'Full Kitchen', 'Living Area', '2 Bathrooms', 'Washer/Dryer'],
            beds: '3 Queen Beds'
        },
        luxury: {
            name: 'Luxury Suite',
            price: 8000,
            images: [
                'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
                'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400',
                'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'
            ],
            amenities: ['Jacuzzi Tub', 'Premium View', 'Separate Living Room', 'Wine Cellar', 'Butler Service'],
            beds: '1 King Bed + Sofa Bed'
        },
        presidential: {
            name: 'Presidential Suite',
            price: 12000,
            images: [
                'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
                'https://images.unsplash.com/photo-1618221195710-dd2dabb60b29?w=400',
                'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400'
            ],
            amenities: ['Private Pool', 'VIP Service', 'Personal Chef', 'Private Cinema', 'Dedicated Concierge'],
            beds: '1 King Bed + 2 Queen Beds'
        },
        single: {
            name: 'Single Room',
            price: 1800,
            images: [
                'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
                'https://images.unsplash.com/photo-1571896349840-0d871a1f4f04?w=400',
                'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=400'
            ],
            amenities: ['Single Bed', 'Budget Friendly', 'Free Breakfast', 'WiFi', 'Clean & Cozy'],
            beds: '1 Single Bed'
        },
        double: {
            name: 'Double Room',
            price: 3200,
            images: [
                'https://images.unsplash.com/photo-1551776235-dde6d482980b?w=800',
                'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=400',
                'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400'
            ],
            amenities: ['2 Queen Beds', 'Free Breakfast', 'City View', 'Work Desk', 'Free Parking'],
            beds: '2 Queen Beds'
        },
        ocean: {
            name: 'Ocean View Room',
            price: 5200,
            images: [
                'https://www.sripanwa.com/images/villas/two-bedroom-pool-villa-ocean-view-phuket-sri-panwa-luxury-resort-living-room.jpg',
                'https://www.sripanwa.com/images/villas/two-bedroom-pool-villa-ocean-sunset-view-phuket-sri-panwa-luxury-resort.jpg',
                'https://www.travelandleisure.com/thmb/JIoqZXurmgjBU-aRjKthU7oKu8A=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/1-71d7208a004a48b7bc1617a7e77183ea.jpg'
            ],
            amenities: ['Ocean View', 'Private Balcony', 'Rain Shower', 'Soundproofing', 'Beach Access'],
            beds: '1 King Bed'
        }
    };
    
    const room = rooms[roomType];
    if (!room) {
        alert('Room not found! Redirecting to all rooms...');
        window.location.href = 'allrooms.html';
        return;
    }
    
    // 🔥 POPULATE PAGE CONTENT
    document.getElementById('roomName').textContent = room.name;
    document.getElementById('roomPrice').textContent = `₱${room.price.toLocaleString()} / night`;
    document.getElementById('bedsInfo').textContent = room.beds;
    document.getElementById('bookingPrice').textContent = `₱${room.price.toLocaleString()} / night`;
    
    // 🔥 MAIN IMAGE
    const mainImage = document.getElementById('mainImage');
    mainImage.src = room.images[0];
    mainImage.alt = room.name;
    
    // 🔥 THUMBNAIL GALLERY
    const thumbnailGallery = document.querySelector('.thumbnail-gallery');
    thumbnailGallery.innerHTML = '';
    room.images.forEach((imgSrc, index) => {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = `${room.name} - Photo ${index + 1}`;
        img.onclick = function() {
            mainImage.src = imgSrc;
            document.querySelectorAll('.thumbnail-gallery img').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
        };
        if (index === 0) img.classList.add('active');
        thumbnailGallery.appendChild(img);
    });
    
    // 🔥 AMENITIES LIST
    const amenitiesList = document.getElementById('amenitiesList');
    amenitiesList.innerHTML = '';
    room.amenities.forEach(amenity => {
        const li = document.createElement('li');
        li.textContent = amenity;
        amenitiesList.appendChild(li);
    });
    
    // 🔥 FORM ELEMENTS
    const form = document.getElementById('bookingForm');
    const totalPriceEl = document.getElementById('totalPrice');
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    const guestsInput = document.getElementById('guests');
    const submitBtn = document.getElementById('submitBtn');
    
    // 🔥 DATE RESTRICTIONS (Today minimum)
    const today = new Date().toISOString().split('T')[0];
    checkinInput.min = today;
    checkoutInput.min = today;
    
    // 🔥 REAL-TIME PRICE CALCULATOR
    function updateTotalPrice() {
        const checkin = new Date(checkinInput.value);
        const checkout = new Date(checkoutInput.value);
        
        if (checkinInput.value && checkoutInput.value && checkout > checkin) {
            const timeDiff = checkout.getTime() - checkin.getTime();
            const nights = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
            const total = room.price * nights;
            totalPriceEl.textContent = `₱${total.toLocaleString()}`;
            submitBtn.innerHTML = `<i class="fas fa-calendar-check"></i> Book Now - ₱${total.toLocaleString()} (${nights} nights)`;
        } else {
            totalPriceEl.textContent = `₱${room.price.toLocaleString()}`;
            submitBtn.innerHTML = `<i class="fas fa-calendar-check"></i> Book Now - <span id="totalPrice">₱${room.price.toLocaleString()}</span>`;
        }
    }
    
    checkinInput.addEventListener('change', updateTotalPrice);
    checkoutInput.addEventListener('change', updateTotalPrice);
    guestsInput.addEventListener('change', updateTotalPrice);

    // 🔥 PERFECT REFERENCE GENERATOR (LS-ABC123456)
    function generateReference() {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = Math.floor(100000 + Math.random() * 900000);
        const randomLetter = letters[Math.floor(Math.random() * letters.length)];
        return `LS-${randomLetter}${numbers}`;
    }
    
    // 🔥 LIVE VALIDATION
    function validateForm() {
        const checkin = checkinInput.value;
        const checkout = checkoutInput.value;
        const guests = guestsInput.value;
        const name = document.getElementById('guestName').value;
        const email = document.getElementById('guestEmail').value;
        const phone = document.getElementById('guestPhone').value;
        
        const isValid = checkin && checkout && guests && name && email && phone;
        submitBtn.disabled = !isValid;
        submitBtn.style.opacity = isValid ? '1' : '0.6';
    }
    
    // Listen for all form changes
    form.addEventListener('input', validateForm);
    form.addEventListener('change', validateForm);
    
    // 🔥 ULTRA-PERFECT BOOKING SUBMISSION (connects to ADMIN DASHBOARD)
    form.onsubmit = function(e) {
        e.preventDefault();
        
        const checkin = checkinInput.value;
        const checkout = checkoutInput.value;
        const guestsCount = guestsInput.value; // 🔥 GUEST COUNT FOR ADMIN
        const phone = document.getElementById('guestPhone').value;
        
        // 🔥 VALIDATION
        if (!checkin || !checkout || !guestsCount) {
            alert('❌ Please select check-in, check-out dates and number of guests');
            return;
        }
        
        const checkinDate = new Date(checkin);
        const checkoutDate = new Date(checkout);
        
        if (checkoutDate <= checkinDate) {
            alert('❌ Check-out date must be after check-in date');
            return;
        }

        // 🔥 PHILIPPINES PHONE VALIDATION
        const cleanPhone = phone.replace(/\D/g, '');
        if (!/^\d{11}$/.test(cleanPhone)) {
            alert('❌ Phone number must be exactly 11 digits (e.g. 09123456789)');
            return;
        }
        if (!/^09\d{9}$/.test(cleanPhone)) {
            alert('❌ Phone number must start with 09 (e.g. 09123456789)');
            return;
        }
        
        // 🔥 CALCULATE FINAL PRICE
        const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
        const referenceNumber = generateReference();
        const nights = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        const total = room.price * nights;
        
        // 🔥 PERFECT BOOKING DATA (connects to Admin Dashboard)
        const bookingData = {
            reference: referenceNumber,
            room: room.name,
            pricePerNight: room.price,
            nights: nights,
            total: total,
            checkin: checkin,
            checkout: checkout,
            guests: parseInt(guestsCount), // 🔥 FIXED: Guest count for admin total
            guestName: document.getElementById('guestName').value.trim(),
            guestEmail: document.getElementById('guestEmail').value.trim(),
            guestPhone: cleanPhone,
            createdAt: new Date().toISOString(),
            status: 'confirmed'
        };

        // 🔥 LIVE SYNC TO ADMIN DASHBOARD
        let allBookings = JSON.parse(localStorage.getItem('allBookings')) || [];
        allBookings.unshift(bookingData); // Newest first
        localStorage.setItem('allBookings', JSON.stringify(allBookings));

        // Save latest booking for MyBookings
        localStorage.setItem('latestBooking', JSON.stringify(bookingData));
        
        // 🔥 AMAZING CONFIRMATION
        const confirmation = `🎉 BOOKING CONFIRMED!\n\n` +
                           `📋 Reference: ${referenceNumber}\n` +
                           `🏨 ${room.name}\n` +
                           `👥 ${guestsCount} guests\n` +
                           `📅 ${checkin} → ${checkout}\n` +
                           `🛏️ ${nights} nights\n` +
                           `💰 TOTAL: ₱${total.toLocaleString()}\n\n` +
                          // `✅ LIVE IN ADMIN DASHBOARD\n` +
                           `✅ Saved to My Bookings\n` +
                           `⏰ Expires in 48hrs - Complete payment`;
        
        alert(confirmation);
        
        // 🔥 SMART REDIRECT
        if (confirm('🎯 Open My Bookings to view?')) {
            window.location.href = 'mybookings.html';
        } else {
            window.location.href = 'allrooms.html?booked=' + referenceNumber;
        }
    };
    
    // 🔥 INITIAL VALIDATION
    validateForm();
});
// Sample room data
const rooms = [
  {
    id: 1,
    name: "Deluxe Suite",
    description: "A luxurious room with king-sized bed, balcony, and sea view.",
    features: ["Wi-Fi", "Air Conditioning", "Mini Bar", "Sea View"],
    price: "$250/night",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.4&auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 2,
    name: "Standard Room",
    description: "Comfortable room with modern amenities.",
    features: ["Wi-Fi", "Air Conditioning", "TV"],
    price: "$150/night",
    image: "https://images.unsplash.com/photo-1570129477492-45c003ded944?ixlib=rb-4.0.4&auto=format&fit=crop&w=800&q=80"
  },
  // Add more rooms as needed
];

const roomsGrid = document.getElementById("roomsGrid");
const modal = document.getElementById("bookingModal");
const modalClose = document.querySelector(".close");
const modalRoomName = document.getElementById("modalRoomName");
const modalRoomImage = document.getElementById("modalRoomImage");
const modalRoomDesc = document.getElementById("modalRoomDesc");
const modalRoomFeatures = document.getElementById("modalRoomFeatures");
const modalRoomPrice = document.getElementById("modalRoomPrice");
const confirmBookingBtn = document.getElementById("confirmBooking");

// Function to populate rooms
function populateRooms() {
  rooms.forEach(room => {
    const card = document.createElement("div");
    card.className = "room-card";
    card.innerHTML = `
      <img src="${room.image}" alt="${room.name}" class="room-image"/>
      <div class="room-content">
        <h4 class="room-type">${room.name}</h4>
        <p class="room-desc">${room.description}</p>
        <div class="room-features">
          ${room.features.map(f => `<span class="feature">${f}</span>`).join('')}
        </div>
        <h3 class="room-price">${room.price}</h3>
        <button class="book-btn" data-id="${room.id}">Book Now</button>
      </div>
    `;
    roomsGrid.appendChild(card);
  });
}

// Show modal on "Book Now" click
document.addEventListener("click", function(e) {
  if (e.target.classList.contains("book-btn")) {
    const roomId = parseInt(e.target.dataset.id);
    const room = rooms.find(r => r.id === roomId);
    if (room) {
      // Populate modal
      modal.style.display = "block";
      modalRoomName.textContent = room.name;
      modalRoomImage.src = room.image;
      modalRoomDesc.textContent = room.description;
      modalRoomFeatures.innerHTML = room.features.map(f => `<span class="feature">${f}</span>`).join('');
      modalRoomPrice.textContent = room.price;

      // Store selected room info for booking confirmation
      confirmBookingBtn.dataset.roomId = room.id;
    }
  }
});

// Close modal
modalClose.onclick = function() {
  modal.style.display = "none";
}
window.onclick = function(event) {
  if (event.target == modal) {
    modal.style.display = "none";
  }
}

// Handle booking confirmation
document.getElementById("confirmBooking").addEventListener("click", function() {
  const roomId = this.dataset.roomId;
  alert(`Booking confirmed for room: ${rooms.find(r => r.id == roomId).name}`);
  modal.style.display = "none";
});

// Handle form submission (search)
document.getElementById("bookingForm").addEventListener("submit", function(e) {
  e.preventDefault();
  const checkin = document.getElementById("checkin").value;
  const checkout = document.getElementById("checkout").value;
  const guests = document.getElementById("guests").value;
  alert(`Searching rooms from ${checkin} to ${checkout} for ${guests}`);
  // You can implement actual search/filter logic here
});

// Hamburger menu toggle for mobile
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
hamburger.onclick = function() {
  navMenu.classList.toggle("active");
}

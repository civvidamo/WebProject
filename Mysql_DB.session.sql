USE luxury_db;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    firstName VARCHAR(100),
    lastName VARCHAR(100),
    email VARCHAR(150) UNIQUE,
    phone VARCHAR(50),
    password VARCHAR(255),
    birthDate DATE,
    isVerified BOOLEAN DEFAULT FALSE,
    joinedDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_code VARCHAR(100),
    room VARCHAR(100),
    guestName VARCHAR(150),
    guestEmail VARCHAR(150),
    guestPhone VARCHAR(50),
    guests INT,
    checkin DATE,
    checkout DATE,
    nights INT,
    total DECIMAL(10,2),
    status VARCHAR(50),
    cancelled BOOLEAN DEFAULT FALSE,
    expired BOOLEAN DEFAULT FALSE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(100),
    price DECIMAL(10,2),
    status VARCHAR(50)
);


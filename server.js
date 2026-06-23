const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   GET USERS
========================= */
app.get('/users', (req, res) => {
    db.query('SELECT * FROM users', (err, result) => {
        if (err) {
            res.status(500).json(err);
        } else {
            res.json(result);
        }
    });
});

/* =========================
   ADD USER
========================= */
app.post('/users', (req, res) => {

    const {
        firstName,
        lastName,
        email,
        phone,
        password,
        birthDate
    } = req.body;

    const sql = `
        INSERT INTO users 
        (firstName, lastName, email, phone, password, birthDate)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [firstName, lastName, email, phone, password, birthDate],
        (err, result) => {
            if (err) {
                res.status(500).json(err);
            } else {
                res.json({
                    message: 'User Added!',
                    id: result.insertId
                });
            }
        }
    );
});

/* =========================
   BOOKINGS
========================= */

app.get('/bookings', (req, res) => {
    db.query('SELECT * FROM bookings', (err, result) => {
        if (err) {
            res.status(500).json(err);
        } else {
            res.json(result);
        }
    });
});

app.post('/bookings', (req, res) => {

    const {
        reference,
        room,
        guestName,
        guestEmail,
        guestPhone,
        guests,
        checkin,
        checkout,
        nights,
        total,
        status
    } = req.body;

    const sql = `
        INSERT INTO bookings
        (
            reference_code,
            room,
            guestName,
            guestEmail,
            guestPhone,
            guests,
            checkin,
            checkout,
            nights,
            total,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        reference,
        room,
        guestName,
        guestEmail,
        guestPhone,
        guests,
        checkin,
        checkout,
        nights,
        total,
        status
    ], (err, result) => {

        if (err) {
            res.status(500).json(err);
        } else {
            res.json({
                message: 'Booking Added!'
            });
        }
    });
});

/* =========================
   ROOMS
========================= */

app.get('/rooms', (req, res) => {

    db.query('SELECT * FROM rooms', (err, result) => {

        if (err) {
            res.status(500).json(err);
        } else {
            res.json(result);
        }
    });
});

app.post('/rooms', (req, res) => {

    const { type, price, status } = req.body;

    const sql = `
        INSERT INTO rooms (type, price, status)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [type, price, status], (err, result) => {

        if (err) {
            res.status(500).json(err);
        } else {
            res.json({
                message: 'Room Added!'
            });
        }
    });
});

app.listen(3000, () => {
    console.log('🚀 Server running on port 3000');
});
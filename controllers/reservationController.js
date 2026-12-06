const dbInstance = require('../config/db');
const db = dbInstance.getConnection();

// READ (GET) - Kuhaon tanang reservations
const getAllReservations = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT r.*, u.name as user_name, rm.room_number, rm.room_type 
            FROM reservations r
            JOIN users u ON r.user_id = u.id
            JOIN rooms rm ON r.room_id = rm.id
            ORDER BY r.id DESC
        `);
        res.status(200).json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// CREATE (POST) - Mag-add og bag-ong booking
const createReservation = async (req, res) => {
    const { user_id, room_id, reservation_date, start_time, end_time, purpose } = req.body;
    if (!user_id || !room_id || !reservation_date || !start_time || !end_time || !purpose) {
        return res.status(400).json({ message: "Palihug pun-i ang tanang fields." });
    }
    try {
        const query = `INSERT INTO reservations (user_id, room_id, reservation_date, start_time, end_time, purpose) VALUES (?, ?, ?, ?, ?, ?)`;
        await db.query(query, [user_id, room_id, reservation_date, start_time, end_time, purpose]);
        res.status(201).json({ message: "Reservation successfully added!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// UPDATE (PUT) - Pag-approve sa status
const updateReservationStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        await db.query('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
        res.status(200).json({ message: "Status updated successfully!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE (DELETE) - Pag-cancel/delete sa record
const deleteReservation = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM reservations WHERE id = ?', [id]);
        res.status(200).json({ message: "Reservation deleted successfully!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getAllReservations, createReservation, updateReservationStatus, deleteReservation };
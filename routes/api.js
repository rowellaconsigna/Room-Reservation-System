const express = require('express');
const router = express.Router();
const { getAllReservations, createReservation, updateReservationStatus, deleteReservation } = require('../controllers/reservationController');

router.get('/reservations', getAllReservations);
router.post('/reservations', createReservation);
router.put('/reservations/:id', updateReservationStatus);
router.delete('/reservations/:id', deleteReservation);

module.exports = router;
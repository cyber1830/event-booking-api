const express = require('express');
const { body } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const { getMyBookings, getOrganizerBookings, createBooking, cancelBooking } = require('../controllers/bookingController');

const router = express.Router();

router.get('/my', auth, authorize('customer'), getMyBookings);

// Get bookings for organizer's events
router.get('/organizer', auth, authorize('organizer'), getOrganizerBookings);

router.post('/', auth, authorize('customer'), [
  body('eventId').isMongoId(),
  body('tickets').isInt({ min: 1 })
], createBooking);

router.put('/:id/cancel', auth, authorize('customer'), cancelBooking);

module.exports = router;
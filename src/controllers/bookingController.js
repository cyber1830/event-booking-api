const { validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { bookingConfirmationQueue } = require('../jobs/bookingConfirmationJob');

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('event', 'title date location price')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getOrganizerBookings = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).select('_id');
    const eventIds = events.map(e => e._id);

    const bookings = await Booking.find({ event: { $in: eventIds } })
      .populate('event', 'title date location price')
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createBooking = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { eventId, tickets } = req.body;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    // Check if event has enough capacity
    if (event.bookedCount + tickets > event.capacity) {
      return res.status(400).json({ message: 'Not enough tickets available' });
    }
    // Check if customer already has a booking for this event
    const existingBooking = await Booking.findOne({ event: eventId, customer: req.user._id, status: 'confirmed' });
    if (existingBooking) {
      return res.status(400).json({ message: 'You already have a booking for this event' });
    }
    const totalAmount = tickets * event.price;
    const booking = new Booking({
      event: eventId,
      customer: req.user._id,
      tickets,
      totalAmount
    });
    await booking.save();
    // Update event booked count
    event.bookedCount += tickets;
    await event.save();
    await booking.populate('event', 'title date location price');
    bookingConfirmationQueue.add({ bookingId: booking._id });
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, customer: req.user._id, status: 'confirmed' });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Update event booked count
    await Event.findByIdAndUpdate(booking.event, { $inc: { bookedCount: -booking.tickets } });

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getMyBookings, getOrganizerBookings, createBooking, cancelBooking };
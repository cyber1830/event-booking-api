const Booking = require('../models/Booking');
const User = require('../models/User');
const SimpleQueue = require('./simpleQueue');

const eventUpdateProcessor = async (job) => {
  const { eventId } = job;
  // Find customers who booked this event
  const bookings = await Booking.find({ event: eventId, status: 'confirmed' }).populate('customer', 'email');
  const customerEmails = bookings.map(booking => booking.customer.email);
  console.log(`Sending event update notification to ${customerEmails.length} customers for event ${eventId}`);
  customerEmails.forEach(email => {
    console.log(`Notification sent to ${email}: Event ${eventId} has been updated`);
  });
  await new Promise(resolve => setTimeout(resolve, 2000));
  console.log(`Event update notifications sent for event ${eventId}`);
};

const eventUpdateQueue = new SimpleQueue(eventUpdateProcessor);

module.exports = { eventUpdateQueue };
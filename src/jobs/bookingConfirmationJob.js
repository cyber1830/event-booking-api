const SimpleQueue = require('./simpleQueue');

// Processor function for booking confirmation
const bookingConfirmationProcessor = async (job) => {
  const { bookingId } = job;
  
  // Simulate sending email
  console.log(`Sending booking confirmation email for booking ${bookingId}`);
  
  // In a real app, this would send an actual email
  // For demo, just log
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
  
  console.log(`Booking confirmation email sent for booking ${bookingId}`);
};

// Create queue instance
const bookingConfirmationQueue = new SimpleQueue(bookingConfirmationProcessor);

module.exports = { bookingConfirmationQueue };
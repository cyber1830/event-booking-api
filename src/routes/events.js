const express = require('express');
const { body } = require('express-validator');
const { auth, authorize } = require('../middleware/auth');
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');

const router = express.Router();

router.get('/', getEvents);

router.get('/:id', getEvent);

router.post('/', auth, authorize('organizer'), [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('date').isISO8601().withMessage('Invalid date format'),
  body('location').trim().isLength({ min: 3 }),
  body('capacity').isInt({ min: 1 }),
  body('price').isFloat({ min: 0 })
], createEvent);

router.put('/:id', auth, authorize('organizer'), [
  body('title').optional().trim().isLength({ min: 3 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('date').optional().isISO8601(),
  body('location').optional().trim().isLength({ min: 3 }),
  body('capacity').optional().isInt({ min: 1 }),
  body('price').optional().isFloat({ min: 0 })
], updateEvent);

router.delete('/:id', auth, authorize('organizer'), deleteEvent);

module.exports = router;
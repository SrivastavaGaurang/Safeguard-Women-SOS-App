const express = require('express');
const router = express.Router();
const { getContacts, addContact, removeContact, verifyContact } = require('../controllers/contactController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getContacts);
router.post('/', addContact);
router.delete('/:contactId', removeContact);
router.put('/:contactId/verify', verifyContact);

module.exports = router;

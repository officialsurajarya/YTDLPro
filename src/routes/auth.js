const express = require('express');
const router = express.Router();

router.post('/register', (req, res) => res.json({ success: true, message: 'Register endpoint stub' }));
router.post('/login', (req, res) => res.json({ success: true, message: 'Login endpoint stub' }));
router.post('/logout', (req, res) => res.json({ success: true, message: 'Logout endpoint stub' }));
router.post('/refresh', (req, res) => res.json({ success: true, message: 'Refresh endpoint stub' }));

module.exports = router;

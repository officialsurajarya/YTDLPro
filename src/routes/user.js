const express = require('express');
const router = express.Router();

router.get('/profile', (req, res) => res.json({ success: true, profile: {} }));

module.exports = router;

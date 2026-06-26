const express = require('express');
const router = express.Router();

router.get('/stats', (req, res) => res.json({ success: true, stats: {} }));

module.exports = router;

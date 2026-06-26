const express = require('express');
const router = express.Router();

router.post('/', (req, res) => res.json({ success: true, message: 'Download queue endpoint stub' }));
router.get('/', (req, res) => res.json({ success: true, downloads: [] }));

module.exports = router;

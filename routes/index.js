const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'Red de Bicicletas' });
});

module.exports = router;
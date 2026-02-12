const express = require('express');
const router = express();
const controllers = require('../controller/walletControllers');

router.post('/wallets', controllers.createWallet);
router.post('/wallets/:userId/create', controllers.creditWallet);
router.post('/wallets/:userId/debit', controllers.debitWallet);
router.get('/wallets/:userId', controllers.getWallet);


module.exports = router;
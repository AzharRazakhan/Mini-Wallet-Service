const walletModels = require('../models/walletModel');
const transactionModel = require('../models/transactionModel');

exports.createWallet = async (req, res, next) => {
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ message: "userId is required" });
        }

        const wallet = await walletModels.create({ userId });

        return res.status(201).json({
            message: "Wallet is create Successfully",
            data: wallet
        })

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "Wallet already exists" });
        }

        return res.status(500).json({ message: "Internal server error" });
    }
}


exports.creditWallet = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { amount, referenceId } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            })
        }


        if (!referenceId) {
            return res.status(400).json({
                message: "referenceId is required"
            })
        }

        const wallet = await walletModels.findOne({ userId })
        if (!wallet) {
            return res.status(400).json({
                message: "wallet is not found out"
            })
        }

        await transactionModel.create({
            walletId: wallet._id,
            type: "CREDIT",
            amount: amount,
            status: "SUCCESS",
            referenceId,
        })


        const updateWalled = await walletModels.findOneAndUpdate(
            { userId: userId },
            { $inc: { balance: amount } },
            { new: true }
        );

        return res.status(201).json({
            message: "Wallet is credit balance Successfully",
            balance: updateWalled.balance
        })



    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "Duplicate referenceId" });
        }
        return res.status(500).json({ message: "Internal server error", error: error });
    }
}


exports.debitWallet = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { amount, referenceId } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than 0"
            })
        }


        if (!referenceId) {
            return res.status(400).json({
                message: "referenceId is required"
            })
        }

        const wallet = await walletModels.findOne({ userId })
        if (!wallet) {
            return res.status(400).json({
                message: "wallet is not found out"
            })
        }


        const updatedWallet = await walletModels.findOneAndUpdate(
            {
                userId,
                balance: { $gte: amount }
            },
            { $inc: { balance: -amount } },
            { new: true }
        );


        if (!updatedWallet) {
            await transactionModel.create({
                walletId: wallet._id,
                type: "DEBIT",
                amount: amount,
                status: "FAILED",
                referenceId,
                failureReason: 'Insufficient Balance'
            })

            return res.status(400).json({
                message: "Insufficient Balance"
            })
        }
        await transactionModel.create({
            walletId: wallet._id,
            type: "CREDIT",
            amount: amount,
            status: "SUCCESS",
            referenceId,
        })
        return res.status(201).json({
            message: "debitWallet is create Successfully",
            data: updatedWallet.balance
        })

    } catch (error) {

        if (error.code === 11000) {
            return res.status(400).json({ message: "Duplicate referenceId" });
        }
        return res.status(500).json({ message: "Internal server error", error: error });
    }
}


exports.getWallet = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const wallet = await walletModels.findOne({ userId })

        if (!wallet) {
            return res.status(400).json({
                message: "wallet not found"
            })
        }

        const transaction = await transactionModel.findOne({
            walletId: wallet._id
        });

        return res.status(201).json({
            message: "get Wallet Details",
            userId: wallet.userId,
            balance: wallet.balance,
            transaction
        })

    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error: error });
    }
}


exports.check = (req, res, next) => {
    return res.status(201).json({
        message: "get Wallet Details",
    })

}
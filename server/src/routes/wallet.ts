import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { prisma } from '../index';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Get wallet balance and details
router.get('/balance', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const userId = req.user.id;

    const wallet = await prisma.wallet.findUnique({
      where: { userId },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            type: true,
            amount: true,
            balance: true,
            description: true,
            referenceId: true,
            createdAt: true
          }
        }
      }
    });

    if (!wallet) {
      return res.status(404).json({
        error: 'Wallet not found',
        message: 'Wallet not found for this user'
      });
    }

    res.json({
      wallet: {
        id: wallet.id,
        balance: wallet.balance,
        holdAmount: wallet.holdAmount,
        availableAmount: wallet.availableAmount,
        recentTransactions: wallet.transactions
      }
    });
  } catch (error) {
    logger.error('Get wallet balance error:', error);
    res.status(500).json({
      error: 'Failed to fetch wallet',
      message: 'An error occurred while fetching wallet details'
    });
  }
});

// Get wallet transactions
router.get('/transactions', [
  query('type').optional().isIn(['DEPOSIT', 'WITHDRAWAL', 'INVESTMENT', 'DISTRIBUTION', 'FEE', 'ADJUSTMENT']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('startDate').optional().isISO8601().toDate(),
  query('endDate').optional().isISO8601().toDate()
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const { type, page = 1, limit = 20, startDate, endDate } = req.query;
    const userId = req.user.id;
    const skip = (Number(page) - 1) * Number(limit);

    const wallet = await prisma.wallet.findUnique({
      where: { userId },
      select: { id: true }
    });

    if (!wallet) {
      return res.status(404).json({
        error: 'Wallet not found',
        message: 'Wallet not found for this user'
      });
    }

    const where: any = { walletId: wallet.id };
    if (type) where.type = type;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [transactions, total] = await Promise.all([
      prisma.walletTransaction.findMany({
        where,
        select: {
          id: true,
          type: true,
          amount: true,
          balance: true,
          description: true,
          referenceId: true,
          metadata: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.walletTransaction.count({ where })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      transactions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages,
        hasNext: Number(page) < totalPages,
        hasPrev: Number(page) > 1
      }
    });
  } catch (error) {
    logger.error('Get wallet transactions error:', error);
    res.status(500).json({
      error: 'Failed to fetch transactions',
      message: 'An error occurred while fetching wallet transactions'
    });
  }
});

// Add funds to wallet (deposit)
router.post('/deposit', [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('paymentMethod').isString().notEmpty().withMessage('Payment method is required'),
  body('reference').optional().isString(),
  body('description').optional().isString()
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const { amount, paymentMethod, reference, description } = req.body;
    const userId = req.user.id;

    // Verify amount is reasonable
    if (amount > 10000000) { // 1 crore limit
      return res.status(400).json({
        error: 'Amount too large',
        message: 'Deposit amount cannot exceed ₹1,00,00,000'
      });
    }

    const wallet = await prisma.wallet.findUnique({
      where: { userId }
    });

    if (!wallet) {
      return res.status(404).json({
        error: 'Wallet not found',
        message: 'Wallet not found for this user'
      });
    }

    // TODO: Integrate with payment gateway (Razorpay/Stripe)
    // For now, simulate successful payment
    const paymentStatus = 'SUCCESS';
    const paymentReference = reference || `DEP_${Date.now()}`;

    if (paymentStatus === 'SUCCESS') {
      // Update wallet balance
      await prisma.wallet.update({
        where: { userId },
        data: {
          balance: { increment: amount },
          availableAmount: { increment: amount }
        }
      });

      // Create wallet transaction
      const transaction = await prisma.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'DEPOSIT',
          amount: amount,
          balance: Number(wallet.balance) + amount,
          description: description || `Deposit via ${paymentMethod}`,
          referenceId: paymentReference,
          metadata: {
            paymentMethod,
            paymentReference,
            originalAmount: amount
          }
        }
      });

      logger.info('Wallet deposit successful', {
        userId,
        amount,
        paymentMethod,
        paymentReference,
        transactionId: transaction.id
      });

      res.status(201).json({
        message: 'Deposit successful',
        transaction: {
          id: transaction.id,
          amount: transaction.amount,
          balance: transaction.balance,
          description: transaction.description,
          referenceId: transaction.referenceId,
          createdAt: transaction.createdAt
        }
      });
    } else {
      res.status(400).json({
        error: 'Payment failed',
        message: 'Payment processing failed. Please try again.'
      });
    }
  } catch (error) {
    logger.error('Wallet deposit error:', error);
    res.status(500).json({
      error: 'Deposit failed',
      message: 'An error occurred while processing the deposit'
    });
  }
});

// Withdraw funds from wallet
router.post('/withdraw', [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('bankAccountId').isString().notEmpty().withMessage('Bank account ID is required'),
  body('description').optional().isString()
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const { amount, bankAccountId, description } = req.body;
    const userId = req.user.id;

    // Verify bank account belongs to user
    const bankAccount = await prisma.bankAccount.findFirst({
      where: {
        id: bankAccountId,
        userId,
        isActive: true
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        error: 'Bank account not found',
        message: 'Invalid or inactive bank account'
      });
    }

    // Check wallet balance
    const wallet = await prisma.wallet.findUnique({
      where: { userId }
    });

    if (!wallet || Number(wallet.availableAmount) < amount) {
      return res.status(400).json({
        error: 'Insufficient funds',
        message: 'Insufficient funds in wallet for withdrawal'
      });
    }

    // Verify withdrawal limits
    if (amount < 100) { // Minimum withdrawal
      return res.status(400).json({
        error: 'Amount too small',
        message: 'Minimum withdrawal amount is ₹100'
      });
    }

    if (amount > 1000000) { // Maximum withdrawal
      return res.status(400).json({
        error: 'Amount too large',
        message: 'Maximum withdrawal amount is ₹10,00,000'
      });
    }

    // TODO: Integrate with bank transfer API
    // For now, simulate successful withdrawal
    const withdrawalStatus = 'PROCESSING';
    const withdrawalReference = `WD_${Date.now()}`;

    if (withdrawalStatus === 'PROCESSING') {
      // Update wallet balance
      await prisma.wallet.update({
        where: { userId },
        data: {
          balance: { decrement: amount },
          availableAmount: { decrement: amount }
        }
      });

      // Create wallet transaction
      const transaction = await prisma.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'WITHDRAWAL',
          amount: -amount,
          balance: Number(wallet.balance) - amount,
          description: description || `Withdrawal to ${bankAccount.bankName} - ${bankAccount.accountNumber}`,
          referenceId: withdrawalReference,
          metadata: {
            bankAccountId,
            bankName: bankAccount.bankName,
            accountNumber: bankAccount.accountNumber,
            withdrawalReference
          }
        }
      });

      logger.info('Wallet withdrawal initiated', {
        userId,
        amount,
        bankAccountId,
        withdrawalReference,
        transactionId: transaction.id
      });

      res.status(201).json({
        message: 'Withdrawal initiated successfully',
        transaction: {
          id: transaction.id,
          amount: transaction.amount,
          balance: transaction.balance,
          description: transaction.description,
          referenceId: transaction.referenceId,
          status: withdrawalStatus,
          createdAt: transaction.createdAt
        }
      });
    } else {
      res.status(400).json({
        error: 'Withdrawal failed',
        message: 'Withdrawal processing failed. Please try again.'
      });
    }
  } catch (error) {
    logger.error('Wallet withdrawal error:', error);
    res.status(500).json({
      error: 'Withdrawal failed',
      message: 'An error occurred while processing the withdrawal'
    });
  }
});

// Get bank accounts
router.get('/bank-accounts', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const userId = req.user.id;

    const bankAccounts = await prisma.bankAccount.findMany({
      where: {
        userId,
        isActive: true
      },
      select: {
        id: true,
        accountNumber: true,
        ifscCode: true,
        bankName: true,
        accountType: true,
        isDefault: true,
        createdAt: true
      },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    res.json({
      bankAccounts
    });
  } catch (error) {
    logger.error('Get bank accounts error:', error);
    res.status(500).json({
      error: 'Failed to fetch bank accounts',
      message: 'An error occurred while fetching bank accounts'
    });
  }
});

// Add bank account
router.post('/bank-accounts', [
  body('accountNumber').isString().notEmpty().withMessage('Account number is required'),
  body('ifscCode').isString().notEmpty().withMessage('IFSC code is required'),
  body('bankName').isString().notEmpty().withMessage('Bank name is required'),
  body('accountType').isString().notEmpty().withMessage('Account type is required'),
  body('isDefault').optional().isBoolean()
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const { accountNumber, ifscCode, bankName, accountType, isDefault = false } = req.body;
    const userId = req.user.id;

    // Check if account already exists
    const existingAccount = await prisma.bankAccount.findFirst({
      where: {
        userId,
        accountNumber,
        bankName
      }
    });

    if (existingAccount) {
      return res.status(409).json({
        error: 'Account already exists',
        message: 'This bank account is already registered'
      });
    }

    // If setting as default, unset other default accounts
    if (isDefault) {
      await prisma.bankAccount.updateMany({
        where: {
          userId,
          isDefault: true
        },
        data: {
          isDefault: false
        }
      });
    }

    // Create bank account
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId,
        accountNumber,
        ifscCode,
        bankName,
        accountType,
        isDefault
      }
    });

    logger.info('Bank account added', {
      userId,
      bankAccountId: bankAccount.id,
      bankName,
      accountNumber
    });

    res.status(201).json({
      message: 'Bank account added successfully',
      bankAccount: {
        id: bankAccount.id,
        accountNumber: bankAccount.accountNumber,
        ifscCode: bankAccount.ifscCode,
        bankName: bankAccount.bankName,
        accountType: bankAccount.accountType,
        isDefault: bankAccount.isDefault,
        createdAt: bankAccount.createdAt
      }
    });
  } catch (error) {
    logger.error('Add bank account error:', error);
    res.status(500).json({
      error: 'Failed to add bank account',
      message: 'An error occurred while adding the bank account'
    });
  }
});

// Set default bank account
router.patch('/bank-accounts/:accountId/default', [
  param('accountId').isString().notEmpty().withMessage('Account ID is required')
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const { accountId } = req.params;
    const userId = req.user.id;

    // Verify account belongs to user
    const bankAccount = await prisma.bankAccount.findFirst({
      where: {
        id: accountId,
        userId,
        isActive: true
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        error: 'Bank account not found',
        message: 'Invalid or inactive bank account'
      });
    }

    // Unset other default accounts
    await prisma.bankAccount.updateMany({
      where: {
        userId,
        isDefault: true
      },
      data: {
        isDefault: false
      }
    });

    // Set this account as default
    await prisma.bankAccount.update({
      where: { id: accountId },
      data: { isDefault: true }
    });

    logger.info('Default bank account updated', {
      userId,
      bankAccountId: accountId
    });

    res.json({
      message: 'Default bank account updated successfully'
    });
  } catch (error) {
    logger.error('Set default bank account error:', error);
    res.status(500).json({
      error: 'Failed to update default account',
      message: 'An error occurred while updating the default account'
    });
  }
});

// Remove bank account
router.delete('/bank-accounts/:accountId', [
  param('accountId').isString().notEmpty().withMessage('Account ID is required')
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const { accountId } = req.params;
    const userId = req.user.id;

    // Verify account belongs to user
    const bankAccount = await prisma.bankAccount.findFirst({
      where: {
        id: accountId,
        userId
      }
    });

    if (!bankAccount) {
      return res.status(404).json({
        error: 'Bank account not found',
        message: 'Bank account not found'
      });
    }

    // Soft delete account
    await prisma.bankAccount.update({
      where: { id: accountId },
      data: { isActive: false }
    });

    // If this was the default account, set another as default
    if (bankAccount.isDefault) {
      const newDefault = await prisma.bankAccount.findFirst({
        where: {
          userId,
          isActive: true,
          id: { not: accountId }
        }
      });

      if (newDefault) {
        await prisma.bankAccount.update({
          where: { id: newDefault.id },
          data: { isDefault: true }
        });
      }
    }

    logger.info('Bank account removed', {
      userId,
      bankAccountId: accountId
    });

    res.json({
      message: 'Bank account removed successfully'
    });
  } catch (error) {
    logger.error('Remove bank account error:', error);
    res.status(500).json({
      error: 'Failed to remove bank account',
      message: 'An error occurred while removing the bank account'
    });
  }
});

export default router;

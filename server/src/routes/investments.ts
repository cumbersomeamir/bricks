import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { prisma } from '../index';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Place investment order
router.post('/orders', [
  body('offeringId').isString().notEmpty().withMessage('Offering ID is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('paymentMethod').optional().isString()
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

    const { offeringId, amount, paymentMethod } = req.body;
    const userId = req.user.id;

    // Verify offering exists and is active
    const offering = await prisma.offering.findFirst({
      where: {
        id: offeringId,
        status: 'ACTIVE'
      },
      include: {
        property: {
          select: {
            name: true,
            riskScore: true
          }
        }
      }
    });

    if (!offering) {
      return res.status(404).json({
        error: 'Offering not found',
        message: 'The requested offering is not available'
      });
    }

    // Check investment limits
    if (amount < Number(offering.minInvestment)) {
      return res.status(400).json({
        error: 'Investment too small',
        message: `Minimum investment amount is ₹${offering.minInvestment}`
      });
    }

    if (amount > Number(offering.maxInvestment)) {
      return res.status(400).json({
        error: 'Investment too large',
        message: `Maximum investment amount is ₹${offering.maxInvestment}`
      });
    }

    // Check if user has sufficient wallet balance
    const wallet = await prisma.wallet.findUnique({
      where: { userId }
    });

    if (!wallet || Number(wallet.availableAmount) < amount) {
      return res.status(400).json({
        error: 'Insufficient funds',
        message: 'Please add funds to your wallet before investing'
      });
    }

    // Calculate units and fees
    const units = Math.floor(amount / Number(offering.unitPrice));
    const totalAmount = units * Number(offering.unitPrice);
    const fees = Number(offering.managementFee) * totalAmount / 100;

    // Check if enough units are available
    const unitsSold = await prisma.unit.aggregate({
      where: { offeringId },
      _sum: { quantity: true }
    });

    const availableUnits = offering.totalUnits - (unitsSold._sum.quantity || 0);
    if (units > availableUnits) {
      return res.status(400).json({
        error: 'Insufficient units',
        message: `Only ${availableUnits} units are available for this investment`
      });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        userId,
        offeringId,
        amount: totalAmount,
        units,
        unitPrice: offering.unitPrice,
        totalAmount: totalAmount + fees,
        fees,
        paymentMethod: paymentMethod || 'WALLET',
        status: 'PENDING'
      },
      include: {
        offering: {
          include: {
            property: {
              select: {
                name: true,
                city: true,
                state: true
              }
            }
          }
        }
      }
    });

    // Hold funds in wallet
    await prisma.wallet.update({
      where: { userId },
      data: {
        holdAmount: { increment: totalAmount + fees },
        availableAmount: { decrement: totalAmount + fees }
      }
    });

    // Create wallet transaction
    await prisma.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: 'INVESTMENT',
        amount: -(totalAmount + fees),
        balance: Number(wallet.balance) - (totalAmount + fees),
        description: `Investment in ${order.offering.property.name}`,
        referenceId: order.id
      }
    });

    logger.info('Investment order created', {
      orderId: order.id,
      userId,
      offeringId,
      amount: totalAmount,
      units
    });

    res.status(201).json({
      message: 'Investment order created successfully',
      order: {
        id: order.id,
        amount: order.amount,
        units: order.units,
        totalAmount: order.totalAmount,
        fees: order.fees,
        status: order.status,
        createdAt: order.createdAt,
        property: order.offering.property
      }
    });
  } catch (error) {
    logger.error('Create investment order error:', error);
    res.status(500).json({
      error: 'Order creation failed',
      message: 'An error occurred while creating the investment order'
    });
  }
});

// Get user's investment orders
router.get('/orders', [
  query('status').optional().isIn(['PENDING', 'PAYMENT_PENDING', 'ALLOCATED', 'FAILED', 'CANCELLED']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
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

    const { status, page = 1, limit = 20 } = req.query;
    const userId = req.user.id;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { userId };
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          offering: {
            include: {
              property: {
                select: {
                  name: true,
                  city: true,
                  state: true,
                  propertyType: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.order.count({ where })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      orders,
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
    logger.error('Get investment orders error:', error);
    res.status(500).json({
      error: 'Failed to fetch orders',
      message: 'An error occurred while fetching investment orders'
    });
  }
});

// Get user's portfolio
router.get('/portfolio', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please login to continue'
      });
    }

    const userId = req.user.id;

    // Get user's units with offering and property details
    const units = await prisma.unit.findMany({
      where: { userId },
      include: {
        offering: {
          include: {
            property: {
              select: {
                name: true,
                city: true,
                state: true,
                propertyType: true,
                assetClass: true
              }
            },
            valuations: {
              orderBy: { date: 'desc' },
              take: 1,
              select: { value: true, date: true }
            }
          }
        }
      }
    });

    // Get recent distributions
    const distributions = await prisma.distribution.findMany({
      where: { userId },
      include: {
        offering: {
          include: {
            property: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { distributionDate: 'desc' },
      take: 10
    });

    // Calculate portfolio metrics
    let totalInvested = 0;
    let currentValue = 0;
    let totalDistributions = 0;
    let totalUnits = 0;

    const portfolioItems = units.map(unit => {
      const latestValuation = unit.offering.valuations[0];
      const investedAmount = Number(unit.costBasis);
      const currentUnitValue = latestValuation ? Number(latestValuation.value) / unit.offering.totalUnits : Number(unit.offering.unitPrice);
      const currentItemValue = currentUnitValue * unit.quantity;
      const unrealizedGainLoss = currentItemValue - investedAmount;
      const gainLossPercentage = investedAmount > 0 ? (unrealizedGainLoss / investedAmount) * 100 : 0;

      totalInvested += investedAmount;
      currentValue += currentItemValue;
      totalUnits += unit.quantity;

      return {
        id: unit.id,
        property: unit.offering.property,
        units: unit.quantity,
        investedAmount,
        currentValue: currentItemValue,
        unrealizedGainLoss,
        gainLossPercentage,
        costBasis: unit.costBasis,
        lockupUntil: unit.lockupUntil,
        isLocked: unit.isLocked,
        offering: {
          id: unit.offering.id,
          projectedYield: unit.offering.projectedYield,
          distributionFrequency: unit.offering.distributionFrequency,
          lockupPeriod: unit.offering.lockupPeriod,
          exitHorizon: unit.offering.exitHorizon
        }
      };
    });

    // Calculate total distributions
    totalDistributions = distributions.reduce((sum, dist) => sum + Number(dist.netAmount), 0);

    // Calculate overall portfolio metrics
    const totalReturn = currentValue + totalDistributions - totalInvested;
    const totalReturnPercentage = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

    // Group by property type
    const propertyTypeBreakdown = portfolioItems.reduce((breakdown, item) => {
      const type = item.property.propertyType;
      if (!breakdown[type]) {
        breakdown[type] = { count: 0, value: 0, percentage: 0 };
      }
      breakdown[type].count++;
      breakdown[type].value += item.currentValue;
      return breakdown;
    }, {} as Record<string, { count: number; value: number; percentage: number }>);

    // Calculate percentages
    Object.keys(propertyTypeBreakdown).forEach(type => {
      propertyTypeBreakdown[type].percentage = currentValue > 0 ? (propertyTypeBreakdown[type].value / currentValue) * 100 : 0;
    });

    res.json({
      portfolio: {
        summary: {
          totalInvested,
          currentValue,
          totalDistributions,
          totalReturn,
          totalReturnPercentage,
          totalUnits,
          totalProperties: portfolioItems.length
        },
        breakdown: {
          byPropertyType: propertyTypeBreakdown
        },
        items: portfolioItems,
        recentDistributions: distributions
      }
    });
  } catch (error) {
    logger.error('Get portfolio error:', error);
    res.status(500).json({
      error: 'Failed to fetch portfolio',
      message: 'An error occurred while fetching your portfolio'
    });
  }
});

// Get specific investment details
router.get('/orders/:orderId', [
  param('orderId').isString().notEmpty().withMessage('Order ID is required')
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

    const { orderId } = req.params;
    const userId = req.user.id;

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId
      },
      include: {
        offering: {
          include: {
            property: {
              select: {
                name: true,
                description: true,
                city: true,
                state: true,
                propertyType: true,
                assetClass: true,
                riskScore: true
              }
            }
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({
        error: 'Order not found',
        message: 'The requested order does not exist'
      });
    }

    res.json({
      order
    });
  } catch (error) {
    logger.error('Get order details error:', error);
    res.status(500).json({
      error: 'Failed to fetch order',
      message: 'An error occurred while fetching order details'
    });
  }
});

// Cancel investment order
router.post('/orders/:orderId/cancel', [
  param('orderId').isString().notEmpty().withMessage('Order ID is required')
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

    const { orderId } = req.params;
    const userId = req.user.id;

    // Find order
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
        status: 'PENDING'
      }
    });

    if (!order) {
      return res.status(404).json({
        error: 'Order not found',
        message: 'Order not found or cannot be cancelled'
      });
    }

    // Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' }
    });

    // Release held funds
    const wallet = await prisma.wallet.findUnique({
      where: { userId }
    });

    if (wallet) {
      await prisma.wallet.update({
        where: { userId },
        data: {
          holdAmount: { decrement: order.totalAmount },
          availableAmount: { increment: order.totalAmount }
        }
      });

      // Create wallet transaction
      await prisma.walletTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'ADJUSTMENT',
          amount: order.totalAmount,
          balance: Number(wallet.balance) + order.totalAmount,
          description: `Order cancellation refund for order ${orderId}`,
          referenceId: orderId
        }
      });
    }

    logger.info('Investment order cancelled', {
      orderId,
      userId,
      amount: order.totalAmount
    });

    res.json({
      message: 'Order cancelled successfully',
      order: {
        id: order.id,
        status: 'CANCELLED',
        cancelledAt: new Date()
      }
    });
  } catch (error) {
    logger.error('Cancel order error:', error);
    res.status(500).json({
      error: 'Order cancellation failed',
      message: 'An error occurred while cancelling the order'
    });
  }
});

export default router;

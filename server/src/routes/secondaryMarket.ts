import { Router, Request, Response } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { prisma } from '../index';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// Place secondary market order
router.post('/orders', [
  body('offeringId').isString().notEmpty().withMessage('Offering ID is required'),
  body('side').isIn(['BUY', 'SELL']).withMessage('Side must be BUY or SELL'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('price').isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  body('expiresAt').optional().isISO8601().toDate().withMessage('Invalid expiry date')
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

    const { offeringId, side, quantity, price, expiresAt } = req.body;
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
            name: true
          }
        }
      }
    });

    if (!offering) {
      return res.status(404).json({
        error: 'Offering not found',
        message: 'The requested offering is not available for trading'
      });
    }

    // For sell orders, verify user has sufficient units
    if (side === 'SELL') {
      const userUnits = await prisma.unit.findFirst({
        where: {
          userId,
          offeringId
        }
      });

      if (!userUnits || userUnits.quantity < quantity) {
        return res.status(400).json({
          error: 'Insufficient units',
          message: 'You do not have enough units to sell'
        });
      }

      // Check lockup period
      if (userUnits.isLocked && userUnits.lockupUntil && userUnits.lockupUntil > new Date()) {
        return res.status(400).json({
          error: 'Units locked',
          message: 'These units are currently locked and cannot be sold'
        });
      }
    }

    // For buy orders, verify user has sufficient funds
    if (side === 'BUY') {
      const wallet = await prisma.wallet.findUnique({
        where: { userId }
      });

      const totalAmount = quantity * price;
      if (!wallet || Number(wallet.availableAmount) < totalAmount) {
        return res.status(400).json({
          error: 'Insufficient funds',
          message: 'Please add funds to your wallet before placing a buy order'
        });
      }
    }

    // Set default expiry (7 days from now)
    const orderExpiry = expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Create secondary order
    const secondaryOrder = await prisma.secondaryOrder.create({
      data: {
        userId,
        offeringId,
        side,
        quantity,
        price,
        totalAmount: quantity * price,
        status: 'OPEN',
        expiresAt: orderExpiry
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

    // For buy orders, hold funds
    if (side === 'BUY') {
      const wallet = await prisma.wallet.findUnique({
        where: { userId }
      });

      if (wallet) {
        await prisma.wallet.update({
          where: { userId },
          data: {
            holdAmount: { increment: secondaryOrder.totalAmount },
            availableAmount: { decrement: secondaryOrder.totalAmount }
          }
        });

        // Create wallet transaction
        await prisma.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: 'INVESTMENT',
            amount: -secondaryOrder.totalAmount,
            balance: Number(wallet.balance) - secondaryOrder.totalAmount,
            description: `Buy order placed for ${secondaryOrder.offering.property.name}`,
            referenceId: secondaryOrder.id
          }
        });
      }
    }

    logger.info('Secondary market order created', {
      orderId: secondaryOrder.id,
      userId,
      offeringId,
      side,
      quantity,
      price,
      totalAmount: secondaryOrder.totalAmount
    });

    res.status(201).json({
      message: 'Secondary market order created successfully',
      order: {
        id: secondaryOrder.id,
        side: secondaryOrder.side,
        quantity: secondaryOrder.quantity,
        price: secondaryOrder.price,
        totalAmount: secondaryOrder.totalAmount,
        status: secondaryOrder.status,
        expiresAt: secondaryOrder.expiresAt,
        createdAt: secondaryOrder.createdAt,
        property: secondaryOrder.offering.property
      }
    });
  } catch (error) {
    logger.error('Create secondary order error:', error);
    res.status(500).json({
      error: 'Order creation failed',
      message: 'An error occurred while creating the secondary market order'
    });
  }
});

// Get secondary market order book for an offering
router.get('/orderbook/:offeringId', [
  param('offeringId').isString().notEmpty().withMessage('Offering ID is required'),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { offeringId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Verify offering exists
    const offering = await prisma.offering.findFirst({
      where: { id: offeringId },
      select: { id: true, status: true }
    });

    if (!offering) {
      return res.status(404).json({
        error: 'Offering not found',
        message: 'The requested offering does not exist'
      });
    }

    // Get buy orders (highest price first)
    const buyOrders = await prisma.secondaryOrder.findMany({
      where: {
        offeringId,
        side: 'BUY',
        status: 'OPEN',
        expiresAt: { gt: new Date() }
      },
      select: {
        id: true,
        price: true,
        quantity: true,
        totalAmount: true,
        createdAt: true
      },
      orderBy: { price: 'desc' },
      take: Number(limit)
    });

    // Get sell orders (lowest price first)
    const sellOrders = await prisma.secondaryOrder.findMany({
      where: {
        offeringId,
        side: 'SELL',
        status: 'OPEN',
        expiresAt: { gt: new Date() }
      },
      select: {
        id: true,
        price: true,
        quantity: true,
        totalAmount: true,
        createdAt: true
      },
      orderBy: { price: 'asc' },
      take: Number(limit)
    });

    // Aggregate orders by price
    const buyAggregated = aggregateOrdersByPrice(buyOrders);
    const sellAggregated = aggregateOrdersByPrice(sellOrders);

    // Get recent trades
    const recentTrades = await prisma.secondaryTrade.findMany({
      where: {
        OR: [
          { buyOrder: { offeringId } },
          { sellOrder: { offeringId } }
        ]
      },
      include: {
        buyOrder: {
          select: { price: true, quantity: true }
        },
        sellOrder: {
          select: { price: true, quantity: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    // Calculate market statistics
    const totalBuyVolume = buyOrders.reduce((sum, order) => sum + order.quantity, 0);
    const totalSellVolume = sellOrders.reduce((sum, order) => sum + order.quantity, 0);
    const spread = sellOrders.length > 0 && buyOrders.length > 0 
      ? sellOrders[0].price - buyOrders[0].price 
      : 0;
    const spreadPercentage = buyOrders.length > 0 && sellOrders.length > 0
      ? (spread / buyOrders[0].price) * 100
      : 0;

    res.json({
      orderBook: {
        buyOrders: buyAggregated,
        sellOrders: sellAggregated,
        totalBuyVolume,
        totalSellVolume,
        spread,
        spreadPercentage
      },
      recentTrades: recentTrades.map(trade => ({
        price: trade.price,
        quantity: trade.quantity,
        totalAmount: trade.totalAmount,
        timestamp: trade.createdAt
      })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        hasMore: buyOrders.length === Number(limit) || sellOrders.length === Number(limit)
      }
    });
  } catch (error) {
    logger.error('Get order book error:', error);
    res.status(500).json({
      error: 'Failed to fetch order book',
      message: 'An error occurred while fetching the order book'
    });
  }
});

// Get user's secondary market orders
router.get('/orders', [
  query('side').optional().isIn(['BUY', 'SELL']),
  query('status').optional().isIn(['OPEN', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'EXPIRED']),
  query('offeringId').optional().isString(),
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

    const { side, status, offeringId, page = 1, limit = 20 } = req.query;
    const userId = req.user.id;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { userId };
    if (side) where.side = side;
    if (status) where.status = status;
    if (offeringId) where.offeringId = offeringId;

    const [orders, total] = await Promise.all([
      prisma.secondaryOrder.findMany({
        where,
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
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.secondaryOrder.count({ where })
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
    logger.error('Get secondary orders error:', error);
    res.status(500).json({
      error: 'Failed to fetch orders',
      message: 'An error occurred while fetching secondary market orders'
    });
  }
});

// Cancel secondary market order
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
    const order = await prisma.secondaryOrder.findFirst({
      where: {
        id: orderId,
        userId,
        status: 'OPEN'
      }
    });

    if (!order) {
      return res.status(404).json({
        error: 'Order not found',
        message: 'Order not found or cannot be cancelled'
      });
    }

    // Update order status
    await prisma.secondaryOrder.update({
      where: { id: orderId },
      data: { status: 'CANCELLED' }
    });

    // For buy orders, release held funds
    if (order.side === 'BUY') {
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
            description: `Buy order cancellation refund for order ${orderId}`,
            referenceId: orderId
          }
        });
      }
    }

    logger.info('Secondary market order cancelled', {
      orderId,
      userId,
      side: order.side,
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
    logger.error('Cancel secondary order error:', error);
    res.status(500).json({
      error: 'Order cancellation failed',
      message: 'An error occurred while cancelling the order'
    });
  }
});

// Get user's trade history
router.get('/trades', [
  query('offeringId').optional().isString(),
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

    const { offeringId, page = 1, limit = 20 } = req.query;
    const userId = req.user.id;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {
      OR: [
        { buyOrder: { userId } },
        { sellOrder: { userId } }
      ]
    };

    if (offeringId) {
      where.OR = [
        { buyOrder: { userId, offeringId } },
        { sellOrder: { userId, offeringId } }
      ];
    }

    const [trades, total] = await Promise.all([
      prisma.secondaryTrade.findMany({
        where,
        include: {
          buyOrder: {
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
          },
          sellOrder: {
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
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.secondaryTrade.count({ where })
    ]);

    // Format trades for user
    const formattedTrades = trades.map(trade => {
      const isBuyer = trade.buyOrder.userId === userId;
      const counterparty = isBuyer ? trade.sellOrder.userId : trade.buyOrder.userId;
      const property = isBuyer ? trade.buyOrder.offering.property : trade.sellOrder.offering.property;

      return {
        id: trade.id,
        type: isBuyer ? 'BUY' : 'SELL',
        quantity: trade.quantity,
        price: trade.price,
        totalAmount: trade.totalAmount,
        fees: trade.fees,
        timestamp: trade.createdAt,
        property,
        counterparty,
        settledAt: trade.settledAt
      };
    });

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      trades: formattedTrades,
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
    logger.error('Get trade history error:', error);
    res.status(500).json({
      error: 'Failed to fetch trade history',
      message: 'An error occurred while fetching trade history'
    });
  }
});

// Helper function to aggregate orders by price
function aggregateOrdersByPrice(orders: any[]) {
  const aggregated = new Map();
  
  orders.forEach(order => {
    const price = Number(order.price);
    if (aggregated.has(price)) {
      aggregated.get(price).quantity += order.quantity;
      aggregated.get(price).totalAmount += order.totalAmount;
    } else {
      aggregated.set(price, {
        price,
        quantity: order.quantity,
        totalAmount: order.totalAmount
      });
    }
  });

  return Array.from(aggregated.values());
}

export default router;

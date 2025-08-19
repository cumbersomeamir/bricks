import { Router, Request, Response } from 'express';
import { query, param, validationResult } from 'express-validator';
import { prisma } from '../index';
import { logger } from '../utils/logger';

const router = Router();

// Get all properties with filtering and pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('propertyType').optional().isIn(['OFFICE', 'RETAIL', 'WAREHOUSE', 'RESIDENTIAL', 'HOTEL', 'INDUSTRIAL']),
  query('assetClass').optional().isIn(['CORE', 'CORE_PLUS', 'VALUE_ADD', 'OPPORTUNISTIC']),
  query('city').optional().isString().trim(),
  query('state').optional().isString().trim(),
  query('minYield').optional().isFloat({ min: 0 }).withMessage('Min yield must be a positive number'),
  query('maxYield').optional().isFloat({ min: 0 }).withMessage('Max yield must be a positive number'),
  query('minInvestment').optional().isFloat({ min: 0 }).withMessage('Min investment must be a positive number'),
  query('maxInvestment').optional().isFloat({ min: 0 }).withMessage('Max investment must be a positive number'),
  query('riskScore').optional().isInt({ min: 1, max: 100 }).withMessage('Risk score must be between 1 and 100'),
  query('sortBy').optional().isIn(['name', 'riskScore', 'projectedYield', 'createdAt']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      page = 1,
      limit = 20,
      propertyType,
      assetClass,
      city,
      state,
      minYield,
      maxYield,
      minInvestment,
      maxInvestment,
      riskScore,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    // Build where clause
    const where: any = {
      isActive: true,
      offering: {
        status: 'ACTIVE'
      }
    };

    if (propertyType) where.propertyType = propertyType;
    if (assetClass) where.assetClass = assetClass;
    if (city) where.city = { contains: city as string, mode: 'insensitive' };
    if (state) where.state = { contains: state as string, mode: 'insensitive' };
    if (riskScore) where.riskScore = { lte: Number(riskScore) };

    // Build offering where clause
    if (minYield || maxYield || minInvestment || maxInvestment) {
      where.offering = {
        ...where.offering,
        ...(minYield && { projectedYield: { gte: Number(minYield) } }),
        ...(maxYield && { projectedYield: { lte: Number(maxYield) } }),
        ...(minInvestment && { minInvestment: { gte: Number(minInvestment) } }),
        ...(maxInvestment && { maxInvestment: { lte: Number(maxInvestment) } })
      };
    }

    // Get properties with count
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          offering: {
            select: {
              id: true,
              spvName: true,
              totalUnits: true,
              unitPrice: true,
              minInvestment: true,
              maxInvestment: true,
              totalRaised: true,
              projectedYield: true,
              managementFee: true,
              performanceFee: true,
              lockupPeriod: true,
              exitHorizon: true,
              distributionFrequency: true,
              startDate: true,
              endDate: true
            }
          },
          valuations: {
            orderBy: { date: 'desc' },
            take: 1,
            select: {
              value: true,
              date: true,
              method: true
            }
          },
          rentRolls: {
            where: { isActive: true },
            select: {
              tenantName: true,
              rentPerMonth: true,
              leaseEnd: true
            }
          },
          _count: {
            select: {
              documents: true,
              announcements: true
            }
          }
        },
        orderBy: {
          [sortBy as string]: sortOrder
        },
        skip,
        take: Number(limit)
      }),
      prisma.property.count({ where })
    ]);

    // Calculate additional metrics
    const propertiesWithMetrics = properties.map(property => {
      const latestValuation = property.valuations[0];
      const totalMonthlyRent = property.rentRolls.reduce((sum, rent) => sum + Number(rent.rentPerMonth), 0);
      const occupancyRate = property.occupancyRate;
      
      // Calculate cap rate if valuation exists
      const capRate = latestValuation ? (totalMonthlyRent * 12 / Number(latestValuation.value)) * 100 : null;

      return {
        ...property,
        metrics: {
          capRate,
          totalMonthlyRent,
          occupancyRate,
          documentCount: property._count.documents,
          announcementCount: property._count.announcements
        },
        valuations: undefined,
        rentRolls: undefined,
        _count: undefined
      };
    });

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      properties: propertiesWithMetrics,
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
    logger.error('Get properties error:', error);
    res.status(500).json({
      error: 'Failed to fetch properties',
      message: 'An error occurred while fetching properties'
    });
  }
});

// Get property by ID with detailed information
router.get('/:id', [
  param('id').isString().notEmpty().withMessage('Property ID is required')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        offering: {
          include: {
            _count: {
              select: {
                orders: true,
                units: true,
                distributions: true
              }
            }
          }
        },
        valuations: {
          orderBy: { date: 'desc' },
          select: {
            id: true,
            value: true,
            date: true,
            method: true,
            notes: true
          }
        },
        rentRolls: {
          where: { isActive: true },
          orderBy: { leaseEnd: 'asc' },
          select: {
            id: true,
            tenantName: true,
            unitNumber: true,
            area: true,
            rentPerMonth: true,
            leaseStart: true,
            leaseEnd: true
          }
        },
        documents: {
          where: { isPublic: true },
          select: {
            id: true,
            type: true,
            name: true,
            url: true,
            size: true,
            mimeType: true,
            createdAt: true
          }
        },
        announcements: {
          orderBy: { publishedAt: 'desc' },
          take: 10,
          select: {
            id: true,
            title: true,
            content: true,
            type: true,
            isImportant: true,
            publishedAt: true
          }
        }
      }
    });

    if (!property) {
      return res.status(404).json({
        error: 'Property not found',
        message: 'The requested property does not exist'
      });
    }

    if (!property.isActive) {
      return res.status(404).json({
        error: 'Property not available',
        message: 'This property is not currently available'
      });
    }

    // Calculate financial metrics
    const latestValuation = property.valuations[0];
    const totalMonthlyRent = property.rentRolls.reduce((sum, rent) => sum + Number(rent.rentPerMonth), 0);
    const annualRent = totalMonthlyRent * 12;
    const capRate = latestValuation ? (annualRent / Number(latestValuation.value)) * 100 : null;
    
    // Calculate lease expiry profile
    const now = new Date();
    const leaseExpiryProfile = property.rentRolls.reduce((profile, rent) => {
      const yearsToExpiry = (new Date(rent.leaseEnd).getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 365);
      if (yearsToExpiry <= 1) profile.within1Year++;
      else if (yearsToExpiry <= 3) profile.within3Years++;
      else if (yearsToExpiry <= 5) profile.within5Years++;
      else profile.beyond5Years++;
      return profile;
    }, { within1Year: 0, within3Years: 0, within5Years: 0, beyond5Years: 0 });

    // Calculate investment metrics
    const totalUnits = property.offering?.totalUnits || 0;
    const unitsSold = property.offering?._count.units || 0;
    const unitsAvailable = totalUnits - unitsSold;
    const fillRate = totalUnits > 0 ? (unitsSold / totalUnits) * 100 : 0;

    const propertyWithMetrics = {
      ...property,
      financialMetrics: {
        capRate,
        totalMonthlyRent,
        annualRent,
        latestValuation: latestValuation ? {
          value: latestValuation.value,
          date: latestValuation.date,
          method: latestValuation.method
        } : null
      },
      leaseProfile: {
        totalTenants: property.rentRolls.length,
        totalArea: property.totalArea,
        averageRentPerSqFt: property.totalArea > 0 ? totalMonthlyRent / Number(property.totalArea) : 0,
        expiryProfile: leaseExpiryProfile
      },
      investmentMetrics: {
        totalUnits,
        unitsSold,
        unitsAvailable,
        fillRate,
        totalInvestors: property.offering?._count.orders || 0,
        totalDistributions: property.offering?._count.distributions || 0
      }
    };

    res.json({
      property: propertyWithMetrics
    });
  } catch (error) {
    logger.error('Get property error:', error);
    res.status(500).json({
      error: 'Failed to fetch property',
      message: 'An error occurred while fetching the property'
    });
  }
});

// Get property documents
router.get('/:id/documents', [
  param('id').isString().notEmpty().withMessage('Property ID is required'),
  query('type').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { id } = req.params;
    const { type, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Verify property exists and is active
    const property = await prisma.property.findUnique({
      where: { id, isActive: true },
      select: { id: true }
    });

    if (!property) {
      return res.status(404).json({
        error: 'Property not found',
        message: 'The requested property does not exist or is not active'
      });
    }

    const where: any = {
      propertyId: id,
      isPublic: true
    };

    if (type) where.type = type;

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        select: {
          id: true,
          type: true,
          name: true,
          url: true,
          size: true,
          mimeType: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.document.count({ where })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      documents,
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
    logger.error('Get property documents error:', error);
    res.status(500).json({
      error: 'Failed to fetch documents',
      message: 'An error occurred while fetching property documents'
    });
  }
});

// Get property announcements
router.get('/:id/announcements', [
  param('id').isString().notEmpty().withMessage('Property ID is required'),
  query('type').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { id } = req.params;
    const { type, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Verify property exists and is active
    const property = await prisma.property.findUnique({
      where: { id, isActive: true },
      select: { id: true }
    });

    if (!property) {
      return res.status(404).json({
        error: 'Property not found',
        message: 'The requested property does not exist or is not active'
      });
    }

    const where: any = { propertyId: id };
    if (type) where.type = type;

    const [announcements, total] = await Promise.all([
      prisma.announcement.findMany({
        where,
        select: {
          id: true,
          title: true,
          content: true,
          type: true,
          isImportant: true,
          publishedAt: true,
          createdAt: true
        },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: Number(limit)
      }),
      prisma.announcement.count({ where })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      announcements,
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
    logger.error('Get property announcements error:', error);
    res.status(500).json({
      error: 'Failed to fetch announcements',
      message: 'An error occurred while fetching property announcements'
    });
  }
});

// Search properties
router.get('/search', [
  query('q').isString().trim().isLength({ min: 2 }).withMessage('Search query must be at least 2 characters'),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { q, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const searchQuery = q as string;

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where: {
          isActive: true,
          offering: {
            status: 'ACTIVE'
          },
          OR: [
            { name: { contains: searchQuery, mode: 'insensitive' } },
            { description: { contains: searchQuery, mode: 'insensitive' } },
            { address: { contains: searchQuery, mode: 'insensitive' } },
            { city: { contains: searchQuery, mode: 'insensitive' } },
            { state: { contains: searchQuery, mode: 'insensitive' } }
          ]
        },
        include: {
          offering: {
            select: {
              id: true,
              spvName: true,
              projectedYield: true,
              minInvestment: true,
              maxInvestment: true,
              totalRaised: true
            }
          },
          valuations: {
            orderBy: { date: 'desc' },
            take: 1,
            select: { value: true, date: true }
          }
        },
        orderBy: [
          { name: 'asc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: Number(limit)
      }),
      prisma.property.count({
        where: {
          isActive: true,
          offering: {
            status: 'ACTIVE'
          },
          OR: [
            { name: { contains: searchQuery, mode: 'insensitive' } },
            { description: { contains: searchQuery, mode: 'insensitive' } },
            { address: { contains: searchQuery, mode: 'insensitive' } },
            { city: { contains: searchQuery, mode: 'insensitive' } },
            { state: { contains: searchQuery, mode: 'insensitive' } }
          ]
        }
      })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      properties,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages,
        hasNext: Number(page) < totalPages,
        hasPrev: Number(page) > 1
      },
      searchQuery
    });
  } catch (error) {
    logger.error('Search properties error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: 'An error occurred while searching properties'
    });
  }
});

export default router;

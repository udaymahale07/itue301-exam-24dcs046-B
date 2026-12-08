const express = require('express');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { cache, HUBS_CACHE_KEY } = require('../utils/cache');

const router = express.Router();

/**
 * GET /api/v1/hubs
 * Public: lists all regional hubs with 60s node-cache and X-Cache HIT/MISS header.
 */
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/v1/hubs/:id
 * Agent only: toggles isOperational and invalidates the cached hubs list.
 */
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

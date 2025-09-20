const express = require("express");
const router = express.Router();
const {
  createShortUrl,
  redirectToOriginal,
  getUrlStats,
  getAllUrls,
} = require("../controllers/urlController");

/**
 * POST /api/shorten
 * Create a new short URL
 * Body: { url: string, customCode?: string }
 */
router.post("/shorturls", createShortUrl);

/**
 * GET /api/stats/:shortCode
 * Get statistics for a short URL
 */
router.get("/shorturls/:shortCode", getUrlStats);

/**
 * GET /api/urls
 * Get all URLs (admin endpoint)
 */
router.get("/urls", getAllUrls);

module.exports = router;

const urlModel = require("../models/urlModel");
const {
  generateShortCode,
  isValidUrl,
  normalizeUrl,
} = require("../utils/urlUtils");

const createShortUrl = async (req, res) => {
  try {
    const { url, customCode } = req.body;

    // Validate input
    if (!url) {
      return res.status(400).json({
        success: false,
        error: "URL is required",
      });
    }

    const normalizedUrl = normalizeUrl(url);
    if (!isValidUrl(normalizedUrl)) {
      return res.status(400).json({
        success: false,
        error: "Invalid URL format",
      });
    }

    // Check if URL already exists
    const existingShortCode = urlModel.findByOriginalUrl(normalizedUrl);
    if (existingShortCode) {
      const existingUrl = urlModel.findByShortCode(existingShortCode);
      return res.status(200).json({
        success: true,
        data: {
          shortCode: existingUrl.shortCode,
          originalUrl: existingUrl.originalUrl,
          shortUrl: `${req.protocol}://${req.get("host")}/${
            existingUrl.shortCode
          }`,
          createdAt: existingUrl.createdAt,
          message: "URL already exists",
        },
      });
    }

    let shortCode;

    // Use custom code if provided
    if (customCode) {
      // Validate custom code
      if (!/^[a-zA-Z0-9]+$/.test(customCode)) {
        return res.status(400).json({
          success: false,
          error: "Custom code can only contain letters and numbers",
        });
      }

      if (customCode.length < 3 || customCode.length > 20) {
        return res.status(400).json({
          success: false,
          error: "Custom code must be between 3 and 20 characters",
        });
      }

      if (urlModel.exists(customCode)) {
        return res.status(409).json({
          success: false,
          error: "Custom code already exists",
        });
      }

      shortCode = customCode;
    } else {
      do {
        shortCode = generateShortCode();
      } while (urlModel.exists(shortCode));
    }

    // Create the URL entry
    const urlData = urlModel.create(shortCode, normalizedUrl, req.ip);

    res.status(201).json({
      success: true,
      data: {
        shortCode: urlData.shortCode,
        originalUrl: urlData.originalUrl,
        shortUrl: `${req.protocol}://${req.get("host")}/${urlData.shortCode}`,
        createdAt: urlData.createdAt,
      },
    });
  } catch (error) {
    console.error("Error creating short URL:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};

const redirectToOriginal = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const urlData = urlModel.findByShortCode(shortCode);

    if (!urlData) {
      return res.status(404).json({
        success: false,
        error: "Short URL not found",
      });
    }

    // Increment click count
    urlModel.incrementClickCount(shortCode);

    // Redirect to original URL
    res.redirect(urlData.originalUrl);
  } catch (error) {
    console.error("Error redirecting URL:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};

const getUrlStats = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const stats = urlModel.getStats(shortCode);

    if (!stats) {
      return res.status(404).json({
        success: false,
        error: "Short URL not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        ...stats,
        shortUrl: `${req.protocol}://${req.get("host")}/${stats.shortCode}`,
      },
    });
  } catch (error) {
    console.error("Error getting URL stats:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};

const getAllUrls = async (req, res) => {
  try {
    const urls = urlModel.getAll();

    res.status(200).json({
      success: true,
      data: urls.map((url) => ({
        ...url,
        shortUrl: `${req.protocol}://${req.get("host")}/${url.shortCode}`,
      })),
    });
  } catch (error) {
    console.error("Error getting all URLs:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
};

module.exports = {
  createShortUrl,
  redirectToOriginal,
  getUrlStats,
  getAllUrls,
};

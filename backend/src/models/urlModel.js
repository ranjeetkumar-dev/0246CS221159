class UrlModel {
  constructor() {
    this.urls = new Map();
    this.urlsByOriginal = new Map(); // For duplicate detection
  }

  create(shortCode, originalUrl, createdBy = null) {
    const urlData = {
      shortCode,
      originalUrl,
      createdBy,
      createdAt: new Date(),
      clickCount: 0,
      lastAccessed: null,
    };

    this.urls.set(shortCode, urlData);
    this.urlsByOriginal.set(originalUrl, shortCode);

    return urlData;
  }

  findByShortCode(shortCode) {
    return this.urls.get(shortCode) || null;
  }

  findByOriginalUrl(originalUrl) {
    return this.urlsByOriginal.get(originalUrl) || null;
  }

  exists(shortCode) {
    return this.urls.has(shortCode);
  }

  incrementClickCount(shortCode) {
    const urlData = this.urls.get(shortCode);
    if (urlData) {
      urlData.clickCount++;
      urlData.lastAccessed = new Date();
      return urlData;
    }
    return null;
  }

  getAll() {
    return Array.from(this.urls.values());
  }

  getStats(shortCode) {
    const urlData = this.urls.get(shortCode);
    if (urlData) {
      return {
        shortCode: urlData.shortCode,
        originalUrl: urlData.originalUrl,
        createdAt: urlData.createdAt,
        clickCount: urlData.clickCount,
        lastAccessed: urlData.lastAccessed,
      };
    }
    return null;
  }
}

// Export singleton instance
module.exports = new UrlModel();

const prisma = require('../Database/db');

/**
 * Fetch all categories for public users (love, career, detailed readings, etc.)
 * GET /api/categories
 */
const getCategories = async (req, res) => {
  try {
    const categories = await prisma.categories.findMany({
      orderBy: { id: 'asc' },
    });

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error('Get Categories Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Kategoriler listelenirken sunucu hatası oluştu.',
    });
  }
};

module.exports = {
  getCategories,
};

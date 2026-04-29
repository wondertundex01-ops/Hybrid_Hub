const express = require('express');
const Meme = require('../models/Meme');

const router = express.Router();

// GET /api/memes - Get memes with pagination
router.get('/', async (req, res) => {
  try {
    const { category, limit = 20, page = 1, sort = 'trending' } = req.query;

    let query = {};
    if (category) query.category = category;

    let sortOptions = {};
    if (sort === 'trending') {
      sortOptions = { likes: -1, createdAt: -1 };
    } else if (sort === 'latest') {
      sortOptions = { createdAt: -1 };
    }

    const memes = await Meme.find(query)
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Meme.countDocuments(query);

    res.json({
      memes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching memes:', error);
    res.status(500).json({ error: 'Failed to fetch memes' });
  }
});

// POST /api/memes - Create new meme
router.post('/', async (req, res) => {
  try {
    const meme = new Meme(req.body);
    await meme.save();
    res.status(201).json(meme);
  } catch (error) {
    console.error('Error creating meme:', error);
    res.status(500).json({ error: 'Failed to create meme' });
  }
});

// POST /api/memes/:id/like - Like a meme
router.post('/:id/like', async (req, res) => {
  try {
    const meme = await Meme.findById(req.params.id);
    if (!meme) {
      return res.status(404).json({ error: 'Meme not found' });
    }

    meme.likes += 1;
    await meme.save();

    res.json({ success: true, likes: meme.likes });
  } catch (error) {
    console.error('Error liking meme:', error);
    res.status(500).json({ error: 'Failed to like meme' });
  }
});

// POST /api/memes/:id/comment - Add comment to meme
router.post('/:id/comment', async (req, res) => {
  try {
    const { user, text } = req.body;
    const meme = await Meme.findById(req.params.id);

    if (!meme) {
      return res.status(404).json({ error: 'Meme not found' });
    }

    meme.comments.push({ user, text });
    await meme.save();

    res.json({ success: true, comments: meme.comments });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// GET /api/memes/trending - Get trending memes
router.get('/trending', async (req, res) => {
  try {
    const memes = await Meme.find()
      .sort({ likes: -1, createdAt: -1 })
      .limit(20);

    res.json(memes);
  } catch (error) {
    console.error('Error fetching trending memes:', error);
    res.status(500).json({ error: 'Failed to fetch trending memes' });
  }
});

// GET /api/memes/:id - Get single meme
router.get('/:id', async (req, res) => {
  try {
    const meme = await Meme.findById(req.params.id);
    if (!meme) {
      return res.status(404).json({ error: 'Meme not found' });
    }

    res.json(meme);
  } catch (error) {
    console.error('Error fetching meme:', error);
    res.status(500).json({ error: 'Failed to fetch meme' });
  }
});

module.exports = router;
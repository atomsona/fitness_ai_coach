const express = require('express');
const router = express.Router();
const Quest = require('../models/quest');
const User = require('../models/user');
const auth = require('../middlewares/auth');


router.get('/', auth, async (req, res) => {
  try {
    const quests = await Quest.find({ isActive: true });
    res.json(quests);
  } catch (error) {
    console.error('Get quests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});


router.post('/start', auth, async (req, res) => {
  try {
    const { questId } = req.body;

    
    const quest = await Quest.findById(questId);
    if (!quest) {
      return res.status(404).json({ message: 'Quest not found' });
    }

    
    if (quest.isPremium && !req.user.isPremium) {
      return res.status(403).json({ message: 'Premium subscription required' });
    }

    
    req.user.xp += quest.xpReward;
    req.user.coins += quest.coinReward;
    req.user.updateLevel();
    
    
    req.user.completedQuests.push({
      questId: quest._id,
      completedAt: new Date()
    });

    await req.user.save();

    res.json({
      message: 'Quest completed successfully!',
      rewards: {
        xp: quest.xpReward,
        coins: quest.coinReward
      },
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        xp: req.user.xp,
        level: req.user.level,
        coins: req.user.coins,
        isPremium: req.user.isPremium
      }
    });
  } catch (error) {
    console.error('Start quest error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});


router.post('/create', auth, async (req, res) => {
  try {
    const { title, description, category, difficulty, xpReward, coinReward, isPremium } = req.body;

    const quest = new Quest({
      title,
      description,
      category,
      difficulty,
      xpReward,
      coinReward,
      isPremium: isPremium || false
    });

    await quest.save();
    res.status(201).json(quest);
  } catch (error) {
    console.error('Create quest error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
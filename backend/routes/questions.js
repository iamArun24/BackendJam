import express from 'express';
import { Question } from '../models/Question.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get all questions
router.get('/', async (req, res) => {
  try {
    const questions = await Question.find()
      .populate('author', 'username avatar')
      .populate({
        path: 'answers',
        populate: {
          path: 'author',
          select: 'username avatar'
        }
      })
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get question by ID
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('author', 'username avatar')
      .populate({
        path: 'answers',
        populate: {
          path: 'author',
          select: 'username avatar'
        }
      });
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create question
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, topics } = req.body;
    const question = new Question({
      title,
      content,
      author: req.user.id,
      topics
    });
    await question.save();
    await question.populate('author', 'username avatar');
    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update question
router.put('/:id', auth, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    if (question.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const { title, content, topics } = req.body;
    question.title = title;
    question.content = content;
    question.topics = topics;
    
    await question.save();
    await question.populate('author', 'username avatar');
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete question
router.delete('/:id', auth, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    if (question.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await question.remove();
    res.json({ message: 'Question deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
import express from 'express';
import { Answer } from '../models/Answer.js';
import { Question } from '../models/Question.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Create answer
router.post('/:questionId', auth, async (req, res) => {
  try {
    const question = await Question.findById(req.params.questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    const answer = new Answer({
      content: req.body.content,
      author: req.user.id,
      question: req.params.questionId
    });

    await answer.save();
    question.answers.push(answer._id);
    await question.save();
    
    await answer.populate('author', 'username avatar');
    res.status(201).json(answer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update answer
router.put('/:id', auth, async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }
    if (answer.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    answer.content = req.body.content;
    await answer.save();
    await answer.populate('author', 'username avatar');
    res.json(answer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete answer
router.delete('/:id', auth, async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }
    if (answer.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Remove answer from question
    await Question.findByIdAndUpdate(answer.question, {
      $pull: { answers: answer._id }
    });

    await answer.remove();
    res.json({ message: 'Answer deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upvote answer
router.post('/:id/upvote', auth, async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    // Remove downvote if exists
    const downvoteIndex = answer.downvotes.indexOf(req.user.id);
    if (downvoteIndex > -1) {
      answer.downvotes.splice(downvoteIndex, 1);
    }

    // Toggle upvote
    const upvoteIndex = answer.upvotes.indexOf(req.user.id);
    if (upvoteIndex > -1) {
      answer.upvotes.splice(upvoteIndex, 1);
    } else {
      answer.upvotes.push(req.user.id);
    }

    await answer.save();
    await answer.populate('author', 'username avatar');
    res.json(answer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Downvote answer
router.post('/:id/downvote', auth, async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    // Remove upvote if exists
    const upvoteIndex = answer.upvotes.indexOf(req.user.id);
    if (upvoteIndex > -1) {
      answer.upvotes.splice(upvoteIndex, 1);
    }

    // Toggle downvote
    const downvoteIndex = answer.downvotes.indexOf(req.user.id);
    if (downvoteIndex > -1) {
      answer.downvotes.splice(downvoteIndex, 1);
    } else {
      answer.downvotes.push(req.user.id);
    }

    await answer.save();
    await answer.populate('author', 'username avatar');
    res.json(answer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
import express from 'express';
import { getPlatformStats, getRecentActivity } from '../controllers/statsController.js';

const router = express.Router();

router.get('/', getPlatformStats);
router.get('/activity', getRecentActivity);

export default router;
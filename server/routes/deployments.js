const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const { ENVIRONMENTS, STATUSES } = require('../models/Deployment');
const c = require('../controllers/deploymentController');

const idRule = param('id').isMongoId().withMessage('Invalid deployment id');

const createRules = [
  body('service').trim().notEmpty().withMessage('Service name is required').isLength({ max: 80 }),
  body('environment').isIn(ENVIRONMENTS).withMessage(`Environment must be one of: ${ENVIRONMENTS.join(', ')}`),
  body('version').trim().notEmpty().withMessage('Version is required').isLength({ max: 40 }),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes can be at most 500 characters'),
  body('deployedAt').optional().isISO8601().withMessage('deployedAt must be a valid date'),
];

const updateRules = [
  body('service').optional().trim().notEmpty().withMessage('Service name cannot be empty'),
  body('environment').optional().isIn(ENVIRONMENTS).withMessage('Invalid environment'),
  body('version').optional().trim().notEmpty().withMessage('Version cannot be empty'),
  body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes can be at most 500 characters'),
  body('deployedAt').optional().isISO8601().withMessage('deployedAt must be a valid date'),
];

router.use(protect);

router.get('/stats', c.stats); // must be declared before '/:id'
router.route('/').get(c.list).post(createRules, validate, c.create);
router
  .route('/:id')
  .get(idRule, validate, c.getOne)
  .put(idRule, updateRules, validate, c.update)
  .delete(idRule, validate, c.remove);

module.exports = router;

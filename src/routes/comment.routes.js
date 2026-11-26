const router = require('express').Router();
const c = require('../controllers/comment.controller');
const v = require('../validators/post.validators');
const { idParam } = require('../validators/common');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/:id', validate({ params: idParam }), c.getComment);
router.patch('/:id', validate({ params: idParam, body: v.updateComment }), c.updateComment);
router.delete('/:id', validate({ params: idParam }), c.deleteComment);

module.exports = router;

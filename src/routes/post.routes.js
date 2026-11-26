const router = require('express').Router();
const c = require('../controllers/post.controller');
const cc = require('../controllers/comment.controller');
const v = require('../validators/post.validators');
const { idParam, pagination } = require('../validators/common');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');

router.use(auth);

// posts
router.post('/', validate({ body: v.createPost }), c.createPost);
router.get('/', validate({ query: pagination }), c.getMyPosts);
router.get('/:id', validate({ params: idParam }), c.getPost);
router.patch('/:id', validate({ params: idParam, body: v.updatePost }), c.updatePost);
router.delete('/:id', validate({ params: idParam }), c.deletePost);

// comments of a post
router.post('/:postId/comments', validate({ params: v.postIdParam, body: v.createComment }), cc.createComment);
router.get('/:postId/comments', validate({ params: v.postIdParam, query: pagination }), cc.getPostComments);

module.exports = router;

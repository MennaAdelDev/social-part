const Post = require('../models/Post');
const Comment = require('../models/Comment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getViewablePost } = require('../utils/postAccess');

const AUTHOR = 'username name avatar';
const paginate = (page, limit, total) => ({ page, limit, total, pages: Math.ceil(total / limit) });

// POST /posts/:postId/comments
exports.createComment = asyncHandler(async (req, res) => {
  const { post } = await getViewablePost(req.user._id, req.params.postId);
  const comment = await Comment.create({ post: post._id, author: req.user._id, content: req.body.content });
  await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } });
  await comment.populate('author', AUTHOR);
  res.status(201).json({ success: true, data: { comment } });
});

// GET /posts/:postId/comments
exports.getPostComments = asyncHandler(async (req, res) => {
  const { post } = await getViewablePost(req.user._id, req.params.postId);
  const { page, limit } = req.query;
  const filter = { post: post._id };
  const [comments, total] = await Promise.all([
    Comment.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('author', AUTHOR),
    Comment.countDocuments(filter),
  ]);
  res.json({ success: true, data: comments, pagination: paginate(page, limit, total) });
});

// GET /comments/:id
exports.getComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, 'Comment not found');
  await getViewablePost(req.user._id, comment.post);
  await comment.populate('author', AUTHOR);
  res.json({ success: true, data: { comment } });
});

// PATCH /comments/:id  (comment owner only)
exports.updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, 'Comment not found');
  if (String(comment.author) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only update your own comments');
  }
  comment.content = req.body.content;
  await comment.save();
  await comment.populate('author', AUTHOR);
  res.json({ success: true, data: { comment } });
});

// DELETE /comments/:id  (comment owner OR post owner)
exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, 'Comment not found');

  const post = await Post.findById(comment.post).select('author');
  const isCommentOwner = String(comment.author) === String(req.user._id);
  const isPostOwner = post && String(post.author) === String(req.user._id);
  if (!isCommentOwner && !isPostOwner) {
    throw new ApiError(403, 'Only the comment owner or the post owner can delete this comment');
  }

  await comment.deleteOne();
  if (post) await Post.updateOne({ _id: post._id, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });
  res.json({ success: true, message: 'Comment deleted' });
});

const Post = require('../models/Post');
const Comment = require('../models/Comment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getViewablePost } = require('../utils/postAccess');

const AUTHOR = 'username name avatar';
const paginate = (page, limit, total) => ({ page, limit, total, pages: Math.ceil(total / limit) });

// POST /posts
exports.createPost = asyncHandler(async (req, res) => {
  const post = await Post.create({ author: req.user._id, content: req.body.content });
  await post.populate('author', AUTHOR);
  res.status(201).json({ success: true, data: { post } });
});

// GET /posts  -> posts of the logged-in user
exports.getMyPosts = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const filter = { author: req.user._id };
  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('author', AUTHOR),
    Post.countDocuments(filter),
  ]);
  res.json({ success: true, data: posts, pagination: paginate(page, limit, total) });
});

// GET /posts/:id
exports.getPost = asyncHandler(async (req, res) => {
  const { post } = await getViewablePost(req.user._id, req.params.id);
  await post.populate('author', AUTHOR);
  res.json({ success: true, data: { post } });
});

// PATCH /posts/:id  (owner only)
exports.updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  if (String(post.author) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only update your own posts');
  }
  post.content = req.body.content;
  await post.save();
  await post.populate('author', AUTHOR);
  res.json({ success: true, data: { post } });
});

// DELETE /posts/:id  (owner only) + removes its comments
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  if (String(post.author) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only delete your own posts');
  }
  await Comment.deleteMany({ post: post._id });
  await post.deleteOne();
  res.json({ success: true, message: 'Post deleted' });
});

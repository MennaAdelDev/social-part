const Post = require('../models/Post');
const Follow = require('../models/Follow');
const ApiError = require('./ApiError');

// Loads a post and makes sure `viewerId` is allowed to see it.
// Posts of private accounts are visible only to the owner and accepted followers.
exports.getViewablePost = async (viewerId, postId) => {
  const post = await Post.findById(postId).populate('author', 'isPrivate');
  if (!post || !post.author) throw new ApiError(404, 'Post not found');

  const authorId = String(post.author._id);
  if (post.author.isPrivate && authorId !== String(viewerId)) {
    const follows = await Follow.exists({ follower: viewerId, following: authorId, status: 'accepted' });
    if (!follows) throw new ApiError(403, 'This account is private');
  }
  return { post, authorId };
};

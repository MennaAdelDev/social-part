const { z } = require('zod');
const { objectId } = require('./common');

const content = (max) => z.string().trim().min(1, 'Content is required').max(max);

exports.createPost = z.object({ content: content(2000) });
exports.updatePost = z.object({ content: content(2000) });

exports.createComment = z.object({ content: content(1000) });
exports.updateComment = z.object({ content: content(1000) });

exports.postIdParam = z.object({ postId: objectId });

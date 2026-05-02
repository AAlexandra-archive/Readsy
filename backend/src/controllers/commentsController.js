import { prisma } from "../config/db.js";

export const getCommentsByPost = async (req, res) => {
  try {
    const { postId } = req.params;

    const comments = await prisma.comment.findMany({
      where: { onPost: postId },
      include: {
        creator: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    res.status(200).json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch comments" });
  }
};

export const createComment = async (req, res) => {
  try {
    const { postId, content } = req.body;

    if (!content) {
      return res.status(400).json({ error: "Comment cannot be empty" });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        onPost: postId,
        createdBy: req.user.id,
      },
      include: {
        creator: true,
      },
    });


    await prisma.post.update({
      where: { id: postId },
      data: {
        commentsIndex: { increment: 1 },
      },
    });

    res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create comment" });
  }
};

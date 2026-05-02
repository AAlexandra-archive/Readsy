import { prisma } from "../config/db.js";


export const createPost = async (req, res) => {
  try {
    const { content, bookId } = req.body;

    let imgUrl = null;
    if (req.file) {
      imgUrl = `/api/uploads/posts/${req.file.filename}`;
    }

    if (!content && !imgUrl) {
      return res.status(400).json({ error: "Post cannot be empty" });
    }

    const post = await prisma.post.create({
      data: {
        content: content || "",
        imgUrl: imgUrl || null,
        bookId: bookId || null,
        createdBy: req.user.id,
      },
      include: {
        creator: true,
        book: true,
      },
    });

    res.status(201).json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create post" });
  }
};


export const getFeedPosts = async (req, res) => {
  try {
    const userId = req.user.id;

    const posts = await prisma.post.findMany({
      where: {
        OR: [
          { createdBy: userId },
          {
            creator: {
              followedBy: {
                some: {
                  followerId: userId,
                },
              },
            },
          },
        ],
      },
      include: {
        creator: true,
        book: true,
        likes: {
          where: {
            userId: userId,
          },
          select: {
            id: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const postsWithLikeStatus = posts.map((post) => ({
      ...post,
      isLiked: post.likes.length > 0,
      likes: undefined, 
    }));

    res.status(200).json(postsWithLikeStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch feed" });
  }
};


export const getPostsByUser = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const posts = await prisma.post.findMany({
      where: {
        createdBy: id,
      },
      include: {
        creator: true,
        book: true,
        likes: {
          where: {
            userId: userId,
          },
          select: {
            id: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const postsWithLikeStatus = posts.map((post) => ({
      ...post,
      isLiked: post.likes.length > 0,
      likes: undefined,
    }));

    res.status(200).json(postsWithLikeStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch user posts" });
  }
};

export const getPostsByBookGoogleId = async (req, res) => {
  try {
    const { googleBookId } = req.params;
    const userId = req.user.id;
    console.log(" Fetching posts for book with Google ID:", googleBookId);

    const posts = await prisma.post.findMany({
      where: {
        book: {
          googleId: googleBookId,
        },
      },
      include: {
        creator: true,
        book: true,
        likes: {
          where: {
            userId: userId,
          },
          select: {
            id: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const postsWithLikeStatus = posts.map((post) => ({
      ...post,
      isLiked: post.likes.length > 0,
      likes: undefined, 
    }));

    console.log(`Found ${posts.length} posts for this book`);
    res.status(200).json(postsWithLikeStatus);
  } catch (err) {
    console.error(" Error fetching posts for book:", err);
    res.status(500).json({ error: "Failed to fetch posts for book" });
  }
};

export const likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if user has already liked this post
    const existingLike = await prisma.postLike.findUnique({
      where: {
        userId_postId: {
          userId: userId,
          postId: id,
        },
      },
    });

    if (existingLike) {
      // Unlike: Remove the like and decrement counter
      await prisma.postLike.delete({
        where: { id: existingLike.id },
      });

      const updatedPost = await prisma.post.update({
        where: { id },
        data: {
          likesIndex: { decrement: 1 },
        },
        include: {
          creator: true,
          book: true,
        },
      });

      res.status(200).json({ ...updatedPost, isLiked: false });
    } else {
      await prisma.postLike.create({
        data: {
          userId: userId,
          postId: id,
        },
      });

      const updatedPost = await prisma.post.update({
        where: { id },
        data: {
          likesIndex: { increment: 1 },
        },
        include: {
          creator: true,
          book: true,
        },
      });

      res.status(200).json({ ...updatedPost, isLiked: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to toggle like on post" });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.createdBy !== userId) return res.status(403).json({ error: "Not authorized" });

    const updatedPost = await prisma.post.update({
      where: { id },
      data: { content },
      include: { creator: true, book: true },
    });

    res.status(200).json(updatedPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update post" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.createdBy !== userId) return res.status(403).json({ error: "Not authorized" });

    await prisma.post.delete({ where: { id } });
    res.status(200).json({ message: "Post deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete post" });
  }
};

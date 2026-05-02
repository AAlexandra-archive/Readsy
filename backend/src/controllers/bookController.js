import { prisma } from "../config/db.js";

export const upsertBook = async (req, res) => {
  try {
    const {
      googleBookId,
      googleId,
      title,
      authors,
      thumbnail,
      description,
    } = req.body;

    const id = googleBookId || googleId;

    if (!id || !title) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const authorsList = Array.isArray(authors) ? authors : 
                       (typeof authors === 'string' ? [authors] : []);

    const book = await prisma.book.upsert({
      where: {
        googleId: id,
      },
      update: {}, 
      create: {
        googleId: id,
        title,
        authors: authorsList,
        thumbnail: thumbnail || null,
        description: description || "",
        addedBy: req.user?.id || null,
      },
    });

    res.status(200).json(book);
  } catch (err) {
    console.error("Upsert book error:", err);
    res.status(500).json({ error: "Failed to upsert book" });
  }
};


export const getBookByGoogleId = async (req, res) => {
  try {
    const { googleBookId } = req.params;

    const book = await prisma.book.findUnique({
      where: { googleId: googleBookId },
      include: {
        readListItems: {
          include: {
            user: true,
          },
          where: {
            review: {
              not: null,
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.status(200).json(book);
  } catch (err) {
    console.error("Get book error:", err);
    res.status(500).json({ error: "Failed to fetch book" });
  }
};

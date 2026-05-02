const getUserReadList = async (req, res) => {
  try {
    const { id } = req.params; 
    const { status } = req.query; 

    const list = await prisma.readListItem.findMany({
      where: {
        userId: id,
        ...(status && { status: status.toUpperCase() }),
      },
      include: {
        book: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      status: "success",
      results: list.length,
      data: list,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch readlist" });
  }
};



const addToReadList = async (req, res) => {
    try {
        console.log("=== Add to ReadList Request ===");
    console.log("User from auth middleware:", req.user);
    console.log("Request body:", req.body);
        const { book, status, rating, review } = req.body;

        if (!book || !book.googleId || !book.title) {
            return res.status(400).json({ error: "Book data is required" });
        }

        console.log("googleId:", book.googleId);
console.log("publishedYear:", book.publishedYear);
console.log("user:", req.user);

        const dbBook = await prisma.book.upsert({
            where: { googleId: book.googleId },
            update: {},
            create: {
                googleId: book.googleId,
                title: book.title,
                authors: book.authors || [],
                thumbnail: book.thumbnail || null,
                publisher: book.publisher || "Unknown",
                publishedYear: book.publishedYear || null,
                description: book.description || "",
                addedBy: req.user.id,
            },
        });

        const existingInReadList = await prisma.readListItem.findUnique({
            where: {
                userId_bookId: {
                    userId: req.user.id,
                    bookId: dbBook.id,
                },
            },
        });

        console.log("existingInReadList:", existingInReadList);

        let readListItem;

        if (existingInReadList) {
            readListItem = await prisma.readListItem.update({
                where: {
                    id: existingInReadList.id,
                },
                data: {
                    status: status ? status.toUpperCase() : existingInReadList.status,
                    rating: rating !== undefined ? Number(rating) : existingInReadList.rating,
                    review: review !== undefined ? review : existingInReadList.review,
                    updatedAt: new Date(),
                },
            });

            return res.status(200).json({
                status: "success",
                message: "ReadList item updated",
                data: {
                    readListItem,
                },
            });
        }

      
        readListItem = await prisma.readListItem.create({
            data: {
                userId: req.user.id,
                bookId: dbBook.id,
                status: status? status.toUpperCase() : "TBR",
                rating: rating? Number(rating) : null,
                review: review || null,
            },
        });

        res.status(201).json({
            status: "success",
            data: {
                readListItem,
            },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to add book to ReadList" });
    }
};


const removeFromReadList = async (req, res) => {
    const readListItem = await prisma.readListItem.findUnique({
        where: { id: req.params.id },
    });

    if(!readListItem) {
        return res.status(404).json({error: "Readlist item not found"});
    }

    //ensure only owner can delete
    if (readListItem.userId !== req.user.id) {
        return res.status(403).json({error: "Not allowed to update this realist item"});
    }

    await prisma.readListItem.delete({
        where: { id: req.params.id }, 
    });

    res.status(200).json({
        status: "success",
        message: "Book removed from readlist",
    });
};

const updateReadList = async (req, res) => {
    const { status, rating, review } = req.body;

    const readListItem = await prisma.readListItem.findUnique({
        where: { id: req.params.id },
    });

    if (!readListItem) {
        return res.status(404).json({error: "Readlist item not found."});
    }

    if (readListItem.userId !== req.user.id) {
        return res
            .status(403)
            .json({error: "Not allowed to update this readlist."});
    }

    const updateData = {};
    if (status !== undefined) updateData.status = status.toUpperCase();
    if (rating !== undefined) updateData.rating = rating;
    if (review !== undefined) updateData.review = review;

    const updatedItem = await prisma.readListItem.update({
        where: { id: req.params.id },
        data: updateData,
    });

    res.status(200).json({
        status: "success",
        data: {
            readListItem: updatedItem,
        },
    });
};

export {addToReadList, removeFromReadList, updateReadList, getUserReadList};
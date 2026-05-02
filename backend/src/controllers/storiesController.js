import { prisma } from "../config/db.js";

export const createStory = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image required" });
    }

    const imgUrl = `/api/uploads/stories/${req.file.filename}`;

    const story = await prisma.story.create({
      data: {
        imgUrl,
        userId: req.user.id,
      },
      include: {
        user: true,
      },
    });

    res.status(201).json(story);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create story" });
  }
};


export const getFeedStories = async (req, res) => {
  try {
    const userId = req.user.id;

    const TWENTY_FOUR_HOURS_AGO = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const stories = await prisma.story.findMany({
      where: {
        createdAt: {
          gte: TWENTY_FOUR_HOURS_AGO,
        },
        OR: [
          { userId },
          {
            user: {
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
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json(stories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stories" });
  }
};

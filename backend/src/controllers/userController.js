import { prisma } from "../config/db.js";


export const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        profilePic: true,
        followedBy: { select: { followerId: true } }, 
        followingUsers: { select: { followingId: true } }, 
      },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({
      ...user,
      followersCount: user.followedBy.length,
      followingCount: user.followingUsers.length,
      followers: user.followedBy.map(f => f.followerId),
      following: user.followingUsers.map(f => f.followingId),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const followUser = async (req, res) => {
  const currentUserId = req.user.id; 
  const { id } = req.params; 

  if (currentUserId === id) return res.status(400).json({ error: "Cannot follow yourself" });

  try {
    const alreadyFollowing = await prisma.follower.findUnique({
      where: { followerId_followingId: { followerId: currentUserId, followingId: id } },
    });

    if (alreadyFollowing) return res.status(400).json({ error: "Already following" });

    await prisma.follower.create({
      data: { followerId: currentUserId, followingId: id },
    });

    res.json({ message: "Followed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const unfollowUser = async (req, res) => {
  const currentUserId = req.user.id;
  const { id } = req.params; 

  try {
    await prisma.follower.delete({
      where: { followerId_followingId: { followerId: currentUserId, followingId: id } },
    });

    res.json({ message: "Unfollowed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const getFollowers = async (req, res) => {
  const { id } = req.params;
  try {
    const followers = await prisma.follower.findMany({
      where: { followingId: id },
      select: { follower: { select: { id: true, username: true, name: true, profilePic: true } } },
    });

    res.json(followers.map(f => f.follower));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const getFollowing = async (req, res) => {
  const { id } = req.params;
  try {
    const following = await prisma.follower.findMany({
      where: { followerId: id },
      select: { following: { select: { id: true, username: true, name: true, profilePic: true } } },
    });

    res.json(following.map(f => f.following));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const isFollowing = async (req, res) => {
  const currentUserId = req.user.id; // from auth middleware
  const { id: profileId } = req.params; 

  if (currentUserId === profileId) {
    return res.json({ isFollowing: false }); 
  }

  try {
    const follow = await prisma.follower.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: profileId,
        },
      },
    });

    res.json({ isFollowing: !!follow });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const searchUsers = async (req, res) => {
  const { q } = req.query; 

  if (!q) return res.json([]); 

  try {
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: "insensitive" } },
          { name: { contains: q, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        username: true,
        name: true,
        profilePic: true,
      },
      take: 5, 
    });

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updateUser = async (req, res) => {
  const { name, username } = req.body;
  const userId = req.user.id;

  try {
    let imgUrl = null;
    if (req.file) {
      imgUrl = `/api/uploads/profilePics/${req.file.filename}`;
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (username) updateData.username = username;
    if (imgUrl) updateData.profilePic = imgUrl;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        profilePic: true,
      },
    });

    res.json(updatedUser);
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(400).json({ error: "Username already taken" });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};
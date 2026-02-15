import Bookmark from "../models/bookmark.model.js";

const seedData = [
  {
    url: "https://developer.mozilla.org",
    title: "MDN Web Docs",
    description: "The essential resource for web developers. Comprehensive documentation for HTML, CSS, and JavaScript.",
    tags: ["javascript", "reference"],
  },
  {
    url: "https://react.dev",
    title: "React Documentation",
    description: "Official React documentation with interactive examples and guides for building user interfaces.",
    tags: ["react", "frontend"],
  },
  {
    url: "https://nodejs.org/en/docs",
    title: "Node.js Documentation",
    description: "Official Node.js API documentation and guides for server-side JavaScript development.",
    tags: ["nodejs", "backend"],
  },
  {
    url: "https://github.com",
    title: "GitHub",
    description: "The world's leading platform for version control and collaboration on software projects.",
    tags: ["git", "opensource"],
  },
  {
    url: "https://stackoverflow.com",
    title: "Stack Overflow",
    description: "The largest community for developers to learn, share knowledge, and build their careers.",
    tags: ["programming", "community"],
  },
];

export const seedBookmarksForUser = async (userId) => {
  try {
    const bookmarksWithUser = seedData.map((b) => ({ ...b, userId }));
    await Bookmark.insertMany(bookmarksWithUser);
    console.log(`✅ Seeded 5 bookmarks for user ${userId}`);
  } catch (error) {
    console.error("Error seeding bookmarks for user:", error.message);
  }
};

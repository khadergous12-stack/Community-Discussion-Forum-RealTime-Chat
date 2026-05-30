// utils/seed.js - Seed sample data for development/demo
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');

const connectDB = require('../config/db');

const seedData = async () => {
  await connectDB();

  try {
    console.log('🌱 Seeding database...\n');

    // Clear existing data
    await User.deleteMany({});
    await Discussion.deleteMany({});
    await Comment.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create sample users
    const users = await User.create([
      {
        username: 'alice_dev',
        email: 'alice@example.com',
        password: 'password123',
        bio: 'Full Stack Developer | React & Node.js enthusiast',
        role: 'admin',
        reputation: 1250,
        discussionsCount: 12,
        commentsCount: 45,
      },
      {
        username: 'bob_coder',
        email: 'bob@example.com',
        password: 'password123',
        bio: 'Backend engineer, loves distributed systems',
        role: 'moderator',
        reputation: 875,
        discussionsCount: 8,
        commentsCount: 32,
      },
      {
        username: 'charlie_js',
        email: 'charlie@example.com',
        password: 'password123',
        bio: 'JavaScript forever! Learning React Native now.',
        reputation: 340,
        discussionsCount: 5,
        commentsCount: 18,
      },
      {
        username: 'diana_ml',
        email: 'diana@example.com',
        password: 'password123',
        bio: 'Data Scientist & AI/ML enthusiast',
        reputation: 620,
        discussionsCount: 7,
        commentsCount: 22,
      },
    ]);
    console.log(`✅ Created ${users.length} users`);

    // Create sample discussions
    const discussions = await Discussion.create([
      {
        title: 'Welcome to CommunityHub! Introductions and Guidelines',
        content: `Hello and welcome to CommunityHub! We are so excited to have you join our vibrant community. This is a place where developers, creators, thinkers, and enthusiasts come together to share knowledge and discuss ideas. Please take a moment to introduce yourself below! Let us know where you are from, what you are working on, and what you hope to get out of this space. Don't forget to review our simple guidelines: be respectful, stay on topic, and help each other out. Happy coding!`,
        author: users[0]._id,
        category: 'General',
        tags: ['welcome', 'introductions', 'guidelines', 'meta'],
        score: 85,
        views: 1205,
        commentsCount: 3,
        isPinned: true,
      },
      {
        title: 'How to get started with MERN Stack in 2026?',
        content: `I've been learning web development for 6 months and I want to build full-stack apps. I've heard MERN stack is great for beginners. What's the best learning path? Should I learn MongoDB, Express, React, and Node.js simultaneously or one at a time? Any recommended resources like YouTube channels, courses, or books?`,
        author: users[2]._id,
        category: 'Technology',
        tags: ['mern', 'react', 'nodejs', 'beginners', 'webdev'],
        score: 42,
        views: 387,
        commentsCount: 3,
      },
      {
        title: 'Socket.IO vs WebSockets - Which one to choose for real-time apps?',
        content: `I'm building a chat application and trying to decide between raw WebSockets and Socket.IO. From my research: WebSockets are the native browser API and more performant, while Socket.IO provides fallbacks and handy features like rooms and namespaces. Has anyone used both in production? What were your experiences?`,
        author: users[0]._id,
        category: 'Technology',
        tags: ['socketio', 'websockets', 'realtime', 'nodejs'],
        score: 28,
        views: 219,
        commentsCount: 2,
      },
      {
        title: 'Will Fusion Energy finally become a reality in our lifetime?',
        content: `With recent breakthroughs in net energy gain at research facilities like the Lawrence Livermore National Laboratory, the dream of clean, limitless nuclear fusion energy feels closer than ever. However, commercializing this technology remains one of humanity's greatest engineering challenges. What do you think is the realistic timeline for seeing fusion power on the grid? Will it be here in time to combat climate change, or are we still decades away?`,
        author: users[3]._id,
        category: 'Science',
        tags: ['science', 'fusion', 'energy', 'future', 'physics'],
        score: 52,
        views: 432,
        commentsCount: 0,
      },
      {
        title: 'The impact of generative AI on professional digital illustrators',
        content: `As generative tools like Midjourney, Stable Diffusion, and DALL-E continue to advance, the digital art community is facing an existential shift. Some illustrators are integrating AI into their brainstorming workflows, while others are highly concerned about copyright infringement, devaluation of labor, and a shift in demand. How do you view the future of digital art? Can traditional creativity coexist with generative tools, or will illustration transform into prompt engineering?`,
        author: users[0]._id,
        category: 'Arts',
        tags: ['art', 'ai-art', 'illustration', 'creativity', 'design'],
        score: 41,
        views: 310,
        commentsCount: 0,
      },
      {
        title: 'How data science and advanced metrics are changing football scouting',
        content: `Football scouting has evolved far beyond traditional scouts traveling to watch matches. Today, clubs rely heavily on data science, tracking metrics like Expected Goals (xG), Expected Assists (xA), packing rate, and defensive coverage models. This data-driven approach allows mid-table clubs to unearth hidden gems at low costs. How do you feel about this shift? Does it strip the soul from football, or is it a brilliant modernization of scouting?`,
        author: users[2]._id,
        category: 'Sports',
        tags: ['sports', 'football', 'analytics', 'data-science', 'scouting'],
        score: 23,
        views: 189,
        commentsCount: 0,
      },
      {
        title: 'Is the traditional single-player RPG model dying in favor of live services?',
        content: `With games like Baldur's Gate 3 proving that massive, rich, choice-driven single-player RPGs can be incredibly successful, many are questioning the gaming industry's obsession with live-service games. Yet, publishers continue to push multiplayer battle passes and microtransactions. What is your preference? Are you still drawn to immersive, self-contained single-player stories, or do you prefer the ongoing updates and community of live-service multiplayer games?`,
        author: users[2]._id,
        category: 'Gaming',
        tags: ['gaming', 'rpg', 'baldursgate3', 'singleplayer', 'live-service'],
        score: 39,
        views: 275,
        commentsCount: 0,
      },
      {
        title: 'Looking for study partners for Full Stack Development course',
        content: `Hey everyone! I'm currently enrolled in a Full Stack Development bootcamp and looking for study partners. I'm on Week 6 covering React and hooks. Would anyone be interested in forming a study group where we can solve problems together, do code reviews, and keep each other accountable?`,
        author: users[3]._id,
        category: 'Education',
        tags: ['study-group', 'fullstack', 'bootcamp', 'react'],
        score: 15,
        views: 156,
        commentsCount: 1,
      },
      {
        title: 'How to handle burnout as a software engineer without quitting',
        content: `Burnout is incredibly common in the tech industry, characterized by mental fatigue, loss of motivation, and irritability. It often stems from tight deadlines, unclear requirements, and long hours. If you are experiencing this, how do you handle it? Have you successfully managed to recover from burnout by setting boundaries and communicating with your manager, or did you find that changing jobs was the only real solution?`,
        author: users[1]._id,
        category: 'Career',
        tags: ['career', 'burnout', 'mental-health', 'software-engineering', 'workplace'],
        score: 64,
        views: 580,
        commentsCount: 0,
      },
      {
        title: 'Simple posture and pain reduction techniques for remote workers',
        content: `Sitting at a desk for 8-10 hours a day is a recipe for neck strain, shoulder tension, and lower back pain. While high-end ergonomic chairs and standing desks help, they aren't magic bullets. What simple daily routines, stretches, or lifestyle changes have helped you maintain good posture and stay pain-free? Do you do regular breaks, yoga, strength training, or core exercises?`,
        author: users[3]._id,
        category: 'Health',
        tags: ['health', 'ergonomics', 'posture', 'remotework', 'fitness'],
        score: 31,
        views: 340,
        commentsCount: 0,
      },
      {
        title: 'What is your absolute favorite mechanical keyboard switch and why?',
        content: `Let's take a break from coding and talk gear! Mechanical keyboards are a huge subculture in the developer community. Are you team linear (e.g., Cherry MX Red, Gateron Oil Kings), team tactile (e.g., Cherry MX Brown, Boba U4T), or team clicky (e.g., Kailh Box Navy)? What is your current keyboard setup, keycap set, and what switch gives you the most satisfying typing experience?`,
        author: users[1]._id,
        category: 'Off-Topic',
        tags: ['offtopic', 'keyboards', 'gear', 'workspace', 'typing'],
        score: 48,
        views: 390,
        commentsCount: 0,
      },
      {
        title: 'Best practices for JWT authentication in Node.js applications',
        content: `I'm implementing JWT authentication in my Express API. I've got the basics working but I want to make sure I'm following security best practices. Specifically: Where should I store JWT tokens on the frontend (localStorage vs cookies)? How should I handle token expiry and refresh tokens? What is the best token expiry duration?`,
        author: users[1]._id,
        category: 'Technology',
        tags: ['jwt', 'authentication', 'nodejs', 'security'],
        score: 35,
        views: 412,
        commentsCount: 2,
      },
      {
        title: 'MongoDB vs PostgreSQL for a community forum project',
        content: `I'm building a community forum (similar to Reddit/Discourse) and can't decide between MongoDB and PostgreSQL. The data is clearly relational: users, posts, comments, votes. But I've been told MongoDB is easier to scale. What database would you recommend and why?`,
        author: users[2]._id,
        category: 'Technology',
        tags: ['mongodb', 'postgresql', 'database', 'architecture'],
        score: 19,
        views: 298,
        commentsCount: 2,
      },
    ]);
    console.log(`✅ Created ${discussions.length} discussions`);

    // Create sample comments
    const comments = await Comment.create([
      {
        content: `Great question! I'd recommend learning them in this order: 1) Node.js basics (2 weeks) 2) Express.js REST APIs (2 weeks) 3) MongoDB with Mongoose (1 week) 4) React fundamentals (4 weeks). Then combine them all in a project. Traversy Media on YouTube has excellent free content for each of these!`,
        author: users[0]._id,
        discussion: discussions[0]._id,
        score: 18,
      },
      {
        content: `The official docs are actually really good for all four technologies. Also check out "The Odin Project" for a structured curriculum. The key is to BUILD projects while learning — don't just watch tutorials!`,
        author: users[1]._id,
        discussion: discussions[0]._id,
        score: 12,
      },
      {
        content: `Agreed! I started MERN 8 months ago with zero experience. The most important advice: build a project from scratch (like this forum!). You'll hit real problems and learn much faster than any tutorial.`,
        author: users[3]._id,
        discussion: discussions[0]._id,
        score: 9,
      },
      {
        content: `I've used both in production. Socket.IO is great for getting started fast — rooms, namespaces, and automatic reconnection are killer features. For high-scale apps (100k+ concurrent connections), raw WebSockets with Redis pub/sub is more performant. For learning and most apps, go with Socket.IO!`,
        author: users[1]._id,
        discussion: discussions[1]._id,
        score: 22,
      },
      {
        content: `Key tips for JWT security: 1) Use short expiry (15min-1hr) with refresh tokens 2) Store in httpOnly cookies, not localStorage (XSS protection) 3) Always use HTTPS 4) Rotate refresh tokens on each use 5) Maintain a token blacklist for logout. Never store sensitive data in the payload — it's only base64 encoded, not encrypted!`,
        author: users[0]._id,
        discussion: discussions[2]._id,
        score: 31,
      },
      {
        content: `I'd also add: validate the algorithm in the JWT header. There's a known vulnerability where attackers change the algorithm to "none". Use a library like jsonwebtoken with explicit algorithm specification: jwt.verify(token, secret, { algorithms: ['HS256'] })`,
        author: users[3]._id,
        discussion: discussions[2]._id,
        score: 14,
      },
    ]);
    console.log(`✅ Created ${comments.length} comments`);

    console.log('\n🎉 Seeding complete!\n');
    console.log('─────────────────────────────────────');
    console.log('📧 Test Accounts (password: password123):');
    console.log('   alice@example.com  (admin)');
    console.log('   bob@example.com    (moderator)');
    console.log('   charlie@example.com (user)');
    console.log('   diana@example.com  (user)');
    console.log('─────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();

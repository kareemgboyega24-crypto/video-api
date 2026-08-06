// COM769 Coursework 2 - Video sharing API
// Stage 1: routes are stubbed with in-memory data so you can run and test
// locally before wiring up Cosmos DB and Blob Storage.

const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// --- Temporary in-memory "database" ---------------------------------
// TODO (later step): replace this with real Cosmos DB calls.
// See the walkthrough guide, section 4, for the @azure/cosmos code.
let videos = [];
let comments = [];

// --- Health check -----------------------------------------------------
// Useful to confirm the container is actually running once deployed.
app.get('/health', (req, res) => {
  res.send('ok');
});

// --- Videos -------------------------------------------------------------

// List / search videos. Consumer users hit this for the dashboard and
// search bar.
app.get('/videos', (req, res) => {
  const { search } = req.query;
  let results = videos;
  if (search) {
    const term = search.toLowerCase();
    results = videos.filter(v => v.title.toLowerCase().includes(term));
  }
  res.json({ videos: results });
});

// Get a single video's details.
app.get('/videos/:id', (req, res) => {
  const video = videos.find(v => v.id === req.params.id);
  if (!video) return res.status(404).json({ error: 'Video not found' });
  res.json(video);
});

// Creator uploads a video's metadata. In the next stage, this becomes a
// Cosmos DB write, and a separate /upload route handles the actual file
// going to Blob Storage (see the walkthrough guide, section 5).
app.post('/videos', (req, res) => {
  const { title, publisher, producer, genre, ageRating, creatorId } = req.body;

  if (!title || !creatorId) {
    return res.status(400).json({ error: 'title and creatorId are required' });
  }

  const video = {
    id: uuidv4(),
    title,
    publisher: publisher || null,
    producer: producer || null,
    genre: genre || null,
    ageRating: ageRating || null,
    creatorId,
    createdAt: new Date().toISOString(),
    videoUrl: null // filled in once Blob Storage upload is wired up
  };

  videos.push(video);
  res.status(201).json(video);
});

// --- Comments -------------------------------------------------------------

app.get('/videos/:id/comments', (req, res) => {
  const videoComments = comments.filter(c => c.videoId === req.params.id);
  res.json({ comments: videoComments });
});

app.post('/videos/:id/comments', (req, res) => {
  const { text, rating, userId } = req.body;

  if (!text || !userId) {
    return res.status(400).json({ error: 'text and userId are required' });
  }

  const comment = {
    id: uuidv4(),
    videoId: req.params.id,
    text,
    rating: rating || null,
    userId,
    createdAt: new Date().toISOString()
  };

  comments.push(comment);
  res.status(201).json(comment);
});

// --- Start server -----------------------------------------------------
// Azure App Service tells the container which port to listen on via the
// PORT environment variable it injects (you'll also set WEBSITES_PORT
// in the portal to match this, see the walkthrough guide section 6).
const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});

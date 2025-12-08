const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Load data once at startup
let paintings = [];
let artists = [];
let galleries = [];

(async () => {
  try {
    const [pData, aData, gData] = await Promise.all([
      fs.readFile(path.join(__dirname, 'paintings-nested.json'), 'utf8'),
      fs.readFile(path.join(__dirname, 'artists.json'), 'utf8'),
      fs.readFile(path.join(__dirname, 'galleries.json'), 'utf8')
    ]);
    paintings = JSON.parse(pData);
    artists = JSON.parse(aData);
    galleries = JSON.parse(gData);
    console.log(`Loaded ${paintings.length} paintings, ${artists.length} artists, ${galleries.length} galleries`);
  } catch (err) {
    console.error('Failed to load JSON files:', err);
    process.exit(1);
  }
})();

// Helper: send "not found" message
const notFound = (res, type = 'data') => {
  res.status(404).json({ message: `No ${type} found` });
};

// ==================== ARTISTS ROUTES ====================
app.get('/api/artists', (req, res) => {
  res.json(artists);
});

app.get('/api/artists/:country', (req, res) => {
  const country = req.params.country.toLowerCase();
  const result = artists.filter(a => a.Nationality.toLowerCase() === country);
  result.length > 0 ? res.json(result) : notFound(res, 'artists from this country');
});

// ==================== GALLERIES ROUTES ====================
app.get('/api/galleries', (req, res) => {
  res.json(galleries);
});

app.get('/api/galleries/:country', (req, res) => {
  const country = req.params.country.toLowerCase();
  const result = galleries.filter(g => g.GalleryCountry.toLowerCase() === country);
  result.length > 0 ? res.json(result) : notFound(res, 'galleries in this country');
});

// ==================== PAINTINGS ROUTES ====================
app.get('/api/paintings', (req, res) => {
  res.json(paintings);
});

app.get('/api/painting/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const painting = paintings.find(p => p.paintingID === id);
  painting ? res.json(painting) : notFound(res, 'painting');
});

app.get('/api/painting/gallery/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const result = paintings.filter(p => p.gallery.galleryID === id);
  result.length > 0 ? res.json(result) : notFound(res, 'paintings in this gallery');
});

app.get('/api/painting/artist/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const result = paintings.filter(p => p.artist.artistID === id);
  result.length > 0 ? res.json(result) : notFound(res, 'paintings by this artist');
});

app.get('/api/painting/year/:min/:max', (req, res) => {
  const min = parseInt(req.params.min);
  const max = parseInt(req.params.max);   // Fixed: removed the buggy );
  const result = paintings.filter(p => p.yearOfWork >= min && p.yearOfWork <= max);
  result.length > 0 ? res.json(result) : notFound(res, 'paintings in this year range');
});

app.get('/api/painting/title/:text', (req, res) => {
  const text = req.params.text.toLowerCase();
  const result = paintings.filter(p => p.title.toLowerCase().includes(text));
  result.length > 0 ? res.json(result) : notFound(res, 'paintings with this title text');
});

app.get('/api/painting/color/:name', (req, res) => {
  const name = decodeURIComponent(req.params.name).toLowerCase();
  const result = paintings.filter(painting =>
    painting.details?.annotation?.dominantColors?.some(
      color => color.name.toLowerCase() === name
    )
  );
  result.length > 0 ? res.json(result) : notFound(res, 'paintings with this color');
});

// Root route
app.get('/', (req, res) => {
  res.send('<h1>Museum API is running!</h1><p>Please visit all the links.</p>');
});

// Server
app.listen(PORT, () => {
  console.log(`Server listening to port`);
});
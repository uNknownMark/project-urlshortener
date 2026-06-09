require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const dns = require('dns');
const { URL } = require('url');

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));
app.use(express.urlencoded({ extended: false }));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

const urlStore = {};
let counter = 1;

// POST /api/shorturl — validate and save a new URL
app.post('/api/shorturl', function(req, res) {
  const url = req.body.url;

  // Validate URL format
  let hostname;
  try {
    hostname = new URL(url).hostname;
  } catch (e) {
    return res.json({ error: 'invalid url' });
  }

  // Check host exists via DNS
  dns.lookup(hostname, function(err) {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const shortUrl = counter++;
    urlStore[shortUrl] = url;
    res.json({ original_url: url, short_url: shortUrl });
  });
});

// GET /api/shorturl/:id — redirect to original URL
app.get('/api/shorturl/:id', function(req, res) {
  const original = urlStore[req.params.id];
  if (!original) {
    return res.json({ error: 'No short URL found for the given input' });
  }
  res.redirect(original);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});

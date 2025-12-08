const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();

app.use('/uploads/images', express.static(path.join('uploads', 'images')));

app.get('/', (req, res) => {
  res.send('Server is running!');
});

app.use((error, req, res, next) => {
  if (req.file) {
    fs.unlink(req.file.path, err => {});
  }
  if (res.headersSent) {
    return next(error);
  }
  res.status(error.status || 500);
  res.json({ message: error.message || 'An unknown error occurred!' });
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});

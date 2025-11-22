const express = require('express');
const path = require('path');

const app = express();   // <-- THIS MUST COME BEFORE app.use()

// Serve images from the uploads/images folder
app.use('/uploads/images', express.static(path.join(__dirname, 'uploads', 'images')));

// Example route
app.get('/', (req, res) => {
  res.send('Server is running!');
});

// Start server
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});

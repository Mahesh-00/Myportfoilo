const express = require('express');
const path = require('path');

const app = express();
const DEFAULT_PORT = process.env.PORT || 3000;
const port = Number(DEFAULT_PORT);

app.use(express.static(path.join(__dirname, 'public')));

// Serve the portfolio homepage for any unknown route.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

function startServer(currentPort) {
  app.listen(currentPort, () => {
    console.log(`Server running on http://localhost:${currentPort}`);
  }).on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.log(`Port ${currentPort} is busy. Trying ${currentPort + 1}...`);
      startServer(currentPort + 1);
    } else {
      console.error(error);
    }
  });
}

startServer(port);

const express = require('express');
const path = require('path');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', studentRoutes);

app.use((req, res) => {
  res.status(404).render('404', { pageTitle: 'Not Found', activePage: '' });
});

app.listen(PORT, () => {
  console.log('Student Management System is running!');
  console.log('Open http://localhost:' + PORT + ' in your browser');
});
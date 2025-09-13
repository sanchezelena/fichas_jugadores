const express = require('express');
const app = express();
const sequelize = require('./config/database');
const jugadorRoutes = require('./routes/jugadores');
require('dotenv').config();

app.use(express.json());
app.use('/jugadores', jugadorRoutes);

sequelize.sync()
  .then(() => console.log('Base de datos sincronizada'))
  .catch(err => console.error('Error con la base de datos:', err));

module.exports = app;

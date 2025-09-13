const Jugador = require('../models/jugador');
const redisClient = require('../cache/redisClient');

const TTL = 60 * 30; 

exports.getAllJugadores = async (req, res) => {
  try {
    const cacheKey = 'jugadores:all';
    const cached = await redisClient.get(cacheKey);
    if (cached) return res.json(JSON.parse(cached));

    const jugadores = await Jugador.findAll();
    await redisClient.setEx(cacheKey, TTL, JSON.stringify(jugadores));
    res.json(jugadores);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener jugadores' });
  }
};

exports.getJugadorById = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `jugadores:${id}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) return res.json(JSON.parse(cached));

    const jugador = await Jugador.findByPk(id);
    if (!jugador) return res.status(404).json({ error: 'Jugador no encontrado' });

    await redisClient.setEx(cacheKey, TTL, JSON.stringify(jugador));
    res.json(jugador);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener jugador' });
  }
};

exports.createJugador = async (req, res) => {
  try {
    const { nombre, categoria, anioNacimiento } = req.body;
    const nuevoJugador = await Jugador.create({ nombre, categoria, anioNacimiento });
    await redisClient.del('jugadores:all');
    res.status(201).json(nuevoJugador);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear jugador' });
  }
};

exports.updateJugador = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, categoria, anioNacimiento } = req.body;

    const jugador = await Jugador.findByPk(id);
    if (!jugador) return res.status(404).json({ error: 'Jugador no encontrado' });

    await jugador.update({ nombre, categoria, anioNacimiento });
    await redisClient.del(`jugadores:${id}`);
    await redisClient.del('jugadores:all');

    res.json(jugador);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar jugador' });
  }
};

exports.deleteJugador = async (req, res) => {
  try {
    const { id } = req.params;

    const jugador = await Jugador.findByPk(id);
    if (!jugador) return res.status(404).json({ error: 'Jugador no encontrado' });

    await jugador.destroy();
    await redisClient.del(`jugadores:${id}`);
    await redisClient.del('jugadores:all');

    res.json({ message: 'Jugador eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar jugador' });
  }
};

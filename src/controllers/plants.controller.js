const repository = require('../repositories/plants.repository');

const sendNotFound = (res) => res.status(404).json({ error: 'Planta no encontrada' });

function list(req, res) {
  res.json(repository.findAll({ dueOnly: req.query.due === 'today' }));
}

function getById(req, res) {
  const plant = repository.findById(Number(req.params.id));
  return plant ? res.json(plant) : sendNotFound(res);
}

// req.body ya llega validado y normalizado por validatePlant
function create(req, res) {
  res.status(201).json(repository.create(req.body));
}

function update(req, res) {
  const plant = repository.update(Number(req.params.id), req.body);
  return plant ? res.json(plant) : sendNotFound(res);
}

function water(req, res) {
  const plant = repository.markWatered(Number(req.params.id));
  return plant ? res.json(plant) : sendNotFound(res);
}

function remove(req, res) {
  return repository.remove(Number(req.params.id)) ? res.status(204).send() : sendNotFound(res);
}

module.exports = { list, getById, create, update, water, remove };

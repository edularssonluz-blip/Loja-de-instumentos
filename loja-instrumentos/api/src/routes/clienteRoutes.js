const { Router } = require('express');
const ClienteController = require('../controllers/ClienteController');

const routes = Router();

routes.get('/clientes', ClienteController.index);
routes.get('/clientes/:id', ClienteController.show);
routes.post('/clientes', ClienteController.store);
routes.put('/clientes/:id', ClienteController.update);
routes.delete('/clientes/:id', ClienteController.destroy);

module.exports = routes;

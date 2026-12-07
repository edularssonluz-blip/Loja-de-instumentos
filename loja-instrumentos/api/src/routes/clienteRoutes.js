const { Router } = require('express');
const ClienteController = require('../controllers/ClienteController');
const { authMiddleware } = require('../middlewares/auth');

const routes = Router();

routes.post('/clientes', ClienteController.store);
routes.get('/clientes', authMiddleware, ClienteController.index);
routes.get('/clientes/:id', authMiddleware, ClienteController.show);
routes.put('/clientes/:id', authMiddleware, ClienteController.update);
routes.delete('/clientes/:id', authMiddleware, ClienteController.destroy);

module.exports = routes;

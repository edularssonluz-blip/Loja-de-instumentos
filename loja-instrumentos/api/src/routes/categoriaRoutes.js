const { Router } = require('express');
const CategoriaController = require('../controllers/CategoriaController');
const { authMiddleware } = require('../middlewares/auth');

const routes = Router();

routes.get('/categorias', CategoriaController.index);
routes.get('/categorias/:id', CategoriaController.show);
routes.post('/categorias', authMiddleware, CategoriaController.store);
routes.put('/categorias/:id', authMiddleware, CategoriaController.update);
routes.delete('/categorias/:id', authMiddleware, CategoriaController.destroy);

module.exports = routes;

const { Router } = require('express');
const CategoriaController = require('../controllers/CategoriaController');

const routes = Router();

routes.get('/categorias', CategoriaController.index);
routes.get('/categorias/:id', CategoriaController.show);
routes.post('/categorias', CategoriaController.store);
routes.put('/categorias/:id', CategoriaController.update);
routes.delete('/categorias/:id', CategoriaController.destroy);

module.exports = routes;

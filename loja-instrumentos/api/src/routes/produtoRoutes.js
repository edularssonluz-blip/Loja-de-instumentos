const { Router } = require('express');
const ProdutoController = require('../controllers/ProdutoController');
const { authMiddleware } = require('../middlewares/auth');

const routes = Router();

routes.get('/produtos', ProdutoController.index);
routes.get('/produtos/:id', ProdutoController.show);
routes.post('/produtos/:id/comprar', ProdutoController.comprar);
routes.post('/produtos', authMiddleware, ProdutoController.store);
routes.put('/produtos/:id', authMiddleware, ProdutoController.update);
routes.delete('/produtos/:id', authMiddleware, ProdutoController.destroy);

module.exports = routes;

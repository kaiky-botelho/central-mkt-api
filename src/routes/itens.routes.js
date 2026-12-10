const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const verificarToken = require('../middlewares/auth');

router.use(verificarToken);

/**
 * @swagger
 * tags:
 *   name: Itens de Estoque
 *   description: Gestão de itens soltos que compõem os kits de onboarding
 */

/**
 * @swagger
 * /api/itens:
 *   post:
 *     summary: Cadastra um novo item no estoque da empresa
 *     tags: [Itens de Estoque]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Caneca Personalizada
 *               quantidadeEstoque:
 *                 type: integer
 *                 example: 50
 *     responses:
 *       201:
 *         description: Item cadastrado com sucesso
 *
 *   get:
 *     summary: Lista todos os itens em estoque da empresa logada
 *     tags: [Itens de Estoque]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de itens
 */
router.post('/', itemController.criarItem);
router.get('/', itemController.listarItens);

/**
 * @swagger
 * /api/itens/{id}/repor:
 *   post:
 *     summary: Adiciona quantidade ao estoque de um item
 *     tags: [Itens de Estoque]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do item
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantidade
 *             properties:
 *               quantidade:
 *                 type: integer
 *                 example: 20
 *     responses:
 *       200:
 *         description: Estoque do item atualizado
 */
router.post('/:id/repor', itemController.reporEstoque);

/**
 * @swagger
 * /api/itens/{id}:
 *   put:
 *     summary: Atualiza o nome ou estoque de um item
 *     tags: [Itens de Estoque]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Caneca Personalizada Azul
 *               quantidadeEstoque:
 *                 type: integer
 *                 example: 30
 *     responses:
 *       200:
 *         description: Item atualizado com sucesso
 *       404:
 *         description: Item não encontrado
 *
 *   delete:
 *     summary: Exclui um item do estoque (se não estiver vinculado a nenhum kit)
 *     tags: [Itens de Estoque]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item excluído com sucesso
 *       400:
 *         description: Item vinculado a um kit
 */
router.put('/:id', itemController.atualizarItem);
router.delete('/:id', itemController.excluirItem);

module.exports = router;
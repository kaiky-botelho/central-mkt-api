const express = require('express');
const router = express.Router();
const kitController = require('../controllers/kitController');
const verificarToken = require('../middlewares/auth');

router.use(verificarToken);

/**
 * @swagger
 * tags:
 *   name: Kits Onboarding
 *   description: Gestão de receitas de kits e registro de montagem
 */

/**
 * @swagger
 * /api/kits:
 *   post:
 *     summary: Cadastra um novo kit (receita) com seus itens
 *     tags: [Kits Onboarding]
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
 *               - itens
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Kit Boas-Vindas Padrão
 *               itens:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - itemId
 *                     - quantidadeNecessaria
 *                   properties:
 *                     itemId:
 *                       type: string
 *                       example: cole-o-id-do-item-aqui
 *                     quantidadeNecessaria:
 *                       type: integer
 *                       example: 1
 *     responses:
 *       201:
 *         description: Kit cadastrado com sucesso
 *
 *   get:
 *     summary: Lista os kits da empresa com seus itens e últimas montagens
 *     tags: [Kits Onboarding]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de kits
 */
router.post('/', kitController.criarKit);
router.get('/', kitController.listarKits);

/**
 * @swagger
 * /api/kits/{id}/montar:
 *   post:
 *     summary: Monta kits e desconta automaticamente os itens do estoque
 *     tags: [Kits Onboarding]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID do kit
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
 *                 example: 2
 *     responses:
 *       200:
 *         description: Kits montados e estoque atualizado
 *       400:
 *         description: Estoque insuficiente de algum item
 */
router.post('/:id/montar', kitController.montarKit);

/**
 * @swagger
 * /api/kits/{id}:
 *   put:
 *     summary: Atualiza o nome e/ou os itens de um kit
 *     tags: [Kits Onboarding]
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
 *                 example: Kit Boas-Vindas VIP
 *               itens:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     itemId:
 *                       type: string
 *                     quantidadeNecessaria:
 *                       type: integer
 *                       example: 1
 *     responses:
 *       200:
 *         description: Kit atualizado com sucesso
 *       404:
 *         description: Kit não encontrado
 *
 *   delete:
 *     summary: Exclui um kit e seu histórico de movimentações
 *     tags: [Kits Onboarding]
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
 *         description: Kit excluído com sucesso
 *       404:
 *         description: Kit não encontrado
 */
router.put('/:id', kitController.atualizarKit);
router.delete('/:id', kitController.excluirKit);

module.exports = router;
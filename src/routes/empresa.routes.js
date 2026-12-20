const express = require('express');
const router = express.Router();
const empresaController = require('../controllers/empresaController');
const auth = require('../middlewares/auth'); // confira se o nome do seu middleware é este (mesmo de publicacoes.routes.js)

/**
 * @swagger
 * tags:
 *   name: Empresas
 *   description: Gestão de usinas e filiais
 */

/**
 * @swagger
 * /api/empresas:
 *   post:
 *     summary: Cadastra uma nova empresa
 *     tags: [Empresas]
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
 *                 example: Empresa Exemplo
 *     responses:
 *       201:
 *         description: Empresa criada com sucesso
 *       400:
 *         description: Erro de validação
 *
 *   get:
 *     summary: Lista todas as empresas cadastradas
 *     tags: [Empresas]
 *     responses:
 *       200:
 *         description: Lista de empresas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   nome:
 *                     type: string
 */

/**
 * @swagger
 * /api/empresas/redes:
 *   get:
 *     summary: Lista as redes sociais cadastradas da empresa do usuário logado
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de redes sociais da empresa
 *   patch:
 *     summary: Atualiza a lista de redes sociais da empresa do usuário logado
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - redesSociais
 *             properties:
 *               redesSociais:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Instagram", "LinkedIn", "Portal"]
 *     responses:
 *       200:
 *         description: Redes sociais atualizadas com sucesso
 */

router.post('/', empresaController.criarEmpresa);
router.get('/', empresaController.listarEmpresas);

router.get('/redes', auth, empresaController.listarRedes);
router.patch('/redes', auth, empresaController.atualizarRedes);

module.exports = router;
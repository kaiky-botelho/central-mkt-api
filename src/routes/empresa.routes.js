const express = require('express');
const router = express.Router();
const empresaController = require('../controllers/empresaController');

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

router.post('/', empresaController.criarEmpresa);
router.get('/', empresaController.listarEmpresas);

module.exports = router;
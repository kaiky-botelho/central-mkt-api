const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Cadastra um novo utilizador vinculado a uma empresa
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - email
 *               - senha
 *             properties:
 *               nome:
 *                 type: string
 *                 example: Kaiky Admin
 *               email:
 *                 type: string
 *                 example: admin@central.com
 *               senha:
 *                 type: string
 *                 example: senha123
 *               perfil:
 *                 type: string
 *                 enum: [ADMIN, MEMBRO]
 *                 example: ADMIN
 *               empresaId:
 *                 type: string
 *                 example: cole-o-id-da-empresa-aqui
 *     responses:
 *       201:
 *         description: Utilizador cadastrado com sucesso
 *       400:
 *         description: Dados inválidos ou email já cadastrado
 *       404:
 *         description: Empresa não encontrada
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Realiza o login do utilizador
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - senha
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@central.com
 *               senha:
 *                 type: string
 *                 example: senha123
 *     responses:
 *       200:
 *         description: Login bem-sucedido com retorno do Token JWT
 *       401:
 *         description: Credenciais inválidas
 */
router.post('/login', authController.login);

module.exports = router;
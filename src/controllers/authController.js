const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'chave_padrao_desenvolvimento';

module.exports = {
    async register(req, res) {
        try {
            const { nome, email, senha, perfil, empresaId } = req.body;

            if (!nome || !email || !senha) {
                return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios.' });
            }

            const usuarioExistente = await prisma.usuario.findUnique({ where: { email } });
            if (usuarioExistente) {
                return res.status(400).json({ erro: 'Este email já está cadastrado.' });
            }

            if (empresaId) {
                const empresaExiste = await prisma.empresa.findUnique({ where: { id: empresaId } });
                if (!empresaExiste) {
                    return res.status(404).json({ erro: 'Empresa não encontrada.' });
                }
            }

            const senhaHash = await bcrypt.hash(senha, 10);

            const novoUsuario = await prisma.usuario.create({
                data: {
                    nome,
                    email,
                    senha: senhaHash,
                    perfil: perfil || 'MEMBRO',
                    empresaId: empresaId || null
                },
                select: {
                    id: true,
                    nome: true,
                    email: true,
                    perfil: true,
                    empresaId: true,
                    criadoEm: true
                }
            });

            return res.status(201).json(novoUsuario);
        } catch (erro) {
            console.error('Erro ao registrar usuário:', erro);
            return res.status(500).json({ erro: 'Erro interno ao cadastrar usuário.' });
        }
    },

    async login(req, res) {
        try {
            const { email, senha } = req.body;
            const usuario = await prisma.usuario.findUnique({ where: { email } });

            if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
                return res.status(401).json({ erro: 'Credenciais inválidas.' });
            }

            const token = jwt.sign(
                { 
                    id: usuario.id, 
                    perfil: usuario.perfil, 
                    empresaId: usuario.empresaId 
                },
                JWT_SECRET,
                { expiresIn: '7d' }
            );

            res.json({
                token,
                usuario: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                    perfil: usuario.perfil,
                    empresaId: usuario.empresaId
                }
            });
        } catch (erro) {
            console.error('Erro ao fazer login:', erro);
            res.status(500).json({ erro: 'Erro interno ao fazer login.' });
        }
    }
};
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const criarEmpresa = async (req, res) => {
    try {
        const { nome } = req.body;

        if (!nome) {
            return res.status(400).json({ erro: "O nome da empresa é obrigatório." });
        }

        const novaEmpresa = await prisma.empresa.create({
            data: { nome }
        });

        return res.status(201).json(novaEmpresa);
    } catch (error) {
        console.error("Erro ao criar empresa:", error);
        return res.status(500).json({ erro: "Erro interno do servidor." });
    }
};

const listarEmpresas = async (req, res) => {
    try {
        const empresas = await prisma.empresa.findMany({
            orderBy: { criadoEm: 'desc' }
        });
        return res.status(200).json(empresas);
    } catch (error) {
        console.error("Erro ao listar empresas:", error);
        return res.status(500).json({ erro: "Erro interno do servidor." });
    }
};

module.exports = {
    criarEmpresa,
    listarEmpresas
};
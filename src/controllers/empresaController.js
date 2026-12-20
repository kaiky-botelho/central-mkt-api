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

const listarRedes = async (req, res) => {
    try {
        const empresaId = req.usuario?.empresaId || req.empresaId;

        if (!empresaId) {
            return res.status(400).json({ erro: "Usuário não vinculado a nenhuma empresa." });
        }

        const empresa = await prisma.empresa.findUnique({
            where: { id: empresaId },
            select: { redesSociais: true }
        });

        if (!empresa) {
            return res.status(404).json({ erro: "Empresa não encontrada." });
        }

        return res.status(200).json({ redesSociais: empresa.redesSociais });
    } catch (error) {
        console.error("Erro ao listar redes sociais:", error);
        return res.status(500).json({ erro: "Erro ao buscar redes sociais da empresa." });
    }
};

const atualizarRedes = async (req, res) => {
    try {
        const empresaId = req.usuario?.empresaId || req.empresaId;
        const { redesSociais } = req.body;

        if (!empresaId) {
            return res.status(400).json({ erro: "Usuário não vinculado a nenhuma empresa." });
        }

        if (!Array.isArray(redesSociais)) {
            return res.status(400).json({ erro: "O campo redesSociais deve ser uma lista." });
        }

        const redesLimpas = [
            ...new Set(
                redesSociais
                    .map((r) => String(r).trim())
                    .filter(Boolean)
            )
        ];

        const empresaAtualizada = await prisma.empresa.update({
            where: { id: empresaId },
            data: { redesSociais: redesLimpas },
            select: { id: true, nome: true, redesSociais: true }
        });

        return res.status(200).json(empresaAtualizada);
    } catch (error) {
        console.error("Erro ao atualizar redes sociais:", error);
        return res.status(500).json({ erro: "Erro ao salvar redes sociais da empresa." });
    }
};

module.exports = {
    criarEmpresa,
    listarEmpresas,
    listarRedes,
    atualizarRedes
};
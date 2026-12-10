const prisma = require('../prisma');

module.exports = {
    async criarItem(req, res) {
        try {
            const { nome, quantidadeEstoque } = req.body;
            const empresaId = req.empresaId;

            if (!empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            if (!nome) {
                return res.status(400).json({ erro: 'O nome do item é obrigatório.' });
            }

            const novoItem = await prisma.itemEstoque.create({
                data: {
                    nome,
                    quantidadeEstoque: Number(quantidadeEstoque) || 0,
                    empresaId
                }
            });

            return res.status(201).json(novoItem);
        } catch (erro) {
            console.error('Erro ao criar item:', erro);
            return res.status(500).json({ erro: 'Erro interno ao cadastrar item.' });
        }
    },

    async listarItens(req, res) {
        try {
            const empresaId = req.empresaId;

            if (!empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            const itens = await prisma.itemEstoque.findMany({
                where: { empresaId },
                orderBy: { nome: 'asc' }
            });

            return res.json(itens);
        } catch (erro) {
            console.error('Erro ao listar itens:', erro);
            return res.status(500).json({ erro: 'Erro interno ao listar itens.' });
        }
    },

    async reporEstoque(req, res) {
        try {
            const { id } = req.params;
            const { quantidade } = req.body;
            const empresaId = req.empresaId;

            const qtd = Number(quantidade);
            if (!qtd || qtd <= 0) {
                return res.status(400).json({ erro: 'Informe uma quantidade válida maior que zero.' });
            }

            const item = await prisma.itemEstoque.findFirst({
                where: { id, empresaId }
            });

            if (!item) {
                return res.status(404).json({ erro: 'Item não encontrado para esta empresa.' });
            }

            const itemAtualizado = await prisma.itemEstoque.update({
                where: { id },
                data: { quantidadeEstoque: { increment: qtd } }
            });

            return res.json(itemAtualizado);
        } catch (erro) {
            console.error('Erro ao repor estoque do item:', erro);
            return res.status(500).json({ erro: 'Erro interno ao repor estoque.' });
        }
    },

    async atualizarItem(req, res) {
        try {
            const { id } = req.params;
            const { nome, quantidadeEstoque } = req.body;
            const empresaId = req.empresaId;

            const item = await prisma.itemEstoque.findFirst({
                where: { id, empresaId }
            });

            if (!item) {
                return res.status(404).json({ erro: 'Item não encontrado para esta empresa.' });
            }

            const itemAtualizado = await prisma.itemEstoque.update({
                where: { id },
                data: {
                    ...(nome !== undefined && { nome }),
                    ...(quantidadeEstoque !== undefined && { quantidadeEstoque: Number(quantidadeEstoque) })
                }
            });

            return res.json(itemAtualizado);
        } catch (erro) {
            console.error('Erro ao atualizar item:', erro);
            return res.status(500).json({ erro: 'Erro interno ao atualizar item.' });
        }
    },

    async excluirItem(req, res) {
        try {
            const { id } = req.params;
            const empresaId = req.empresaId;

            const item = await prisma.itemEstoque.findFirst({
                where: { id, empresaId },
                include: { kits: true }
            });

            if (!item) {
                return res.status(404).json({ erro: 'Item não encontrado para esta empresa.' });
            }

            if (item.kits.length > 0) {
                return res.status(400).json({
                    erro: 'Este item faz parte de um ou mais kits. Remova-o dos kits antes de excluir.'
                });
            }

            await prisma.itemEstoque.delete({ where: { id } });

            return res.json({ mensagem: 'Item excluído com sucesso.' });
        } catch (erro) {
            console.error('Erro ao excluir item:', erro);
            return res.status(500).json({ erro: 'Erro interno ao excluir item.' });
        }
    }
};